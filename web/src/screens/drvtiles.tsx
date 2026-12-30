// Ҳайдовчи карточкасидаги ҳамма тугма (29-иш, 31.12): пул олиш, қўнғироқ, Telegram, ҳужжат муддатлари ва бўлимлар.
// Бўлим босилса ойнаси пастдан чиқади (data-fsh, drvsheet.tsx), қўнғироқ ва Telegram дарров очилади.
// Ҳисоб эски кодда (dtData) тайёр бўлиб келади, бу ер фақат чизади.

type Ring = { ic: string; l: string; c: string; ar: string; b: string; s: string };
type Tile = { k: string; go: string; ic: string; l: string; s: string; n: number; w: string; open: boolean };
export type DrvTilesD = { pay: string; tel: string; tg: string; rings: Ring[]; tiles: Tile[] };

function RingBtn({ r, id }: { r: Ring; id: string }) {
  return (
    <button type="button" className={'k1c k1ring ' + r.c} data-edit={'drivers:' + id}>
      <span className="k1rw">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="19" className="k1tr" />
          <circle cx="24" cy="24" r="19" className="k1v" strokeDasharray={r.ar} transform="rotate(-90 24 24)" />
        </svg>
        <i>{r.ic}</i>
      </span>
      <span className="k1rt">
        <b>{r.b}</b>
        <small>{r.s}</small>
      </span>
    </button>
  );
}

function TileBtn({ t }: { t: Tile }) {
  return (
    <button type="button" className={'dt-t dt-' + t.k + (t.w ? ' ' + t.w : '')} data-fsh={t.go} aria-expanded={t.open}>
      {t.n > 0 ? <span className="sec-n">{String(t.n)}</span> : null}
      <span className="dt-i">{t.ic}</span>
      <b>{t.l}</b>
      <small>{t.s}</small>
    </button>
  );
}

export function DrvTiles(props: Record<string, unknown>) {
  const d = props.d as DrvTilesD | undefined;
  const id = String(props.id || '');
  if (!d) return null;
  return (
    <>
      <div className="cv-acts k1da">
        {d.pay ? (
          <button type="button" className="cv-a hm-gr" data-goform={'vehicles:carpay:' + d.pay}>
            💵 Пул олиш
          </button>
        ) : null}
        {d.tel ? (
          <a className="cv-a k1tel" href={d.tel}>
            📞 Қўнғироқ
          </a>
        ) : null}
        {d.tg ? (
          <a className="cv-a k1tg" href={d.tg} target="_blank" rel="noopener">
            ✈️ Telegram
          </a>
        ) : null}
      </div>
      <div className="k1d">
        {d.rings.map((r) => (
          <RingBtn r={r} id={id} key={r.l} />
        ))}
      </div>
      <div className="dt-g">
        {d.tiles.map((t) => (
          <TileBtn t={t} key={t.k} />
        ))}
      </div>
    </>
  );
}
