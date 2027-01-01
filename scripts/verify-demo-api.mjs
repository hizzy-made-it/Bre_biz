import assert from 'node:assert/strict';

// Integration checks for the live site. Synthetic data only; loopback targets only.
const origin = process.env.DEMO_TEST_ORIGIN;
const url = new URL(origin);
if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Refusing to run against a non-loopback URL');
const password = process.env.ADMIN_PASSWORD;

const json = { 'Content-Type': 'application/json', Origin: origin };
const cookieFrom = (response) => (response.headers.get('set-cookie') ?? '').split(';')[0];
async function call(path, { method, body, cookie, headers = {} } = {}) {
  method ??= body === undefined ? 'GET' : 'POST';
  const response = await fetch(origin + path, { method, headers: { ...(body !== undefined ? json : { Origin: origin }), ...(cookie ? { Cookie: cookie } : {}), ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body), redirect: 'manual' });
  const type = response.headers.get('content-type') ?? '';
  return { response, status: response.status, data: type.includes('json') ? await response.json() : await response.text() };
}
const future = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
let step = 0;
const ok = (label) => console.log(`  ✓ ${++step}. ${label}`);

// Public site is open to everyone.
assert.equal((await call('/api/health')).status, 200); ok('health');
const home = await call('/');
assert.equal(home.status, 200); assert.match(home.data, /Every Story/); assert.doesNotMatch(home.data, /demo access code/i); ok('home page loads without a login');
for (const page of ['/admin', '/portal']) assert.equal((await call(page)).status, 200);
ok('admin and portal sign-in pages render');
let site = (await call('/api/site')).data;
for (const secret of ['inquiries', 'clients', 'payments', 'events']) assert.equal(site[secret], undefined, `public site leaks ${secret}`);
assert.ok(site.services.length >= 1); ok('public data has no private records');

// Public inquiry.
const inquiry = { name: 'Test Host', email: 'host@example.test', phone: '', type: 'Garden party', service: site.services[0].title, date: future(40), time: '17:00', guests: 40, location: 'Sample Hall', budget: '', notes: '' };
assert.equal((await call('/api/inquiry', { body: inquiry, headers: { Origin: 'https://evil.example' } })).status, 403); ok('cross-origin inquiry refused');
assert.equal((await call('/api/inquiry', { body: { ...inquiry, email: 'nope' } })).status, 400); ok('invalid inquiry rejected');
const sent = await call('/api/inquiry', { body: inquiry });
assert.equal(sent.status, 200, JSON.stringify(sent.data)); assert.ok(sent.data.site.bookedSlots.some((s) => s.date === inquiry.date)); ok('inquiry saved and slot marked booked');
assert.equal((await call('/api/inquiry', { body: inquiry })).status, 400); ok('double booking refused');

// Admin auth.
assert.equal((await call('/api/admin')).status, 401); ok('admin data needs sign-in');
assert.equal((await call('/api/admin/login', { body: { password: 'wrong-password' } })).status, 401); ok('wrong admin password refused');
const login = await call('/api/admin/login', { body: { password } });
assert.equal(login.status, 200); const admin = cookieFrom(login.response); assert.match(login.response.headers.get('set-cookie'), /HttpOnly/); ok('admin signs in');
let { data: current } = await call('/api/admin', { cookie: admin });
assert.equal(current.state.inquiries.length, 1); assert.equal(current.stripeReady, false); ok('admin sees the inquiry');
const act = async (action, payload, expect = 200) => {
  const result = await call('/api/admin', { cookie: admin, body: { action, payload, version: current.version } });
  assert.equal(result.status, expect, `${action}: ${JSON.stringify(result.data)}`);
  if (result.status === 200) current = result.data;
  return result;
};

// Content, services, menus.
await act('saveContent', { values: { 'home.title': 'Celebrate Beautifully.', 'contact.email': 'hello@example.test' } });
site = (await call('/api/site')).data; assert.equal(site.content['home.title'], 'Celebrate Beautifully.'); ok('site text edits go live');
await act('saveContent', { values: { 'home.heroImage': 'https://evil.example/x.png' } }, 400); ok('unknown image sources refused');
await act('saveBarMenuItem', { name: 'Lavender Spritz', description: 'Sparkling and floral', category: 'Signature cocktails', price: '$12', image: '', published: true });
await act('saveFoodMenuItem', { ...current.state.foodMenu[0], price: '$8 / guest' });
site = (await call('/api/site')).data; assert.equal(site.barMenu[0].price, '$12'); assert.equal(site.foodMenu[0].price, '$8 / guest'); ok('menu items and prices publish');
await act('saveServices', { services: [...current.state.services.map((s, i) => i === 0 ? { ...s, price: 'From $500' } : s)] }); ok('service pricing saves');
const stale = await call('/api/admin', { cookie: admin, body: { action: 'saveContent', payload: { values: {} }, version: current.version - 1 } });
assert.equal(stale.status, 409); ok('stale admin edits are refused');

