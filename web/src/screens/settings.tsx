import { Fragment, type ReactNode } from 'react';
type ReleaseEntry={build:number;version:string|null;date:string;major:string[];features:string[];fixes:string[]};
type ReleaseHistory={current:ReleaseEntry;entries:ReleaseEntry[]};
const releaseLabel=(e:ReleaseEntry)=>e.version?`v${e.version} (build ${e.build})`:`v${e.build}`;
const categories=[['major','Катта ўзгаришлар'],['features','Янги функциялар'],['fixes','Тузатилган хатолар']] as const;
function ReleaseInfo({release,history}:{release?:string;history?:ReleaseHistory|null}){return <><small>{'Илова версияси: '+(history?releaseLabel(history.current):release||'—')}</small>{history?<details data-keep="release-history"><summary>Янгиланишлар тарихи</summary>{history.entries.map(e=><section key={e.build}><h3>{releaseLabel(e)}</h3><small>{e.date}</small>{categories.filter(([k])=>e[k].length).map(([k,t])=><Fragment key={k}><p><b>{t}</b></p><ul>{e[k].map((x,i)=><li key={i}>{x}</li>)}</ul></Fragment>)}</section>)}</details>:null}</> }
type SettingsData={history?:ReleaseHistory|null;kind:string;release?:string;rates:{day:string;value:string}[];account:boolean;inTG:boolean;pin:boolean;tg:boolean};
function Card({title,children}:{title:string;children:ReactNode}){return <section className="c"><h2>{title}</h2>{children}</section>}
function Open({title,description,target}:{title:string;description:string;target:string}){return <Card title={title}><p className="m">{description}</p><button type="button" className="p" data-p={target}>Очиш</button></Card>}
export function SettingsCard(props:Record<string,unknown>){const d=props.d as SettingsData|undefined;if(!d)return null;switch(d.kind){
case 'head':return <h1>Созламалар</h1>;
case 'rates':return <Card title="Киритилган курслар">{d.rates.length?d.rates.map(r=><div className="row" key={r.day}><div>{r.day}<br/><small/></div><div>{r.value}<br/><small/></div></div>):<p className="m">Ҳали курс киритилмаган.</p>}</Card>;
case 'account':return d.account?<Card title="Ҳисоб"><p className="m">{d.inTG?'Telegram орқали кирилган.':'Telegram ҳисоби орқали кирилган.'}</p>{d.inTG?null:<button type="button" data-logout="1">Чиқиш</button>}</Card>:null;
case 'pin':return <Card title="PIN қулф"><p className="m">Иловани очганда PIN сўралади (шу қурилмада). Ҳозир: <b>{d.pin?'ёқилган':'ўчирилган'}</b>.</p><button type="button" className="p" data-pin="set">{d.pin?'PIN ни ўзгартириш':'PIN ўрнатиш'}</button>{' '}{d.pin?<button type="button" data-pin="off">Ўчириш</button>:null}</Card>;
case 'install':return d.tg?null:<Card title="Иловага ўрнатиш"><p className="m">Телефон ёки компьютерга оддий илова каби ўрнатинг: иловани бош экранда очасиз, интернетсиз ҳам кўриш мумкин.</p><button type="button" className="p" data-install="1">📲 Ўрнатиш</button></Card>;
case 'backup':return <Card title="Захира нусха"><p className="m">Маълумотларингиз ҳар кун тунда автоматик захираланади (охирги 30 кун). Ботда /zaxira деб ёзсангиз, охирги нусха сизга юборилади. Қўлда юклаш ва тиклаш: Ҳисобот саҳифасида.</p><ReleaseInfo release={d.release} history={d.history}/></Card>;
case 'lang':return <Card title="Тил / Язык"><button type="button" data-lang="uz">Ўзбекча</button>{' '}<button type="button" data-lang="ru">Русский</button></Card>;
case 'buttons':return <Open title="🧩 Тугмаларим" description="Пастки қатор ва бош саҳифа тугмаларини танлаш." target="btns"/>;
case 'profile':return <Open title="👤 Профиль" description="Расм, исм, лавозим ва телефон." target="profile"/>;
case 'mcp':return <Open title="🔑 MCP ҳаволалар" description="Claude, ChatGPT ва бошқа AI учун ҳар одамга битта ҳавола. Фақат Дилмурод очади." target="mcpkeys"/>;
default:return null;
}}
