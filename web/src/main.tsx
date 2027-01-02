import * as quickReport from './quick-report';
import * as excelReport from './excel-report';
import * as pdfReport from './pdf-report';
import * as receiptNotification from './receipt-notification';
import * as cameraCapture from './camera-capture';
import * as cameraGeometry from './camera-geometry';
import * as cardBar from './cardbar';
import * as identityDocument from './identity-document';
import * as navigation from './navigation';
import * as vehicleDocument from './vehicle-document';
import * as cardConfetti from './card-confetti';
import * as fleetCelebration from './fleet-celebration';
import { PaymentCelebration } from './screens/payment-celebration';
import { NcPanel } from './screens/nclist';
import { CarActHead, CarActInfo, CarActCompare, CarActPics, CarActDeposit, CarActDocsTitle, PrintableDoc } from './screens/car-act';
import { CarLegacyDash, CarLegacyProfit, CarPermitIntro, CarAddSummary } from './screens/car-overview';
import { CarDetailSummary, CarDetailTitle, CarDetailControl, CarDetailEdit, CarDetailGallery, CarDetailUpload, CarDetailInvestor, CarDetailAudit, CarDetailSettings, CarDetailMonths, CarDetailGpsTitle } from './screens/car-details';
import { CarRentQuick, CarRentVacant, CarRentSummary, CarRentMeta, CarRentPhone, CarRentActions, CarRentPause, CarRentRates } from './screens/car-rent';
import { HomeOverview, HomeLogo } from './screens/home-classic';
import { HomeAptMode, HomeCarMode } from './screens/home-modes';
import { OwnerQuickActions, OwnerBrand, OwnerReceiptActions, OwnerWaiting, OwnerProblems, HomeViewTabs, OwnerDaily, OwnerHeld, OwnerSummary, OwnerInvestors } from './screens/owner-dashboard';
import { LedgerHead, LedgerActions, LedgerSearch, LedgerFilters, LedgerFooter, LedgerAudit } from './screens/ledger';
import { ProfileCalHead, ProfileCalMore, ProfileCalBanner, ProfileCalSummary, ProfileCalNotes, ProfileCalLegend, ProfileCalSheetTitle, ProfileDayHead, ProfileDayActions, ProfileDayExplain, ProfileDayHist } from './screens/profile-calendar';
import { DriverHeroTop, DriverHeroName, DriverHeroMeta, DriverPhoto, DriverFlags, DriverDocsHead, DriverBlack, DriverNoteForm, DriverNotesHead, DriverChainsHead, DriverChainsTotal, DriverListHeading } from './screens/driver-profile';
import { FleetRoot, DriverRoot } from './screens/fleet-root';
import { PermHead, MCPHead, AccessError, PermContent, MCPContent } from './screens/access';
import { FineListHead, FineList } from './screens/fines-page';
import { InvHead, InvEmpty, InvArchive, InvCard, InvDay } from './screens/invest-detail';
import { SettingsCard } from './screens/settings';
import { HoHead, HoSummary, HoDrawer } from './screens/hopage';
import { TenantPage, ContractHead, ContractEmpty } from './screens/tenant';
import { CalendarPage, CalendarEvents } from './screens/calendar';
import { ReportHero, ReportOwner, ReportFilters, ReportRows, ReportExports } from './screens/reports';
import { Menu } from './screens/menu';
import { OwnerPay, DayClassic } from './screens/ownerpay';
import { Faces } from './screens/faces';
import { Hold } from './screens/hold';
// Rental Pro: React экранлари. Эски илова (index.html) ҳар бир экранни чизишдан олдин
// window.RPR.has(ном) ни сўрайди: true бўлса React чизади, бўлмаса эски код чизади.
// Ўчириш тугмаси: config.js даги RP_REACT_ON=false, ёки localStorage rp_react_off=1,
// ёки манзилга ?react=0. Ўчирилса ҳамма экран эскисидек ишлайди.
import { createRoot, type Root } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { createElement, type FunctionComponent } from 'react';
import { makeCalc, makeRentalRates } from './calc';
import { Remind } from './screens/remind';
import { DrvList } from './screens/drvlist';
import { DrvDue } from './screens/drvcard';
import { Rows } from './screens/rows';
import { RentHead } from './screens/renthead';
import { Permits } from './screens/permits';
import { CarTop } from './screens/cartop';
import carTopCss from './screens/cartop.css?inline';
import { fineLaw } from './fine-law';
import * as driverMetrics from './driver-metrics';
import * as listFilters from './list-filters';
import * as documentPermits from './document-permits';
import * as paymentStatus from './payment-status';
import * as occupancy from './occupancy';
import { searchData } from './search-data';
import { reportPeriod } from './report-period';
import { fineDraftPatch } from './fine-draft';
import { FinePayScreen, FineIncidentScreen } from './screens/fineforms';
import fineFormsCss from './screens/fineforms.css?inline';
import { CarPanel } from './screens/carpanel';
import { CvActs } from './screens/cvacts';
import { CvFines, OilBar } from './screens/cvfines';
import { Files, FilesPage } from './screens/files';
import { Gps } from './screens/gps';
import { Hist } from './screens/hist';
import { Chains } from './screens/chains';
import { CvCost } from './screens/cvcost';
import { ExList } from './screens/exlist';
import { BuyRows } from './screens/buyrows';
import { DepCard } from './screens/depcard';
import { CalGrid } from './screens/calgrid';
import { DayRows } from './screens/dayrows';
import { DrvBal, DrvScore } from './screens/drvbal';
import { DrvOps } from './screens/drvops';
import { RentHist } from './screens/renthist';
import { DrvWho } from './screens/drvwho';
import { DnRows } from './screens/dnrows';
import { PayRows } from './screens/payrows';
import { PayGen } from './screens/paygen';
import { HomeSecs } from './screens/homesecs';
import { HomeTiles } from './screens/hometiles';
import { HomeRow } from './screens/homerow';
import { HomeMoney } from './screens/homemoney';
import { HomeBtns } from './screens/homebtns';
import { HomeOcc } from './screens/homeocc';
import { PayChips } from './screens/paychips';
import { FormBox, HxForm, HxBox } from './screens/formbox';
import { HomeDrv } from './screens/homedrv';
import { HomeList } from './screens/homelist';
import { Gaps } from './screens/gaps';
import { Month } from './screens/month';
import { Debts } from './screens/debts';
import { Zalog } from './screens/zalog';
import { AptList } from './screens/aptlist';
import { Ops } from './screens/ops';
import { Audit } from './screens/audit';
import { Invest } from './screens/invest';
import { Carlist } from './screens/carlist';
import { Util } from './screens/util';
import { Daylist } from './screens/daylist';
import { Gantt, GanttHead, GanttDays, GanttPage } from './screens/gantt';
import { install as errInstall } from './errlog';
import { DrvSide } from './screens/drvside';
import { FineSheet } from './screens/finesheet';
import { DrvSheet } from './screens/drvsheet';
import { DrvTiles } from './screens/drvtiles';
import { icon, icons } from './icons3d';
import { Cashlist } from './screens/cashlist';
import { Holist } from './screens/holist';
import { Ctlist } from './screens/ctlist';
import { Remlist } from './screens/remlist';
import { Rpdet } from './screens/rpdet';
import { Expg } from './screens/expg';
import { Find } from './screens/find';
import { AddPage } from './screens/addpage';
import { GpsWatch } from './screens/gpswatch';
import { BackupPage } from './screens/backuppage';
import { Profile } from './screens/profile';
import { Btns } from './screens/btns';

