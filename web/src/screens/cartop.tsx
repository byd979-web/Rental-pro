// Машина карточкасининг юқори қисми: расм, ҳолат, ҳайдовчи, ном, рақам, пробег ва «Кунига» плиткаси.
// Маълумот эски коддан келади (cvTopData), бу ер фақат чизади. Кўриниши эски carTop билан бир хил.
import { Plate } from './plate';

type Av = { src: string; stk: boolean; zoom: string } | null;
type Drv = { id: string; av: Av; ini: string; name: string } | null;
type Odo = { id: string; km: string; buy: string; gps: string; ltd: string; y: string } | null;
type Tile = { cl: string; ic: string; l: string; val: string; lkm: string; gk: string; gv: string };
type CT = {
  st: string; on: boolean; img: string; imgStk?: boolean; imgZoom?: string; rented: boolean; drv: Drv; tenantIni: string; tenant: string; since: string;
  sw: { bg: string; title: string } | null; title: string; plate: string; owner: string; odo: Odo;
  extra: string; last: string; chips: { cls: string; t: string; fine?: string; on?: boolean; end?: number; cd?: string }[]; fines?: string; fq?: string; tiles: Tile[];
};

function Small({ t }: { t: string }) {
  return t ? (
    <>
      <br />
      <small>{t}</small>
    </>
  ) : null;
}

export function CarTop(props: Record<string, unknown>) {
  const x = props as unknown as CT;
  const d = x.drv;
  return (
    <>
      <section className={'cv-hero' + (x.fines ? ' rp-fine-open' : '')}>
        <span className={'cv-st ' + (x.on ? 'on' : '')}>{'● ' + x.st}</span>
        <div className="cv-pair">
          {x.img ? <img className={x.imgStk ? 'cv-img stk' : 'cv-img'} src={x.img} alt="" data-zoom={x.imgZoom || undefined} /> : <div className="cv-img cv-ph">🚗</div>}
          <div className="cv-drv">
            {x.rented ? (
              <>
                {d ? (
                  <button type="button" className="cv-dbtn" data-dopen={d.id}>
                    {d.av ? (
                      d.av.stk ? (
                        <img className="cv-dav stk" src={d.av.src} alt="" data-zoom={d.av.zoom} />
                      ) : (
                        <img className="cv-dav" src={d.av.src} alt="" />
                      )
                    ) : (
                      <span className="cv-dav drv-ini">{d.ini}</span>
                    )}
                  </button>
                ) : (
                  <span className="cv-dav drv-ini">{x.tenantIni}</span>
                )}
                {d ? (
                  <button type="button" className="cv-dbtn cv-dname" data-dopen={d.id}>
                    {d.name}
                  </button>
                ) : (
                  <b>{x.tenant || '—'}</b>
                )}
                <small>{'Ҳайдовчи · ' + x.since + ' дан'}</small>
              </>
            ) : (
              <>
                <span className="cv-dav cv-free">—</span>
                <b>Бўш</b>
                <small>Ҳозир ҳайдовчи йўқ</small>
              </>
            )}
          </div>
        </div>
        <h1>
          {x.title}
        </h1>
        <Plate p={x.plate} />
        <div className="cv-meta">
          {x.owner ? (
            <p className="own">
              {'👤 Эгаси: '}
              <b>{x.owner}</b>
            </p>
          ) : null}
          {x.odo ? (
            <p className="odo">
              <b>
                {'🛣 Умумий пробег: '}
                <span data-lkm={x.odo.id}>{x.odo.km + ' км'}</span>
              </b>
              {x.odo.buy ? (
                <>
                  {' '}
                  <small>{'· олингандан бери ' + x.odo.buy + ' км юрган'}</small>
                </>
              ) : null}
              <Small t={x.odo.gps} />
              <span data-ltd={x.odo.id}>
                <Small t={x.odo.ltd} />
              </span>
              <Small t={x.odo.y} />
            </p>
          ) : (
            <p className="odo">
              <small>Пробег киритилмаган</small>
            </p>
          )}
          {x.extra}
        </div>
        {x.last ? <small className="lastby">{x.last}</small> : null}
        {x.chips.length ? (
          <div className="rm-chips">
            {x.fines ? <span className="rp-fine-count">{x.fines}</span> : null}
            {x.chips.map((c, i) =>
              c.fine ? (
                <button key={i} type="button" className={'rm-chip ' + c.cls + (c.on ? ' on' : '')} data-fineq={c.fine} aria-expanded={!!c.on}>
                  {c.t}
                  {c.end ? <span data-fend={String(c.end)}>{c.cd}</span> : null}
                </button>
              ) : (
                <span key={i} className={'rm-chip ' + c.cls}>
                  {c.t}
                </span>
              ),
            )}
            {x.fq ? <div className="fn-qw" dangerouslySetInnerHTML={{ __html: x.fq }} /> : null}
          </div>
        ) : null}
      </section>
      <div className="cv-tiles">
        {x.tiles.map((t, i) => (
          <button key={i} type="button" className={'cv-t ' + t.cl} {...{ [t.gk]: t.gv }}>
            <small>{t.ic + ' ' + t.l}</small>
            <b>{t.lkm ? <span data-lkm={t.lkm}>{t.val}</span> : t.val}</b>
          </button>
        ))}
      </div>
    </>
  );
}
