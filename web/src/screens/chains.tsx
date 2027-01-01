// Ижаралар тарихи қаторлари (ким, қайси машина, қачондан, неча кун): машина карточкаси, ҳайдовчи карточкаси ва «Ижаралар» рўйхати.
// Маълумот эски коддан келади (chainData), бу ер фақат чизади. Кўриниши эски chainRow билан бир хил.
type Av = { src: string; stk: boolean; zoom: string } | null;
type C = {
  key: string; vimg: string | null; vstk?:boolean; vzoom?:string; drv: { id: string; av: Av; ini: string } | null; tenant: string;
  pre: string; from: string; open: boolean; e: string; days: number; daily: string;
};

export function Chains(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as C[];
  const withV = !!props.withV;
  if (!rows.length) return props.empty ? <p className="m">{String(props.empty)}</p> : null;
  return (
    <>
      {rows.map((c) => (
        <div className={withV ? 'row dch-row' : 'row'} key={c.key}>
          {withV ? c.vimg ? <img className={'dch-v'+(c.vstk?' stk':'')} src={c.vimg} alt="" data-zoom={c.vzoom||undefined} /> : <span className="dch-v vimg-ph">🚗</span> : null}
          <div>
            {c.drv ? (
              <>
                {c.drv.av ? (
                  c.drv.av.stk ? (
                    <img className="lst-dav stk" src={c.drv.av.src} alt="" data-zoom={c.drv.av.zoom} />
                  ) : (
                    <img className="lst-dav" src={c.drv.av.src} alt="" data-zoom={c.drv.av.zoom||undefined} />
                  )
                ) : (
                  <span className="lst-dav drv-ini">{c.drv.ini}</span>
                )}
                <button type="button" data-dopen={c.drv.id}>
                  {c.tenant}
                </button>
              </>
            ) : (
              c.tenant
            )}
            <br />
            <small>
              {c.pre + c.from + ' → '}
              {c.open ? <b className="y">ҳозир минмоқда</b> : c.e}
            </small>
          </div>
          <div>
            <b>{c.days + ' кун'}</b>
            {c.daily ? ' · кунига ' + c.daily : null}
            <br />
            <small></small>
          </div>
        </div>
      ))}
    </>
  );
}
