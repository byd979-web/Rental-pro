// 🕓 Ким ўзгартирди саҳифаси расмлари учун сохта тарих (исмлар ўйлаб топилган). tests/shot.js AUD=1 билан ишлатади.
module.exports=()=>{const t=(h)=>new Date(Date.now()-h*3600e3).toISOString();let i=0;const r=(h,o)=>({id:++i,at:t(h),changes:{},src:'app',...o});
 return [
  r(0.2,{coll:'ops',doc:'o9',act:'add',by_name:'Тест Ходим',veh:'a',drv:'d1',title:'Автомобиль ижараси',changes:{amount:[null,350000],date:[null,new Date().toISOString().slice(0,10)],method:[null,'Нақд'],driver:[null,'d1']}}),
  r(0.9,{coll:'ops',doc:'o1',act:'edit',by_name:'Тест Эга',veh:'a',drv:'d1',title:'Автомобиль ижараси',changes:{amount:[300000,350000]}}),
  r(1.5,{coll:'vehicles',doc:'a',act:'edit',by_name:'Тест Ходим',src:'bot',veh:'a',changes:{insuranceUntil:['2026-12-20','2027-12-20'],color:['Оқ','Қора']}}),
  r(2.2,{coll:'rentals',doc:'r1',act:'edit',by_name:'Тест Эга',veh:'a',drv:'d1',title:'Bobur Aliyev',changes:{daily:[400000,350000],note:['','Янги ойдан чегирма'],from:['2026-11-01','2026-11-03'],end:[null,'']}}),
  r(3.1,{coll:'ops',doc:'o7',act:'del',by_name:'Тест Ходим',veh:'b',title:'Эҳтиёт қисмлар'}),
  r(5,{coll:'fines',doc:'f1',act:'add',by_name:'🤖 Бот',src:'bot',veh:'b',drv:'d2',changes:{amount:[null,440000],date:[null,'2026-12-26'],driver:[null,'d2']}}),
  r(20,{coll:'drivers',doc:'d2',act:'edit',by_name:'Тест Эга',src:'mcp',drv:'d2',changes:{phone:['—','—'],licenseUntil:['2026-12-01','2033-09-06']}}),
  r(26,{coll:'documents',doc:'x1',act:'add',by_name:'👤 Тест Ижарачи',src:'bot',veh:'c',title:'Чек: Мой',changes:{kind:[null,'Чек: Мой'],date:[null,'2026-12-26']}}),
  r(30,{coll:'vehicles',doc:'c',act:'edit',by_name:'Тест Эга',src:'old',veh:'c',changes:{status:['Бўш',null]}}),
 ]};
