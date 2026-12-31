// A8 quick add menu: presentation only. Reuse the existing delegated navigation.
// No form submission, payment calculation, or storage logic here.
type Action = { kind: 'form' | 'page'; target: string; path: string; title: string; subtitle: string };
export type AddPageD = { rows: Action[] };
export function AddPage(props: Record<string, unknown>) {
  const d = props.d as AddPageD | undefined;
  if (!d) return null;
  return <div className="ow bh bh-d">
    <h1>Нима қўшамиз?</h1>
    {d.rows.map(r => (
      <button key={r.target} type="button" className="bh-ad" {...(r.kind==='form'?{'data-goform':r.target}:{'data-p':r.target})}>
        <i><svg className="bh-i" viewBox="0 0 24 24" aria-hidden="true"><path d={r.path}/></svg></i>
        <span><b>{r.title}</b><small>{r.subtitle}</small></span>
        <svg className="bh-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
      </button>
    ))}
  </div>;
}
