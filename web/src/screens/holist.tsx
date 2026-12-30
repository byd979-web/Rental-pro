import type { CSSProperties } from 'react';

// «Квартиралар» уй ва хона плиткалари (8-босқич 14-қадам, 30.12). Сарлавҳа, «Қўшиш», форма, сонлар ва
// хона ёки коммунал ойнаси эски кодда қолади. Ҳолат, сумма ва ёзувлар эски ҳисобдан тайёр келади (hoListData).
// Тугмалар (data-ho) эски умумий босиш ишловчиси орқали ишлайди.

type Chip = { c: string; t: string };
type Room = { id: string; k: string; t: string; nx: string; aria: string; b: string };
type House = { id: string; lbl: string; util: Chip[]; tax: Chip; one: boolean; n: number; rooms: Room[] };
export type HolistD = { houses: House[] };

export function Holist(props: Record<string, unknown>) {
  const d = props.d as HolistD | undefined;
  if (!d) return null;
  return (
    <>
      {d.houses.map((h) => (
        <section className="ho" key={h.id}>
          <div className="ho-h">
            <b>{h.lbl}</b>
            <button type="button" className="ho-u" data-ho={'util|' + h.id}>
              {h.util.length
                ? h.util.map((u, i) => (
                    <span className={u.c} key={i}>
                      {u.t}
                    </span>
                  ))
                : 'Коммунал ›'}
              <span className={h.tax.c}>{h.tax.t}</span>
            </button>
          </div>
          <div className={'ho-r' + (h.one ? ' one' : '')} style={{ '--n': h.n } as CSSProperties}>
            {h.rooms.map((r) => (
              <button type="button" className={'rm ' + r.k} data-ho={'room|' + r.id} aria-label={r.aria} key={r.id}>
                <b>{r.b}</b>
                <small>{r.t}</small>
                {r.nx ? <small className="nx">{r.nx}</small> : null}
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