type ScreenFn = FunctionComponent<Record<string, unknown>>;

// 3-босқич: «Ҳужжат муддатлари» экрани ва «Ҳайдовчилар» рўйхати
// 4-босқич, 1-қисм: ҳайдовчи карточкасидаги баланс ва ҳужжат муддатлари
const screens: Record<string, ScreenFn> = { paymentCelebration: PaymentCelebration, ncPanel: NcPanel,  carActHead: CarActHead, carActInfo: CarActInfo, carActCompare: CarActCompare, carActPics: CarActPics, carActDeposit: CarActDeposit, carActDocsTitle: CarActDocsTitle, printableDoc: PrintableDoc,  carLegacyDash: CarLegacyDash, carLegacyProfit: CarLegacyProfit, carPermitIntro: CarPermitIntro, carAddSummary: CarAddSummary,  carDetailSummary: CarDetailSummary, carDetailTitle: CarDetailTitle, carDetailControl: CarDetailControl, carDetailEdit: CarDetailEdit, carDetailGallery: CarDetailGallery, carDetailUpload: CarDetailUpload, carDetailInvestor: CarDetailInvestor, carDetailAudit: CarDetailAudit, carDetailSettings: CarDetailSettings, carDetailMonths: CarDetailMonths, carDetailGpsTitle: CarDetailGpsTitle,  carRentQuick: CarRentQuick, carRentVacant: CarRentVacant, carRentSummary: CarRentSummary, carRentMeta: CarRentMeta, carRentPhone: CarRentPhone, carRentActions: CarRentActions, carRentPause: CarRentPause, carRentRates: CarRentRates,  homeOverview: HomeOverview, homeLogo: HomeLogo, homeAptMode: HomeAptMode, homeCarMode: HomeCarMode, ownerQuickActions: OwnerQuickActions, ownerBrand: OwnerBrand, ownerReceiptActions: OwnerReceiptActions, ownerWaiting: OwnerWaiting, ownerProblems: OwnerProblems, homeViewTabs: HomeViewTabs, ownerDaily: OwnerDaily, ownerHeld: OwnerHeld, ownerSummary: OwnerSummary, ownerInvestors: OwnerInvestors, ledgerHead: LedgerHead, ledgerActions: LedgerActions, ledgerSearch: LedgerSearch, ledgerFilters: LedgerFilters, ledgerFooter: LedgerFooter, ledgerAudit: LedgerAudit, profileCalHead: ProfileCalHead, profileCalMore: ProfileCalMore, profileCalBanner: ProfileCalBanner, profileCalSummary: ProfileCalSummary, profileCalNotes: ProfileCalNotes, profileCalLegend: ProfileCalLegend, profileCalSheetTitle: ProfileCalSheetTitle, profileDayHead: ProfileDayHead, profileDayActions: ProfileDayActions, profileDayExplain: ProfileDayExplain, profileDayHist: ProfileDayHist, driverHeroTop: DriverHeroTop, driverHeroName: DriverHeroName, driverHeroMeta: DriverHeroMeta, driverPhoto: DriverPhoto, driverFlags: DriverFlags, driverDocsHead: DriverDocsHead, driverBlack: DriverBlack, driverNoteForm: DriverNoteForm, driverNotesHead: DriverNotesHead, driverChainsHead: DriverChainsHead, driverChainsTotal: DriverChainsTotal, driverListHeading: DriverListHeading, fleetRoot: FleetRoot, driverRoot: DriverRoot, permHead: PermHead, mcpHead: MCPHead, accessError: AccessError, permContent: PermContent, mcpContent: MCPContent, fineListHead: FineListHead, fineList: FineList, invHead: InvHead, invEmpty: InvEmpty, invArchive: InvArchive, invCard: InvCard, invDay: InvDay, settingsCard: SettingsCard, hoHead: HoHead, hoSummary: HoSummary, hoDrawer: HoDrawer, tenantPage: TenantPage, contractHead: ContractHead, contractEmpty: ContractEmpty, filesPage: FilesPage, calendarPage: CalendarPage, calendarEvents: CalendarEvents, ganttPage: GanttPage, reportHero: ReportHero, reportOwner: ReportOwner, reportFilters: ReportFilters, reportRows: ReportRows, reportExports: ReportExports, menu: Menu, ownerpay: OwnerPay, dayclassic: DayClassic, faces: Faces, hold: Hold, ganttHead: GanttHead, ganttDays: GanttDays, util: Util, btns: Btns, backup: BackupPage, profile: Profile, gpswatch: GpsWatch, addpage: AddPage, find: Find, finepay: FinePayScreen, fineincident: FineIncidentScreen, gaps: Gaps, month: Month, debts: Debts, zalog: Zalog, aptlist: AptList, ops: Ops, audit: Audit, invest: Invest, carlist: Carlist, daylist: Daylist, gantt: Gantt, drvside: DrvSide, finesheet: FineSheet, cashlist: Cashlist, holist: Holist, ctlist: Ctlist, remlist: Remlist, rpdet: Rpdet, expg: Expg, remind: Remind, drvlist: DrvList, drvsheet: DrvSheet, drvtiles: DrvTiles, drvdue: DrvDue, rows: Rows, renthead: RentHead, permits: Permits, cartop: CarTop, carpanel: CarPanel, cvacts: CvActs, cvfines: CvFines, oilbar: OilBar, files: Files, gps: Gps, hist: Hist, chains: Chains, cvcost: CvCost, exlist: ExList, buyrows: BuyRows, depcard: DepCard, calgrid: CalGrid, dayrows: DayRows, drvbal: DrvBal, drvscore: DrvScore, drvops: DrvOps, renthist: RentHist, drvwho: DrvWho, dnrows: DnRows, payrows: PayRows, paygen: PayGen, homesecs: HomeSecs, homedrv: HomeDrv, homelist: HomeList, hometiles: HomeTiles, homerow: HomeRow, homemoney: HomeMoney, homebtns: HomeBtns, homeocc: HomeOcc, paychips: PayChips, formbox: FormBox, hxform: HxForm, hxbox: HxBox };
const roots = new WeakMap<Element, Root>();

