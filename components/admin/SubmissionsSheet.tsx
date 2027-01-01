"use client";
import { Fragment, useState } from "react";
import { ArrowDownToLine, Trash2 } from "lucide-react";
import { SUBMISSION_STATUSES, type DemoState, type Submission, type SubmissionStatus } from "@/lib/demo-types";
import { dateLabel } from "./format";

const KIND_LABEL: Record<Submission["kind"], string> = { inquiry: "Inquiry", partnership: "Partnership", vendor: "Vendor interest", application: "Vendor application", newsletter: "Email signup" };
const SERVICE_LABEL: Record<string, string> = { bartending: "Mobile Bartending", coordination: "Wedding & Event Coordination", "private-corporate": "Private & Corporate Events", officiant: "Wedding Officiant Services", decor: "Décor, Styling & Event Rentals", markets: "Markets & Community Events", unsure: "Not sure yet" };

/** Website form submissions (spec Dec 8 2026): status pipeline, full answers, private attachments and CSV export. */
export function SubmissionsSheet({ state, mutate, busy, onNotice }: { state: DemoState; mutate: (action: string, payload: unknown) => Promise<DemoState>; busy: boolean; onNotice: (m: string) => void }) {
  const [filter, setFilter] = useState<"all" | Submission["kind"]>("all");
  const [openId, setOpenId] = useState("");
  const [error, setError] = useState("");
  const list = state.submissions.filter((s) => filter === "all" || s.kind === filter);
  const run = async (action: string, payload: unknown, done: string) => {
    setError("");
    try { await mutate(action, payload); onNotice(done); } catch (e) { setError(e instanceof Error ? e.message : "Could not save"); }
  };
  return <section>
    <div className="workspace-header" style={{ marginBottom: 16 }}>
      <div><h1>Website submissions</h1><p>Inquiries, partnership requests, vendor interest and email signups from the website. An inquiry is not a reservation.</p></div>
      <a className="button secondary" href="/api/admin/submissions" download><ArrowDownToLine size={14} aria-hidden="true" /> Export CSV</a>
    </div>
    {error && <div className="form-error" role="alert">{error}</div>}
    <div className="filter-tabs" role="group" aria-label="Filter by form">
      {(["all", "inquiry", "partnership", "vendor", "application", "newsletter"] as const).map((k) => <button key={k} className={filter === k ? "active" : ""} aria-pressed={filter === k} onClick={() => setFilter(k)}>{k === "all" ? "All" : KIND_LABEL[k]} ({k === "all" ? state.submissions.length : state.submissions.filter((s) => s.kind === k).length})</button>)}
    </div>
    {!list.length ? <p className="muted">No submissions yet.</p> : <div className="table-wrap"><table>
      <thead><tr><th>Received</th><th>Form</th><th>Name</th><th>Services</th><th>Status</th><th>Email sent</th><th></th></tr></thead>
      <tbody>{list.map((s) => <Fragment key={s.id}>
        <tr>
          <td>{dateLabel(s.createdAt.slice(0, 10))}<small>{s.ref}</small></td>
          <td>{KIND_LABEL[s.kind]}</td>
          <td><strong>{s.name || "—"}</strong><small><a href={`mailto:${encodeURIComponent(s.email)}`}>{s.email}</a>{s.phone ? ` · ${s.phone}` : ""}</small></td>
          <td>{s.services.map((k) => SERVICE_LABEL[k] ?? k).join(", ") || "—"}</td>
          <td><select aria-label={`Status for ${s.ref}`} value={s.status} disabled={busy} onChange={(e) => void run("updateSubmission", { id: s.id, status: e.target.value as SubmissionStatus }, "Status updated")}>{SUBMISSION_STATUSES.map((o) => <option key={o}>{o}</option>)}</select></td>
          <td>{s.emailedAt ? "Yes" : "No"}</td>
          <td><button className="button secondary" aria-expanded={openId === s.id} onClick={() => setOpenId(openId === s.id ? "" : s.id)}>{openId === s.id ? "Hide" : "Details"}</button></td>
        </tr>
        {openId === s.id && <tr><td colSpan={7}>
          <dl style={{ display: "grid", gridTemplateColumns: "minmax(140px,220px) 1fr", gap: "6px 16px", margin: 0 }}>
            {Object.entries(s.answers).filter(([k]) => k !== "attachments").map(([k, v]) => <Fragment key={k}><dt className="muted">{k}</dt><dd style={{ margin: 0, whiteSpace: "pre-wrap" }}>{Array.isArray(v) ? v.join(", ") : v}</dd></Fragment>)}
            <dt className="muted">Contact consent</dt><dd style={{ margin: 0 }}>{s.inquiryConsent ? "Yes" : "No"}</dd>
            <dt className="muted">Marketing opt-in</dt><dd style={{ margin: 0 }}>{s.marketingConsent ? "Yes" : "No"}</dd>
            {Array.isArray(s.answers.attachments) && <><dt className="muted">Attachments</dt><dd style={{ margin: 0 }}>{(s.answers.attachments as string[]).map((a) => { const [file, original] = a.split("|"); return <a key={file} className="text-link" style={{ marginRight: 12 }} href={`/api/admin/attachment/${file}`} target="_blank" rel="noopener">{original || file}</a>; })}</dd></>}
          </dl>
          <div className="form-actions"><button className="button danger" disabled={busy} onClick={() => { if (confirm(`Delete ${s.ref}? This can't be undone.`)) void run("deleteSubmission", { id: s.id }, "Submission deleted"); }}><Trash2 size={14} aria-hidden="true" /> Delete</button></div>
        </td></tr>}
      </Fragment>)}</tbody>
    </table></div>}
  </section>;
}
