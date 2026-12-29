// «Ойлик ҳисобот» саҳифаси (8-босқич 3-қадам, 29.12). Рақамлар эски коддан тайёр келади (monData: monCalc, holdCalc),
// бу ер фақат чизади. Эски monPage билан бир хил синфлар ва матн. Тугмалар эски илова каби data-p / data-monp орқали.

type Q = { a: string; s: string; b: string; c: string; bold: boolean };
type Fold = { head: Q; rows: Q[] | null };
export type MonthD = {
  holder: string;
  title: string;
  prev: string;
  next: string;
  last: boolean;
  inv: Fold[];
  hold: string;
  total: Q;
  cars: Fold[];
};

function Row({ q }: { q: Q }) {
  return (
    <div className="q">
      <span>
        {q.bold ? <b>{q.a}</b> : q.a}
        {q.s ? <small>{q.s}</small> : null}
      </span>
      <b className={q.c}>{q.b}</b>
    </div>
  );
}

function Item({ f }: { f: Fold }) {
  if (!f.rows) return <Row q={f.head} />;
  return (
    <details>
      <summary>
        <Row q={f.head} />
      </summary>
      {f.rows.map((r, i) => (
        <Row key={i} q={r} />
      ))}
    </details>
  );
}

export function Month(props: Record<string, unknown>) {
  const d = props.d as MonthD | undefined;
  if (!d) return null;
  return (
    <div className="ow bh bh-d kpp">
      <button type="button" className="ow-btn " data-p="hs_cash">
        ‹ {d.holder}даги пул
      </button>
      <h1>Ойлик ҳисобот</h1>
      <div className="kp-mn">
        <button type="button" data-monp={d.prev} aria-label="Олдинги ой">
          ‹
        </button>
        <b>{d.title}</b>
        <button type="button" data-monp={d.next} aria-label="Кейинги ой" disabled={d.last}>
          ›
        </button>
      </div>
      <h2>🤝 Инвестор ҳисоботи</h2>
      <div className="bx">
        {d.inv.map((f, i) => (
          <Item key={i} f={f} />
        ))}
      </div>
      <p>
        <small>
          {d.hold ? (
            <>
              {d.holder}да ҳозир жами: <b>{d.hold} сўм</b> (аввалги ойлардан қолгани билан).
            </>
          ) : (
            d.holder + 'даги жами пул ҳали санаб ёзилмаган.'
          )}{' '}
          Депозит кирмайди.
        </small>
      </p>
      <h2>🚗 Машиналар фойдаси</h2>
      <div className="bx">
        <Row q={d.total} />
        {d.cars.map((f, i) => (
          <Item key={i} f={f} />
        ))}
      </div>
      <p>
        <small>
          Соф фойда = шу ойда тушган пул − шу машинанинг ишлаш харажати (мой, таъмир, шина ва бошқа). Инвестор тўлаган
          таъмир ҳам харажатга киради.
        </small>
      </p>
    </div>
  );
}
