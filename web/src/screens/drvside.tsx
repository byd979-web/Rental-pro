// Ҳайдовчи карточкасида расм ёнидаги қисм (25-иш, 28-иш, 30.12): рейтинг, қарзи ва неча кунлиги, ишончнома ва жавобгарликнинг ярим ой ёйи,
// жарималар сони ва энг яқин муддати (ҳар бири босилса ойна пастдан чиқади: drvsheet.tsx, finesheet.tsx).
// Ҳисоб эски кодда (dhData) тайёр бўлиб келади, бу ер фақат чизади. Босишлар эски умумий ишловчи орқали ишлайди.

import { FinePill, type Pill } from './finesheet';

type Moon = { go: string; open: boolean; c: string; a: string; l: string; b: string; u: boolean; ar: string };
export type DrvSideD = {
  rate: { go: string; open: boolean; st: string; b: string } | null;
  debt: { go: string; open: boolean; b: string; c: string; t: string };
  pm: { go: string; open: boolean };
  full: { go: string; open: boolean };
  moons: Moon[];
  fine: Pill | null;
};

const ARC = 'M8 40a32 32 0 0 1 64 0';

export function DrvSide(props: Record<string, unknown>) {
  const d = props.d as DrvSideD | undefined;
  if (!d) return null;
  return (
    <>
      <div className="dh-ms">
        {d.rate ? (
          <button type="button" className="dh-box dh-rt" data-fsh={d.rate.go} aria-expanded={d.rate.open}>
            <span className="stars" aria-hidden="true">
              {d.rate.st}
            </span>
            <b>{d.rate.b}</b>
          </button>
        ) : (
          <div className="dh-box dh-rt">
            <b>Рейтинг</b>
            <small>ҳали йўқ</small>
          </div>
        )}
        <button type="button" className={'dh-box dh-qz ' + d.debt.c} data-fsh={d.debt.go} aria-expanded={d.debt.open}>
          <b>{d.debt.b}</b>
          <small>{d.debt.t}</small>
        </button>
      </div>
      <div className="dh-ms">
        {d.moons.map((m) => (
          <button type="button" className={'dh-box dh-mn ' + m.c} data-fsh={m.go} aria-expanded={m.open} aria-label={m.a} key={m.l}>
            <svg viewBox="0 0 80 44" aria-hidden="true">
              <path d={ARC} className="dh-tr" />
              {m.ar ? <path d={ARC} className="dh-ar" strokeDasharray={m.ar} /> : null}
            </svg>
            <b>{m.b}</b>
            {m.u ? <i>кун</i> : null}
            <small>{m.l}</small>
          </button>
        ))}
      </div>
      {d.fine ? (
        <FinePill p={d.fine} className="dh-box r dh-fine" />
      ) : (
        <div className="dh-box g dh-ok">
          <b>✅ Жарима йўқ</b>
        </div>
      )}
      {/* 29-иш: «Тўлиқ маълумот» расмнинг бурчагидаги белгида */}
      <button type="button" className="dh-i" data-fsh={d.full.go} aria-expanded={d.full.open} aria-label="Тўлиқ маълумот">
        ℹ️
      </button>
    </>
  );
}
