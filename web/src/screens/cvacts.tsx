// Машина карточкасидаги 4 та тугма: пул қабул қилиш / ижарага бериш, қайтариб олиш, харажат, шартнома.
// Маълумот эски коддан келади (cvActsData), бу ер фақат чизади. Кўриниши эски cvActs билан бир хил.
type CA = { rid: string; vid: string; inAct: string };

export function CvActs(props: Record<string, unknown>) {
  const x = props as unknown as CA;
  const c = !!x.rid;
  return (
    <div className="cv-acts">
      {c ? (
        <button type="button" className="cv-a hm-gr" data-goform={'vehicles:carpay:' + x.rid}>
          💵 Пул қабул қилиш
        </button>
      ) : (
        <button type="button" className="cv-a hm-gr" data-goform={'vehicles:rentals:' + x.vid}>
          🔑 Ижарага бериш
        </button>
      )}
      {c ? (
        x.inAct ? (
          <button type="button" className="cv-a hm-b" data-aopen={x.inAct}>
            🔑 Қайтариб олиш акти
          </button>
        ) : (
          <button type="button" className="cv-a hm-b" data-actnew={'in:' + x.rid}>
            🔑 Машинани қайтариб олиш
          </button>
        )
      ) : null}
      <button type="button" className="cv-a cv-or" data-openf="carex">
        🔧 Харажат / Сервис
      </button>
      {c ? (
        <button type="button" className="cv-a hm-go" data-rentpdf={x.rid}>
          📄 Шартномани кўриш
        </button>
      ) : null}
    </div>
  );
}