// Photo uploads.
const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a6d00000000049454e44ae426082', 'hex');
const form = new FormData(); form.append('file', new Blob([png], { type: 'image/png' }), 'a.png');
const up = await fetch(origin + '/api/admin/upload', { method: 'POST', headers: { Origin: origin, Cookie: admin }, body: form });
const upData = await up.json(); assert.equal(up.status, 200, JSON.stringify(upData));
const media = await fetch(origin + upData.path); assert.equal(media.headers.get('content-type'), 'image/png'); ok('photo uploads and serves');
const bad = new FormData(); bad.append('file', new Blob(['<svg/>'], { type: 'image/png' }), 'x.png');
assert.equal((await fetch(origin + '/api/admin/upload', { method: 'POST', headers: { Origin: origin, Cookie: admin }, body: bad })).status, 400); ok('non-images refused');
const anon = new FormData(); anon.append('file', new Blob([png]), 'a.png');
assert.equal((await fetch(origin + '/api/admin/upload', { method: 'POST', headers: { Origin: origin }, body: anon })).status, 401); ok('uploads need admin');
await act('saveContent', { values: { 'about.image': upData.path } }); ok('uploaded photo used on site');

// Clients.
await act('convertInquiry', { id: current.state.inquiries[0].id });
let client = current.state.clients[0];
assert.equal(client.guests, 40); assert.match(client.portalCode, /^[A-Z2-9]{8}$/); ok('booked inquiry becomes a client with an access code');
await act('saveClient', { ...client, total: 2000, deposit: 500, internalNotes: 'secret note', clientNotes: 'Arrive at 4' });
await act('recordPayment', { clientId: client.id, amount: 200, method: 'cash', note: '' });
client = current.state.clients[0];

// Client portal.
assert.equal((await call('/api/portal')).status, 401); ok('portal needs sign-in');
assert.equal((await call('/api/portal/login', { body: { email: client.email, code: 'WRONGCODE' } })).status, 401); ok('wrong code refused');
const portalLogin = await call('/api/portal/login', { body: { email: client.email.toUpperCase(), code: client.portalCode.toLowerCase() } });
assert.equal(portalLogin.status, 200); const portal = cookieFrom(portalLogin.response);
let view = (await call('/api/portal', { cookie: portal })).data;
assert.equal(view.client.guests, 40); assert.equal(view.balance, 1800); assert.equal(view.depositDue, 300); assert.equal(view.client.clientNotes, 'Arrive at 4');
assert.ok(!JSON.stringify(view).includes('secret note')); assert.ok(!JSON.stringify(view).includes(client.portalCode)); ok('client sees schedule, guests and balance — not private notes');

// Event changes are logged for the client.
const event = current.state.events.find((e) => e.id === client.eventId);
await act('updateEvent', { ...event, guests: 55, drinks: ['Lavender Spritz'], foods: [{ id: 'f1', menuItemId: null, name: 'Herb crostini', category: 'Appetizers', notes: '' }] });
view = (await call('/api/portal', { cookie: portal })).data;
assert.equal(view.client.guests, 55); assert.ok(view.plan.drinks.includes('Lavender Spritz'));
assert.ok(view.client.updates.some((u) => /Guest count changed from 40 to 55/.test(u.message))); assert.ok(view.client.updates.some((u) => /Herb crostini/.test(u.message))); ok('menu and guest changes show on the client page');

assert.equal((await call('/api/portal/pay', { cookie: portal, body: { kind: 'deposit' } })).status, 503); ok('card payment waits for Stripe keys');
assert.equal((await call('/api/stripe/webhook', { body: '{}', headers: { 'Stripe-Signature': 't=1,v1=00' } })).status, 400); ok('unsigned webhooks refused');

await act('resetPortalCode', { id: client.id });
assert.equal((await call('/api/portal', { cookie: portal })).status, 401); ok('new access code signs out old sessions');

