// 6-босқич: оддий формалар (масалан «Янги эслатма»). Майдонлар рўйхати эски коддан келади (formR),
// бу ер фақат чизади. Сақлаш, таҳрирлашда тўлдириш ва текширишлар эски кодда қолади, кўриниши эскиси билан бир хил.
import { createElement, type ReactNode } from 'react';

type In = { f: 'in'; l: string; a: Record<string, string> };
type Sel = { f: 'sel'; l: string; n: string; o: { v?: string; t: string }[] };
// el: изоҳ, яширин майдон, расм тугмаси каби кичик қисмлар (formR даги HX ўқийди)
type El = { f: 'el'; tag: string; a: Record<string, string>; c: (El | string)[]; dv?: string | string[] };
type Fld = In | Sel | El | string;
type D = { k: string; t: string; open: boolean; cancel: boolean; fields: Fld[] };

const REN: Record<string, string> = { value: 'defaultValue', checked: 'defaultChecked', maxlength: 'maxLength', minlength: 'minLength', inputmode: 'inputMode', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', class: 'className', for: 'htmlFor', enterkeyhint: 'enterKeyHint' };
const BOOL = new Set(['required', 'disabled', 'multiple', 'readOnly', 'autoFocus', 'defaultChecked', 'hidden', 'open']);
// style="a:b;c:d" → {a:'b',c:'d'} (React шундай талаб қилади); --ўзгарувчилар ўз номи билан қолади
function css(t: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const part of t.split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) continue;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
  }
  return o;
}

function attrs(a: Record<string, string>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(a || {})) {
    const n = REN[k] || k;
    o[n] = k === 'style' ? css(v) : BOOL.has(n) ? true : v;
  }
  return o;
}

function el(x: El | string, i: number): ReactNode {
  if (typeof x === 'string') return x;
  const a = { ...x.a };
  // value фақат input учун бошланғич қиймат; option'да асл value қолади
  if (x.tag !== 'input' && 'value' in a) {
    const v = a.value;
    delete a.value;
    const p = attrs(a);
    p.value = v;
    return createElement(x.tag, { key: i, ...p }, ...(x.c || []).map(el));
  }
  const p = attrs(a);
  if (x.tag === 'select' && x.dv !== undefined) p.defaultValue = x.dv;
  if (x.tag === 'input' || x.tag === 'br' || x.tag === 'img') return createElement(x.tag, { key: i, ...p });
  // select ичидаги бўш жойлар (матн) чизилмайди, фақат option'лар
  const c = x.tag === 'select' ? (x.c || []).filter((q) => typeof q !== 'string') : x.c || [];
  return createElement(x.tag, { key: i, ...p }, ...c.map(el));
}

function field(x: Fld, i: number): ReactNode {
  if (typeof x === 'string') return x;
  if (x.f === 'el') return el(x, i);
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

// v230: ўзига хос формалар (ишончнома, техник хизмат қисми, кунлик воқеа, акт): ичидаги ҳамма нарса эски коддан HX орқали келади
export function HxForm(props: Record<string, unknown>) {
  const d = (props.d || {}) as { k: string; c: Fld[] };
  return <form data-k={d.k}>{(d.c || []).map(field)}</form>;
}

// v231: кичик саҳифалар («Яна», рухсатлар, MCP, профиль, тугмаларим): эски HTML'дан HX орқали келган бўлак
export function HxBox(props: Record<string, unknown>) {
  const d = (props.d || {}) as { c: Fld[] };
  return <>{(d.c || []).map(field)}</>;
}
