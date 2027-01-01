# CLAUDE.md — Rent Manzil / Rental Pro (Telegram Mini App + Bot + Veb)

> Har safar ishni boshlashdan oldin shu faylni to'liq o'qi.
> Bu qoidalar egasining (Aka's Rent) o'z so'zlari: 14.12.2026 18:50, 15.12.2026 00:08, 00:28 va 00:31 xabarlaridan.
> Egasi dasturchi emas: hamma javob sodda o'zbek tilida, kirill harfida.

> **28.12: ChatGPT ва Claude навбатма-навбат ишлайди.** Аввал `AGENTS.md` ва `docs/HANDOFF.md` ни ўқинг (ким ишлаяпти, ишни олиш ва топшириш). Вазифалар: `docs/TASKS.md`, хатолар: `docs/BUGS.md`, режа: `docs/MODERNIZATION.md`.
> 28.12 «MASTER UPDATE»: мавжуд дизайн ўзгармайди; ходимлар: Бекзод — раҳбар, Муҳаммадали — иш юритувчи ва чек тасдиқловчи, Manzul — Муҳаммадалининг иккинчи аккаунти, Дилмурод — дастурни ривожлантирувчи ва назорат қилувчи. Эски бўлимларда бунга зид ёзув бўлса, шу устун.

> **01.01.2027 12:59, эганинг сўзи: «Бундан кейин хамма ўзгаришлар React TypeScript’да езилсин».** Шундан кейин ҳар бир янги ўзгариш ва хато тузатиш React + TypeScript'да ёзилади (web/src). Хато ҳали эски JavaScript'да (index.html) турган қисмда бўлса, аввал ўша қисм React/TypeScript'га кўчирилади ва тузатиш ўша ерда қилинади; эски кодда фақат ўша янги қисмни чақириш ва React юкланмаганда ишлайдиган захира қолади. Ҳисоб-китоблар олдингидек бир хил суммани бериши синов билан текширилади. (Шунга ўхшаш аввалги сўзи: 30.12 18:48.)

---

## 0. Ishlash tartibi (14.12 18:50 xabari)

1. Avval savollaringni ber, keyin reja va ma'lumotlar bazasi tuzilmasini ko'rsat. Egasi "ha" demaguncha kod yozma.
2. Ishni kichik bosqichlarga bo'l. Bir vaqtda bittasini qil.
3. Har o'zgarishdan oldin: qaysi fayllar va qaysi funksiyalarga ta'sir qilishini yoz.
4. Faqat so'ralgan narsani o'zgartir. Ishlayotgan joyni ruxsatsiz qayta yozma.
5. Har funksiyaga test yoz. O'zgarishdan keyin yangi va eski barcha testlarni ishga tushir.
6. Xato chiqsa, sababini top. Testni o'chirib yoki chetlab o'tib "tuzatdim" dema.
7. Har bosqichdan oldin git bilan saqlab qo'y.
8. Bazani o'zgartirishdan oldin zaxira nusxa ol. Ma'lumotni ruxsatsiz o'chirma.
9. Ishga tushirib tekshirmagan narsangni "tayyor" dema. Tekshira olmasang, ochiq ayt.
10. Parol va tokenlarni kod ichiga yozma.
11. Haqiqiy mijoz ma'lumoti bilan test qilma.
12. Bilmasang yoki ikki xil tushunish mumkin bo'lsa, so'ra.

Oldingi kunlardagi qo'shimcha qoidalar (egasining so'zi):
- "Учет бизнеса" Excel fayliga tegilmaydi. Faqat o'qiladi va solishtiriladi, o'zgartirish faqat bot va ilovada (14.12).
- "Учет бизнеса" — narxlar, sanalar va dam olish kunlari uchun asosiy manba; ilovaga xuddi o'shanday ko'chiriladi (13.12).
- Tez va xatosiz ishlash. Bitta haydovchi/ijarachiga bitta kartochka, takroriy hujjat yo'q (13.12).
- Bir narsani tuzataman deb boshqasini buzma. O'rnatishdan oldin hammasini tekshir (14.12).

### Har bosqich oxirida hisobot
- Nima qilindi
- Qaysi fayllar o'zgardi
- Qaysi testlar o'tdi yoki o'tmadi
- Egasi o'zi qanday tekshiradi (qadamma-qadam)

---

## 1. Loyiha (14.12 18:50 xabari)

- 14 ta mashina (yana qo'shiladi), kvartiralar.
- Foydalanuvchilar: egasi va hodimlar (menejerlar).
- Veb versiya, Telegram bot va Mini App.
- Bo'limlar: mashinalar, kvartiralar, haydovchilar, mijozlar, shartnoma, bron kalendari, topshirish/qabul (rasm, probeg, yoqilg'i), to'lovlar, qarzdorlar, zalog, xarajatlar, jarimalar, servis, qora ro'yxat, hisobotlar, o'zgarishlar tarixi.
- Eslatmalar: ilova ichida, Google Calendar, keyin Telegram.

### Pul va bron qoidalari
- Zalog (depozit) daromad emas, alohida hisoblanadi.
- Bitta mashina bir vaqtda ikki kishiga bron qilinmaydi.
- Qisman to'lov va qarz to'g'ri hisoblanadi.
- Menejer yozuvlarni o'chira olmaydi.
- Vaqt: Asia/Tashkent. Pul: so'm, AQSh dollari.
- Kvartira **oylik** ijaraga beriladi, kunlik emas (egasi 15.12 09:16 da aytdi). Kvartira shartnomasi narxi va zalogi AQSh dollarida, yonida so'mdagi qiymati (15.12, 7-bosqich).

### Hamma xodimlarga tegishli (15.12 09:16)
- Egasi aytgan barcha qoida va buyruqlar **hamma xodimlarga** (Manzul, Мухаммадали, Бекзод) ham tegishli. Bot va ilova xodim yuborgan narsani ham egasinikidek qabul qiladi, ma'lumot egasining hisobiga tushadi.
- 4 ta MCP kalitni faqat egasi ko'radi va o'zi har kimga beradi (15.12 09:12).

---

## 2. Asosiy prinsiplar (15.12 00:28 xabari)

