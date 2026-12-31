// «Назорат маркази» гуруҳлари (8-босқич 19-қадам, 31.12). Сарлавҳа, ёрлиқлар, «Тури» танлови ва пастки тугмалар эски кодда қолади.
// Матн ва рақамлар эски ҳисобдан тайёр келади (ncListD). Ҳар бир тугма (очиш, «Бажарилди», «Эртага», «Қарз тўланди»)
// эски умумий босиш ишловчиси орқали ишлайди. «Бажарилди» биринчи босишда «Тасдиқлайсизми?» деб сўрайди. Бу ер ҳеч нарса сақламайди.
import { Fragment } from 'react';

type Row = {
  an: string;
  av: string;
  title: string;
  who: string;
  badge: string;
  tel: string;
  fowe: string;
  task: string;
  arm: boolean;
  tom: boolean;
};
type Group = { k: string; head: string; fold: boolean; rows: Row[] };
export type NclistD = { groups: Group[] };

function Entry({ k, r }: { k: string; r: Row }) {
  const open: Record<string, string> = r.an ? { ['data-' + r.an]: r.av } : {};
  return (
    <div className={'nc-entry nc-' + k}>
      <button type="button" className="ow-btn nc-row" {...open}>
        <span>
          <b>{r.title}</b>
          <small>{r.who}</small>
        </span>
        <em>{r.badge}</em>
        <span>›</span>
      </button>
      {r.tel ? (
        <a className="nc-call" href={'tel:+' + r.tel}>
          Қўнғироқ қилиш
        </a>
      ) : null}
      {r.fowe ? (
        <button type="button" className="ow-btn " data-fone={'back|' + r.fowe}>
          ✅ Қарз тўланди
        </button>
      ) : null}
      {r.task ? (
        <button type="button" className="ow-btn " data-t="tasks" data-void={r.task}>
          {r.arm ? 'Тасдиқлайсизми?' : 'Бажарилди'}
        </button>
      ) : null}
      {r.task && r.tom ? (
        <button type="button" className="ow-btn " data-nc-tomorrow={r.task}>
          Эртага
        </button>
      ) : null}
    </div>
  );
}

export function Nclist(props: Record<string, unknown>) {
  const d = props.d as NclistD | undefined;
  if (!d) return null;
  if (!d.groups.length) return <p className="m">Бу гуруҳда эслатма йўқ.</p>;
  return (
    <>
      {d.groups.map((g) => {
        const rows = g.rows.map((r, i) => <Entry key={i} k={g.k} r={r} />);
        return g.fold ? (
          <details key={g.k}>
            <summary>{g.head}</summary>
            {rows}
          </details>
        ) : (
          <Fragment key={g.k}>
            <h2>{g.head}</h2>
            {rows}
          </Fragment>
        );
      })}
    </>
  );
}
