// Давлат рақами рамкада (эски plateH билан бир хил кўриниш)
export function Plate({ p, cls = '' }: { p: string; cls?: string }) {
  const t = String(p || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (!t) return null;
  const c = t.replace(/\s/g, '');
  const m = c.match(/^(\d{2})(.+)$/);
  const reg = m ? m[1] : '';
  const r = m ? m[2] : c;
  const body = r.replace(/^(\D)(\d{3})(\D{2})$/, '$1 $2 $3').replace(/^(\d{3})(\D{3})$/, '$1 $2');
  return (
    <span className={'plate' + (cls ? ' ' + cls : '')} title={t}>
      {reg ? <b className="preg">{reg}</b> : null}
      <b className="pnum">{body}</b>
      <span className="pflag">
        <i></i>
        <small>UZ</small>
      </span>
    </span>
  );
}