- **Tasdiqlovsiz kod yozilmaydi:** egasi reja, ma'lumotlar bazasi sxemasi va shu hujjatni tasdiqlamaguncha ishlab chiqarish kodiga o'zgartirish kiritilmaydi.
- **Hisob-kitobda adashmaslik (qat'iy talab):**
  - Pul hisobida hech qachon suzuvchi nuqtali (`float`) sonlar ishlatilmaydi — faqat butun sonlar (so'm) yoki aniq `DECIMAL`.
  - Har bir balans, kassa, zalog, qarz, kunlik ijara va jarima summasi tasdiqlangan yozuvlar yig'indisidan (`ledger`) hisoblanadi — "taxminiy" yoki keshdagi eski raqam bilan emas.
  - Har bir pul yozuvi saqlanishidan oldin tekshiriladi: summa manfiy yoki nol emas, valyuta/hisob turi aniq, takroriy yuborish (`idempotency_key`) bloklanadi, natija qayta hisoblab tekshiriladi.
  - Hisobot, kartochka, bot, Mini App va vebda bitta formula va bitta hisob manbai ishlatiladi — ekranlarda har xil raqam chiqmasligi kerak.
- **Bir narsani to'g'rilayman deb boshqasini buzmaslik:** har bir tuzatish faqat aniq belgilangan qismga tegadi. Haydovchi/ijarachi, mashina/kvartira, kassa/zalog hisoblari va ishlayotgan oqimlar buzilmaydi.
- **O'chirmaslik (`No-delete`):** menejer va operatorlar pul yozuvlari, jarimalar, ijara tarixi va obyektlarni jismonan o'chirmaydi. Bekor qilish faqat storno/belgi (`void`, `reversed/cancelled`) yoki tuzatuvchi yangi yozuv bilan, tarix saqlanadi.
- **Zalog va daromadni ajratish:**
  - Zalog balansi alohida hisob. U hech qachon tushum yoki sof foydaga qo'shilmaydi.
  - **Zalog dollarda olinadi va dollarda ko'rsatiladi** (egasi 15.12 11:17). 14.12 dagi "$ va so'mda" qoidasi o'rniga. Bosh sahifada "$ jami · N ta mashina"; bosilsa faqat haydovchi ismi va $ summasi ro'yxati.
  - 15.12 da 8 ta ochiq ijaraning so'mdagi zalogi har to'lov kunidagi Markaziy bank kursi bilan $ ga o'tkazildi, egasi tasdiqladi (jami $1 813,49). Eski so'm summa yozuvda `depositSomOld` da saqlanadi. Mirzoev va Sanjar Uchet biznesa summasi bo'yicha.
  - Ijara qaytarilganda $ zalog qarz va jarimalar bilan o'sha kungi kursda solishtiriladi.
  - Zalog olinganda faqat zalog balansi oshadi, qaytarilganda kamayadi. Zalogdan jarima yoki zarar uchun ushlab qolingan qism alohida yozuv va aniq asos bilan rasmiylashtiriladi.
- **"Ledger" va sinxronizatsiya qoidasini qo'llash (egasi 15.12: "qaysini ma'qul ko'rsang shunday qil, lekin hech narsasi o'zgarmasin"):** bu qoidalar yangi ishlarga qo'llanadi. Mavjud hisob-kitob va ma'lumotlar o'zgartirilmaydi; butun hisobni yangi tizimga o'tkazish faqat egasining alohida "ha"si bilan.
- **Mashina ijarasi:** mashina kamida **1 oy**ga beriladi, to'lov **kunlik** hisoblanadi (`summa = kunlar × kunlik narx`, qo'shimcha jarima/chegirma alohida ko'rinadi). Kalendarda "Kamida 1 oy" belgisi ko'rinadi.

---

## 3. Ko'rinish (UI) va Telegram Mini App (15.12 00:08 va 00:28 xabarlari)

- **Faqat ko'rinish yangilanadi.** Biznes mantiqi, ma'lumotlar tuzilmasi, haydovchi/ijarachi va avto/obyekt ma'lumotlari, holatlari, tarixi, hisob-kitoblari o'zgarmaydi.
- **O'zgarmas elementlar (Do Not Break):**
  1. Haydovchi/ijarachi: ism, aloqa, faol/jami ijarachilar soni, joriy ijara va ijaralar tarixi.
  2. Avto va obyekt: model, davlat raqami, holat (Bo'sh/Tayyor, Ijarada, Servisda), kunlik narx mantig'i, probeg, yoqilg'i, servis/xarajat, jarimalar, hujjatlar, ijaralar tarixi. Kvartiralar ham o'z o'rnida qoladi.
  3. Zalog daromaddan alohida; menejer o'chira olmaydi.
  4. Asosiy bo'limlar va navigatsiya (Bosh sahifa, Obyektlar, To'lovlar, Hisobot, Kalendar) buzilmaydi.
- **Ranglar:** chuqur ko'k-qora asos (`#0F1722`), yorqin ko'k (`#2563EB`), zumrad yashil (`#15803D`), iliq tilla (`#D97706`), tiniq oq/och kartochkalar. Matn, raqam, chegara, ikonka va status nishonlari yuqori kontrastda, xira tuslarsiz.
- **Kartochkalar:** ma'lumot bloklari aniq ajratilgan kartochkalarda; summa, muddat, holat, zalog bir qarashda o'qiladi.
- **Mobil qulaylik:** tugma, filtr, jadval va ro'yxatlar ixcham, barmoq bilan bosishga qulay.
- **Navigatsiya:** pastki 4 tugma (Bosh sahifa, Obyektlar, To'lovlar, Hisobot), Avto ro'yxati, Avtomobil kartochkasi (xarajat/servis, YHXX/jarimalar, hujjatlar, to'liq tarix), To'lovlar, Kalendar.
- Namuna: egasi yuborgan 6 ta rasm (15.12 00:08): Bosh sahifa, Mashina kartochkasi (2 ta), To'lovlar va kassa, Moliyaviy hisobotlar, Bron va bandlik kalendari. Rasmlardagi ism va raqamlar namuna, haqiqiy ma'lumot emas.
- **Yangilash tartibi:** avval mavjud komponentlar va hisob funksiyalarini o'qi; faqat layout, shrift, ranglar, kartochka/tugma/badge uslubini o'zgartir; mantiqqa tegma; barcha ma'lumot (haydovchi, avto, summa, sana, holat) to'liq ko'rinib, kesilib qolmasligini tekshir.

---

## 4. GPS (15.12 00:28)

- Avtomobil kartochkasi va Avto ro'yxatida: oxirgi joy/manzil, tezlik (bo'lsa), holat (Harakatda, To'xtagan, GPS aloqada) va oxirgi yangilanish vaqti.
- Signal kelmasa: oxirgi tasdiqlangan nuqta va vaqt aniq ko'rsatiladi, ekran qotib qolmaydi.

---

## 5. Bot, Mini App va Veb sinxronizatsiyasi (15.12 00:28)

- Bitta markaziy baza — bot, Mini App va veb bir manbadan o'qiydi.
- Bir joyda kiritilgan to'lov, zalog, jarima, GPS yoki ijara holati qolgan joylarda ham darhol ko'rinadi.
- Tarmoq uzilsa yoki so'rov qayta yuborilsa, ikki marta yozilmaydi; har o'zgarish vaqt va audit izi bilan saqlanadi.

---

## 6. Jarimalar (shtraf) (14.12 19:05 va 15.12 00:28)

- Egasi yoki menejer botga jarima skrinshoti/kvitansiyasini yuboradi. Bot o'qiydi: davlat raqami, qaror raqami, jarima sanasi, asosiy summa, qoidabuzarlik moddasi.
- Davlat raqami bo'yicha **mashina**, jarima sanasidagi ijara bo'yicha **haydovchi** topiladi va biriktiriladi.
- Sana bir nechta ijaraga tushsa yoki raqam noaniq o'qilsa: yozuv "Tekshiruv kerak" belgisi bilan saqlanadi (yo'qolmaydi), menejerga tasdiqqa yuboriladi.
- Jarima 30 kungacha to'lanishi kerak.
- Chegirma: jarima sanasidan **15 kalendar kun** ichida **50%** to'lanadi. Har kuni nechta kun qolgani hisoblanadi va mashina kartochkasida eslatma ko'rinadi: "Jarima: 50% gacha N kun qoldi".
- Chegirma bosqichlari (egasi 15.12 04:38 da aniqladi, eski ikki xil yozuv o'rniga):
  - **1–15-kun:** 50% chegirma — jarimaning yarmi to'lanadi.
  - **16–30-kun:** 30% chegirma — jarimaning 70% i to'lanadi.
  - **30 kundan keyin:** chegirmasiz, 100%.
- Kunlar **qaror sanasidan** (skrinshotdagi sana) kalendar kun bilan sanaladi (egasi tasdiqladi).
- Haydovchi balansida to'lanmagan jarima **hozirgi chegirmali summa** bilan turadi, ilova va botda bir xil (egasi 23.12 da tanladi: «Чегирмали сумма», 15.12 dagi "To'liq summa qolsin" o'rniga): 1–15-kun 50%, 16–30-kun 70%, keyin 100%. Ilovada `fineNow`, `rp-bot` va `rp-hook2` da `finePay`: birga o'zgartiriladi.
- To'lov kiritilganda 15 kun ichida to'langanmi yoki yo'q — avtomatik belgilanadi, kassa va haydovchi hisobida xatosiz aks etadi.

---

## 7. Muddatli hujjatlar nazorati (15.12 00:31)

- Mashina (sug'urta, texnik hujjatlar, ishonchnoma) va haydovchi (guvohnoma, shaxs hujjatlari va boshqa muddatli hujjatlar) kartochkalarida tugash sanasi va qolgan kun doim ko'rinadi.
- Rang qolgan kunga qarab o'zgaradi (kunlarni egasi 15.12 da tasdiqladi):
  - 30 kundan ko'p: yashil
  - 30–15 kun: sariq
  - 15–7 kun: to'q sariq
  - 7 kundan kam: qizil hoshiya
  - Muddati o'tgan: qizil, "Muddati o'tgan"
- Haydovchiga pasport/ID karta amal qilish muddati ham qo'shiladi (egasi "ha" dedi, 15.12).
- Hujjat yangilansa, eskisi o'chirilmaydi (`No-delete`), tarix saqlanadi; sana va qolgan kun hisobi xatosiz.

---

## 8. Kutilayotgan kichik so'rovlar (14.12 18:50)

- Mashina kartochkasiga "eski egasi" bo'limiga ssilka qo'yish — bu **«Акага ҳисоб»** bo'limi (egasi 15.12 da aniqladi).
- Avto bo'limidan "Авто: бугунги тўловлар" va "Ижара тарихи" bloklarini olib tashlash.

---

## 9. Keyingi bosqich (tasdiqdan so'ng)

1. To'liq loyiha rejasi va modullar ketma-ketligi.
2. Ma'lumotlar bazasi sxemasi (jadvallar, indekslar, audit, jarima/GPS/hisob/sinxronizatsiya maydonlari).
3. Tasdiqdan keyin bosqichma-bosqich xavfsiz amalga oshirish.

---

## 10. Texnik eslatma (Claude uchun, egasi aytgan qoida emas)

- Kod: GitHub `byd979-web/rental-pro` (veb + Mini App, GitHub Pages). Asosiy fayl `index.html`; `legacy.html` `build-legacy.sh` bilan yasaladi; `sw.js` versiyasi har chiqarishda oshiriladi. Testlar: `tests/check.js` (GitHub Actions "check").
- Baza: Supabase loyihasi `realty-crm`, ma'lumot `rp_docs` jadvalida (`coll` + `id` + `data` JSON), RLS bilan.
- Bot zanjiri: `rp-hook2` (haydovchi hujjatlari) → `rp-hook` (techpasport, jarima, polis) → `rp-bot` (cheklar).
- Haydovchi boti (15.12): pastda doim 3 tugma — «💰 Баланс», «🚗 Машинани қабул қилдим», «↩️ Машинани қайтараман» (4 tomondan rasm egasi va can_approve xodimlarga boradi, ilovaga o'zi yozilmaydi). Chek tasdiqlansa yoki rad etilsa haydovchiga xabar bormaydi; tasdiqlanganda balans xabari va chek haqidagi xabarlar o'chadi (`rp_config` «tidy:<chat>»). Ijara shartnomasida «Розиман» tugmasi yo'q (egasi qog'ozda imzolatadi). Test: `node tests/driverbot.mjs`.
- Botlarni o'rnatish (15.12 dan): `rp-bot` va `rp-hook2` ning Supabase'dagi index.ts fayli bitta qator — GitHub'dagi aniq kommitni jsDelivr orqali import qiladi (`https://cdn.jsdelivr.net/gh/byd979-web/Rental-pro@<SHA>/supabase/functions/<nom>/index.ts`). Yangi versiya: kommit, push, testlar o'tgach shu qatordagi SHA ni almashtirib deploy qilinadi. Kod qo'lda ko'chirilmaydi, shuning uchun xato kirmaydi. Hisobotlar: `rp-report`, `rp-pdfreport`.
- Zaxira nusxalar va ish yozuvlari: `/mnt/project-files/rental-pro/backups/`, `/mnt/project-files/.task-notes/`.
- Qarz formulasi (`rtotal`) ilova va botlarda bir xil bo'lishi kerak (14.12 da tenglashtirilgan).
- Pasport, ID, guvohnoma, JShShIR raqamlarini Claude o'zi yozmaydi va takrorlamaydi — ularni bot o'qiydi.

## Ходим профили (5-босқич, 15.12)
- Жадвал rp_profiles (tg_id, name, position, phone, photo). Тўғридан-тўғри кириш ёпиқ, фақат rp_profiles_get ва rp_profile_save орқали.
- Исм ва лавозимни фақат эга ўзгартиради; телефон ва расмни ходимнинг ўзи ҳам. Бекзод — Инвестор.
- 6-босқич: rp_profiles.buttons {nav:[..≤3],home:[hs_..]}; бўш = асл ҳол. Эга ходимникини ҳам созлайди. Яширилган бўлим «Яна»да қолади.
- Профиль расми (v165): телефонда расм танлаш ойнаси очиқ турганда render() ишламайди (pickAt/pickWait), акс ҳолда юклаш йўқолади.

## Бош саҳифа белгиси (v166, 15.12)
- rent-manzil-emblem.png — тож, уй ва оқ машина, «Rent Manzil» олдида (.hm-emb.hm-img). sw.js кешида бор. Эга тасдиқлаган.
- 15.12 (v167): профиль расми Telegram'дан олинади (rp-tgphoto функцияси, getUserProfilePhotos). Расми йўқ одам бўлса илова ўзи бир марта олади; «📷 Telegram'даги расмни олиш» тугмаси қайта олади. Қўлда қўйилган расм refresh бўлмаса ўзгармайди. Бош саҳифада «Егаси» ёзуви йўқ, расм каттароқ.
- 15.12 (v168): «Автомобилни ижарага бериш» формасида ҳайдовчи фақат рўйхатдан танланади (қўлда ёзиш катакчалари олиб ташланди). Кунлик тўлов машина нархидан ўзи ёзилади. Қолган катакчалар: сана, кунлик тўлов, залог $, залог изоҳи, дам олиш куни.
- 15.12 (v169): Ҳайдовчилар рўйхатида чапда юмалоқ расм (ҳайдовчи карточкасидаги «Фото» ҳужжати), бўлмаса бош ҳарфлар (drvAv).
- 15.12 (v169): Ҳайдовчилар тартиби (drvSort): ҳозир минаётганлар тепада, кейин қарзини бермасдан кетганлар (қизил қатор, «Қарзини бермасдан кетган: X сўм»), энг пастда қолганлар.
- v170: ҳайдовчи карточкаси — катта расм 172px; тепада ҳайдовчи ва минаётган (ёки охирги) машина расми; ҳар бир h2 ва summary олдида кичик ҳайдовчи расми (.drv-mini); «Қайси машинани минган» қаторларида машина расми. Фақат кўриниш.

## Чек текшируви (23.12)
- Эга буюрди: бот чекни диққат билан ўқийди; хато, эски ёки такрорий чекни ўзи топиб, ҳам юборганга, ҳам эгага хабар беради; кам тўласа «яна қанча» кераклигини ҳайдовчига дарров ёзади. Бу хабарлар 15.12 даги «ҳайдовчига хабар бормайди» қоидасидан мустасно; тасдиқ ва рад ҳақида ҳамон хабар бормайди.
- rp-bot: readReceipt (ноаниқ бўлса иккинчи ўқиш), findSame/sameReceipt (янги скриншот қилинган эски чек), notReceipt (чек эмас расм), driverDebt (қарз rp-hook2 «💰 Баланс» билан бир хил: ҳамма ижараси ва тўланмаган жарималар). Иккаласи бирга ўзгартирилади.
- Чексиз ёзилган тўлов (Hisobchi/Excel) сумма ва сана бўйича топилса, эгага «Аввал ёзилган» / «Бошқа тўлов» тугмалари чиқади (rc:was, rc:add). Тест: `node tests/receipt.mjs`.

## Тушум ва инвестор чеки (v295)
- Эга буюрди (22.12): кассага тушган пул ва ижара ҳақининг қопланиши алоҳида. Тушум фақат бекор қилинмаган кирим операцияларидан (`cashData`), машина ID бўйича; қопланиш `ownerDay` (due, covered, left). Депозит, харажат ва payouts тушумга кирмайди.
- «Пул берди» (`quickPay`) ва тўлов формаси (`payId`, `saveNew`) фақат янги ёзув қўшади: рақам банд бўлса, база иккинчисини олмайди.
- Инвестор чеки: бот ўқийди, инвестор `payCards`/`payNames` реквизити бўйича топилади, аниқ бўлмаса танлаш сўралади. Биринчи инвестор олинмайди, янгиси яратилмайди. Ёзиш фақат базадаги `rp_payout_commit` орқали (`supabase/sql/2026-12-23-investor-payout.sql`), ID `po_<тўлиқ чек рақами>`, хато бўлса чек `error` ҳолатида.
- Ташқи банк тасдиғи йўқ (`bankVerify` доим null), шунинг учун автоматик режим ёқилса ҳам ҳар чек бир босишда тасдиқланади.
- SQL функциялари базада ҳали йўқ бўлса (23.12: Supabase тасдиқ ойнаси телефонда чиқмади), бот `commitPlain` билан ёзади: payout, аудит (`rp_docs` coll `audit`), кейин чек ҳолати. Битта транзакция эмас, лекин икки марта ёзилмайди. SQL қўйилса, бот ўзи унга ўтади. Тестлар: `node tests/payout.mjs nosql`, `node tests/cash.mjs`, `tests/cash-ui.cjs`, `tests/payout.mjs`, `bash tests/payout-sql.sh`.

## Календар изоҳи (v296, 23.12)
- Эга сўради: календарда кун «тўланган» бўлса, қайси пулдан ёпилгани изоҳ билан кўринсин. `dayTag` (аванс, кейин, −қолдиқ), `dayRow`/`dayOut` ва «Кунлар» рўйхати (v320 дан «Батафсил» ойнасида) `rentDays` тақсимотидан олинади, ҳисоб ўзгармайди. React `calgrid` ва эски тўр бир хил бўлиши шарт (`nt`).
- Ҳайдовчи ижара билан бирга жарима пулини қайтарса, жарима қисми ижарага (`rental`) ёзилмайди, алоҳида кирим бўлади. Акс ҳолда календар кейинги кунларни «тўланган» кўрсатади.

## Бош саҳифа: қоплаш изоҳи (v297, 23.12)
- `dayItem.pre` — бугунги ҳақнинг аввалги тўловлардан ёпилган қисми, `adv` — эртадан бошлаб кунларга қолган аванс. «Қопланди» остида иккаласи алоҳида ёзилади (олдин аванс «олдиндан тўланган» деб чалкаш ёзилган эди). Фақат изоҳ, `covered`, `left`, `prepaid` ҳисоби ўзгармаган.

## Кунлик плитка (v298, 23.12)
- Эга сўради: бош саҳифадаги «Бугун тушди» ҳар календарь кун учун алоҳида, ёнга суриладиган. Ўнгга суриш — олдинги кун, чапга — кейинги. `dayTile`, `dayStat(d)`, `dayCar`, `dayApt`: фақат ўқийди, тақсимот `rentDays`, тушум `cashData`.
- Плитка ихчам (баландлиги 250px дан ошмайди, 6 та сон), рўйхат `hdList` пастда: шу куннинг ҳаммаси, сон босилса фақат ўшалари. Аввалги қарз бу ерда кўрсатилмайди (эга сўради). Битта квартира бўлса, босилганда ўзи очилади.
- Ҳолатлар: тўлади, аванс билан ёпилган, кейин тўланган, қисман, тўламади, дам. Плитка устидаги суриш кунни, бошқа жойдагиси «Умумий/Квартиралар/Машиналар»ни алмаштиради. Квартира тўлов куни шартноманинг `day` майдонидан; 10 000 дан кичик нарх долларда деб кўрсатилади.

## Тўловни таҳрирлаш хатоси (v299, 23.12)
- v295–v298 да «Таҳрирлаш» (`fix`) ижара тўловини ўзгартирмасдан, ёнига янги ёзув қўшарди (`fresh` шарти). Тузатилди: `fix` доим ўша ID га `save` қилади. База текширилди: бу давр ичида шундай такрор ёзув тушмаган.
- Эга сўради (23.12): кунлик плитка бошқа бўлим ёки саҳифага ўтиб қайтганда ҳам, илова қайта очилганда ҳам «Бугун»да туради (`render` бошида `HDO=0`).

## Квартиралар долларда (v300, 23.12)
- Эга буюрди: квартирада ҳаммаси $ да (нарх, тўлов, қарз, жарима, плитка), сўмга ўтказилмайди. Сўмда тўласа, тўлов кунидаги курс билан $ га ўтади: курсни эга ёзади, ёзмаса Марказий банк курси ўзи қўйилади. Курс топилмаса ёзув сақланмайди.
- `contracts.rent` доим $. Тўлов ёзувида `amount` (сўм, касса учун), `usd`, `usdRate` қотиб қолади, долларда берилса `payCur:'USD'`. Ҳисоб `aptC` ва `state`, центда (бутун сон). Худди шу формула `web/src/calc.ts`, rp-bot, rp-remind, rp-report, rp-pdfreport, rp-mcp да ҳам: бирга ўзгартирилади.
- Машина қарзи (сўм) ва квартира қарзи ($) ҳеч қаерда қўшилмайди. Касса жами (кирим, чиқим) сўмда. Тест: `node tests/apt-usd.cjs`.

## Квартирада «Тўланди» (v301, 23.12)
- Эга сўради: квартирада тўловни ёзиш тугмаси. «✅ Тўланди» (`data-aptpay`, `APAY`) квартира саҳифасида, Квартиралар ва Шартномалар рўйхатида, кунлик рўйхатда бор. Форма оддий `data-k="in"` (бир хил текширувлар), сумма ва сана энг эски тўланмаган ойдан тўлдирилади.
- `aptMonths(c)` ойларни `state` билан бир хил ёпади (энг эскисидан), ҳар ойда қайси тўловдан ёпилгани кўринади. Квартирада 30 дақиқалик такрор текшируви санани ҳам солиштиради, акс ҳолда ўтган ойларни кетма-кет ёзиб бўлмасди.
- v300 даги қолган хато тузатилди: Квартиралар рўйхатида нарх «150 сўм» деб чиқарди.

## Ҳайдовчи карточкасини ёнга суриш (v305, 23.12)
- Эга сўради: карточка очиқ турганда чапга суриш кейинги, ўнгга суриш олдинги ҳайдовчи карточкасини очади, кейингиси бармоқ билан бирга кўриниб келади (`dsPane`). Фақат кўриниш, ҳисоб ўзгармайди.
- Тартиб карточка очилган рўйхатники (`DSO`, фильтр ва қидирув билан), бошқа жойдан очилса ҳамма ҳайдовчилар (`drvSort`). «Орқага» бир босишда рўйхатга қайтаради (nav.js, `navSame`).
- Ёнга айланадиган қаторлар, экран чети (20px) ва сақланмаган форма устида суриш карточкани алмаштирмайди (`dsSkip`). Тест: `node tests/drvswipe.cjs`.
- v307 (эга сўради): машина карточкаси ҳам худди шундай. Умумий код `DSK` (`d` ҳайдовчи, `v` машина), тартиб «Машиналар» рўйхатидаги (`CARF`, фильтр билан), бошқа жойдан очилса `carSort`. `dsPane` қўшни машинани чизганда `CVT` ўз ҳолига қайтарилади.

## Жаримани ким тўлади (v303, 23.12)
- Эга буюрди: жарима тўланганда ким тўлагани белгиланади. «👤 Ҳайдовчи ўзи тўлади» — қарз ҳам, харажат ҳам йўқ. «💳 Мен тўладим» — тўланган сумма (чегирмаси билан) ҳайдовчининг эгага қарзи бўлади. Тасдиқлашдан олдин сумма, сана ва натижаси кўринади.
- `fines`: `payer` ('driver' | 'owner'), `paidAmount`, `payBy`, `payOp` (харажат ID `finex_<жарима>_<n>`), `payLog` (бекор қилинганлар). Қайтарилган пул `ops` да `fineb_<жарима>_<n>`, `fine` майдони билан, `rental` сиз: ижара кунларини ёпмайди. Қарз = `paidAmount` − қайтарилгани (`fineOwe`).
- `fineOwe` илова (drvBal, depCalc), `web/src/calc.ts`, rp-bot (`driverDebt`) ва rp-hook2 (баланс) да бир хил: бирга ўзгартирилади. Ботда чек келганда қарзи борга «🚓 Жарима пули» тугмаси чиқади (`rc:fine`): аввал жарима қарзи, ортгани ижарага.
- `payer` йўқ эски «тўланган» жарималар қарзга кирмайди, эга ўзи белгилайди. Тест: `node tests/fine-payer.cjs`, `node tests/receipt.mjs`.

## Ҳисоб текшируви: ботлар (23.12)
- Сабаб: база бир сўровга энг кўпи 1000 та ёзув беради, `rp-hook2` саҳифаламасдан ўқирди. Пул ёзувлари 1000 дан ошгач «💰 Баланс» ва ходим саволлари нотўғри рақам берган. Қоида: `ops` бор ҳар қандай ўқиш `.order("coll").order("id").range()` билан саҳифаланади, хато чиқса рақам эмас, «ҳисоблаб бўлмади» чиқади (`docsOf`).
- `qa.js` да алоҳида қарз формуласи йўқ, `rtotal` ва `rentPayment` `index.ts` дан берилади (`calc`). Жами қарзга ижараси тугаганлар ҳам киради.
- Тест: `node tests/formulas.mjs` — баланс, ходим саволлари, MCP, PDF ва эслатма қарзини ҳар кунни алоҳида санаб чиққан натижа билан солиштиради, база 1000 чегараси билан.

## Жами қарз ва инвестор панели (v304, 23.12)
- Жами қарзга кирадиган ижара `rDue` билан танланади: кунлик, ёки жами суммага берилган ва тугаган (`to` ёки `end`). Олдин `to` ёзилмаган иккита эски ижара қарзи жамидан тушиб қолган эди.
- `carEcon.debt` ҳар ижара бўйича (`rdebt`), бош саҳифадаги, PDF ва ботдаги жами билан бир хил. `carEcon.earned` = ҳисобланган ҳақ + нархи ёзилмаган эски ижаралар тушуми. Тест: `node tests/app-debt.cjs`.
- v306: инвестор панелидаги умумий «Таннарх қопланди» фақат нархи ёзилган машиналар даромадидан олинади (нархи йўқ машиналар даромади фоизни оширарди).

## Янги бош саҳифа (v308, 24.12)
- Эга сўради: илова очилиши билан бугун қанча пул тушгани, ким тўламагани ва қандай муаммо борлиги кўринсин. `ownerHome`: Бугун/Кеча/сана (`data-hd`, ёнга суриш ҳам), тушум (`cashData`) ва ижара ҳақининг ёпилган фоизи (`dayStat`) алоҳида, чеклар, тўлов кутилаётган машиналар, муаммолар (`bhProbs`, `ncItems`), инвесторлар. Фақат ўқийди, янги ҳисоб формуласи йўқ.
- `hs_day` (`dayPage`, ҳолати `BHD`): шу куни ким тўлади, ким тўламади. Сони бош саҳифадаги билан бир хил. Қисман тўлаган машина «Кутилмоқда»да туради, унинг тўлагани «Тўлади»да алоҳида ёзилади.
- Пастки қаторда «Назорат» ўрнида, ўртада «+» (`hs_add`, `MAINS`). Назорат қўнғироқчада ва «Муаммолар → Барчаси»да. Фақат кўрадиган ходимда (`ro`) Назорат ўз жойида.
- Кўз белгиси суммаларни яширади (`rp-eye`, шу телефонда). Чеклар ҳозирча ойнада кўринади, тасдиқлаш ботда; иловада тасдиқлаш алоҳида босқич. Тест: `node tests/home.cjs`.

## Квартира Бугун / Кеча блокида (v309, 24.12)
- Эга сўради: квартира тўлов куни бош саҳифадаги кун блокида кўринсин ва эслатсин. `bhApts` (`dayApt` дан, фақат ўқийди): номи, ижарачи, долларда қолгани, «Тўланди» (`data-aptpay`). «Тўлади» ва «кутилмоқда» сонига киради, сўмдаги тушум ва фоизга қўшилмайди.
- Кунида тўланмаса, эртасига бугунги блокда эмас, «Кеча»да ва муаммоларда («Квартира қарзи») туради. Бир кунда бир нечта бўлса, битта қатор. Плитка 250px, квартира қатори устига кўпи билан 52px.

## v310 безаклари олиб ташланди (v311, 24.12)
- Эга буюрди: неон рамка, радар, лазер, тангалар, фара ва карточканинг айланиши ёқмади («бачкана»). Машина ва ҳайдовчи карточкаси v309 даги ҳолида: катта, маълумоти очиқ, босганда айланмайди. `cards.js`, `cards.css` ўчирилган (керак бўлса `4e208fd` да бор). Бундай безакни қайта таклиф қилма.
- Мезон: ҳар бир нарса эгага бир қарашда тушунарли бўлсин.

## Бош саҳифа: дашбордлар қайтди (v310, 24.12)
- Эга сўради: «Умумий / Квартиралар / Машиналар» (`hmVw`) яна энг тепада, «Автопарк ва шу ой ҳисоби» (`.bh-mo`) яшил блок тагида доим очиқ (йиғиладиган эмас). Фақат жойи ўзгарган, рақамлар ўша `homeData`, `ownerDay`.

## Синхронизация тезлиги (v312, 24.12)
- Эга сўради: тўловлар ҳам, GPS ҳам тезроқ янгилансин. Сабаб: `holdRender` GPS тугагунча (36 сониягача) келган тўловни ҳам экранга чиқармасди. Энди GPS пайтида фақат `vehicles` кутади (`renderSoon(t)`), қолгани дарров чизилади.
- `backend.js`: бир вақтда сўралган бўлимлар битта сўровга йиғилади (`fetchColl`, `fetchMany`) ва 1000 талик бўлаклар бирданига юкланади. Бўлакларнинг жами сони (`count`) мос келмаса, кетма-кет қайта ўқилади: бу текширувни олиб ташлама, акс ҳолда тўлов тушиб қолиши мумкин. Жонли алоқа қайта уланса, маълумот қайта ўқилади.
- Янги версия чиққанда `formBusy` бўлса, илова форма бўшагунча қайта юкланмайди. Тест: `node tests/refresh.mjs`, `node tests/sync.cjs`.
- v313, GPS: хизмат сўровлар орасида 1 сония кутишни талаб қилади (`wait`, 1100 мс), буни қисқартирма. Тўлиқ янгиланишдаги кераксиз `/vehicles/<id>` сўрови олинди (вақти икки баробар қисқарди). `glOrder`: очиқ машина биринчи, кейин юраётганлар. `glOver`: жонли жой дарров экранга чиқади, базага ҳар 10 дақиқада ёзилади. Илова очилганда аввал жойлар, кейин `autoKm`, кейин тўлиқ ёзиш; сўнг ҳар дақиқада. Тест: `node tests/gps.cjs`.

## Карточка тепада кичрайиб туради, фара ёнади (v314, 24.12)
- Эга сўради: v310 дан фақат икки нарса қайтди (`cardbar.js`). Машина ва ҳайдовчи карточкаси пастга сурилганда 60px қаторга йиғилиб тепада қолади: исми, рақами, расми ва «Пул олиш»; босилса саҳифа бошига қайтади. Машина очилганда фараси бир марта ёниб ўчади.
- Очиқ карточка v309 даги катта ҳолида. Неон, радар, танга ва айланиш қайтарилмайди.
- Фара жойи ҳар расм учун `LAMP` да: янги машина расмига қўлда қўшилади, йўқ бўлса фара ёнмайди. Тест: `node tests/cardbar.cjs`.

## Қўлдаги пул ва инвестор чекининг тури (v315, 24.12)
- Эга айтди: пулни Мухаммадали юритади, жавобгар ҳам у (асосан карта ўтказмалари). Унинг қўлидаги пул бош саҳифада доим кўринади (`holdTile`, саҳифа `hs_cash`). Ҳисоб: санаб ёзилган пул + ундан кейинги кирим − харажат − инвесторга берилган. Залог кирмайди.
- Бошланғич сумма сверкадан кейин иловада киритилади (`settings/cash-…`, ҳар санаш янги ёзув). Киритилмагунча рақам эмас, «Ҳали киритилмаган» чиқади. `holdCalc` ва rp-bot `cashHold` бир хил: бирга ўзгартирилади.
- Инвесторга пул фақат чек ботга ташланиб тасдиқлангандан кейин ёзилади. Бот нимага деб сўрамайди: турини чекдан ўзи аниқлайди (`payKind`: инвесторга пул, давлат хизмати, жарима, қурилиш, коммунал, бошқа), нотўғри бўлса «Турини ўзгартириш». Сўзсиз сўралган пул «Сабаби: айтилмаган» билан ўтади. Инвестор гапини карточкага «Жавоб» қилиб ёзса, сақланади (`payoutSaid`, `reason`).
- Битта пул икки марта айрилмасин: шу сумма харажатда бўлса ёки машинамизнинг тўланмаган жаримасига мос келса, бот огоҳлантиради (`spentTwin`); илова ҳам харажат ёзишда огоҳлантиради (`paidTwin`).
- Ёзувларда «ака», «Бекзод» ўрнига «Инвестор». Тест: `node tests/cash-hold.cjs`, `node tests/payout.mjs`.
- Жарима битта босишда (`fineOne`): «Ҳайдовчи тўлади» (қарз ҳам, пул ҳаракати ҳам йўқ), «Мен тўладим» (ижара пулидан айрилади, ҳайдовчига қарз), «Қарз тўланди» (ўша пулга бир марта қайтади, ижара кунини ёпмайди ва тушумга қўшилмайди). Сумма ва сана ўзи ёзилади, бошқача бўлса «✏️». Шу тугмалар Жарималар, ҳайдовчи (`drvFines`) ва машина (`cvFines`) карточкасида. Ҳайдовчи йўқ, эски «тўланган» жарима ёки шу сумма аввал ёзилган бўлса, ўзи ёзмайди, форма очилади. «Хато» аввал охирги «Қарз тўланди»ни, кейин тўловни бекор қилади.
- Ҳайдовчи карточкасида «Жаримадан қарзи: X» ёки «қарзи йўқ» доим туради. Қарз ёпилгунча бош саҳифа, Назорат ва эслатма ойнасида «Жарима қарзини тўладими?» чиқади (`fineOwes`). Календарда 🚓: тўланган ва қарз қайтган кун (`fineDays`), фақат кўрсатади.
- Ботда жарима чеки машинамизнинг тўланмаган жаримасига мос келса (`fineHits`: 100, 70, 50%), инвесторга эмас, ҳайдовчининг қарзига ёзиш тугмаси чиқади (`payFine`, ёзувлари иловадаги «Мен тўладим» билан бир хил). Тест: `node tests/fine-payer.cjs`, `node tests/payout.mjs`.
- «Manzul» профили (@manzuluz) ҳам Мухаммадали: иккаласи битта одам, пули битта ҳисобда. Ҳисоблар бирлаштирилмаган, ҳуқуқлари ўзгармаган, фақат янги ёзувда номи Мухаммадали (`myName`).

## Икки марта саналишга қарши тузатишлар (v316, 24.12)
- Эга буюрди: машинани инвестор ўз пулига олади, Мухаммадалидаги пулдан айрилмайди (инвесторнинг вложенияси). Рўйхатдан ўтказиш, нотариус, ишончнома, суғурта ва майда харажатларни Мухаммадали тўлайди, унинг пулидан айрилади. `holdBuy` (илова) ва `BUY` (rp-bot `cashHold`) бир хил: бирга ўзгартирилади.
- Санаш куни вақтсиз, санашдан кейин киритилган ёзув: «Бу пул санашда бормиди?» (`holdAskH`, `holdMark`), жавоби ёзувда `inCash` ёки `notCash` = санаш ID си.
- Бот: давлат хизмати, нотариус/ишончнома ёки суғурта чеки келса битта савол: «Янги олинган машина ҳужжатигами?» (`isCarDoc`, `payCar`, харажат ID `cx_<чек>`, янги машинада `capex`). Инвесторга оддий ўтказма саволсиз қолади. rp-hook `looksPay` суғурта тўлови чекини полис деб ушлаб қолмайди.
- Жарима чеки: ГАИ, МИБ, YHXBB каби номлар ва 3% гача комиссия танилади; аввал ёзилган жарима харажати 45 кунгача изланади (`spentTwin`, `paidTwin`), ҳайдовчи қайтарган пул 10 кунгача (`fineNear`).
- «Ҳайдовчи тўлади» узилиб қолган `finex_` харажатини бекор қилади. Жарима куни ҳамма жойда `fineNow().left`, фоиз ҳамма жойда пастга яхлитланади.

## Коммунал чеки уйга ўзи ёзилади (v318, 24.12)
- Эга сўради: ҳисоблагич кўрсаткичи киритилмайди. Мухаммадали свет, газ, сув чекини ботга ташлайди, бот лицевой счётни ўқиб, тўловни шу уйга ўзи ёзади. Лицевой счётлар квартирани таҳрирлаш формасида: `accSvet`, `accGaz`, `accSuv`, `accOth`, v322 дан `accChiq`, `accIssiq`, `accNalog` (илова `UTILS`, rp-bot `UTIL_F`: бирга ўзгартирилади). Битта рақам икки уйга ёзилмайди.
- Бот (`matchAcc`, `aptReceipt`, `payApt`): рақам айнан битта уйга мос, сумма, сана ва «успешно» аниқ, такрор эмас бўлсагина саволсиз ёзади. Туман кодисиз ёки код билан чиқса, охирги 7 та сон етарли. Ноаниқ бўлса, уйни тугма билан сўрайди, тахмин қилмайди.
- Ёзув: `ops`, `kind:'out'`, `type:'Коммунал'`, `property`, `util`, ID `kx_<чек>` (бекор қилиб қайта ёзилса `_1`). Мухаммадалидаги пулдан айрилади, инвесторга берилган пулга қўшилмайди. «Хато» тугмаси ёзувни `void` қилади. Чекнинг `contract_id` си `apt:<уй>`.
- Лицевой счёт сумма ва тўлов рақамини ўқишдан олдин матндан олинади (`hideAcc`): акс ҳолда кейинги ой чеки «такрор» чиқарди. Тест: `node tests/payout.mjs`, `node tests/apt-util.cjs`.

## Битта уйнинг хоналари (v321, 24.12)
- Эга айтди: «Асака 1, 2, 3», «Глинки 1–5», «8 март 1–3» битта уйнинг хоналари, лицевой счёти уйга битта. Битта чек тўланса, ҳамма хонаси «тўланди» бўлади, пул бир марта айрилади.
- Уй номдан аниқланади: охиридаги рақам хона (`houseName`, `houseKey`; илова ва rp-bot да бир хил, бирга ўзгартирилади). Базада алоҳида «уй» ёзуви йўқ. Лицевой счёт битта хонада сақланса, қолган хоналарига ҳам ёзилади (`mates`), янги хона уйникини ўзи олади.
- Тўлов битта ёзув бўлиб биринчи хона ID сига ёзилади (`homesOf` → `id`), ҳамма жойда уй номи билан кўринади (`homeLbl`, `utilOps` уй бўйича). Тест: `node tests/apt-util.cjs`, `node tests/payout.mjs`.

## «Квартиралар» битта экранда (v322, 24.12)
- Эга сўради: рўйхат узун, ихчам бўлсин. `hoPage`: ҳар уй (`houses()`) битта карточка, хоналари плитка: яшил «тўлади», қизил «−$ қарз», сариқ «бугун»/«таъмир»/«банд», рангсиз «бўш». Фақат ўқийди: `state`, `utilNow`, тепадаги жами қарз `homeData().debtU` билан бир хил (тугаган шартномалар ҳам).
- Хона ёки коммунал босилса пастдан ойна (`hoDraw`, `#hosh`, `HOS`): «Тўланди», «Ижарага бериш» (хона шартномада ўзи танланади, `contracts:contracts:<уй>`), «Очиш», «Таҳрирлаш». Ойна `nav.js` да «Орқага» билан ёпилади. Коммунал тўловлар рўйхати алоҳида саҳифа: `hs_util`. Эга сўради: йиллик уй солиғи ва ҳамма коммунал ҳам шу ойнада битта «Тўланди» тугмаси билан ёзилади (`HOS=['pay',уй,util]`, оддий `data-k="out"` формаси). Ҳаммаси `type:'Коммунал'`, `util`: svet, gaz, suv, chiq, issiq, oth ойлик (`UTILM`), nalog йиллик (`year:'2026'`, йўқ бўлса санасидан; `taxNow`). Солиқнинг бир қисми `part:'1'`: тўлиқ тўланмагунча «✓» эмас, «½». Рақамлари `accChiq`, `accIssiq`, `accNalog` (кадастр рақами, «:», «/», «-» бўлади, солиштириш фақат сонлари бўйича). Бот худди шу ёзувни ёзади: бирга ўзгартирилади. Қидирув бу саҳифадан олинган. Тест: `node tests/apt-page.cjs`.

## Кунлик сверка, инвестор ҳисоботи, машина фойдаси (v317, 24.12)
- Эга айтди: Мухаммадали ойлик ҳам, фоиз ҳам олмайди. Мой, запчаст ва оддий таъмирни ижара пулидан у тўлайди. Катта таъмирни инвестор тўлайди, лекин фақат одам шундай деб белгиласа. Депозит Мухаммадалидаги пулга қўшилмайди, алоҳида «Қайтариладиган пул». Инвесторга пул сўраганида берилади.
- Инвестор тўлаган харажат: `ops` да `payer:'investor'` (бўлмаса Мухаммадали). Иловада «Ким тўлади», ботда «821 таъмир 5000000 инвестор» изоҳи, матни ёки «💼 Инвестор тўлаган» тугмаси (`ex:iv`). Қўлдаги пулдан ва инвесторга тегадиган пулдан айрилмайди, машина фойдасида харажат. `opInv` (илова), `ownOut`/`cashHold`/`invBalance` (rp-bot), rp-mcp `investor_balance`: бирга ўзгартирилади.
- Кунлик сверка: rp-bot `cashcheck` (крон 21:00 Тошкент, `rp_config` «cashq:…» бир кунда битта савол). Мухаммадали ва Manzul профилларига боради, «Ҳа» ёки суммани ёзади, `settings/cash-day-<кун>` ёзилади. Фарқ чиқса эгага хабар. Ноаниқ сумма («5 млн») тахмин қилинмайди. Саволдан кейин ёзув тушса, «Ҳа» эски рақамга ёзилмайди.
- Ойлик ҳисобот: `hs_month` (`monCalc`) ва ҳар ойнинг 1-куни ботда (`runMonthReport`, `digest` ичида): тушди − харажат − инвесторга берилди = қолди; машина соф фойдаси = кирим − ишлаш харажати. Таннарх (`capex`) машина фойдасидан айрилмайди. Илова ва бот `monCalc` бир хил: бирга ўзгартирилади.
- Тест: `node tests/month.cjs`, `node tests/sverka.mjs`, `node tests/staffbot.mjs`.

## «Тўланган» жарима расми (v317, фақат бот, 24.12)
- Эга сўради: E-Jarima'нинг «Qaror to'langan» расми келса, бот уни тўланган деб ўқисин. Олдин иловада бор жаримага «аввал ёзилган» деб жавоб бериб, ўзини очиқ қолдирарди. Энди rp-hook `saveFine` ўша жаримани `paid` қилади (`paidSeen`, `paidDate` = расм келган кун) ва «Жаримани ким тўлади?» деб сўрайди.
- Тугмалар `fp:d` / `fp:o` (`finePayer`), ёзуви иловадаги `fineWrite` ва rp-bot `payFine` билан бир хил: бирга ўзгартирилади. «Мен тўладим» ботда фақат 50% муддатида чиқади, кейин тўланган сумма аниқ эмас, иловада ёзилади. Шу сумма харажат ёки инвесторга берилган деб ёзилган бўлса, ёзмайди.
- Қарор рақами бошқа бўлса, ўзи ёпмайди. Ким тўлагани белгиланмаган (`paidSeen`, `payer` йўқ) жаримага тўлов чеки келса, rp-bot ўшанга ёзади (`fineOpen`). Тест: `node tests/finephoto.mjs`, `node tests/payout.mjs`.

## Кераксиз жойлар олиб ташланди (v319, 24.12)
- Эга танлади: «Коммунал» ҳисоблагичлар бўлими (коммунал чеклар v318 да, квартира карточкасида), «Яна»даги такрор рўйхатлар ва машинадаги «Техник хизмат режаси» йўқ (мой эслатмаси қолган). Инвестор карточкасида ҳар рақам биттадан. «Аввалги кўриниш» қолади: уни асосан Мухаммадали ишлатади, ундаги бош саҳифа ўзгармаган.
- Ботда эрталаб ходимларга битта хабар (09:03, `rp-remind`, `morning` `apt.js` да): квартира, ҳайдовчи қарзи, жарима, мой, муддатлар. `rp-bot` digest фақат ижарачиларнинг ўзига эслатма юборади, `rp-alerts` cron ўчирилган. PDF 11:00 ва 23:00 да қолади (эга сўради).
- Тест: `node tests/cleanup.cjs`, `node tests/remind.mjs`.
- Шунингдек олинган: Созламалардаги «Шахсий хабарлар» (`ownerClock`, серверда уланмаган эди), `three.module.min.js`, `hm-city.svg`, `gps-test.html` ва чақирилмайдиган код. Паспорт ўқиш дастури (`mrz.js`, 4,5 МБ) олдиндан юкланмайди, фақат ҳужжат танланганда. «Ҳар куни эрталаб ҳисобот» ўчирилса, `rp-remind` хабари ҳам бормайди.

## Календар баннери (v320, 24.12)
- Эга танлади: машиналар учун битта календар, «Машиналар календари» (`ganttPage`). «Ижара календари» ичидаги «Гант» ва «Кун» олинди, «Ой», «Ҳафта» ва «Келгуси ижаралар» қолди.
- Кун босилса, шу катак ёнида катта рангли баннер чиқади (`dayBn`, жойи `bnPlace`): қанча берди, қанча қолди, пул қайси куни тушган, дам куни. Пастга рўйхат очилмайди. Баннер, ✕ ёки ўша кун босилса ёпилади. Фақат ўқийди, сонлар `rentDays` тақсимотидан.
- Ҳайдовчи карточкасида календар яшил карточканинг тагида доим очиқ. Қолгани (кун амаллари, «Кунлар» рўйхати, белгилар) битта «Батафсил» тугмасида: пастдан кўтариладиган ойна (`csOpen`, `.cxs`), «Орқага» аввал шу ойнани ёпади. Машина карточкасида календар ўз жойида, баннер ва ойна худди шундай.
- Тўланган кун ҳамма календарда яшил (эга танлади). Календар карточкасига `backdrop-filter` қўйма: ойна ва баннер унинг ичида қисилиб қолади. Тест: `node tests/calendar.cjs`.

## Солиқ ва қолган коммунал чеклари (фақат бот, 24.12)
- Эга сўради: уйларнинг солиғи ҳам, свет, газ, сувдан бошқа коммуналлар ҳам ёзилсин; чек қайси иловадан (Click, Payme, Xazna ва бошқа) келса ҳам бот ўқисин. Пул Мухаммадалидан айрилади, уйга бир марта.
- Турлари (`UTIL`, `UTIL_F`, иловада `UTILS`: бирга ўзгартирилади): `chiq` (`accChiq`), `issiq` (`accIssiq`), `nalog` (`accNalog`, кадастр рақами). Солиқ ёзувида `year` бор, «тўланган» йил бўйича; ёзилмаган бўлса санадан. `part:'1'` солиқнинг бир қисми (илова «½», ботда «½ Бу солиқнинг бир қисми» тугмаси). Қолгани ойга.
- `taxOf`: фақат уй солиғи (мол-мулк, ер) ёки тури айтилмаган солиқ. Даромад, транспорт, ҚҚС ва «солиқ тўловчи», soliq.uz ёзуви уй солиғи эмас. Кадастр тўлиқ мос келсагина саволсиз ёзилади; шу йил солиғи аввал ёзилган бўлса, сўрайди (`taxPaid`).
- Изоҳда уй номи бўлса («Асака солиқ», «glinka svet»), ўша уй (`noteHomes`). Рақам ва изоҳ бошқа уйни кўрсатса, сўрайди. «8 март» изоҳи феврал–апрелда сана ҳам бўлиши мумкин, ўзи ёзмайди.
- СТИР ва ЖШШИР чекдан ўқилса ҳам сақланмайди (`TIN_RE`). Илова номи (`appOf`) фақат кўрсатиш учун. Тест: `node tests/payout.mjs`.

## Тўловга 3 кун қолганда ва Бекзодга хабарлар (v323, 24.12)
- Эга танлади: квартира тўловига 3 кун қолганда хона сариқ бўлади («3 кун», «2 кун», «эртага», «бугун»), яшил хонада кейинги тўлов санаси туради. `APT_SOON=3` илова (`hoRoom`, `remPopData`) ва rp-remind `apt.js` да: бирга ўзгартирилади. Ижарачининг ўзига эслатма аввалгидек 2 кун қолганда.
- Ҳамма огоҳлантириш ва эслатма Бекзодга ҳам боради. Эрталабки хабар, PDF, ойлик ҳисобот `rp_allowed.report` бўйича, акт ва машина расмлари `can_approve` бўйича. Олдин фақат эгага борганлари (тезлик ва GPS, сверка фарқи, қайта юборилган чек, «чек эмас») `rp_config` «gps_alert_to» рўйхати бўйича: rp-gpswatch `ownerChats`, rp-bot `alertChats`.
- Фақат эгада қолган: чекни ва рақамни тасдиқлаш тугмали хабарлар, техник хатолар. Кунлик сверка саволи фақат Мухаммадалига. Тест: `node tests/apt-page.cjs`, `remind.mjs`, `sverka.mjs`, `receipt.mjs`.

## Transport гуруҳи: мавзулар, карточкалар, чеклар архиви (v324, 24.12)
- Эга танлади: мавжуд «Transport» гуруҳи (фақат ходимлар) тартибланади. Ҳар машина («BYD Song Plus · 821») ва ҳар уйга мавзу, ичида қадалган расмли карточка ва еттита тугма, «Бугунги ҳолат», «Инвесторлар», «Аниқланмаган». Эски ёзишмалар «Умумий»да қолади. Умумий «Ҳужжатлар» ва «Жарималар» мавзуси, вариантлар керак эмас.
- Функция `rp-group` (`index.ts`, матнлари `view.js`, формулалар фақат `rp-remind/apt.js` дан). Ҳисобга ҳеч нарса ёзмайди: пул, жарима, муддатлар фақат ўқилади. Чек тасдиғи аввалгидек ботда. `houseName`, `UTIL`, `UTIL_F` rp-bot ва иловадаги билан бир хил: бирга ўзгартирилади.
- Эга гуруҳга «улаш» деб ёзса, шахсий чатига «🔗 Шу гуруҳга улаш» боради; босилмагунча гуруҳга ҳеч нарса ёзилмайди. Бир вақтда битта гуруҳ уланади. Эга аввал янги синов гуруҳида кўради, Transport 2.0 га ўшандан кейин ўзи «улаш» билан ўтади (нусхалар янгисида қайтадан чиқади). «Темы», «Управление темами», «Закрепление сообщений» ёқилган бўлиши шарт.
- Гуруҳда машиналарнинг мавзуси олдиндан бўлиши мумкин (эга айтди): янгиси такрор очилмайди. Telegram ботга мавзулар рўйхатини бермайди, шунинг учун улангач эга ҳар мавзуга «+» ёзади, бот номидан машинани топади (`topicKey`), рўйхатини шахсий чатида кўрсатади, ноаниғини сўрайди. «Тайёр» босилмагунча (`hold`) гуруҳга ҳеч нарса ёзилмайди. Одам очган мавзу (`own`) қайта номланмайди, ёпилмайди.
- Ҳақиқий гуруҳ «Transport 2.0»: гуруҳ номидан («анонимно») ёзган админ ҳам ходим деб олинади (`anon`), саволлар эгага боради. «-1 885 000 2 balon» каби изоҳ чек (`SUM`): суммадаги сон машина рақами деб олинмайди.
- Синхронлаш: cron ҳар 2 дақиқада ва rp-hook2 `groupPing` (чек, расм, rc/ex/fp тугмалари). Бир айланишда 14 тагача чақирув (Telegram чегараси дақиқасига 20): буни оширма. Ботлар `updated_at` ни янгиламайди, шунинг учун ping ҳаммасини қайта ўқийди.
- Чек нусхаси битта хабар: 🟡 кутилмоқда, 🟢 тасдиқланди, 🔴 рад этилди, ⚪ бекор қилинган; кимга тегишлилиги ўзгарса, мавзусига кўчади. Ҳолати `rp_config` `grc:<чек>`.
- Гуруҳга ташланган 3 кундан эски (forward) файл фақат ҳужжат бўлиб сақланади (`arch:true`, ўз санаси билан): тўлов, харажат, жарима, муддат ёзилмайди. Машина ёки уй топилмаса, «Аниқланмаган»да сўрайди. Янги чек гуруҳга ташланса, ҳисобга ёзилмайди, ботга ташлаш кераклиги айтилади.
- Паспорт ва гувоҳнома расми фақат «🪪 Ҳайдовчи ҳужжатлари» тугмасида очилади (эга сўради, 25.12), рақами ёзувда чиқмайди. Гуруҳга ҳайдовчи қўшилмасин: қарз, чеклар ва паспортлар кўринади.
- Илова: чеки бор тўлов ва харажат ёнида «Чекни кўриш» (`payRcpt`, `rcptOpen`). Тест: `node tests/group.mjs`, `node tests/cash-ui.cjs`.
- 25.12 (эга танлади: «Ҳа, тартибла», ва тугмалар тез очилсин деди). Машина ёки уй мавзусига ташланган файл карточкага сақлангач, хабари мавзудан ўчирилади (`tidy`), фақат базадаги файл ичи айнан бир хил чиқса (`stored`). Ўқилмаган, ёзилмаган ёки мавзудан ташқаридаги хабар ўчирилмайди. Бошқа тугмага кирмайдиган файл «Бошқа ҳужжатлар»да.
- Гуруҳдаги файл дарров ўқилмайди: `grf:<хабар>` навбатига ёзилади, `drain` биттадан ўқийди. Сабаб: Telegram битта гуруҳнинг хабарларини навбат билан беради, файл ўқилгунча тугмалар кутиб қоларди. Webhook ичида файл ўқишни қайтарма.
- Тугма фақат ўзига керакли бўлимларни юклайди (`NEED`, view.js): янги бўлим қўшилса, `NEED` ҳам ёзилади. Очилган файлнинг Telegram нусхаси `gfi:<файл>` да, «Орқага» учун карточка боши `grv:` да сақланади.

## Ҳужжатлар ўз тугмасида, PDF ўқиш (фақат бот, 25.12)
- Эга сўради: ҳар ҳужжат ўз тугмасида турсин, чат чўзилмасин. Мавзуда фақат карточка туради: чек фақат тасдиқ кутаётганда кўринади, қарор чиққач расми базада борлиги текширилиб, хабари олинади (`copies`, `done`, `del`) ва «🧾 Квитанциялар»да қолади. Жарима алоҳида хабар бўлиб ёзилмайди, карточкада. «Инвесторлар» ва «Аниқланмаган» аввалгидек.
- Тугмалар: `CAR_BTN` 12 та, `HOME_BTN` 8 та. Рақами (индекси) ўзгартирилмайди, тартиби `CAR_ROWS`, `HOME_ROWS` да. «Жавобгарлик» — my.gov.uz даги «javobgarlik boshqa shaxsga o'tkazilganligi» қоғози (полис эмас), муддати `permits` `liab` дан; ишончнома `proxy` дан.
- Ҳужжат тури НОМИГА қараб: `_shared/doctype.js` (`docType`, `docUntil`), rp-group, rp-hook, rp-hook2 да битта. Сабаб: ишончнома ва лицензиянинг ичида машина рақами ва «техпаспорт серияси» бор, бот уларни техпаспорт деб олиб, машина маълумотини ёзарди. Энди бундай қоғоздан (`isPaper`) машина майдонларига ҳеч нарса ёзилмайди, файли ва ҳужжатдаги муддати (`until`) сақланади.
- PDF: `rp-pdf` алоҳида функция (кутубхонаси оғир: бир сўровда бир нечта файл ўқилса, сервер узади). Бирлаштирма. `_shared/pdf.js`: матни бўлмаса OCR, кейин ичидаги катта расм. Машинаси топилмаса, «Аниқланмаган»да тугма билан сўралади (`gra:`). Тури ноаниқ бўлса, «Бошқа ҳужжатлар»да «→ Лицензия» каби тугма билан ўтказилади (`shelve`, эскиси `kindOld`).
- Аввал сақланганларни тўғрилаш: cron `{resort:true, from, n}` рўйхат, `apply:true` ёзади. «Бугунги ҳолат»да ҳужжат файли йўқ машиналар (`missing`, эга танлади). Тест: `node tests/pdf.mjs`, `node tests/group.mjs`.

## Гуруҳдаги харажат чеки: «Ёзиш» (фақат бот, 25.12)
- Эга сўради: машина мавзусига «-1 885 000 2 balon orqa» каби изоҳ билан ташланган чек битта босишда ёзилсин. rp-group `file()` уни rp-hook2 `groupExpense` га беради: машинаси мавзудан, сумма ва тури фақат изоҳдан (чек расмидан тахмин қилинмайди). Ёзув `pending` да `px_g<гуруҳ>_<хабар>`, мавзуда 🟡 нусхаси «✅ Ёзиш / ❌ Бекор / 💼 Инвестор тўлаган» билан туради (`kbExp`, жавоби `expenseAnswer`). Босилмагунча ҳисобга ёзилмайди.
- Шу машинага шу сумма 5 кун ичида ёзилган ёки кутаётган бўлса, нусхада огоҳлантирилади (`twin`). Ижара, жарима, қарз ва инвесторга берилган пул чеки, уй чеклари бу йўлга кирмайди: аввалгидек ботнинг ўзига ташланади. 3 кундан эски (forward) файл аввалгидек фақат архив.
- Тест: `node tests/staffbot.mjs`, `node tests/group.mjs`.

## Ҳужжатни мазмунига қараб жойлаш (фақат бот, 25.12)
- Эга айтди: 889 нинг ҳужжатлари ўз жойида эмас эди. Сабаби: техкўрик талонининг ичида «техпаспорт» сўзи бор, ID картанинг орқасида эса номи ёзилмаган. Энди `docType` талонни «Техкўрик» деб танийди (кейинги кўрик санаси `until`), `isIdBack`/`idBackOf` картанинг орқасини пастки қатордаги исм бўйича ҳайдовчисига сақлайди. Исм рўйхатдаги битта ҳайдовчига аниқ мос келмаса, мавзудаги машинада қолади.
- «Тилхат» «Шартномалар»да, «Сервис: заказ-наряд» «Бошқа ҳужжатлар»да (харажатга ёзилмайди). Тугма номи «🛡 Суғурта, техкўрик». Ўзимизнинг ҳисобот файли ҳужжат деб олинмайди.
- `resort` энди «Техпаспорт» деб сақланган расмларни ҳам қайта ўқийди; ҳайдовчига ўтса, эски жойи `linkOld` да.

## Мавзу ўзи тозаланади, изоҳ ва овозли хабарлар (фақат бот, 25.12)
- Эга сўради: сақланган хабарларни бот ўзи ўчирсин, чек тагидаги ёзув (мой, балон) ва овозли хабарлар ҳам йўқолмасин. Расм ёки PDF тагидаги ёзув ҳужжатнинг `note` майдонида, файл очилганда 📝 билан чиқади. Бирга юборилган расмларда ҳаммасига ёзилади. Файл аввал изоҳсиз сақланган бўлса, қайта ташланганда изоҳи қўшилади (`annotate`), такрор ёзилмайди.
- Машина ёки уй мавзусидаги ёзма, овозли, аудио ва видео хабар: `rp_docs` coll `gnotes` (`link`, `text`, `t`, `asset`, `by`, `ts`), тугмаси «💬 Изоҳлар» (машинада 12, уйда 8). Ҳисобга ҳеч нарса ёзилмайди. Карточка ичида овоз эшитилмайди: ▶️ мавзуга вақтинча юборади (`grx:`), «Орқага» ёки 10 дақиқадан кейин ўзи олинади. Хабар фақат сақлангандан кейин ўчирилади. Умумий чат ва бошқа мавзуларга тегилмайди.
- Эски чеклар (`Чек…` ҳужжатлар) «Квитанциялар»да, «Архив, ҳисобга қўшилмаган» белгиси билан.
- Ботда «Удаление сообщений» ҳуқуқи бўлиши шарт. Бўлмаса, сақланган хабар `grd:` рўйхатига тушади, ҳуқуқ берилгач cron ўзи ўчиради (`sweep`). Тест: `node tests/group.mjs`.
- Бирданига 100 тагача ташлаш (эга сўради, 25.12): навбат битта айланишга сиғмаса, rp-group ўзини қайта чақиради (`{drain:true}`). Охирида ташлаган одамга битта ҳисобот боради (`grs:`, `tally`, `report`): нечта келди, сақланди, такрор, сўралди, сақланмади. rp-group жавоб бермаса, rp-hook2 503 қайтаради: Telegram хабарни ўзи қайта юборади, йўқолмайди.
- `{recover:{key, from, to, apply}}` (cron калити билан): мавзуда туриб қолган эски хабарларни эганинг чатига узатиб ўқийди, нусхасини дарров ўчиради, кейин оддий навбатга ёзади. `apply` бўлмаса фақат рўйхат.

## Тез тугмалар (фақат бот, 25.12)
- Эга сўради: гуруҳ карточкасидаги тугмалар (техпаспорт, унинг орқаси, чеклар) босилиши билан очилсин.
- Сабаб топилди: Telegram rp-hook2'ни Франкфуртда ишга туширарди, база эса Мумбайда (ap-south-1): ҳар сўров қитъадан ошарди. Webhook манзили энди `rp-hook2?forceFunctionRegion=ap-south-1`, rp-hook2 → rp-group ва rp-group → rp-hook2 чақирувларида `x-region: ap-south-1`. rp-hook2 `setup` ҳам шу параметр билан ўрнатади.
- rp-hook2 webhook калитини хотирада сақлайди (`SEC`), ҳар хабарда базадан сўрамайди.
- rp-group: синхронлаш ҳар карточканинг ҳамма бўлимини олдиндан тайёрлайди: `grw:<карточка>` = `{k, sig, rs, T, V:{n:{text, files, pages}}}` (`prep`). Тугма босилганда гуруҳ, очиқ бўлим ва тайёр бўлим битта сўровда олинади; `sig` (ҳужжатлар, тўловлар), `rs` (чеклар: сони, охирги қўшилгани ва қарор вақти) ва кун мос келса база қайта ўқилмайди, мос келмаса аввалгидек янгидан ўқилади. Машинанинг GPS'дан бошқа маълумоти ўзгарса (`vsig`) синхронлаш қайта ишлайди.
- `preload`: ҳали Telegram'га юкланмаган расм ва PDF эганинг бот чатига овозсиз юборилиб, дарров ўчирилади (`gfi:`), cron айланишида 6 тагача, гуруҳга файл ташланаётганда (`grf:` навбати бор) кутади. Тайёр бўлимдаги файлда `gf` бўлса, босилганда базадан ҳеч нарса сўралмайди. Бор нусха ишлаган бўлса `gfi` қайта ёзилмайди.
- Ҳисобга ҳеч нарса ёзилмайди. Тест: `node tests/group.mjs` («Тез тугмалар» қисми).
