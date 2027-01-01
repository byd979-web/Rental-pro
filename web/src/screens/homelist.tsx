// «🚗 Ижарадаги объектлар» рўйхати (бош саҳифадаги бўлим тугмасидан очилади).
// Маълумот эски коддан келади (hmListData), бу ер фақат чизади. Кўриниши эски homeTop({only:'list'}) билан бир хил.
type Chip = { c: string; t: string };
type It = { vid: string; cid: string; ini: string; pu: boolean; name: string; sub: string; chips: Chip[]; pic: string; ph: string };

export function HomeList(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as It[];
  return (
    <>
    {props.page===true ? <h1>🚗 Ижарадаги объектлар</h1> : null}
    <div className="hm-list">
      {items.length ? (
        items.map((x, i) => (
          <button key={i} type="button" className="hm-it" data-vopen={x.vid || undefined} data-hopen={x.cid || undefined}>
            <span className={'hm-av' + (x.pu ? ' pu' : '')}>{x.ini}</span>
            <span className="hm-tx">
              <b>{x.name}</b>
              <small>{x.sub}</small>
              <span className="hm-chips">
                {x.chips.map((c, j) => (
                  <span key={j} className={'hm-chip' + (c.c ? ' ' + c.c : '')}>
                    {c.t}
                  </span>
                ))}
              </span>
            </span>
            <span className="hm-rt">
              <span className="hm-bd">● Ижарада</span>
              {x.pic ? <img src={x.pic} alt="" className="hm-pic" /> : <span className="hm-pic hm-ph">{x.ph}</span>}
            </span>
          </button>
        ))
      ) : (
        <p className="m">Ҳозир ижарада объект йўқ.</p>
      )}
    </div>
    </>
  );
}
