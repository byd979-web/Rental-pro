// Жарималар ойнаси (26-иш, 30.12): машина ва ҳайдовчи карточкасидаги жарима белгиси босилса, пастдан чиқади.
// Ҳар бир жарима алоҳида, биттаси босилса «Ким тўлади?». Ҳисоб эски кодда (fsData, fsPill), бу ер фақат чизади.
// Босишлар (data-fsh, data-fsq, data-fsx, data-fone) эски умумий ишловчи орқали ишлайди.

import {FinePayment,FineIncident,type FinePayData,type FineIncidentData} from "./fineforms";

export type Pill = { go: string; t: string; end: number; left: string; open: boolean };
type Row = { k: string; on: boolean; chk: boolean; own: string; form: string; pay: string; pct: string; end: number; left: string; w: number; s: string; kind?:string; lawRef?:string; urgent?:boolean; payment?:FinePayData; incident?:FineIncidentData };
// Биз тўлаб берган, ҳайдовчи ҳали қайтармаган жарима (29-иш): тугмалари ҳамма жойдаги билан бир хил (h)
type Owe = { k: string; b: string; s: string; h: string };
export type FineSheetD = { t: string; sum: string; rows: Row[]; owes: Owe[] };

// Қолган вақт: сонини эски код ўзи янгилаб туради (data-fend)
function Left({ end, left }: { end: number; left: string }) {
  if (!end) return <em>{left || 'чегирма ўтган'}</em>;
  return (
    <em>
      {'⏱ '}
      <span data-fs="1" data-fend={end}>
        {left}
      </span>
    </em>
  );
}

// Карточкадаги кичик белги: нечта жарима ва энг яқин муддат
export function FinePill({ p, className }: { p: Pill; className: string }) {
  return (
    <button type="button" className={className} data-fsh={p.go} aria-expanded={p.open}>
      <b>{p.t}</b>
      <Left end={p.end} left={p.left} />
    </button>
  );
}

// Сумма ёки санани аниқлаш керак бўлса, ҳамма жой учун битта турган тасдиқ формаси (form) чиқади
function Pay({ r }: { r: Row }) {
  if (r.payment) return <div className="fs-pay"><FinePayment d={r.payment}/></div>;
  if (r.form) return <div className="fs-pay" dangerouslySetInnerHTML={{ __html: r.form }} />;
  if (!r.on) return null;
  return (
    <div className="fs-pay">
      <b>Ким тўлади?</b>
      {r.chk ? (
        <button type="button" data-p="fines">
          Аввал ҳайдовчини тасдиқланг ›
        </button>
      ) : (
        <>
          <button type="button" className="p" data-fone={'owner|' + r.k}>
            💳 Муҳаммадали тўлади
          </button>
          <button type="button" data-fone={'driver|' + r.k}>
            👤 Ҳайдовчи ўзи тўлади
          </button>
          <button type="button" className="fn-s" data-fpay={'sel|' + r.k}>
            ✏️ Бошқа сумма ёки сана
          </button>
          <small>{r.own}</small>
        </>
      )}
    </div>
  );
}

export function FineSheet(props: Record<string, unknown>) {
  const d = props.d as FineSheetD | undefined;
  if (!d) return null;
  return (
    <>
      <button type="button" className="cxs-bg" data-fsx="1" aria-label="Ёпиш"></button>
      <div className="cxs-p" role="dialog" aria-label="Жарималар">
        <div className="cxs-t">
          <b>
            {d.t}
            <small>{d.sum}</small>
          </b>
          <button type="button" data-fsx="1" aria-label="Ёпиш">
            ✕
          </button>
        </div>
        <div className="cxs-b">
          {d.rows.map((r) => (
            <div className="fs-r" key={r.k}>
              <button type="button" className="fs-b" data-fsq={r.k} aria-expanded={r.on || !!r.form}>
                {r.kind?<span className="rp-cv-finekind"><b>{r.kind}</b>{r.urgent?<em>Шошилинч</em>:null}</span>:null}
                {r.lawRef?<span className="rp-fine-law-ref">{r.lawRef}</span>:null}
                <span className="fs-1">
                  <strong>{r.pay}</strong>
                  <span className="fs-pc">{r.pct}</span>
                  <Left end={r.end} left={r.left} />
                </span>
                {r.end ? (
                  <span className="fs-w">
                    <i style={{ width: r.w + '%' }}></i>
                  </span>
                ) : null}
                <small>
                  {r.s}
                  <u>{r.on || r.form ? 'ёпиш' : 'тўланди ›'}</u>
                </small>
              </button>
              {r.on&&r.incident?<FineIncident d={r.incident}/>:null}
              <Pay r={r} />
            </div>
          ))}
          {d.owes.length ? <h3>Сиз тўлаган, ҳали қайтармаган</h3> : null}
          {d.owes.map((o) => (
            <div className="fs-r fs-o" key={o.k}>
              <div className="ds-1">
                <b>Қарзи</b>
                <strong className="r">{o.b}</strong>
              </div>
              <small>{o.s}</small>
              <div className="fs-pay" dangerouslySetInnerHTML={{ __html: o.h }} />
            </div>
          ))}
          <button type="button" className="fs-go" data-p="fines">
            Жарималар бўлими ›
          </button>
        </div>
      </div>
    </>
  );
}
