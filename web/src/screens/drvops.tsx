// Ҳайдовчи карточкаси: тўловлар аввалгидек; минган давридаги харажатлар фақат «Тўлиқ маълумот» ичида.
// Ҳисоб мавжуд drvOps маълумотидан. Сана, машина ва пул ёзувлари ўзгартирилмайди.
import { Mini, type MiniD } from './mini';

type R = { id?: string; t?: string; a: string; b: string; amt: string; car?:string; plate?:string; note?:string; method?:string; period?:string };
type Group = { key: string; label: string; total:string; count:string };
type P = { kind: 'p' | 'x'; title: string; rows: R[]; groups?:Group[]; total?:string; count?:string };

function ExpenseBox({d,mini}:{d:P;mini:MiniD}){
  return <details className="c drve-wrap" data-noplate="1">
    <summary className="drve-head"><span className="drve-ic" aria-hidden="true">🧾</span><div className="drve-label"><h2><Mini m={mini}/>{d.title}</h2><small>{d.count+' · босинг'}</small></div><strong className="drve-total">{d.total}<small>сўм</small></strong><span className="drve-arrow" aria-hidden="true">⌄</span></summary>
    <div className="drve-content"><div className="drve-summary"><span><small>Танланган давр харажати</small><strong className="drve-selected">{d.total+' сўм'}</strong></span><b className="drve-count">{d.count}</b></div>
      <div className="drve-chips" role="group" aria-label="Ижара даври">{(d.groups||[]).map(x=><button key={x.key} type="button" data-drve-set={x.key} data-drve-total={x.total} data-drve-count={x.count} aria-pressed={x.key==='all'} className={'drve-chip'+(x.key==='all'?' on':'')}>{x.label}</button>)}</div>
      <div className="drve-list">{d.rows.map((x,i)=><details className="drve-row" data-drve-period={x.period} data-drve-id={x.id} key={x.id||i}><summary><span className="drve-rowic" aria-hidden="true">🧾</span><span className="drve-rowtxt"><b>{x.t}</b><small>{x.a+' · '+x.car}</small></span><strong className="drve-amt">{'−'+x.amt}</strong><span className="drve-smallarrow" aria-hidden="true">›</span></summary><div className="drve-detail"><div><b>Машина:</b>{' '+(x.plate||x.car)}</div><div><b>Изоҳ:</b>{' '+(x.note||'—')}</div><div><b>Тўлов усули:</b>{' '+(x.method||'—')}</div><div><b>Сумма:</b>{' '+x.amt+' сўм'}</div></div></details>)}<p className="m drve-empty" hidden={d.rows.length>0}>Харажат йўқ.</p></div><p className="m drve-note">Фақат минган давридаги харажатлар. Бу ҳайдовчининг қарзи эмас.</p>
    </div>
  </details>;
}

export function DrvOps(props: Record<string, unknown>) {
  const d = props.d as P;
  if (!d) return null;
  const mini=props.mini as MiniD;
  if(d.kind==='x')return <ExpenseBox d={d} mini={mini}/>;
  return (
    <section className="c">
      <h2>
        <Mini m={mini} />
        {d.title}
      </h2>
      {d.rows.length ? (
        d.rows.map((x, i) => (
          <div className="row" key={i}>
            <div>
              {x.a}
              <br />
              <small>{x.b}</small>
            </div>
            <div>
              <b className="g">{'+' + x.amt}</b>
              <br />
              <small></small>
            </div>
          </div>
        ))
      ) : (
        <p className="m">Тўлов йўқ.</p>
      )}
    </section>
  );
}
