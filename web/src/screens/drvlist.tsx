// «Ҳайдовчилар» саҳифасидаги рўйхат. Маълумот эски коддан келади (drvRowsData), бу ер фақат чизади.
// Қаторни босиш эски илова каби data-drow орқали ишлайди.
import type { Pic } from './remind';

export type DrvRow = {
  id: string;
  name: string;
  on: boolean;
  left: boolean;
  debt: string;
  days?: string;
  black?: string | null;
  bal: string;
  hasR: boolean;
  score: { sc: number; stars: number } | null;
  sub: string;
  files: number;
  pic: Pic;
  ini: string;
};

function Av({ x }: { x: DrvRow }) {
  const p = x.pic;
  if (p && p.stk) return <img className="drv-av stk" src={p.src} alt="" data-zoom={p.zoom} />;
  return p ? <img className="drv-av" src={p.src} alt="" data-zoom={p.zoom||undefined} /> : <span className="drv-av drv-ini">{x.ini}</span>;
}

function Stars({ s }: { s: { sc: number; stars: number } }) {
  return (
    <>
      <span className="stars" title={s.sc + ' балл'}>
        {'★'.repeat(s.stars) + '☆'.repeat(5 - s.stars)}
      </span>
      {' '}
      <b className={s.sc >= 75 ? 'g' : s.sc >= 50 ? 'y' : 'r'}>{String(s.sc)}</b>
    </>
  );
}

function Row({ x }: { x: DrvRow }) {
  return (
    <div className={'row drv-row' + (x.left && x.debt ? ' drv-debt' : '')} data-drow={x.id} role="button" tabIndex={0}>
      <Av x={x} />
      <div>
        {x.name}
        {x.on ? (
          <>
            <br />
            <small className="g">🚗 Ҳозир минмоқда</small>
          </>
        ) : null}
        {x.debt ? (
          <>
            <br />
            <b className="r">{(x.left ? '⛔ Қарзини бермасдан кетган: ' : 'Қарзи: ') + x.debt + ' сўм' + (x.days ? ' · ' + x.days + ' кунлик' : '')}</b>
          </>
        ) : null}
        {x.black != null ? (
          <>
            <br />
            <b className="r">{'⛔ Қора рўйхат' + (x.black ? ': ' + x.black : '')}</b>
          </>
        ) : null}
        <br />
        <small>{x.sub}</small>
      </div>
      <div>
        {x.bal ? (
          <>
            <span className="g">{'баланс ' + x.bal}</span>
            {' · '}
          </>
        ) : null}
        {x.hasR ? (
          <>
            {x.score ? <Stars s={x.score} /> : null}
            {' · '}
          </>
        ) : null}
        {x.files + ' та файл'}
        <br />
        <small>
          <span className="drow-go">›</span>
        </small>
      </div>
    </div>
  );
}

export function DrvList(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as DrvRow[];
  return rows.length ? <>{rows.map((x) => <Row key={x.id} x={x} />)}</> : <p className="m">Ҳали ҳайдовчи қўшилмаган.</p>;
}
