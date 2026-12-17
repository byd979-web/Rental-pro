// «📜 Ишончнома ва жавобгарлик» бўлимидаги қаторлар (ҳайдовчи ва машина карточкасида).
// Маълумот эски коддан келади (pmData), бу ер фақат чизади. Эски row(a,b,c,d) билан бир хил тузилма.
import { Plate } from './plate';

type Pm = { id: string; kind: string; plate: string; who: string; b: string; cls: string; tag: string; armed: boolean };

export function Permits(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as Pm[];
  return (
    <>
      {rows.map((r) => (
        <div className="row" key={r.id}>
          <div>
            {r.kind + ' · '}
            {r.plate ? <Plate p={r.plate} /> : r.who}
            <br />
            <small>{r.b}</small>
          </div>
          <div>
            {r.tag ? <b className={r.cls}>{r.tag}</b> : null}
            <br />
            <small>
              <button type="button" data-t="permits" data-void={r.id}>
                {r.armed ? 'Тасдиқлайсизми?' : 'Ўчириш'}
              </button>
            </small>
          </div>
        </div>
      ))}
    </>
  );
}
