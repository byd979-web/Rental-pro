// Машина карточкасидаги тугмалар: пул олиш / ижарага бериш, GPS, харажат, қайтариш, шартнома.
// Маълумот эски коддан келади (cvActsData), бу ер фақат чизади. Кўриниши эски cvActs билан бир хил.
type CA = { rid: string; vid: string; inAct: string; compact?:boolean };

export function CvActs(props: Record<string, unknown>) {
  const x = props as unknown as CA;
  const c = !!x.rid;
  return (
    <div className={x.compact?"cv-acts cv-acts-compact":"cv-acts"}>
      {c ? (
        <button type="button" className="cv-a hm-gr" data-goform={'vehicles:carpay:' + x.rid}>
          💵 Пул олиш
        </button>
      ) : (
        <button type="button" className="cv-a hm-gr" data-goform={'vehicles:rentals:' + x.vid}>
          🔑 Ижарага бериш
        </button>
      )}
      <button type="button" className="cv-a k1gps" {...(x.compact?{'data-cv-open':'gps'}:{'data-gpsk':x.vid})}>
        📍 GPS
      </button>
      {x.compact ? <button type="button" className="cv-a cv-calendar" data-cv-open="calendar" aria-label="Машина календари">📆 Календарь</button> : null}
      <button type="button" className="cv-a cv-or" {...(x.compact?{'data-cv-open':'ex'}:{'data-openf':'carex'})}>
        🔧 Харажат
      </button>
      {c ? (
        x.inAct ? (
          <button type="button" className="cv-a hm-b" data-aopen={x.inAct}>
            🔑 Қайтариш акти
          </button>
        ) : (
          <button type="button" className="cv-a hm-b" data-actnew={'in:' + x.rid}>
            🔑 Қайтариш
          </button>
        )
      ) : null}
      {c ? (
        <button type="button" className="cv-a hm-go" data-rentpdf={x.rid}>
          📄 Шартнома
        </button>
      ) : null}
    </div>
  );
}
