// Машина карточкасидаги «🛰 GPS» бўлими: юқоридаги қисқа сатр (part='sum') ва ичидаги қаторлар ва тугмалар (part='body').
// Маълумот эски коддан келади (gpsData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
import type { ReactNode } from 'react';

type Loc = { href: string; time: string; spd: string; lat: string; lon: string; address?:string } | null;
type G = { part: string; id: string; sum: string; loc: Loc; km: string; compact?:boolean; today?:string; yesterday?:string; last: { n: number; tot: string; list: string } | null };

function Row({ a, b, c, d }: { a: ReactNode; b: ReactNode; c: string; d: string }) {
  return (
    <div className="row">
      <div>
        {a}
        <br />
        <small>{b}</small>
      </div>
      <div>
        {c}
        <br />
        <small>{d}</small>
      </div>
    </div>
  );
}

export function Gps(props: Record<string, unknown>) {
  const x = props as unknown as G;
  if (x.part === 'sum') return <small>{x.sum + ' · батафсил учун босинг'}</small>;
  return (
    <>
      {x.loc ? (
        <>
          <Row
            a={x.compact?<span data-cv-address={x.id}>{x.loc.address||"Охирги маълум GPS нуқтаси"}</span>:"Жойлашуви"}
            b={
              <a href={x.loc.href} target="_blank" rel="noopener">
                Яндекс картада очиш
              </a>
            }
            c={x.loc.time}
            d={x.loc.spd}
          />
          <Row a="Координата" b="" c={x.loc.lat + ', ' + x.loc.lon} d="" />
        </>
      ) : (
        <p className="m">GPS маълумоти ҳали олинмаган.</p>
      )}
      {x.compact?<div className="rp-cv-gps-stats"><div><small>Бугун</small><b>{x.today||"—"}{x.today?" км":""}</b></div><div><small>Кеча</small><b>{x.yesterday||"—"}{x.yesterday?" км":""}</b></div></div>:null}
      {x.km ? <Row a="Умумий пробег" b="" c={x.km + ' км'} d="" /> : null}
      {x.last ? <Row a={'Сўнгги ' + x.last.n + ' кун пробеги'} b="" c={x.last.tot + ' км'} d={x.last.list} /> : null}
      <p>
        {x.loc ? (
          <>
            <button type="button" data-groute={x.id}>
              🛣 Бугунги йўл
            </button>{' '}
          </>
        ) : null}
        <button type="button" data-gps="1">
          🛰 GPS дан янгилаш
        </button>
      </p>
    </>
  );
}
