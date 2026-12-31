// Typed profile presentation. Server permissions and existing profile save/photo handlers are untouched.
type ProfileRow={id:string;name:string;position:string;phone:string;me:boolean;ownerRole:boolean;photo:string;initials:string};
export type ProfileD={loading:boolean;owner:boolean;ro:boolean;rows:ProfileRow[]};
function Field({id,k,label,value,editable,placeholder}:{id:string;k:'name'|'position'|'phone';label:string;value:string;editable:boolean;placeholder:string}){
 return editable?<label className="pf-f">{label}<input data-pf={k} data-tg={id} defaultValue={value} maxLength={k==='phone'?30:60} inputMode={k==='phone'?'tel':undefined} placeholder={placeholder||undefined}/></label>:<p className="pf-ro"><small>{label}</small><b>{value||'—'}</b></p>;
}
export function Profile(props:Record<string,unknown>){
 const d=props.d as ProfileD|undefined;if(!d)return null;
 return <>
  <h1>👤 Профиль</h1>
  {d.loading?<p className="m">Профиль юкланмоқда… Интернет борлигини текширинг.</p>:<>
    <p className="m">{d.owner?'Ҳамма ходимларнинг профили. Исм ва лавозимни фақат сиз ўзгартирасиз, телефон ва расмни ходимнинг ўзи ҳам ўзгартира олади.':"Телефонингизни ўзгартиришингиз мумкин, расм Telegram'дан олинади. Исм ва лавозимни бош админ ёзади."}</p>
    {d.rows.map(r=><div className="c pf-card" key={r.id}>
      {r.photo?<img src={r.photo} alt="" className="pf-big"/>:<span className="pf-big pf-ph">{r.initials}</span>}
      <div className="pf-body"><p className="pf-who"><b>{r.name||'—'}</b>{r.me?<>{' '}<small>(сиз)</small></>:null}{r.ownerRole?<>{' '}<small>· бош админ</small></>:null}</p>
        <Field id={r.id} k="name" label="Исм" value={r.name} editable={d.owner} placeholder="Исми"/>
        <Field id={r.id} k="position" label="Лавозим" value={r.position} editable={d.owner} placeholder="Масалан: Менежер"/>
        <Field id={r.id} k="phone" label="Телефон" value={r.phone} editable={d.owner||r.me} placeholder="+998 90 123 45 67"/>
        {(d.owner||r.me)&&!d.ro?<p><button type="button" data-pftg={r.id}>📷 Telegram'даги расмни олиш</button></p>:null}
        {d.owner||r.me?<p><button type="button" className="p" data-pfsave={r.id}>Сақлаш</button>{r.photo?<>{' '}<button type="button" data-pfnophoto={r.id}>Расмни олиб ташлаш</button></>:null}</p>:null}
      </div>
    </div>)}
  </>}
 </>;
}