// Website forms (spec Dec 8 2026): /api/submit stores submissions privately.
const submit = async (data, { origin: o = origin, files = [] } = {}) => {
  const form = new FormData(); form.set('data', JSON.stringify(data));
  for (const f of files) form.append('files', f);
  const response = await fetch(origin + '/api/submit', { method: 'POST', headers: { Origin: o }, body: form });
  return { status: response.status, data: await response.json() };
};
const inquiryForm = { kind: 'inquiry', name: 'Form Tester', email: 'form@example.test', eventType: 'Wedding', services: ['bartending'], 'bartending.tier': 'The North Collection', 'officiant.style': 'Modern', inquiryConsent: true };
assert.equal((await submit(inquiryForm, { origin: 'https://evil.example' })).status, 403); ok('cross-origin form refused');
assert.equal((await submit({ ...inquiryForm, inquiryConsent: false })).status, 400); ok('form needs acknowledgment');
assert.equal((await submit({ ...inquiryForm }, { files: [new File(['nope'], 'x.jpg', { type: 'image/jpeg' })] })).status, 400); ok('non-image upload refused');
const pdf = new File(['%PDF-1.4 synthetic'], 'ideas.pdf', { type: 'application/pdf' });
const firstForm = await submit(inquiryForm, { files: [pdf] });
assert.equal(firstForm.status, 200, JSON.stringify(firstForm.data)); assert.match(firstForm.data.ref, /^WR-[A-Z0-9]{8}$/); ok('inquiry form stored with reference');
assert.equal((await submit(inquiryForm, { files: [pdf] })).data.ref, firstForm.data.ref); ok('duplicate submission not stored twice');
assert.equal((await submit({ kind: 'newsletter', email: 'news@example.test' })).status, 400); ok('newsletter needs explicit opt-in');
site = (await call('/api/site')).data;
assert.equal(site.submissions, undefined); assert.doesNotMatch(JSON.stringify(site), /form@example\.test/); ok('public data has no submissions');
const stored = (await call('/api/admin', { cookie: admin })).data.state.submissions.find((s) => s.ref === firstForm.data.ref);
assert.equal(stored.answers['officiant.style'], undefined, 'deselected service answer kept'); assert.equal(stored.answers['bartending.tier'], 'The North Collection'); ok('deselected service answers dropped');
const [file] = stored.answers.attachments[0].split('|');
assert.equal((await call(`/api/admin/attachment/${file}`)).status, 401); assert.equal((await call(`/api/admin/attachment/${file}`, { cookie: admin })).status, 200); ok('attachments private to admin');
assert.equal((await call('/api/admin/submissions')).status, 401); assert.match((await call('/api/admin/submissions', { cookie: admin })).data, /Form Tester/); ok('CSV export needs admin');
const changedForm = await submit({ ...inquiryForm, phone: '555-0100' }, { files: [pdf] });
assert.equal(changedForm.status, 200, JSON.stringify(changedForm.data)); assert.match(changedForm.data.ref, /^WR-[A-Z0-9]{8}$/); assert.notEqual(changedForm.data.ref, firstForm.data.ref);
assert.ok((await call('/api/admin', { cookie: admin })).data.state.submissions.some((s) => s.ref === changedForm.data.ref && s.phone === '555-0100'));
ok('changed resubmission is stored, not treated as duplicate');
assert.equal((await submit({ ...inquiryForm, email: 'person@example.test?bcc=x%40example.test' })).status, 400); ok('email addresses with link syntax refused');
const apostrophe = await submit({ kind: 'newsletter', email: "o'connor@example.test", optIn: true });
assert.equal(apostrophe.status, 200, JSON.stringify(apostrophe.data)); ok('apostrophes allowed in email addresses');
const big = await fetch(origin + '/api/submit', { method: 'POST', duplex: 'half', headers: { Origin: origin, 'Content-Type': 'multipart/form-data; boundary=x' }, body: new ReadableStream({ start(c) { const chunk = new Uint8Array(1024 * 1024); for (let i = 0; i < 30; i++) c.enqueue(chunk); c.close(); } }) });
assert.equal(big.status, 413); ok('oversized streamed body refused');
current = (await call('/api/admin', { cookie: admin })).data;
await act('deleteSubmission', { id: stored.id });
assert.equal((await call(`/api/admin/attachment/${file}`, { cookie: admin })).status, 404); ok('deleting a submission removes its uploads');
for (const page of ['/about', '/services/mobile-bartending', '/faq', '/contact', '/gallery', '/events', '/partnerships']) assert.equal((await call(page)).status, 200, page);
assert.equal((await call('/no-such-page')).status, 404); ok('public pages render and missing pages return 404');

