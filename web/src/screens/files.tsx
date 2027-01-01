// Ҳужжатлар картасидаги юкланган файллар рўйхати (ҳайдовчи, машина, ижарачи).
// Маълумот эски коддан келади (filesData), бу ер фақат чизади. Кўриниши эски docsCard қаторлари билан бир хил.
type F = { id: string; href: string; img: boolean; kind: string; sub: string; armed: boolean };

export function Files(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as F[];
  if (!rows.length) return <p className="m">Ҳали файл юкланмаган.</p>;
  return (
    <>
      {rows.map((d) => (
        <div className="row" key={d.id}>
          <div>
            <a href={d.href} target="_blank" rel="noopener">
              {d.img ? <img src={d.href} alt="" className="th" /> : <span className="th pdf">PDF</span>}
            </a>
            {d.kind}
            <br />
            <small>{d.sub}</small>
          </div>
          <div>
            <a href={d.href} target="_blank" rel="noopener">
              Очиш
            </a>
            <br />
            <small>
              <button data-t="documents" data-void={d.id}>
                {d.armed ? 'Тасдиқлайсизми?' : 'Ўчириш'}
              </button>
            </small>
          </div>
        </div>
      ))}
    </>
  );
}

// Global documents route: preserve original list and upload-only form, no file mutation in renderer.
import { FormBox } from './formbox';
type DocPageRow={id:string;name:string;info:string;href:string;armed:boolean};
type DocPage={form:Record<string,unknown>|null;rows:DocPageRow[]};
export function FilesPage(props:Record<string,unknown>){const d=props.d as DocPage|undefined;if(!d)return null;return <><h1>Ҳужжатлар</h1><div className="two">{d.form?<FormBox d={d.form}/>:<section className="c"><h2>Файл юклаш</h2><p className="m">Аввал объект қўшинг.</p></section>}<section className="c"><h2>Файллар</h2>{d.rows.length?d.rows.map(r=><div className="row" key={r.id}><div>{r.name}<br/><small>{r.info}</small></div><div>{r.href?<a href={r.href} target="_blank">Очиш</a>:null}<br/><small><button data-t="documents" data-void={r.id}>{r.armed?'Тасдиқлайсизми?':'Яшириш'}</button></small></div></div>):<p className="m">Ҳали файл йўқ.</p>}</section></div></>}
