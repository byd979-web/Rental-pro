// Синов учун намуна маълумотлар. Ҳамма исм, рақам ва ҳужжатлар ўйлаб топилган (15.12 алмаштирилди), ҳақиқий база эмас.
module.exports={
 "vehicles": {
  "a": {
   "name": "Byd Seagull",
   "plate": "01 A 100 AA",
   "status": "Бўш",
   "year": "2023",
   "color": "Жасмин",
   "owner": "Ali Valiyev",
   "vin": "TESTVIN0000000100",
   "techpass": "AAA1000001",
   "fuel": "Электр",
   "power": 75,
   "seats": 5,
   "buyKm": "60000",
   "buyDate": "2025-11-10",
   "buyPrice": "",
   "buyUsd": "",
   "mileage": "132637",
   "odoKm": 132637.4,
   "odoDate": "2026-12-10",
   "oilKm": 127200,
   "oilLastKm": 107200,
   "oilLastDate": "2026-09-18",
   "licenseUntil": "2027-11-09",
   "insuranceUntil": "2027-11-07",
   "liabilityUntil": "2027-11-07",
   "inspectionUntil": "2027-11-09",
   "techIssued": "2025-11-11",
   "gpsLat": "41.300000",
   "gpsLon": "69.240000",
   "gpsTime": "2026-12-10T21:34:11Z",
   "gpsSpeed": 0,
   "kmLog": {
    "2026-12-08": 288.8,
    "2026-12-09": 293.8,
    "2026-12-10": 296.4
   },
   "price": 350000,
   "parts": {
    "p1": {
     "name": "Тормоз колодкаси (олд)",
     "lastKm": 105000,
     "lastDate": "2026-06-01",
     "everyKm": 30000,
     "everyDays": 0
    },
    "p2": {
     "name": "Салон фильтри",
     "lastKm": 120000,
     "lastDate": "2025-12-01",
     "everyKm": 15000,
     "everyDays": 365
    }
   }
  },
  "b": {
   "name": "Byd Byd Song",
   "plate": "01 A 211 AA",
   "status": "Бўш",
   "year": "2023",
   "color": "Оқ",
   "owner": "Sardor Karimov",
   "buyKm": "177971",
   "buyDate": "2026-08-11",
   "buyPrice": 208855675,
   "buyUsd": 17500,
   "buyRate": 11934.61,
   "mileage": "198608",
   "oilKm": "198000",
   "oilLastKm": 178000,
   "oilLastDate": "2026-08-16",
   "proxyUntil": "2026-12-30",
   "insuranceUntil": "2027-08-10",
   "inspectionUntil": "2027-08-11",
   "gpsFrom": "2026-12-07",
   "kmLog": {
    "2026-12-09": 32.1,
    "2026-12-10": 49.7
   },
   "price": 500000,
   "tintUntil": ""
  },
  "c": {
   "name": "Byd E2",
   "plate": "01 A 322 AA",
   "status": "Бўш",
   "color": "Кулранг",
   "owner": "Jasur Toshev",
   "buyKm": "62233",
   "buyDate": "2026-11-08",
   "buyPrice": 157031796,
   "buyUsd": "13100",
   "mileage": "67046",
   "oilKm": 82628,
   "oilLastKm": 62628,
   "oilLastDate": "2026-11-13",
   "liabilityUntil": "2027-01-03",
   "proxyUntil": "2027-01-03",
   "price": 400000
  },
  "d": {
   "name": "Hongqi EQM5",
   "plate": "01 A 433 AA",
   "status": "Ижарада",
   "buyUsd": "15000",
   "buyPrice": "",
   "mileage": "137452",
   "oilKm": "130000",
   "price": 450000,
   "note": "x"
  },
  "e": {
   "name": "Old",
   "plate": "01 A 544 AA",
   "void": true,
   "status": "Бўш"
  },
  "f": {
   "name": "Empty car",
   "plate": "01 A 655 AA",
   "status": "Бўш"
  }
 },
 "drivers": {
  "d1": {
   "name": "Bobur Aliyev",
   "phone": "",
   "passport": "AA 1000002",
   "license": "AB 1000003",
   "licenseUntil": "2034-02-17",
   "passportUntil": "2025-06-11",
   "birth": "1990-01-01"
  },
  "d2": {
   "name": "Dilshod Sobirov",
   "phone": "+998900000105",
   "passport": "AA 1000004"
  },
  "d3": {
   "name": "Akmal Rahimov",
   "phone": ""
  }
 },
 "rentals": {
  "r1": {
   "vehicle": "a",
   "driver": "d1",
   "tenant": "Bobur Aliyev",
   "from": "2026-11-03",
   "daily": 350000,
   "deposit": 2400000,
   "offDays": "",
   "note": "n"
  },
  "r2": {
   "vehicle": "b",
   "driver": "",
   "tenant": "Nodir Usmonov",
   "from": "2026-10-01",
   "end": "2026-12-02",
   "daily": 500000,
   "offDays": 2,
   "deposit": 0
  },
  "r3": {
   "vehicle": "b",
   "tenant": "Nodir Usmonov",
   "from": "2026-12-02",
   "daily": 450000,
   "offDays": 2
  },
  "r4": {
   "vehicle": "c",
   "driver": "d2",
   "tenant": "Dilshod Sobirov",
   "from": "2026-12-05",
   "daily": 400000,
   "deposit": "2400000",
   "offDays": ""
  },
  "r5": {
   "vehicle": "d",
   "driver": "d3",
   "tenant": "Akmal Rahimov",
   "from": "2026-12-11",
   "daily": 450000,
   "deposit": 3630588,
   "offDays": 0
  }
 },
 "ops": {
  "o1": {
   "date": "2026-12-01",
   "kind": "in",
   "type": "Автомобиль ижараси",
   "amount": 29000000,
   "method": "Нақд",
   "rental": "r2",
   "vehicle": "b",
   "usdRate": 12000
  },
  "o2": {
   "date": "2026-08-11",
   "kind": "out",
   "type": "Бошқа",
   "capex": true,
   "amount": 650000,
   "method": "Нақд",
   "vehicle": "b",
   "note": "GPS"
  },
  "o3": {
   "date": "2026-10-13",
   "kind": "out",
   "type": "Эҳтиёт қисмлар",
   "amount": 700000,
   "usdRate": 0,
   "method": "Нақд",
   "vehicle": "a",
   "hist": "h1",
   "note": "akb"
  },
  "o4": {
   "date": "2027-11-09",
   "kind": "out",
   "type": "Лицензия",
   "amount": 0,
   "vehicle": "a",
   "note": "free"
  },
  "o5": {
   "date": "2026-12-08",
   "kind": "in",
   "type": "Ижара",
   "amount": 2400000,
   "contract": "k1",
   "method": "Нақд"
  }
 },
 "history": {
  "h1": {
   "vehicle": "a",
   "type": "Эҳтиёт қисм",
   "date": "2026-10-13",
   "cost": 700000,
   "op": "o3",
   "note": "akb",
   "mileage": 0,
   "driver": ""
  },
  "h2": {
   "vehicle": "b",
   "type": "ДТП",
   "date": "2026-10-17",
   "cost": 0,
   "driver": "d1",
   "note": "x",
   "mileage": 0
  }
 },
 "tasks": {
  "t1": {
   "title": "Task",
   "type": "Бошқа",
   "date": "2026-12-21"
  },
  "t2": {
   "title": "Late",
   "type": "Бошқа",
   "date": "2026-12-01"
  }
 },
 "properties": {
  "p1": {
   "name": "Uy 1",
   "type": "Уй",
   "status": "Бўш",
   "address": "Toshkent"
  },
  "p2": {
   "name": "Uy 2",
   "type": "Уй",
   "status": "Банд",
   "address": "Toshkent"
  }
 },
 "contracts": {
  "k1": {
   "property": "p2",
   "tenant": "Laylo Saidova",
   "phone": "+998900000107",
   "start": "2026-12-01",
   "end": "2027-06-01",
   "rent": 2400000,
   "day": 12,
   "passport": "AA 1000006"
  },
  "k2": {
   "property": "p1",
   "tenant": "Void",
   "start": "2026-12-10",
   "end": "2026-12-12",
   "rent": 1,
   "day": 1,
   "void": true
  }
 },
 "investors": {
  "i1": {
   "name": "Investor",
   "basis": "net",
   "share": 100,
   "since": "2026-12-03"
  }
 },
 "payouts": {
  "po1": {
   "investor": "i1",
   "date": "2026-12-09",
   "amount": 500000,
   "method": "Ўтказма"
  }
 },
 "fines": {
  "f1": {
   "vehicle": "a",
   "date": "2026-12-01",
   "amount": 220000,
   "place": "Т",
   "note": "n",
   "paid": false
  }
 },
 "meters": {},
 "readings": {},
 "categories": {},
 "documents": {},
 "settings": {
  "brand": {
   "name": "Rent Manzul"
  },
  "ui": {
   "lang": "uz"
  },
  "rate-2026-12-08": {
   "date": "2026-12-08",
   "rate": 12101.96
  }
 }
};
