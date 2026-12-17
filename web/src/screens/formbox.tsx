// 6-босқич: оддий формалар (масалан «Янги эслатма»). Майдонлар рўйхати эски коддан келади (formR),
// бу ер фақат чизади. Сақлаш, таҳрирлашда тўлдириш ва текширишлар эски кодда қолади, кўриниши эскиси билан бир хил.
import type { ReactNode } from 'react';

type In = { f: 'in'; l: string; a: Record<string, string> };
type Sel = { f: 'sel'; l: string; n: string; o: { v?: string; t: string }[] };
type Fld = In | Sel;
type D = { k: string; t: string; open: boolean; cancel: boolean; fields: Fld[] };

const REN: Record<string, string> = { value: 'defaultValue', checked: 'defaultChecked', maxlength: 'maxLength', minlength: 'minLength', inputmode: 'inputMode', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', class: 'className', for: 'htmlFor', enterkeyhint: 'enterKeyHint' };
const BOOL = new Set(['required', 'disabled', 'multiple', 'readOnly', 'autoFocus', 'defaultChecked']);

function attrs(a: Record<string, string>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(a || {})) {
    const n = REN[k] || k;
    o[n] = BOOL.has(n) ? true : v;
  }
  return o;
}

function field(x: Fld, i: number): ReactNode {
  if (x.f === 'sel')
    return (
      <label key={i}>
        {x.l}
        <select name={x.n}>
          {x.o.map((o, j) => (o.v === undefined ? <option key={j}>{o.t}</option> : <option key={j} value={o.v}>{o.t}</option>))}
        </select>
      </label>
    );
  return (
    <label key={i}>
      {x.l}
      <input {...attrs(x.a)} />
    </label>
  );
}

export function FormBox(props: Record<string, unknown>) {
  const d = (props.d || {}) as D;
  return (
    <details className="c add" open={!!d.open}>
      <summary>{d.t}</summary>
      <form data-k={d.k}>
        {(d.fields || []).map(field)}
        <button className="p">Сақлаш</button>
        {d.cancel ? <button type="button" data-cancel="1">Бекор қилиш</button> : null}
      </form>
    </details>
  );
}
