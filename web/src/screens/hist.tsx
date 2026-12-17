// Машина карточкасидаги «📜 Тарих» ёзувлари (ДТП, таъмир, шина ва ҳоказо).
// Маълумот эски коддан келади (histData), бу ер фақат чизади. Кўриниши эски histRow билан бир хил.
type H = { id: string; type: string; dtp: boolean; sub: string; som: string; usd: string; note: string; photos: string[]; armed: boolean };

function Up({ link }: { link: string }) {
  return (
    <>
      <label className="up sm">
        Расм қўшиш
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple data-up={link} data-kind="Расм" hidden />
      </label>
      <label className="up sm">
        📷 Камера
        <input type="file" accept="image/*" capture="environment" data-up={link} data-kind="Расм" hidden />
      </label>
    </>
  );
}

export function Hist(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as H[];
  if (!rows.length) return <p className="m">Ҳали ёзув йўқ. ДТП, таъмир, шина ва бошқаларни ёзиб боринг.</p>;
  return (
    <>
      {rows.map((h) => (
        <div className="hist" key={h.id}>
          <div className="row">
            <div>
              <b className={h.dtp ? 'r' : ''}>{h.type}</b>
              <br />
              <small>{h.sub}</small>
            </div>
            <div>
              {h.som ? (
                <span className="r">
                  {'−' + h.som + ' сўм'}
                  {h.usd ? (
                    <>
                      {' '}
                      <small className="usd">{'$ ' + h.usd}</small>
                    </>
                  ) : null}
                </span>
              ) : null}
            </div>
          </div>
          {h.note ? <p>{h.note}</p> : null}
          {h.photos.length ? (
            <div className="gal">
              {h.photos.map((src, i) => (
                <a key={i} href={src} target="_blank" rel="noopener">
                  <img src={src} alt="" loading="lazy" />
                </a>
              ))}
            </div>
          ) : null}
          <div className="carbtn">
            <Up link={'h:' + h.id} />
            <button data-t="history" data-void={h.id}>
              {h.armed ? 'Тасдиқлайсизми?' : 'Ўчириш'}
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