// Phase 2 CMS: rentals, events calendar + applications, partners, page wording.
const refresh = async () => { current = (await call('/api/admin', { cookie: admin })).data; };
await refresh();
await act('saveRental', { name: 'QA Brass Candlesticks', sku: 'QA-001', category: 'Lighting & candles', quantity: 12, image: '', published: true });
await act('saveRental', { name: 'QA Hidden Item', category: 'Other', quantity: 1, published: false });
let rentals = (await call('/rentals')).data;
assert.match(rentals, /QA Brass Candlesticks/); assert.doesNotMatch(rentals, /QA Hidden Item/); ok('published rentals show, hidden ones do not');
await act('saveRental', { name: 'Bad', category: 'Other', quantity: 1, image: 'https://evil.example/x.png' }, 400); ok('rental images must be site photos or uploads');
await act('saveCalendarEvent', { title: 'QA Holiday Market', date: future(30), startTime: '10:00', endTime: '16:00', venue: 'QA Hall', published: true, applicationsOpen: true, applicationTerms: 'Booth fee set per event.' });
await act('saveCalendarEvent', { title: 'QA Draft Market', date: future(31), published: false, applicationsOpen: true });
const market = current.state.calendar.find((e) => e.title === 'QA Holiday Market');
const draft = current.state.calendar.find((e) => e.title === 'QA Draft Market');
const eventsPage = (await call('/events')).data;
assert.match(eventsPage, /QA Holiday Market/); assert.doesNotMatch(eventsPage, /QA Draft Market/); ok('only published events are listed');
assert.match((await call(`/events/${market.id}`)).data, /Vendor Application/); assert.equal((await call(`/events/${draft.id}`)).status, 404); ok('event page shows application form; drafts are hidden');
const application = { kind: 'application', eventId: market.id, name: 'QA Maker', businessName: 'QA Goods', email: 'maker@example.test', product: 'Candles', agreeTerms: true, inquiryConsent: true };
assert.equal((await submit({ ...application, agreeTerms: false })).status, 400); ok('application needs event terms accepted');
assert.equal((await submit({ ...application, eventId: draft.id })).status, 400); ok('applications refused for unpublished events');
const applied = await submit(application);
assert.equal(applied.status, 200, JSON.stringify(applied.data));
await refresh();
assert.match(current.state.submissions.find((s) => s.ref === applied.data.ref).answers.eventTitle, /QA Holiday Market/); ok('application stored and linked to its event');
await act('savePartner', { name: 'QA Winery', section: 'Venue Partnerships', website: 'https://winery.example', approved: true });
await act('savePartner', { name: 'QA Pending Florist', section: 'Industry Professionals', approved: false });
await act('savePartner', { name: 'Bad', section: 'Venue Partnerships', website: 'javascript:alert(1)' }, 400);
const partnersPage = (await call('/partnerships')).data;
assert.match(partnersPage, /QA Winery/); assert.doesNotMatch(partnersPage, /QA Pending Florist/); ok('only approved partners listed; unsafe links refused');
const bar = current.state.siteCopy.services['mobile-bartending'];
assert.equal(bar, undefined);
const page = (await call('/services/mobile-bartending')).data;
assert.match(page, /Every celebration begins with a direction/);
await act('saveServiceCopy', { slug: 'mobile-bartending', copy: { tagline: 'QA tagline edit', intro: 'QA intro', heroImage: '/images/cocktails.webp', rowsTitle: 'QA Collections', rows: [{ label: 'QA Row', title: 'QA Title', body: 'Body', items: ['One'], image: '' }], extras: [], scope: ['Scope'], faqs: [{ q: 'QA question?', a: 'QA answer.' }], ctaTitle: 'QA CTA' } });
const edited = (await call('/services/mobile-bartending')).data;
assert.match(edited, /QA tagline edit/); assert.match(edited, /collection=The%20North%20Collection/); ok('service page wording edits go live; collection links stay stable');
await act('saveServiceCopy', { slug: 'mobile-bartending', copy: { tagline: '<script>x</script>', intro: 'x', heroImage: '/images/cocktails.webp', rowsTitle: 'x', rows: [{ label: 'x', title: 'x' }], faqs: [], ctaTitle: 'x' } }, 400); ok('HTML refused in page wording');
await act('resetServiceCopy', { slug: 'mobile-bartending' });
assert.match((await call('/services/mobile-bartending')).data, /Every celebration begins with a direction/); ok('restore original wording');
await act('saveFaqCopy', { groups: [{ category: 'QA Category', items: [{ q: 'QA faq?', a: 'Yes.' }] }] });
assert.match((await call('/faq')).data, /QA faq\?/); await act('resetFaqCopy', {}); ok('FAQ page edits and restore');
site = (await call('/api/site')).data;
for (const key of ['rentals', 'calendar', 'partners', 'siteCopy', 'submissions']) assert.equal(site[key], undefined, `public API leaks ${key}`);
ok('public site API unchanged');
console.log(`All ${step} site checks passed.`);