function isOff(): boolean {
  try {
    const w = window as unknown as { RP_REACT_ON?: boolean };
    if (w.RP_REACT_ON === false) return true;
    if (localStorage.getItem('rp_react_off') === '1') return true;
    if (/[?&]react=0\b/.test(location.search)) return true;
  } catch {
    /* localStorage йўқ бўлса ҳам ишлайверади */
  }
  return false;
}

errInstall();
// Keep styling in the React bundle; the classic fallback keeps its original styling.
if (!document.getElementById('rp-car-top-style')) {
  const style = document.createElement('style');
  style.id = 'rp-car-top-style';
  style.textContent = carTopCss + fineFormsCss;
  document.head.appendChild(style);
}

// Keep only the date and pure functions. Refresh automatically at a Tashkent day change.
let rates: { date: string; api: ReturnType<typeof makeRentalRates> } | undefined;
function rentalRates(date: string) {
  if (!rates || rates.date !== date) rates = {date, api: makeRentalRates(date)};
  return rates.api;
}
const RPR = {
  version: 190,
  quickReport,
  excelReport,
  pdfReport,
  receiptNotification,
  cameraCapture,
  cameraGeometry,
  cardBar,
  identityDocument,
  navigation,
  vehicleDocument,
  fleetCelebration,
  cardConfetti,
  paymentStatus,
  occupancy,
  documentPermits,
  rentalRates,
  driverMetrics,
  listFilters,
  searchData,
  fineDraftPatch,
  fineLaw,
  // 01.01.2027: «Ҳисобот» даврлари TypeScript'да (эски repBounds/repKey шуни чақиради)
  reportPeriod,
  // 29-иш: ҳайдовчи карточкасидаги 3D белгилар
  icon,
  icons,
  // 2-босқич: пул ҳисоблари (эски формулалар билан бир хил, тестда солиштирилади)
  calc: makeCalc,
  off: isOff(),
  has(name: string): boolean {
    return !RPR.off && Object.prototype.hasOwnProperty.call(screens, name);
  },
  list(): string[] {
    return Object.keys(screens);
  },
  mount(name: string, el: Element, props: Record<string, unknown> = {}): boolean {
    if (!RPR.has(name)) return false;
    let root = roots.get(el);
    if (!root) {
      root = createRoot(el);
      roots.set(el, root);
    }
    // Эски код чизгандан кейин дарҳол таржима ва рақам рамкаси қўйилади, шунинг учун дарҳол чизамиз
    const r = root;
    flushSync(() => r.render(createElement(screens[name], props)));
    return true;
  },
  unmount(el: Element): void {
    const root = roots.get(el);
    if (root) {
      root.unmount();
      roots.delete(el);
    }
  },
};

(window as unknown as { RPR: typeof RPR }).RPR = RPR;
document.documentElement.dataset.react = RPR.off ? 'off' : 'ok';
