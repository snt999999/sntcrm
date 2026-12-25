// Runtime safety: show visible error instead of silent dead interface.
function showAdminRuntimeError(error) {
  const message = error && (error.message || error.reason?.message || String(error)) || "Неизвестная ошибка";
  try {
    console.error("SOLNCANET admin runtime error:", error);
    let box = document.getElementById("adminRuntimeError");
    if (!box) {
      box = document.createElement("div");
      box.id = "adminRuntimeError";
      box.style.cssText = "position:fixed;left:14px;right:14px;top:14px;z-index:2147483647;background:#991b1b;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 18px 60px rgba(0,0,0,.28);font:700 14px/1.45 Arial,sans-serif;";
      document.body && document.body.appendChild(box);
    }
    box.innerHTML = "<b>Ошибка интерфейса CRM</b><br>" + escapeHtml(String(message)) + "<br><small>Обновите страницу с очисткой кеша. Если ошибка повторится — пришлите этот текст.</small>";
  } catch (_) {}
}
if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => showAdminRuntimeError(event.error || event.message));
  window.addEventListener("unhandledrejection", (event) => showAdminRuntimeError(event.reason));
}

let WORKER_PROFILES = [];
let WORKERS = [];
let WORKER_BY_KEY = {};
let crmActiveBranch = 'ekb';
let crmCalendarReady = true;
let crmDirectoryState = null;
const CRM_CITIES = {ekb:'Екатеринбург',tyumen:'Тюмень'};
const CRM_NATIVE_FETCH = window.fetch.bind(window);
function crmFetch(url, options={}) {
  const headers=new Headers(options.headers||{});
  if(headers.has('x-admin-password')&&!headers.has('x-crm-branch'))headers.set('x-crm-branch',crmActiveBranch);
  return CRM_NATIVE_FETCH(url,{...options,headers});
}
function tyumenMode(){return crmActiveBranch==='tyumen';}
function crmCityName(){return CRM_CITIES[crmActiveBranch];}
const ARCHITECTURE_SERVICES = [
  "Тонировка балконов и окон",
  "Тонировка витрин",
  "Бронирование стекол и витрин",
  "Декоративные пленки для офисных перегородок",
  "Замер / консультация",
  "Другое по архитектуре"
];

const AUTO_DEFAULT_INSTALLER = "Роман З";
const AUTO_DEFAULT_RESPONSIBLE = "Роман";
const POLYURETHANE_DEFAULT_SERVICES = [
  "Бронирование лобового стекла",
  "Бронирование фар",
  "Бронирование 1 фары",
  "Бронирование противотуманных фар (1 шт)",
  "Бронирование порогов",
  "Полоса на крышу"
];
const AUTO_PAY_RATES = [
  {
    "code": "Зад.полусфера",
    "direction": "Тонировка",
    "service": "Тонирование задней полусферы",
    "unit": "авто",
    "price": 6000.0,
    "pay": 3000.0
  },
  {
    "code": "Форточки",
    "direction": "Тонировка",
    "service": "Форточки",
    "unit": "пара",
    "price": 1000.0,
    "pay": 1000.0
  },
  {
    "code": "Пер. боковые",
    "direction": "Тонировка",
    "service": "Тонирование передней полусферы",
    "unit": "авто",
    "price": 7000.0,
    "pay": 4000.0
  },
  {
    "code": "Боковые",
    "direction": "Тонировка",
    "service": "Тонирование передних/задних боковых стекол",
    "unit": "пара",
    "price": 4000.0,
    "pay": 2000.0
  },
  {
    "code": "1 боковое",
    "direction": "Тонировка",
    "service": "Тонирование 1 бокового стекла",
    "unit": "шт.",
    "price": 2000.0,
    "pay": 1000.0
  },
  {
    "code": "Лоб. Стекло",
    "direction": "Тонировка",
    "service": "Тонирование лобового стекла",
    "unit": "шт.",
    "price": 4000.0,
    "pay": 2000.0
  },
  {
    "code": "Зад стекло",
    "direction": "Тонировка",
    "service": "Тонирование заднего стекла",
    "unit": "шт.",
    "price": 4000.0,
    "pay": 1500.0
  },
  {
    "code": "Полоса лоб",
    "direction": "Тонировка",
    "service": "Полоса на лобовое стекло",
    "unit": "шт.",
    "price": 1200.0,
    "pay": 1200.0
  },
  {
    "code": "Панорама",
    "direction": "Тонировка",
    "service": "Тонирование панорамы",
    "unit": "шт.",
    "price": 6000.0,
    "pay": 4000.0
  },
  {
    "code": "Люк",
    "direction": "Тонировка",
    "service": "Тонирование люка",
    "unit": "шт.",
    "price": 2000.0,
    "percent": 0.5
  },
  {
    "code": "Демонтаж пленки",
    "direction": "Демонтаж",
    "service": "Демонтаж пленки",
    "unit": "пара",
    "price": "",
    "percent": 0.5
  },
  {
    "code": "Демонтаж клея",
    "direction": "Демонтаж",
    "service": "Демонтаж клея",
    "unit": "пара",
    "price": "",
    "percent": 0.5
  },
  {
    "code": "Брон. Лобового",
    "direction": "Бронирование",
    "service": "Бронирование лобового стекла",
    "unit": "шт.",
    "price": 24000.0,
    "pay": 6000.0
  },
  {
    "code": "Брон. Фар",
    "direction": "Бронирование",
    "service": "Бронирование фар",
    "unit": "пара",
    "price": 6000.0,
    "pay": 2000.0
  },
  {
    "code": "Брон. 1 фары",
    "direction": "Бронирование",
    "service": "Бронирование 1 фары",
    "unit": "шт.",
    "price": 3000.0,
    "pay": 1000.0
  },
  {
    "code": "Брон. Туманок",
    "direction": "Бронирование",
    "service": "Бронирование противотуманных фар (1 шт)",
    "unit": "шт.",
    "price": 500.0,
    "pay": 500.0
  },
  {
    "code": "Брон. Порогов",
    "direction": "Бронирование",
    "service": "Бронирование порогов",
    "unit": "шт.",
    "price": 500.0,
    "pay": 500.0
  },
  {
    "code": "Полоса на крышу",
    "direction": "Бронирование",
    "service": "Полоса на крышу",
    "unit": "шт.",
    "price": 4000.0,
    "pay": 2000.0
  },
  {
    "code": "Антиблик",
    "direction": "Антиблик",
    "service": "Антибликовая плёнка на монитор",
    "unit": "шт.",
    "price": 2000.0,
    "pay": 700.0
  },
  {
    "code": "Доплата",
    "direction": "Доплаты",
    "service": "Доплата",
    "unit": "авто",
    "price": ""
  }
];
const TRASH_STATUSES = new Set(["Отменена", "Удалена", "Отказ", "В корзине", "Удаление", "Событие (удаление)", "Событие удалено"]);
const PAYROLL_STATUSES = new Set(["Выполнено", "Оплачено"]);
const $ = (id) => document.getElementById(id);

let records = [];
let current = null;
let currentUser = null;
let requestCreateMode = false;
let requestCreateCalendarEvent = null;
let cal = new Date();
let selectedCalendarDate = today();
let currentReportType = "requests";
let selectedInstaller = null;
let filesCache = [];
let calendarImportEvents = [];
let quickCalendarEvent = null;
let quickAddSaving = false;
let requestGoogleSyncInFlight = false;
let requestSaving = false;
let focusFilesAfterCreate = false;
let requestFormSnapshot = "";
let requestFormDirty = false;
let quickFormSnapshot = "";
let quickFormDirty = false;
let activeSection = "requests";
let currentClientKey = null;
let smsQueueCache = [];
let currentSmsId = null;
let autosaveTimer = null;
let autosaveBusy = false;
let lastAutosaveSnapshot = "";

const storage = {
  password: "solncanet_admin_password_v9",
  userName: "solncanet_user_name_v41",
  workspace: "solncanet_workspace_v46",
  history: "solncanet_history_v9",
  payroll: "solncanet_payroll_settings_v9",
  notificationLog: "solncanet_notification_log_v19",
  calendarHidden: "solncanet_calendar_hidden_v22",
  activity: "solncanet_activity_v45",
  comments: "solncanet_comments_v45",
  filesFallback: "solncanet_files_fallback_v54",
  quickDraft: "solncanet_quick_draft_v62"
};


const CRM_STORAGE_BASE={...storage};
function setBranchStorage(account){
  for(const key of Object.keys(storage)){
    if(key==='password')continue;
    const keepLegacy=crmActiveBranch==='ekb'&&account.role==='owner';
    storage[key]=CRM_STORAGE_BASE[key]+(keepLegacy?'':':'+crmActiveBranch+':'+account.id);
  }
  currentWorkspace=tyumenMode()?'architecture':localStorage.getItem(storage.workspace)||'all';
}
function activeWorker(w){return !!w&&w.active!==false&&!w.deleted;}
function renderRequestInstallerChoices(assigned=[]){
  const box=$('installerChoices');if(!box)return;
  const keys=new Set(assigned);
  const profiles=WORKER_PROFILES.filter(w=>activeWorker(w)||keys.has(w.key));
  // Legacy assignments without a current profile remain visible in their own record.
  for(const key of keys)if(!profiles.some(w=>w.key===key))profiles.push({key,full:key,active:false});
  box.innerHTML=profiles.map(w=>'<label class="'+(!activeWorker(w)?'archived-installer':'')+'"><input type="checkbox" name="installer" value="'+e(w.key)+'" '+(keys.has(w.key)?'checked':'')+'> '+e(w.full)+(!activeWorker(w)?' (архив)':'')+'</label>').join('')||'<span class="muted-text">Нет действующих монтажников. Добавьте их в настройках филиала.</span>';
  box.querySelectorAll('input').forEach(el=>{
    el.addEventListener('change',updateOrderBonusUI);el.addEventListener('change',scheduleRequestAutosave);
  });
}
function refreshReportInstallerChoices(){
  const box=$('reportInstallerChoices');if(!box)return;
  const eligible=currentReportType==='payroll'?payrollParticipants(payrollRecordsForReport(true)):WORKERS;
  const previous=new Set([...box.querySelectorAll('input:checked')].map(x=>x.value));
  const signature=JSON.stringify(eligible.map(key=>[key,workerLabel(key)]));
  if(box.dataset.workerSignature===signature)return;
  box.dataset.workerSignature=signature;
  box.innerHTML=eligible.map(key=>'<label><input type="checkbox" name="reportInstaller" value="'+e(key)+'" '+(previous.has(key)?'checked':'')+'> '+e(workerLabel(key))+'</label>').join('')||'<span class="muted-text">Нет монтажников с работами за выбранный период.</span>';
  box.querySelectorAll('input').forEach(el=>el.addEventListener('change',()=>{
    if(box.querySelector('input:checked'))els.reportAllInstallers.checked=false;
    updateReportPreview();
  }));
}
function setWorkerDirectory(profiles){
  WORKER_PROFILES=Array.isArray(profiles)?profiles:[];
  WORKERS=WORKER_PROFILES.map(w=>w.key);
  WORKER_BY_KEY=Object.fromEntries(WORKER_PROFILES.map(w=>[w.key,w]));
  const options=(withInactive=false)=>WORKER_PROFILES.filter(w=>withInactive||activeWorker(w)).map(w=>'<option value="'+e(w.key)+'">'+e(w.full)+(activeWorker(w)?'':' (архив)')+'</option>').join('');
  for(const id of ['installerFilter','objectsInstallerFilter','bulkInstallerSelect','myPayrollWorker']){
    const node=$(id);if(!node)continue;
    const value=node.value,first=id==='myPayrollWorker'?'':id==='bulkInstallerSelect'?'<option value="">Не выбрано</option>':'<option value="">Все монтажники</option>';
    node.innerHTML=first+options(id==='myPayrollWorker');
    if([...node.options].some(o=>o.value===value))node.value=value;
  }
  renderRequestInstallerChoices();
  refreshReportInstallerChoices();
}
function configureBranchUI(data){
 crmActiveBranch=data.account.branch;crmCalendarReady=data.calendarReady!==false;
 sessionStorage.setItem('solncanet_crm_branch',crmActiveBranch);
 setBranchStorage(data.account);setWorkerDirectory(data.installers);
 document.body.dataset.branch=crmActiveBranch;
 document.body.dataset.googleCalendar=crmCalendarReady?'enabled':'disabled';
 const branch=$('branchSelect');
 branch.innerHTML=(data.account.branches||[crmActiveBranch]).map(b=>'<option value="'+b+'">'+CRM_CITIES[b]+'</option>').join('');
 branch.value=crmActiveBranch;branch.disabled=data.account.role!=='owner';branch.hidden=data.account.role!=='owner';
 $('branchName').textContent=crmCityName();$('branchName').hidden=data.account.role==='owner';
 document.querySelectorAll('a[href="/nocodb-test"]').forEach(a=>{a.href='#settings';a.onclick=async ev=>{ev.preventDefault();try{const r=await crmFetch('/nocodb-test',{headers:{'x-admin-password':pwd()}}),d=await r.json();directoryMessage(d.ok?'База филиала подключена.':d.error||'Ошибка подключения',!d.ok);}catch(e){directoryMessage(e.message,true);}};});
 document.querySelectorAll('a[href^="zapis.html"]').forEach(a=>a.href='zapis.html'+(tyumenMode()?'?branch=tyumen':''));
 if(tyumenMode()){
   currentWorkspace='architecture';
   for(const id of ['workspaceSelect','editDirection','quickDirection']){const el=$(id);if(el){el.querySelectorAll('option[value="auto"],option[value="all"]').forEach(o=>o.remove());el.value='architecture';}}
   for(const id of ['clientsServiceFilter','objectsServiceFilter','installersServiceFilter','installerDetailsServiceFilter']){
      const el=$(id);if(el)el.querySelectorAll('option').forEach(o=>{if(/автомоб|полусфер|лобов|фар|порог|капот|полиуретан|атермал|керамик/i.test(o.textContent))o.remove();});
   }
   for(const id of ['quickGoogleSync']){const el=$(id);if(el)el.checked=false;}
 }
 updateWorkspaceUI();
}
function switchCrmBranch(branch,openId=''){
 if(currentUser?.role!=='owner'||!Object.hasOwn(CRM_CITIES,branch)||branch===crmActiveBranch)return;
 const select=$('branchSelect');select.value=crmActiveBranch;
 if(!window.solncanetCanReload?.()||b2Uploading||!$('accountEditor').hidden||!$('installerEditor').hidden||document.querySelector('dialog[open]')){alert('Сначала завершите сохранение и закройте открытую форму.');return;}
 sessionStorage.setItem('solncanet_crm_branch',branch);
 const url=new URL(location.href);url.searchParams.delete('open');url.searchParams.delete('branch');
 if(openId)url.searchParams.set('open',openId);
 url.hash='calendar';history.replaceState(null,'',url.href);location.reload();
}
const WORKSPACES = {
  architecture: "Архитектура",
  auto: "Авто",
  all: "Все"
};

let currentWorkspace = localStorage.getItem(storage.workspace) || "all";
let autoRefreshTimer = null;
let lastLoadAt = 0;
let selectedRequestIds = new Set();
let bulkLastPageIds = [];
let contextMenuEl = null;

const els = {
  sidebar: $("sidebar"), mobileMenuBtn: $("mobileMenuBtn"), sidebarCloseBtn: $("sidebarCloseBtn"), sidebarOverlay: $("sidebarOverlay"),
  loginPanel: $("loginPanel"), appPanel: $("appPanel"), loginForm: $("loginForm"), passwordInput: $("passwordInput"), loginMessage: $("loginMessage"), logoutBtn: $("logoutBtn"), refreshBtn: $("refreshBtn"), listBtn: $("listBtn"), calendarBtn: $("calendarBtn"), listView: $("listView"), calendarView: $("calendarView"), requestsBody: $("requestsBody"), calendarGrid: $("calendarGrid"), monthTitle: $("monthTitle"), calendarMonthSummary: $("calendarMonthSummary"), calendarTodayBtn: $("calendarTodayBtn"), calendarCreateDayBtn: $("calendarCreateDayBtn"), calendarDayAgenda: $("calendarDayAgenda"), calendarSelectedDateTitle: $("calendarSelectedDateTitle"), calendarSelectedDateSummary: $("calendarSelectedDateSummary"), calendarSelectedEvents: $("calendarSelectedEvents"), prevMonth: $("prevMonth"), nextMonth: $("nextMonth"), searchInput: $("searchInput"), statusFilter: $("statusFilter"), installerFilter: $("installerFilter"), dateFrom: $("dateFrom"), dateTo: $("dateTo"), clearFiltersBtn: $("clearFiltersBtn"), message: $("message"), statTotal: $("statTotal"), statNew: $("statNew"), statToday: $("statToday"), statWork: $("statWork"), statVolume: $("statVolume"), statFiltered: $("statFiltered"), bulkToolbar: $("bulkToolbar"), bulkSelectedCount: $("bulkSelectedCount"), bulkSelectAll: $("bulkSelectAll"), bulkDeleteBtn: $("bulkDeleteBtn"), bulkStatusSelect: $("bulkStatusSelect"), bulkApplyStatusBtn: $("bulkApplyStatusBtn"), bulkInstallerSelect: $("bulkInstallerSelect"), bulkApplyInstallerBtn: $("bulkApplyInstallerBtn"), bulkExportBtn: $("bulkExportBtn"),
  dialog: $("requestDialog"), dialogTitle: $("dialogTitle"), requestFormError: $("requestFormError"), copyRequestTopBtn: $("copyRequestTopBtn"), editRequestTopBtn: $("editRequestTopBtn"), editClientTopBtn: $("editClientTopBtn"), editClientBox: $("editClientBox"), editRequestBox: $("editRequestBox"), editName: $("editName"), editPhone: $("editPhone"), editNoPhone: $("editNoPhone"), editClientSuggestions: $("editClientSuggestions"), editClientHint: $("editClientHint"), editDate: $("editDate"), editTime: $("editTime"), editStatus: $("editStatus"), editPaymentStatus: $("editPaymentStatus"), editPaymentMethod: $("editPaymentMethod"), editPaymentMethodLabel: $("editPaymentMethodLabel"), editM2: $("editM2"), editOrderBonusRows: $("editOrderBonusRows"), editOrderBonusAddBtn: $("editOrderBonusAddBtn"), editOrderBonusHelp: $("editOrderBonusHelp"), editOrderBonusPreview: $("editOrderBonusPreview"), requestPayrollBonus: $("requestPayrollBonus"), editResponsible: $("editResponsible"), editCompany: $("editCompany"), editDirection: $("editDirection"), editAutoFields: $("editAutoFields"), editAuto: $("editAuto"), editFilm: $("editFilm"), editAutoServices: $("editAutoServices"), editAddServiceBtn: $("editAddServiceBtn"), editAutoTotal: $("editAutoTotal"), editService: $("editService"), editAddress: $("editAddress"), editAdminComment: $("editAdminComment"), saveRequestBtn: $("saveRequestBtn"), cancelRequestBtn: $("cancelRequestBtn"), cancelReason: $("cancelReason"), requestHistoryBox: $("requestHistoryBox"), requestAutosaveStatus: $("requestAutosaveStatus"), requestCommentsBox: $("requestCommentsBox"), requestCommentText: $("requestCommentText"), addRequestCommentBtn: $("addRequestCommentBtn"), activityBody: $("activityBody"), requestGoogleCalendarBox: $("requestGoogleCalendarBox"), requestGoogleCreateBtn: $("requestGoogleCreateBtn"), requestGoogleOpenLink: $("requestGoogleOpenLink"), requestGoogleStatus: $("requestGoogleStatus"), exportBtn: $("exportBtn"),
  clientsBody: $("clientsBody"), objectsBody: $("objectsBody"), installersBody: $("installersBody"), trashBody: $("trashBody"), historyBody: $("historyBody"), historySearchInput: $("historySearchInput"), clearHistoryLocalBtn: $("clearHistoryLocalBtn"), filesBody: $("filesBody"), filesSearchInput: $("filesSearchInput"), filesTypeFilter: $("filesTypeFilter"),
  quickAddBtn: $("quickAddBtn"), quickAddDialog: $("quickAddDialog"), quickSaveBtn: $("quickSaveBtn"), quickFormError: $("quickFormError"), quickName: $("quickName"), quickCompany: $("quickCompany"), quickPhone: $("quickPhone"), quickNoPhone: $("quickNoPhone"), quickClientHint: $("quickClientHint"), quickClientSuggestions: $("quickClientSuggestions"), quickGoogleSync: $("quickGoogleSync"), quickDirection: $("quickDirection"), quickAutoFields: $("quickAutoFields"), quickAuto: $("quickAuto"), quickFilm: $("quickFilm"), quickAutoServices: $("quickAutoServices"), quickAddServiceBtn: $("quickAddServiceBtn"), quickAutoTotal: $("quickAutoTotal"), quickService: $("quickService"), quickServiceLabel: $("quickServiceLabel"), quickM2Label: $("quickM2Label"), quickAddressLabel: $("quickAddressLabel"), editServiceLabel: $("editServiceLabel"), quickDate: $("quickDate"), quickTime: $("quickTime"), quickM2: $("quickM2"), quickAddress: $("quickAddress"), quickComment: $("quickComment"),
  reportDialog: $("reportDialog"), reportTitle: $("reportTitle"), reportDateFrom: $("reportDateFrom"), reportDateTo: $("reportDateTo"), reportStatus: $("reportStatus"), reportFormat: $("reportFormat"), reportAllInstallers: $("reportAllInstallers"), reportInstallersFieldset: $("reportInstallersFieldset"), downloadReportBtn: $("downloadReportBtn"), payrollOptions: $("payrollOptions"), payrollSplitMode: $("payrollSplitMode"), payrollStatusMode: $("payrollStatusMode"), payrollSettingsBody: $("payrollSettingsBody"), savePayrollSettingsBtn: $("savePayrollSettingsBtn"), previewPayrollBtn: $("previewPayrollBtn"), reportPreview: $("reportPreview"),
  clientsSearchInput: $("clientsSearchInput"), clientsDateFrom: $("clientsDateFrom"), clientsDateTo: $("clientsDateTo"), clientsServiceFilter: $("clientsServiceFilter"), clientsFilmFilter: $("clientsFilmFilter"), clientsStatusFilter: $("clientsStatusFilter"), clientsClearFiltersBtn: $("clientsClearFiltersBtn"), clientsStatCount: $("clientsStatCount"), clientsStatRequests: $("clientsStatRequests"), clientsStatM2: $("clientsStatM2"), clientsStatRepeat: $("clientsStatRepeat"),
  objectsSearchInput: $("objectsSearchInput"), objectsDateFrom: $("objectsDateFrom"), objectsDateTo: $("objectsDateTo"), objectsServiceFilter: $("objectsServiceFilter"), objectsStatusFilter: $("objectsStatusFilter"), objectsInstallerFilter: $("objectsInstallerFilter"), objectsM2Min: $("objectsM2Min"), objectsM2Max: $("objectsM2Max"), objectsClearFiltersBtn: $("objectsClearFiltersBtn"), objectsStatCount: $("objectsStatCount"), objectsStatM2: $("objectsStatM2"), objectsStatDone: $("objectsStatDone"), objectsStatWork: $("objectsStatWork"),
  installersSearchInput: $("installersSearchInput"), installersDateFrom: $("installersDateFrom"), installersDateTo: $("installersDateTo"), installersStatusFilter: $("installersStatusFilter"), installersServiceFilter: $("installersServiceFilter"), installersClearFiltersBtn: $("installersClearFiltersBtn"), installersStatJobs: $("installersStatJobs"), installersStatM2: $("installersStatM2"), installersStatAmount: $("installersStatAmount"), installersStatTotal: $("installersStatTotal"), payrollGuide: $("payrollGuide"),
  installerDetailsPanel: $("installerDetailsPanel"), installerDetailsTitle: $("installerDetailsTitle"), installerDetailsInfo: $("installerDetailsInfo"), installerDetailsCloseBtn: $("installerDetailsCloseBtn"), installerDetailsSearchInput: $("installerDetailsSearchInput"), installerDetailsDateFrom: $("installerDetailsDateFrom"), installerDetailsDateTo: $("installerDetailsDateTo"), installerDetailsStatusFilter: $("installerDetailsStatusFilter"), installerDetailsServiceFilter: $("installerDetailsServiceFilter"), installerDetailsM2Min: $("installerDetailsM2Min"), installerDetailsM2Max: $("installerDetailsM2Max"), installerDetailsClearBtn: $("installerDetailsClearBtn"), installerDetailsStatJobs: $("installerDetailsStatJobs"), installerDetailsStatM2: $("installerDetailsStatM2"), installerDetailsStatAmount: $("installerDetailsStatAmount"), installerDetailsStatRate: $("installerDetailsStatRate"), installerDetailsBody: $("installerDetailsBody"),
  notifyTemplate: $("notifyTemplate"), notifyChannel: $("notifyChannel"), notifyMessage: $("notifyMessage"), sendNotifyBtn: $("sendNotifyBtn"), copyNotifyBtn: $("copyNotifyBtn"), requestNotifyStatus: $("requestNotifyStatus"),
  notificationCheckBtn: $("notificationCheckBtn"), smsBalanceBtn: $("smsBalanceBtn"), smsBalanceText: $("smsBalanceText"), notificationSmsStatus: $("notificationSmsStatus"), notificationTelegramStatus: $("notificationTelegramStatus"), testNotifyChannel: $("testNotifyChannel"), testNotifyTo: $("testNotifyTo"), testNotifyMessage: $("testNotifyMessage"), sendTestNotifyBtn: $("sendTestNotifyBtn"), copyTestNotifyBtn: $("copyTestNotifyBtn"), notificationStatus: $("notificationStatus"), notificationTemplatesList: $("notificationTemplatesList"), notificationLogBody: $("notificationLogBody"), sigmaStatusId: $("sigmaStatusId"), checkSigmaStatusBtn: $("checkSigmaStatusBtn"), sigmaStatusText: $("sigmaStatusText"), smsQueueRefreshBtn: $("smsQueueRefreshBtn"), smsQueueRunBtn: $("smsQueueRunBtn"), smsQueueSearch: $("smsQueueSearch"), smsQueueStatus: $("smsQueueStatus"), smsQueueFrom: $("smsQueueFrom"), smsQueueTo: $("smsQueueTo"), smsQueueBody: $("smsQueueBody"), smsQueueStatusText: $("smsQueueStatusText"), smsStatTotal: $("smsStatTotal"), smsStatPlanned: $("smsStatPlanned"), smsStatSent: $("smsStatSent"), smsStatErrors: $("smsStatErrors"), smsDetailDialog: $("smsDetailDialog"), smsDetailTitle: $("smsDetailTitle"), smsDetailSubtitle: $("smsDetailSubtitle"), smsDetailStatusPill: $("smsDetailStatusPill"), smsDetailClient: $("smsDetailClient"), smsDetailPhone: $("smsDetailPhone"), smsDetailRequestId: $("smsDetailRequestId"), smsDetailSigmaId: $("smsDetailSigmaId"), smsDetailClientId: $("smsDetailClientId"), smsDetailDelivery: $("smsDetailDelivery"), smsDetailMessage: $("smsDetailMessage"), smsDetailService: $("smsDetailService"), smsDetailCheckBtn: $("smsDetailCheckBtn"), smsDetailCopyIdBtn: $("smsDetailCopyIdBtn"), smsDetailSendNowBtn: $("smsDetailSendNowBtn"), smsDetailOpenRequestBtn: $("smsDetailOpenRequestBtn"), smsDetailCancelBtn: $("smsDetailCancelBtn"), smsDetailStatusText: $("smsDetailStatusText"), scheduleSmsTemplate: $("scheduleSmsTemplate"), scheduleSmsDate: $("scheduleSmsDate"), scheduleSmsTime: $("scheduleSmsTime"), scheduleSmsMessage: $("scheduleSmsMessage"), scheduleSmsBtn: $("scheduleSmsBtn"), scheduleDefaultSmsBtn: $("scheduleDefaultSmsBtn"), scheduleSmsStatus: $("scheduleSmsStatus"),
  calendarImportCheckBtn: $("calendarImportCheckBtn"), calendarImportLoadBtn: $("calendarImportLoadBtn"), calendarImportSearch: $("calendarImportSearch"), calendarImportFrom: $("calendarImportFrom"), calendarImportTo: $("calendarImportTo"), calendarImportMode: $("calendarImportMode"), calendarImportTodayBtn: $("calendarImportTodayBtn"), calendarImportWeekBtn: $("calendarImportWeekBtn"), calendarImportStatus: $("calendarImportStatus"), calendarImportList: $("calendarImportList"), calendarImportStatTotal: $("calendarImportStatTotal"), calendarImportStatWork: $("calendarImportStatWork"), calendarImportStatImported: $("calendarImportStatImported"), calendarImportStatHidden: $("calendarImportStatHidden"),
  topQuickAddBtn: $("topQuickAddBtn"), topRefreshBtn: $("topRefreshBtn"), topReportsBtn: $("topReportsBtn"), globalSearchInput: $("globalSearchInput"), globalSearchResults: $("globalSearchResults"),
  clientCardDialog: $("clientCardDialog"), clientCardTitle: $("clientCardTitle"), clientCardSubtitle: $("clientCardSubtitle"), clientCardEditBtn: $("clientCardEditBtn"), clientCardQuickBtn: $("clientCardQuickBtn"), clientCardStatRequests: $("clientCardStatRequests"), clientCardStatM2: $("clientCardStatM2"), clientCardStatDone: $("clientCardStatDone"), clientCardStatLast: $("clientCardStatLast"), clientCardInfo: $("clientCardInfo"), clientCardAddresses: $("clientCardAddresses"), clientCardRequestsBody: $("clientCardRequestsBody"), clientCardFiles: $("clientCardFiles"), clientCardComments: $("clientCardComments")
};

const MAX_ORDER_BONUS_ROWS = 30;
let orderBonusRows = [];
const STAFF_ALLOWED_SECTIONS = new Set(["requests", "calendar", "clients", "objects", "files", "myPayroll"]);
const CALENDAR_CREATE_START_HOUR = 8;
const CALENDAR_CREATE_END_HOUR = 21;

const NOTIFICATION_TEMPLATES = {
  confirm: { title: "Подтверждение записи", text: "СОЛНЦАНЕТ: запись оформлена на {date} в {time}." },
  reminder: { title: "Напоминание за день", text: "СОЛНЦАНЕТ: напоминаем о записи {date} в {time}." },
  reminder2h: { title: "Напоминание за 2 часа", text: "СОЛНЦАНЕТ: до записи осталось 2 часа." },
  reschedule: { title: "Перенос записи", text: "СОЛНЦАНЕТ: запись перенесена на {date} в {time}." },
  review: { title: "Благодарность + отзыв", text: "Спасибо, что выбрали СОЛНЦАНЕТ! Оставьте отзыв: https://clck.su/solncanet" }
};

let personalPayrollSequence=0, payrollSettingsPublishing=false, payoutSaving=false;
let b2Uploading=false,b2ActiveInput=null,b2UploadBatch=null;
const b2RetryBatches=new Map();
window.solncanetCanReload = () => !b2Uploading && !document.querySelector("dialog[open]") && !hasAnyUnsavedChanges() && !requestSaving && !quickAddSaving && !autosaveBusy && !payrollSettingsPublishing && !payoutSaving && !($("payoutAmount")?.value);
const galleryCache=new Map(),galleryPending=new Map();let galleryBytes=0,galleryEpoch=0,galleryViewSeq=0;
try { init(); } catch (error) { showAdminRuntimeError(error); }

function init() {
  $('branchSelect').addEventListener('change',ev=>switchCrmBranch(ev.target.value));
  initBranchDirectoryUI();
  const saved = localStorage.getItem(storage.password);
  if (saved) login(saved);

  els.loginForm.addEventListener("submit", (e) => { e.preventDefault(); login(els.passwordInput.value.trim()); });
  els.logoutBtn.addEventListener("click", async () => { if(b2Uploading)return msg("Дождитесь окончания загрузки файлов."); els.logoutBtn.disabled=true; try { await window.crmPushLogout?.(pwd()); } finally { els.logoutBtn.disabled=false; } galleryClear(); localStorage.removeItem(storage.password); localStorage.removeItem(storage.userName); records = []; currentUser = null; clearPersonalPayroll(); sessionStorage.removeItem("solncanet_crm_branch"); location.replace(location.pathname); });
  els.refreshBtn.addEventListener("click", load);
  els.listBtn.addEventListener("click", () => setView("list"));
  els.calendarBtn.addEventListener("click", () => setView("calendar"));
  els.prevMonth.addEventListener("click", () => { cal.setMonth(cal.getMonth() - 1); render(); });
  els.nextMonth.addEventListener("click", () => { cal.setMonth(cal.getMonth() + 1); render(); });
  if (els.calendarTodayBtn) els.calendarTodayBtn.addEventListener("click", () => { const now = new Date(); cal = new Date(now.getFullYear(), now.getMonth(), 1); selectedCalendarDate = today(); render(); });
  if (els.calendarCreateDayBtn) els.calendarCreateDayBtn.addEventListener("click", () => openQuickAddFromCalendarSlot(selectedCalendarDate || today(), "10:00"));
  initOnlineBookingPanel();
  initMobileSidebar();
  initMobileBottomNav();
  initMobileWorkspace();
  initAccidentalActionProtection();
  initClickableRows();
  initContextMenu();
  initAutoServiceDatalist();
  initAddressAutocompletes();
  initDialogBackdropClose();
  initDialogVisualViewport();

  [els.searchInput, els.statusFilter, els.installerFilter, els.dateFrom, els.dateTo].forEach((el) => {
    el.addEventListener("input", renderAll);
    el.addEventListener("change", renderAll);
  });

  els.clearFiltersBtn.addEventListener("click", clearFilters);
  if (els.bulkSelectAll) els.bulkSelectAll.addEventListener("change", () => setBulkPageSelection(els.bulkSelectAll.checked));
  if (els.bulkDeleteBtn) els.bulkDeleteBtn.addEventListener("click", bulkMoveToTrash);
  if (els.bulkApplyStatusBtn) els.bulkApplyStatusBtn.addEventListener("click", bulkApplyStatus);
  if (els.bulkApplyInstallerBtn) els.bulkApplyInstallerBtn.addEventListener("click", bulkApplyInstaller);
  if (els.bulkExportBtn) els.bulkExportBtn.addEventListener("click", bulkExportSelected);
  els.saveRequestBtn.addEventListener("click", saveRequest);
  const requestCreateForFilesBtn = $("requestCreateForFilesBtn");
  if (requestCreateForFilesBtn) requestCreateForFilesBtn.addEventListener("click", createRequestAndOpenFiles);
  if (els.copyRequestTopBtn) els.copyRequestTopBtn.addEventListener("click", copyCurrentRequest);
  if (els.editRequestTopBtn) els.editRequestTopBtn.addEventListener("click", focusRequestEditBlock);
  if (els.editClientTopBtn) els.editClientTopBtn.addEventListener("click", focusClientEditBlock);
  initRequestAutosave();
  if (els.addRequestCommentBtn) els.addRequestCommentBtn.addEventListener("click", addRequestComment);
  if (els.requestGoogleCreateBtn) els.requestGoogleCreateBtn.addEventListener("click", createOrUpdateGoogleCalendarForCurrent);
  els.cancelRequestBtn.addEventListener("click", cancelCurrentRequest);
  els.exportBtn.addEventListener("click", () => setSection("reports"));
  els.quickAddBtn.addEventListener("click", openQuickAdd);
  if (els.topQuickAddBtn) els.topQuickAddBtn.addEventListener("click", openQuickAdd);
  if (els.topRefreshBtn) els.topRefreshBtn.addEventListener("click", load);
  if (els.workspaceSelect) els.workspaceSelect.addEventListener("change", () => setWorkspace(els.workspaceSelect.value));
  initWorkspaceSegment();
  if (els.quickDirection) els.quickDirection.addEventListener("change", updateQuickDirectionUI);
  if (els.editDirection) els.editDirection.addEventListener("change", updateEditDirectionUI);
  if (els.quickAddServiceBtn) els.quickAddServiceBtn.addEventListener("click", () => addAutoServiceRow("quick"));
  if (els.editAddServiceBtn) els.editAddServiceBtn.addEventListener("click", () => addAutoServiceRow("edit"));
  if (els.editOrderBonusAddBtn) els.editOrderBonusAddBtn.addEventListener("click", addOrderBonusRow);
  if (els.editOrderBonusRows) {
    els.editOrderBonusRows.addEventListener("input", handleOrderBonusRowInput);
    els.editOrderBonusRows.addEventListener("change", handleOrderBonusRowInput);
    els.editOrderBonusRows.addEventListener("click", handleOrderBonusRowClick);
  }
  if (els.editM2) els.editM2.addEventListener("input", renderOrderBonusPreview);
  document.querySelectorAll('[name="installer"]').forEach(el => el.addEventListener("change", updateOrderBonusUI));
  if (els.topReportsBtn) els.topReportsBtn.addEventListener("click", () => openReport("payroll"));
  initPersonalPayroll();
  if (els.globalSearchInput) els.globalSearchInput.addEventListener("input", renderGlobalSearch);
  if (els.globalSearchInput) els.globalSearchInput.addEventListener("focus", renderGlobalSearch);
  if (els.globalSearchResults) els.globalSearchResults.addEventListener("click", handleGlobalSearchClick);
  if (els.clientCardEditBtn) els.clientCardEditBtn.addEventListener("click", editClientCardFromClientDialog);
  if (els.clientCardQuickBtn) els.clientCardQuickBtn.addEventListener("click", quickAddFromClientCard);
  els.quickSaveBtn.addEventListener("click", saveQuickAdd);
  initQuickDraftTracking();
  [els.quickName, els.quickCompany].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderQuickClientSuggestions);
    el.addEventListener("focus", renderQuickClientSuggestions);
  });
  if (els.quickPhone) {
    els.quickPhone.addEventListener("input", handleQuickPhoneInput);
    els.quickPhone.addEventListener("focus", handleQuickPhoneFocus);
    els.quickPhone.addEventListener("keydown", handleQuickPhoneKeydown);
  }
  if (els.quickClientSuggestions) {
    els.quickClientSuggestions.addEventListener("click", handleQuickClientSuggestionClick);
  }
  [els.editName, els.editCompany].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderEditClientSuggestions);
    el.addEventListener("focus", renderEditClientSuggestions);
  });
  if (els.editPhone) {
    els.editPhone.addEventListener("input", handleEditPhoneInput);
    els.editPhone.addEventListener("focus", handleEditPhoneFocus);
    els.editPhone.addEventListener("keydown", handleEditPhoneKeydown);
  }
  els.editNoPhone?.addEventListener("change", () => { toggleNoPhone("edit"); scheduleRequestAutosave(); });
  els.quickNoPhone?.addEventListener("change", () => { toggleNoPhone("quick"); markQuickDirty(); });
  if (els.editClientSuggestions) {
    els.editClientSuggestions.addEventListener("click", handleEditClientSuggestionClick);
  }
  document.addEventListener("click", (event) => {
    if (els.globalSearchInput && els.globalSearchResults && !els.globalSearchInput.contains(event.target) && !els.globalSearchResults.contains(event.target)) {
      els.globalSearchResults.hidden = true;
    }
    if ([els.quickName, els.quickCompany, els.quickPhone].some((el) => el && el.contains(event.target))) return;
    if (els.quickClientSuggestions && els.quickClientSuggestions.contains(event.target)) return;
    if ([els.editName, els.editCompany, els.editPhone].some((el) => el && el.contains(event.target))) return;
    if (els.editClientSuggestions && els.editClientSuggestions.contains(event.target)) return;
    if (els.quickAddDialog?.open) hideQuickClientSuggestions();
    if (els.dialog?.open) hideEditClientSuggestions();
  });
  els.filesSearchInput.addEventListener("input", renderFiles);
  els.filesTypeFilter.addEventListener("change", renderFiles);
  initFileServiceEvents();
  $("galleryClearBtn")?.addEventListener("click",()=>{galleryClear();msg("Кеш фотографий очищен");});
  els.historySearchInput.addEventListener("input", renderHistorySection);
  els.clearHistoryLocalBtn.addEventListener("click", clearLocalHistory);
  initNotifications();
  initCalendarImport();

  [els.clientsSearchInput, els.clientsDateFrom, els.clientsDateTo, els.clientsServiceFilter, els.clientsFilmFilter, els.clientsStatusFilter].forEach((el) => el && el.addEventListener("input", renderClients));
  [els.clientsDateFrom, els.clientsDateTo, els.clientsServiceFilter, els.clientsStatusFilter].forEach((el) => el && el.addEventListener("change", renderClients));
  if (els.clientsClearFiltersBtn) els.clientsClearFiltersBtn.addEventListener("click", clearClientFilters);

  [els.objectsSearchInput, els.objectsDateFrom, els.objectsDateTo, els.objectsServiceFilter, els.objectsStatusFilter, els.objectsInstallerFilter, els.objectsM2Min, els.objectsM2Max].forEach((el) => el && el.addEventListener("input", renderObjects));
  [els.objectsDateFrom, els.objectsDateTo, els.objectsServiceFilter, els.objectsStatusFilter, els.objectsInstallerFilter].forEach((el) => el && el.addEventListener("change", renderObjects));
  if (els.objectsClearFiltersBtn) els.objectsClearFiltersBtn.addEventListener("click", clearObjectFilters);

  [els.installersSearchInput, els.installersDateFrom, els.installersDateTo, els.installersStatusFilter, els.installersServiceFilter].forEach((el) => el && el.addEventListener("input", renderInstallers));
  [els.installersDateFrom, els.installersDateTo, els.installersStatusFilter, els.installersServiceFilter].forEach((el) => el && el.addEventListener("change", renderInstallers));
  if (els.installersClearFiltersBtn) els.installersClearFiltersBtn.addEventListener("click", clearInstallerFilters);

  [els.installerDetailsSearchInput, els.installerDetailsDateFrom, els.installerDetailsDateTo, els.installerDetailsStatusFilter, els.installerDetailsServiceFilter, els.installerDetailsM2Min, els.installerDetailsM2Max].forEach((el) => el && el.addEventListener("input", renderInstallerDetails));
  [els.installerDetailsDateFrom, els.installerDetailsDateTo, els.installerDetailsStatusFilter, els.installerDetailsServiceFilter].forEach((el) => el && el.addEventListener("change", renderInstallerDetails));
  if (els.installerDetailsClearBtn) els.installerDetailsClearBtn.addEventListener("click", clearInstallerDetailsFilters);
  if (els.installerDetailsCloseBtn) els.installerDetailsCloseBtn.addEventListener("click", closeInstallerDetails);

  document.querySelectorAll("[data-section]").forEach((link) => link.addEventListener("click", (e) => { e.preventDefault(); setSection(link.dataset.section); }));
  document.querySelectorAll("[data-report]").forEach((button) => button.addEventListener("click", () => openReport(button.dataset.report)));

  if (els.reportAllInstallers) els.reportAllInstallers.addEventListener("change", () => {
    if (els.reportAllInstallers.checked) document.querySelectorAll('[name="reportInstaller"]').forEach((c) => c.checked = false);
    updateReportPreview();
  });
  document.querySelectorAll('[name="reportInstaller"]').forEach((c) => c.addEventListener("change", () => {
    if ([...document.querySelectorAll('[name="reportInstaller"]')].some((x) => x.checked)) els.reportAllInstallers.checked = false;
    updateReportPreview();
  }));
  [els.reportDateFrom, els.reportDateTo, els.reportStatus, els.reportFormat, els.payrollSplitMode, els.payrollStatusMode].forEach((el) => el && el.addEventListener("change", updateReportPreview));

  if ($("payrollShowAllRates")) $("payrollShowAllRates").addEventListener("change", syncPayrollRatesScope);
  if (els.savePayrollSettingsBtn) els.savePayrollSettingsBtn.addEventListener("click", publishPayrollSettings);
  if (els.previewPayrollBtn) els.previewPayrollBtn.addEventListener("click", updateReportPreview);
  if (els.downloadReportBtn) els.downloadReportBtn.addEventListener("click", downloadReport);
  if (els.payrollSettingsBody) els.payrollSettingsBody.addEventListener("input", () => { savePayrollSettingsFromForm(); updateReportPreview(); });

  setDefaultDates();
  renderPayrollSettings();
}

function initMobileWorkspace(){
 const mq=window.matchMedia('(max-width: 1000px)');
 const header=document.querySelector('.crm-app-header'),search=$('mobileGlobalSearchToggle'),input=$('globalSearchInput');
 const searchHints={globalSearchInput:'Поиск по CRM',searchInput:'Поиск заявок',clientsSearchInput:'Поиск клиентов',objectsSearchInput:'Поиск объектов',installersSearchInput:'Поиск монтажников',installerDetailsSearchInput:'Поиск работ',smsQueueSearch:'Поиск SMS',filesSearchInput:'Поиск файлов',historySearchInput:'Поиск по истории',calendarImportSearch:'Поиск записей'};
 const originalHints=new Map(Object.keys(searchHints).map(id=>[id,$(id)?.placeholder||'']));
 const closeSearch=()=>{header?.classList.remove('crm-search-open');search?.setAttribute('aria-expanded','false');};
 search?.addEventListener('click',()=>{
  const open=header.classList.toggle('crm-search-open');search.setAttribute('aria-expanded',String(open));
  if(open)input.focus({preventScroll:true});else{input.blur();$('globalSearchResults').hidden=true;}
 });
 $('mobileRefreshBtn')?.addEventListener('click',()=>{closeMobileSidebar();load();});
 $('mobileLogoutBtn')?.addEventListener('click',()=>{$('logoutBtn').click();});
 // On phones, move the real push controls into the menu rather than creating duplicate handlers.
 const push=document.querySelector('.crm-push-panel'),pushAnchor=document.createComment('push-controls');
 if(push)push.before(pushAnchor);
 function setupFilters(){
  for(const panel of document.querySelectorAll('.filters,.section-filters,.file-search-panel,.sms-queue-toolbar')){
   if(panel.classList.contains('crm-mobile-filters'))continue;
   const children=[...panel.children],primary=children.find(n=>n.matches('input:not([type=date]):not([type=number]):not([type=hidden])'));
   if(!primary)continue;
   panel.classList.add('crm-mobile-filters');primary.classList.add('crm-mobile-filter-search');
   const btn=document.createElement('button');btn.type='button';btn.className='crm-mobile-only crm-filter-toggle';btn.textContent='Фильтры';btn.setAttribute('aria-expanded','false');
   primary.after(btn);
   for(const node of children){
    if(node===primary)continue;
    if(node.matches('input[type=date]')){
     const label=document.createElement('label');label.className='crm-date-filter crm-filter-extra';
     const title=document.createElement('span');title.className='crm-mobile-only';title.textContent=node.title||(/from/i.test(node.id)?'С даты':'По дату');
     node.before(label);label.append(title,node);
    }else node.classList.add('crm-filter-extra');
   }
   const update=()=>{
    const active=[...panel.querySelectorAll('.crm-filter-extra input,.crm-filter-extra select,input.crm-filter-extra,select.crm-filter-extra')].filter(el=>el.value&&el.value!=='all'&&el.id!=='workspaceSelect').length;
    const mode=panel.querySelector('.workspace-pill.active');const direction=mode&&mode.dataset.workspaceMode!=='all'&&document.body.dataset.branch!=='tyumen'?1:0;
    btn.textContent='Фильтры'+(active+direction?' · '+(active+direction):'');
   };
   btn.addEventListener('click',()=>{const open=panel.classList.toggle('crm-filters-open');btn.setAttribute('aria-expanded',String(open));});
   panel.addEventListener('input',update);panel.addEventListener('change',update);
   panel.addEventListener('click',()=>queueMicrotask(update));panel.addEventListener('crm-filter-sync',update);update();
  }
 }
 // Statistics are accessible on demand, leaving the first screen for records.
 for(const stats of document.querySelectorAll('.workspace-section > .stats:not(.personal-payroll-stats)')){
  const btn=document.createElement('button');btn.type='button';btn.className='crm-mobile-only crm-stats-toggle';btn.setAttribute('aria-expanded','false');
  stats.classList.add('crm-collapsible-stats');stats.before(btn);
  btn.textContent='Сводка';
  btn.addEventListener('click',()=>{const open=stats.classList.toggle('crm-stats-open');btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'Скрыть сводку':'Сводка';});
 }
 const sms=$('smsSection'),smsHead=sms?.querySelector('.admin-head');
 if(smsHead){
  const toggle=document.createElement('button');toggle.type='button';toggle.className='crm-mobile-only crm-sms-tools';toggle.textContent='Управление SMS';toggle.setAttribute('aria-expanded','false');
  smsHead.after(toggle);
  toggle.addEventListener('click',()=>{const open=sms.classList.toggle('crm-sms-tools-open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Скрыть управление':'Управление SMS';});
 }
 const payout=$('payoutForm'),payoutToggle=$('mobilePayoutToggle');
 payoutToggle?.addEventListener('click',()=>{const open=payout.classList.toggle('crm-payout-open');payoutToggle.setAttribute('aria-expanded',String(open));payoutToggle.textContent=open?'Свернуть форму':'+ Добавить выплату';});
 const request=$('requestDialog'),more=$('mobileRequestMore');
 more?.addEventListener('click',()=>{const open=request.classList.toggle('crm-request-more-open');more.setAttribute('aria-expanded',String(open));more.textContent=open?'Скрыть действия':'Ещё действия';});
 request?.addEventListener('close',()=>{request.classList.remove('crm-request-more-open');more?.setAttribute('aria-expanded','false');if(more)more.textContent='Ещё действия';});
 setupFilters();
 // The same live tables are used on both devices: preserve cells and their listeners,
 // wrapping their values only in mobile mode. Labels are derived from actual headers.
 const selector='.table-card table,.directory-table table,.personal-payroll-table table,.payroll-table-wrap table,#reportPreview table';
 let scheduled=false;
 const updateTables=()=>{
  scheduled=false;
  for(const table of document.querySelectorAll(selector)){
   if(table.closest('#filePreviewDialog')||table.parentElement.closest('table'))continue;
   if(!mq.matches){
    if(!table.classList.contains('crm-mobile-table'))continue;
    table.classList.remove('crm-mobile-table');table.parentElement.classList.remove('crm-mobile-table-host');
    for(const value of table.querySelectorAll('.crm-cell-value'))value.replaceWith(...value.childNodes);
    continue;
   }
   const heads=table.tHead?.rows;
   if(!heads||heads.length!==1)continue;
   const labels=[...heads[0].cells].map(h=>h.textContent.trim());
   if(!labels.length||[...heads[0].cells].some(h=>h.colSpan!==1))continue;
   const rows=[...table.tBodies].flatMap(b=>[...b.rows]);
   if(rows.some(r=>r.cells.length!==labels.length&&!(r.cells.length===1&&r.cells[0].colSpan>1)))continue;
   table.classList.add('crm-mobile-table');table.parentElement.classList.add('crm-mobile-table-host');
   for(const row of rows){
    if(row.cells.length===1&&row.cells[0].colSpan>1){row.classList.add('crm-empty-row');continue;}
    for(const [i,cell] of [...row.cells].entries()){
     let label=labels[i];
     if(cell.classList.contains('bulk-check-cell'))label='Выбор';
     else if(!label)label=(cell.querySelector('button,a')?'Действия':'');
     cell.dataset.mobileLabel=label;
     cell.classList.toggle('crm-cell-actions',!labels[i]&&!!cell.querySelector('button,a')||label==='Действия'||cell.classList.contains('sms-actions'));
     const plain=cell.textContent.trim();
     cell.classList.toggle('crm-cell-empty',!cell.querySelector('input,button,select,a,textarea')&&(!plain||plain==='—'||plain==='-'));
     if(!cell.querySelector(':scope > .crm-cell-value')){
      const value=document.createElement('div');value.className='crm-cell-value';value.append(...cell.childNodes);cell.append(value);
     }
    }
   }
  }
 };
 const scheduleTables=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(updateTables);}};
 const observer=new MutationObserver(changes=>{
  if(!mq.matches)return;
  if(changes.some(change=>change.target instanceof Element&&(change.target.closest('table')||[...change.addedNodes].some(n=>n instanceof Element&&(n.matches('table')||n.querySelector('table'))))))scheduleTables();
 });
 observer.observe(document.body,{childList:true,subtree:true});
 function responsive(){
  for(const [id,placeholder] of originalHints){const el=$(id);if(el)el.placeholder=mq.matches?searchHints[id]:placeholder;}
  if(push){if(mq.matches)$('mobilePushSlot')?.append(push);else pushAnchor.after(push);}
  if(!mq.matches)closeSearch();
  scheduleTables();
 }
 if(mq.addEventListener)mq.addEventListener('change',responsive);else mq.addListener(responsive);
 responsive();
 const vv=window.visualViewport;
 if(vv){
  let base=vv.height;
  const keyboard=()=>{const focused=document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]');
   if(!focused)base=vv.height;
   document.body.classList.toggle('crm-keyboard-open',mq.matches&&!!focused&&base-vv.height>130);
  };
  vv.addEventListener('resize',keyboard);document.addEventListener('focusin',keyboard);document.addEventListener('focusout',()=>setTimeout(keyboard,150));
  window.addEventListener('orientationchange',()=>{base=vv.height;document.body.classList.remove('crm-keyboard-open');});
 }
}

function initMobileSidebar() {
  if (els.mobileMenuBtn) els.mobileMenuBtn.addEventListener("click", openMobileSidebar);
  if (els.sidebarCloseBtn) els.sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  if (els.sidebarOverlay) els.sidebarOverlay.addEventListener("click", closeMobileSidebar);
  if (els.sidebar) els.sidebar.addEventListener("click", (event) => {
    const link = event.target.closest("[data-section]");
    if (link) closeMobileSidebar();
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMobileSidebar(); });
}
function openMobileSidebar() { document.body.classList.add("sidebar-open");$("mobileMenuBtn")?.setAttribute("aria-expanded","true"); }
function closeMobileSidebar() { document.body.classList.remove("sidebar-open");$("mobileMenuBtn")?.setAttribute("aria-expanded","false"); }


function initMobileBottomNav() {
  if (document.getElementById("mobileBottomNav")) return;
  const nav = document.createElement("nav");
  nav.id = "mobileBottomNav";
  nav.className = "mobile-bottom-nav";
  nav.setAttribute("aria-label", "Быстрая навигация");
  nav.innerHTML = `
    <button type="button" data-mobile-section="requests"><i class="crm-nav-icon crm-nav-list" aria-hidden="true"></i><span>Заявки</span></button>
    <button type="button" data-mobile-section="calendar"><i class="crm-nav-icon crm-nav-calendar" aria-hidden="true"></i><span>Календарь</span></button>
    <button type="button" data-mobile-section="clients"><i class="crm-nav-icon crm-nav-person" aria-hidden="true"></i><span>Клиенты</span></button>
    <button type="button" data-mobile-section="files"><i class="crm-nav-icon crm-nav-folder" aria-hidden="true"></i><span>Файлы</span></button>
    <button type="button" class="mobile-bottom-primary" data-mobile-quick="1"><i class="crm-nav-icon crm-nav-plus" aria-hidden="true"></i><span>Запись</span></button>`;
  document.body.appendChild(nav);
  nav.addEventListener("click", (event) => {
    const quick = event.target.closest("[data-mobile-quick]");
    if (quick) { openQuickAdd(); return; }
    const btn = event.target.closest("[data-mobile-section]");
    if (!btn) return;
    setSection(btn.dataset.mobileSection);
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (_) { window.scrollTo(0, 0); }
  });
  updateMobileBottomNavActive();
}
function updateMobileBottomNavActive() {
  document.body.dataset.mobileSection=activeSection;
  document.querySelectorAll("#mobileBottomNav [data-mobile-section]").forEach((btn) => {
    const active = btn.dataset.mobileSection === activeSection;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.hidden = !canAccessSection(btn.dataset.mobileSection);
  });
}
function initAccidentalActionProtection() {
  window.addEventListener("beforeunload", (event) => {
    if (!b2Uploading && !hasAnyUnsavedChanges()) return;
    event.preventDefault();
    event.returnValue = "";
  });
  [els.dialog, els.quickAddDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener("cancel", (event) => {
      if (dialogHasUnsavedChanges(dialog) && !confirmUnsavedClose()) event.preventDefault();
    });
    dialog.addEventListener("click", (event) => {
      const closeButton = event.target.closest('button[value="cancel"], button.close');
      if (!closeButton || !dialog.contains(closeButton)) return;
      if (dialogHasUnsavedChanges(dialog) && !confirmUnsavedClose()) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
    dialog.addEventListener("close", () => {
      if (dialog === els.dialog) { requestFormDirty = false; requestFormSnapshot = ""; setAutosaveStatus("Все изменения сохранены"); }
      if (dialog === els.quickAddDialog) { quickFormDirty = false; quickFormSnapshot = ""; }
    });
  });
}
function dialogHasUnsavedChanges(dialog) {
  if (dialog === els.dialog) return isRequestFormDirty();
  if (dialog === els.quickAddDialog) return isQuickFormDirty();
  return false;
}
function hasAnyUnsavedChanges() {
  return Boolean((els.dialog?.open && isRequestFormDirty()) || (els.quickAddDialog?.open && isQuickFormDirty()));
}
function confirmUnsavedClose() {
  return confirm("Есть несохранённые изменения. Закрыть без сохранения?");
}
function safeCloseDialog(dialog) {
  if (!dialog) return;
  if (dialogHasUnsavedChanges(dialog) && !confirmUnsavedClose()) return;
  dialog.close();
}
function stableStringify(value) {
  try { return JSON.stringify(value || {}); } catch (_) { return String(value || ""); }
}
function snapshotRequestForm() {
  if (!current && !requestCreateMode) return "";
  try { return stableStringify(currentEditFields()); } catch (_) { return ""; }
}
function resetRequestDirtyState() {
  requestFormSnapshot = snapshotRequestForm();
  requestFormDirty = false;
  setAutosaveStatus("Все изменения сохранены");
}
function isRequestFormDirty() {
  if ((!current && !requestCreateMode) || !els.dialog?.open) return false;
  const snap = snapshotRequestForm();
  return Boolean(requestFormDirty || (requestFormSnapshot && snap && snap !== requestFormSnapshot));
}
function markQuickDirty() {
  if (!els.quickAddDialog?.open) return;
  quickFormDirty = snapshotQuickForm() !== quickFormSnapshot;
  saveQuickDraft();
}
function snapshotQuickForm() {
  const data = {
    name: els.quickName?.value || "",
    company: els.quickCompany?.value || "",
    phone: els.quickPhone?.value || "",
    noPhone: Boolean(els.quickNoPhone?.checked),
    googleSync: Boolean(els.quickGoogleSync?.checked),
    direction: els.quickDirection?.value || "architecture",
    auto: els.quickAuto?.value || "",
    film: els.quickFilm?.value || "",
    services: collectAutoServices("quick"),
    date: els.quickDate?.value || "",
    time: els.quickTime?.value || "",
    m2: els.quickM2?.value || "",
    address: els.quickAddress?.value || "",
    comment: els.quickComment?.value || ""
  };
  return stableStringify(data);
}
function quickFormHasMeaningfulData() {
  const values = [els.quickName, els.quickCompany, els.quickPhone, els.quickAuto, els.quickDate, els.quickTime, els.quickM2, els.quickAddress, els.quickComment]
    .map((el) => String(el?.value || "").trim())
    .filter(Boolean);
  const services = collectAutoServices("quick").filter((s) => String(s.name || s.material || s.price || "").trim());
  return values.length > 0 || services.length > 0;
}
function isQuickFormDirty() {
  if (!els.quickAddDialog?.open) return false;
  const snap = snapshotQuickForm();
  return Boolean(quickFormHasMeaningfulData() && (quickFormDirty || (quickFormSnapshot && snap && snap !== quickFormSnapshot)));
}
function resetQuickDirtyState() {
  quickFormSnapshot = snapshotQuickForm();
  quickFormDirty = false;
}
function initQuickDraftTracking() {
  const root = els.quickAddDialog;
  if (!root) return;
  root.addEventListener("input", markQuickDirty);
  root.addEventListener("change", markQuickDirty);
}
function saveQuickDraft() {
  if (!els.quickAddDialog?.open || quickCalendarEvent) return;
  const snap = snapshotQuickForm();
  try { localStorage.setItem(storage.quickDraft, snap); } catch (_) {}
}
function clearQuickDraft() {
  try { localStorage.removeItem(storage.quickDraft); } catch (_) {}
}
function maybeRestoreQuickDraft(prefill) {
  if (prefill || quickCalendarEvent) return null;
  let raw = "";
  try { raw = localStorage.getItem(storage.quickDraft) || ""; } catch (_) { raw = ""; }
  if (!raw) return null;
  let draft = null;
  try { draft = JSON.parse(raw); } catch (_) { draft = null; }
  if (!draft) return null;
  const hasData = [draft.name, draft.company, draft.phone, draft.auto, draft.date, draft.time, draft.m2, draft.address, draft.comment]
    .some((v) => String(v || "").trim()) || (Array.isArray(draft.services) && draft.services.some((s) => String(s?.name || s?.material || s?.price || "").trim()));
  if (!hasData) return null;
  if (!confirm("Найден несохранённый черновик быстрой записи. Восстановить его?")) return null;
  return {
    name: draft.name || "",
    company: draft.company || "",
    phone: draft.phone || "",
    noPhone: Boolean(draft.noPhone),
    googleSync: draft.googleSync !== false,
    direction: draft.direction || "architecture",
    auto: draft.auto || "",
    film: draft.film || "",
    autoServices: Array.isArray(draft.services) ? draft.services : [],
    date: draft.date || "",
    time: draft.time || "",
    m2: draft.m2 || "",
    address: draft.address || "",
    comment: draft.comment || ""
  };
}
function setButtonBusy(button, busy, busyText = "Сохраняю...") {
  if (!button) return () => {};
  const oldText = button.textContent;
  button.disabled = Boolean(busy);
  if (busy) button.textContent = busyText;
  return () => { button.disabled = false; button.textContent = oldText; };
}


function rowClickIgnored(target) {
  return Boolean(target.closest('button, a, input, select, textarea, label, summary, [role="button"], .file-chip, .quick-client-suggestions, .global-search-results'));
}

function handleClickableTableRow(event) {
  if (rowClickIgnored(event.target)) return;
  const row = event.target.closest('tr[data-open-row], tr[data-open-client-row], tr[data-installer-row]');
  if (!row) return;
  if (row.dataset.openRow) return openRequest(row.dataset.openRow);
  if (row.dataset.openClientRow) return openClientCard(row.dataset.openClientRow);
  if (row.dataset.installerRow) return openInstallerDetails(row.dataset.installerRow);
}

function initClickableRows() {
  [
    els.requestsBody,
    els.clientsBody,
    els.objectsBody,
    els.installersBody,
    els.installerDetailsBody,
    els.trashBody,
    els.historyBody,
    els.filesBody,
    $('clientCardRequestsBody')
  ].filter(Boolean).forEach((body) => body.addEventListener('click', handleClickableTableRow));
}

// Some mobile browsers shrink only the visual viewport when the keyboard opens.
function initDialogVisualViewport() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const update = () => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(max-width: 1000px), (pointer: coarse)').matches &&
      Math.abs(viewport.scale - 1) < 0.02 && viewport.height < window.innerHeight - 80;
    root.classList.toggle('crm-visual-viewport-reduced', reduced);
    if (reduced) {
      root.style.setProperty('--crm-visual-height', `${Math.floor(viewport.height)}px`);
      root.style.setProperty('--crm-visual-top', `${Math.max(0, Math.round(viewport.offsetTop))}px`);
    } else {
      root.style.removeProperty('--crm-visual-height');
      root.style.removeProperty('--crm-visual-top');
    }
  };
  viewport.addEventListener('resize', update);
  viewport.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  update();
}

function initDialogBackdropClose() {
  document.querySelectorAll('dialog').forEach((dialog) => {
    let backdropPointerDown = false;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerMoved = false;

    dialog.addEventListener('pointerdown', (event) => {
      backdropPointerDown = event.target === dialog;
      pointerStartX = event.clientX || 0;
      pointerStartY = event.clientY || 0;
      pointerMoved = false;
    });

    dialog.addEventListener('pointermove', (event) => {
      if (!backdropPointerDown) return;
      const dx = Math.abs((event.clientX || 0) - pointerStartX);
      const dy = Math.abs((event.clientY || 0) - pointerStartY);
      if (dx > 6 || dy > 6) pointerMoved = true;
    });

    dialog.addEventListener('pointerup', (event) => {
      if (!backdropPointerDown) return;
      const shouldClose = event.target === dialog && !pointerMoved;
      backdropPointerDown = false;
      if (shouldClose) safeCloseDialog(dialog);
    });

    dialog.addEventListener('click', (event) => {
      // Закрытие по фону обрабатывается через pointerdown/pointerup.
      // Это защищает карточку от случайного закрытия при выделении текста.
      if (event.target === dialog) event.preventDefault();
    });
  });
}

function setDefaultDates() {
  const t = today();
  if (els.quickDate) els.quickDate.value = t;
  if (els.quickTime) els.quickTime.value = "10:00";
}


function hasFullAccess() {
  return currentUser?.access === "full" || currentUser?.role === "owner" || currentUser?.role === "admin";
}
function canDeleteRecords() {
  return hasFullAccess();
}
function canAccessSection(section) {
  if(tyumenMode()&&!crmCalendarReady&&section==="calendarImport")return false;
  return hasFullAccess() || STAFF_ALLOWED_SECTIONS.has(section);
}
function applyAccessPolicy() {
  const full = hasFullAccess();
  document.body.dataset.access = full ? "full" : "staff";
  document.body.classList.toggle("access-staff", !full);
  document.body.classList.toggle("access-full", full);
  document.querySelectorAll("[data-section]").forEach((link) => {
    const allowed = canAccessSection(link.dataset.section);
    link.hidden = !allowed;
    link.classList.toggle("access-hidden", !allowed);
    link.setAttribute("aria-hidden", allowed ? "false" : "true");
    link.tabIndex = allowed ? 0 : -1;
    if (allowed) {
      link.style.removeProperty("display");
      link.style.removeProperty("pointer-events");
    } else {
      link.style.setProperty("display", "none", "important");
      link.style.setProperty("pointer-events", "none", "important");
    }
  });
  document.querySelectorAll("#sidebar .sidebar-nav [data-section]").forEach((link) => {
    const allowed = canAccessSection(link.dataset.section);
    link.hidden = !allowed;
    link.classList.toggle("access-hidden", !allowed);
    link.setAttribute("aria-hidden", allowed ? "false" : "true");
    link.tabIndex = allowed ? 0 : -1;
    if (allowed) {
      link.style.removeProperty("display");
      link.style.removeProperty("pointer-events");
    } else {
      link.style.setProperty("display", "none", "important");
      link.style.setProperty("pointer-events", "none", "important");
    }
  });
  [els.topReportsBtn, els.exportBtn, els.bulkExportBtn].forEach((button) => {
    if (!button) return;
    if (full) button.style.removeProperty("display");
    else button.style.setProperty("display", "none", "important");
  });
  document.querySelectorAll("[data-delete-only], [data-file-delete], [data-trash-client], .danger-context, .danger-mini").forEach((el) => {
    if (full) el.style.removeProperty("display");
    else el.style.setProperty("display", "none", "important");
  });
  [els.bulkDeleteBtn, els.cancelRequestBtn].forEach((button) => {
    if (!button) return;
    if (full) button.style.removeProperty("display");
    else button.style.setProperty("display", "none", "important");
  });
  updateMobileBottomNavActive();
}
function setWorkspace(value) {
  currentWorkspace = tyumenMode()?"architecture":(["architecture", "auto", "all"].includes(value) ? value : "all");
  localStorage.setItem(storage.workspace, currentWorkspace);
  updateWorkspaceUI();
  renderAll();
}
function updateWorkspaceUI() {
  if (els.workspaceSelect) els.workspaceSelect.value = currentWorkspace;
  if (els.userBadge) {
    const name = currentUser?.name || localStorage.getItem(storage.userName) || "Сотрудник";
    els.userBadge.textContent = name+" · "+crmCityName()+(tyumenMode()?"":" · "+(WORKSPACES[currentWorkspace]||"Все"));
    if($("mobileUserBadge"))$("mobileUserBadge").textContent=name;
  }
  document.body.dataset.workspace = currentWorkspace;
  document.querySelectorAll("[data-workspace-mode]").forEach((button) => {
    const active = button.dataset.workspaceMode === currentWorkspace;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}
function initWorkspaceSegment() {
  document.querySelectorAll("[data-workspace-mode]").forEach((button) => {
    button.addEventListener("click", () => setWorkspace(button.dataset.workspaceMode));
  });
  updateWorkspaceUI();
}
function recordDirection(recordOrFields) {
  if(tyumenMode())return "architecture";
  const f = recordOrFields?.fields || recordOrFields || {};
  const raw = norm(f["Направление"] || f["Тип направления"] || f["Категория"] || "");
  const hay = norm([f["Услуга"], f["Авто"], f["Пленка"], f["Авто услуги"], f["Марка"], f["Модель"]].join(" "));
  if (raw.includes("авто") || hay.includes("авто") || hay.includes("лобов") || hay.includes("фар") || hay.includes("полиурет") || hay.includes("керамик") || hay.includes("атерм")) return "auto";
  return "architecture";
}
function calendarEventKind(recordOrFields) {
  const f = recordOrFields?.fields || recordOrFields || {};
  const dir = recordDirection(recordOrFields);
  const text = norm([f["Услуга"], f["Авто услуги"], f["Комментарий клиента"], f["Комментарий администратора"], f["Статус"]].join(" "));
  if (String(f["Тип записи"] || "").toLowerCase() === "замер") return { key: "measure", label: "Замер" };
  if (dir === "auto") return { key: "auto", label: "Авто" };
  if (text.includes("замер") || text.includes("консультац")) return { key: "measure", label: "Замер" };
  return { key: "install", label: "Монтаж" };
}
function calendarEventShortTitle(recordOrFields) {
  return calendarEventKind(recordOrFields).label;
}
function isOnlineBookingRecord(recordOrFields) {
  const f=recordOrFields?.fields || recordOrFields || {};
  return String(f['Источник']||'').trim().toLowerCase()==='с сайта' || f['Онлайн-запись']===true;
}
function calendarOnlineBookingInfo(recordOrFields) {
  const f=recordOrFields?.fields || recordOrFields || {};
  const online=isOnlineBookingRecord(recordOrFields);
  const confirmed=online && String(f['Статус']||'').trim()==='Подтверждена';
  return {online,confirmed,classes:online?'is-online-booking'+(confirmed?' is-online-confirmed':''):''};
}
function calendarEventTypeClass(recordOrFields) {
  return `calendar-type-${calendarEventKind(recordOrFields).key}`;
}
function workspaceRecords(list) {
  if (currentWorkspace === "all") return list;
  return list.filter((r) => recordDirection(r) === currentWorkspace);
}

async function login(password) {
  els.loginMessage.textContent = "";
  if (!password) { els.loginMessage.textContent = "Введите пароль"; return; }
  try {
    const preferred=new URLSearchParams(location.search).get('branch')||sessionStorage.getItem('solncanet_crm_branch')||'ekb';
    const session=await CRM_NATIVE_FETCH('/crm-session',{headers:{'x-admin-password':password,'x-crm-branch':preferred},cache:'no-store'});
    const info=await readJsonResponse(session,'Вход в CRM');
    if(!session.ok||!info.ok){els.loginMessage.textContent=info.error||'Неверный пароль';return showLogin();}
    currentUser=info.account;configureBranchUI(info);
    localStorage.setItem(storage.password,password);
    localStorage.setItem(storage.userName,currentUser.name);
    if($("myPayrollWorker"))$("myPayrollWorker").value=currentUser.worker||WORKERS[0]||'';
    const response=await crmFetch('/list-zayavki?limit=2000&_='+Date.now(),{headers:{'x-admin-password':password},cache:'no-store'});
    const data=await readJsonResponse(response,'Заявки');
    if(!response.ok||!data.ok)throw new Error(data.error||'Не удалось загрузить заявки филиала');
    await loadSharedPayrollSettings();
    records=data.records||[];
    await loadFiles(true);
    await loadSmsQueue(true);
    showApp();
    window.crmPushLogin?.();
    const destination=location.hash.slice(1);
    setSection(destination && (destination==="calendar"||$(destination+"Section")) && canAccessSection(destination)?destination:"calendar");
    renderAll();
    const opened = new URLSearchParams(location.search).get("open");
    if (opened && /^[0-9a-f-]{36}$/i.test(opened)) { openRequest(opened); history.replaceState(null, "", location.pathname+location.hash); }
  } catch (error) {
    els.loginMessage.textContent = "Ошибка входа: " + error.message;
    showLogin();
  }
}

function showApp() { document.body.classList.remove("logged-out"); document.body.classList.add("logged-in"); applyAccessPolicy(); els.loginPanel.style.display = "none"; els.appPanel.style.display = "block"; updateWorkspaceUI(); applyAccessPolicy(); startAutoRefresh(); onlineBookingEnable(); }
function showLogin() { if (autoRefreshTimer) clearInterval(autoRefreshTimer); autoRefreshTimer = null; document.body.classList.remove("logged-in"); document.body.classList.add("logged-out"); els.appPanel.style.display = "none"; els.loginPanel.style.display = "block"; }
function pwd() { return localStorage.getItem(storage.password) || ""; }

async function readJsonResponse(response, endpointName = "сервер") {
  const text = await response.text();
  const shortText = String(text || "").trim().slice(0, 500);
  if (!shortText) {
    throw new Error(`${endpointName}: сервер вернул пустой ответ (HTTP ${response.status}). Проверь Cloudflare Pages Functions: открой /test и /list-zayavki. Если /test не открывается JSON-ом — функции не развернулись или загружен не тот архив.`);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`${endpointName}: сервер вернул не JSON (HTTP ${response.status}). Первые символы ответа: ${shortText}`);
  }
}


async function load(options = {}) {
  const silent = Boolean(options.silent);
  if (!silent) msg("Загружаю...");
  try {
    const response = await crmFetch(`/list-zayavki?limit=2000&_=${Date.now()}`, { headers: { "x-admin-password": pwd() }, cache: "no-store" });
    const data = await readJsonResponse(response, "/list-zayavki");
    if(response.status===401||response.status===403){localStorage.removeItem(storage.password);location.replace(location.pathname);return;}
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка загрузки");
    if(data.account&&(data.account.role!==currentUser?.role||data.account.worker!==currentUser?.worker)){location.reload();return;}
    if(Array.isArray(data.installers)&&JSON.stringify(data.installers)!==JSON.stringify(WORKER_PROFILES)&&!document.querySelector('dialog[open]')){setWorkerDirectory(data.installers);renderPayrollSettings();}
    records = data.records || [];
    await loadFiles(true);
    await loadSmsQueue(true);
    renderAll();
    if (onlineBookingIsManager() && Date.now()-onlineBookingLastLoad>60000) onlineBookingLoad(true);
    lastLoadAt = Date.now();
    if (!silent) msg("Готово");
  } catch (error) { if (!silent) msg(error.message); }
}

async function reloadRecordsFromSupabase() {
  const response = await crmFetch("/list-zayavki?_=" + Date.now(), { headers: { "x-admin-password": pwd() }, cache: "no-store" });
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || "Не удалось перечитать Supabase после сохранения");
  records = data.records || [];
  lastLoadAt = Date.now();
  return records;
}
function sameSavedValue(a, b) {
  const av = a === null || a === undefined ? "" : String(a);
  const bv = b === null || b === undefined ? "" : String(b);
  return av === bv;
}
function verifyRecordFields(record, fields) {
  const f = record?.fields || {};
  const misses = [];
  Object.entries(fields || {}).forEach(([key, value]) => {
    if (key.startsWith("__")) return;
    if (!sameSavedValue(f[key], value)) misses.push(`${key}: отправлено «${value ?? ""}», в базе «${f[key] ?? ""}»`);
  });
  return misses;
}

function startAutoRefresh() {
  if (autoRefreshTimer) clearInterval(autoRefreshTimer);
  autoRefreshTimer = setInterval(() => {
    if (!document.body.classList.contains("logged-in")) return;
    if (document.hidden) return;
    if (document.querySelector("dialog[open]")) return;
    load({ silent: true });
  }, 15000);
}

function setSection(section) {
  if(window.matchMedia("(max-width: 1000px)").matches){document.querySelector(".crm-app-header")?.classList.remove("crm-search-open");$("mobileGlobalSearchToggle")?.setAttribute("aria-expanded","false");if($("globalSearchResults"))$("globalSearchResults").hidden=true;window.scrollTo({top:0,behavior:"instant"});}
  closeMobileSidebar();
  if (!canAccessSection(section)) section = "requests";
  activeSection = section === "calendar" ? "calendar" : section;
  try {const url=new URL(location.href);url.hash=section;history.replaceState(null,"",url.href);} catch(_) {}
  applyAccessPolicy();
  document.querySelectorAll("[data-section]").forEach((a) => a.classList.toggle("active", a.dataset.section === section));
  document.querySelectorAll(".workspace-section").forEach((s) => s.style.display = "none");

  if (section === "calendar") { $("requestsSection").style.display = "block"; setView("calendar", false); }
  else if (section === "requests") { $("requestsSection").style.display = "block"; setView("list", false); }
  else { const target = $(section + "Section"); if (target) target.style.display = "block"; }

  renderAll();
  if(section==="myPayroll") loadPersonalPayroll();
  if(section==="settings"&&hasFullAccess())loadBranchDirectory();
  updateMobileBottomNavActive();
}
function setView(view, doRender = true) { activeSection = view === "calendar" ? "calendar" : "requests"; els.listView.style.display = view === "list" ? "block" : "none"; els.calendarView.style.display = view === "calendar" ? "block" : "none"; els.listBtn.classList.toggle("active", view === "list"); els.calendarBtn.classList.toggle("active", view === "calendar"); updateMobileBottomNavActive(); if (doRender) render(); }
function clearFilters() { els.searchInput.value = ""; els.statusFilter.value = ""; els.installerFilter.value = ""; els.dateFrom.value = ""; els.dateTo.value = ""; renderAll(); }

function isTrashRecord(record) {
  const f = record.fields || {};
  const statusText = fieldText(f["Статус"] || f["Status"] || f["Статус заявки"] || f["Состояние"] || "").trim();
  const statusNorm = norm(statusText);
  if (TRASH_STATUSES.has(statusText)) return true;
  if (statusNorm.includes("удал") || statusNorm.includes("отмен") || statusNorm.includes("отказ") || statusNorm.includes("корзин") || statusNorm.includes("delete") || statusNorm.includes("trash") || statusNorm.includes("cancel")) return true;
  const deletedValue = norm(fieldText(f["Удалено"] || f["Deleted"] || f["В корзине"] || ""));
  if (["true", "1", "да", "yes"].includes(deletedValue)) return true;
  if (f["Дата удаления"] || f["Дата отмены"] || f["Причина отмены"] || f["Deleted At"] || f["deletedAt"]) return true;
  const comment = norm(fieldText(f["Комментарий администратора"] || f["Комментарий"] || f["История изменений"] || ""));
  if (comment.includes("корзина") || comment.includes("удалено вручную") || comment.includes("перенос в корзину") || comment.includes("отмена / удаление")) return true;
  // Последний защитный фильтр: если Supabase хранит статус как объект/массив или в другом служебном поле,
  // всё равно убираем запись из активных списков и календаря при любом явном признаке удаления.
  const allFields = norm(fieldText(Object.entries(f).filter(([key]) => /статус|удален|удаление|корзин|отмен|отказ|delete|trash|cancel/i.test(key)).map(([, value]) => value)));
  return allFields.includes("удал") || allFields.includes("корзин") || allFields.includes("отмен") || allFields.includes("отказ") || allFields.includes("delete") || allFields.includes("trash") || allFields.includes("cancel");
}
function activeRecords() { return records.filter((r) => !isTrashRecord(r)); }
function filtered(includeTrash = false) {
  const q = norm(els.searchInput.value);
  const status = els.statusFilter.value;
  const installer = els.installerFilter.value;
  const from = els.dateFrom.value;
  const to = els.dateTo.value;
  const base = workspaceRecords(includeTrash ? records : activeRecords());

  return base.filter((r) => {
    const f = r.fields || {};
    const date = String(f["Дата записи"] || "");
    const installers = splitInstallers(f["Монтажники"]);
    const hay = norm([requestDisplayNumber(r), "#" + r.id, f["Имя клиента"], f["Компания"], f["Телефон"], f["Услуга"], f["Адрес"], f["Монтажники"], f["Статус"], f["Комментарий клиента"], f["Комментарий администратора"], f["Cal Booking ID"]].join(" "));
    if (status && f["Статус"] !== status) return false;
    if (installer && !installers.includes(installer)) return false;
    if (from && date && date < from) return false;
    if (to && date && date > to) return false;
    if (q && !hay.includes(q)) return false;
    return true;
  }).sort(sortByDateDesc);
}
function sortByDateDesc(a, b) { const af = a.fields || {}, bf = b.fields || {}; return (String(bf["Дата записи"] || "") + " " + String(bf["Время записи"] || "")).localeCompare(String(af["Дата записи"] || "") + " " + String(af["Время записи"] || "")); }

function renderAll() { document.querySelectorAll(".crm-mobile-filters").forEach(panel=>panel.dispatchEvent(new Event("crm-filter-sync"))); render(); renderClients(); renderObjects(); if(hasFullAccess()){renderInstallers();renderInstallerDetails();} renderTrash(); renderFiles(); renderHistorySection(); renderCalendarImport(); renderSmsQueue(); renderActivity(); renderGlobalSearch(false); }
function render() {
  const arr = filtered(false);
  bulkLastPageIds = arr.map((r) => String(r.id));
  selectedRequestIds = new Set([...selectedRequestIds].filter((id) => bulkLastPageIds.includes(String(id))));
  els.requestsBody.innerHTML = arr.map(requestRow).join("") || '<tr><td colspan="12">Нет заявок</td></tr>';
  bindActionButtons();
  updateBulkUI();
  renderCalendar(arr);
  renderStats(records, arr);
}
function requestRow(r) {
  const f = r.fields || {}, status = e(f["Статус"] || ""), dir = recordDirection(r), checked = selectedRequestIds.has(String(r.id)) ? "checked" : "";
  return `<tr class="clickable-row direction-${dir}" data-open-row="${e(r.id)}" data-context-row="${e(r.id)}"><td class="bulk-check-cell" data-label="Выбор"><input type="checkbox" class="bulk-row-check" data-bulk-id="${e(r.id)}" ${checked} /></td><td data-label="Дата">${e(f["Дата записи"])}<br><small>${e(requestDisplayNumber(r))}</small></td><td data-label="Время">${e(f["Время записи"])}</td><td data-label="Клиент"><span class="direction-dot direction-${dir}"></span><b>${e(f["Имя клиента"])}</b></td><td data-label="Компания">${e(f["Компания"] || "—")}</td><td data-label="Телефон">${phoneLink(f["Телефон"])}</td><td data-label="Услуга">${e(f["Услуга"])}</td><td data-label="Адрес">${e(f["Адрес"])}</td><td data-label="м²">${e(f["Итоговый м2"] || f["м2"])}</td><td data-label="Монтажники">${e(displayInstallers(f["Монтажники"]))}</td><td class="status-cell" data-label="Статус"><span class="status" data-status="${status}">${status || "—"}</span></td><td data-label="Действие"><button class="open-btn" data-edit-request="${e(r.id)}">Редактировать заявку</button></td></tr>`;
}

function renderCalendar(arr) {
  if (!els.calendarGrid || !els.monthTitle) return;
  els.monthTitle.textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(cal);
  const y = cal.getFullYear(), m = cal.getMonth(), first = new Date(y, m, 1), offset = (first.getDay() + 6) % 7, start = new Date(y, m, 1 - offset);
  const byDate = {};
  arr.forEach((r) => {
    const d = String((r.fields || {})["Дата записи"] || "").slice(0, 10);
    if (!d) return;
    (byDate[d] ||= []).push(r);
  });
  Object.values(byDate).forEach((items) => items.sort((a, b) => String((a.fields || {})["Время записи"] || "").localeCompare(String((b.fields || {})["Время записи"] || ""))));

  const todayStr = today();
  const monthStart = ymdLocal(new Date(y, m, 1));
  const monthEnd = ymdLocal(new Date(y, m + 1, 0));
  const monthEventsCount = arr.filter((r) => {
    const d = String((r.fields || {})["Дата записи"] || "").slice(0, 10);
    return d >= monthStart && d <= monthEnd;
  }).length;
  if (els.calendarMonthSummary) els.calendarMonthSummary.textContent = `${monthEventsCount} ${plural(monthEventsCount, "событие", "события", "событий")} в месяце`;

  if (!selectedCalendarDate || selectedCalendarDate < monthStart || selectedCalendarDate > monthEnd) {
    selectedCalendarDate = todayStr >= monthStart && todayStr <= monthEnd ? todayStr : monthStart;
  }

  let html = "";
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const ymd = ymdLocal(d), items = byDate[ymd] || [];
    const topItems = items.slice(0, 3);
    const hasItems = items.length > 0;
    html += `<div class="day calendar-day ${d.getMonth() !== m ? "muted" : ""} ${ymd === todayStr ? "today" : ""} ${ymd === selectedCalendarDate ? "selected" : ""} ${hasItems ? "has-events" : ""}" data-calendar-day="${e(ymd)}">
      <button class="calendar-day-number" type="button" data-calendar-select-day="${e(ymd)}" aria-label="Открыть ${e(formatDateRu(ymd))}, событий: ${items.length}">${d.getDate()}</button>
      <span class="crm-mobile-only crm-calendar-count" aria-hidden="true">${items.length?items.length:''}</span>
      <div class="calendar-day-events">
        ${topItems.map((r) => calendarMonthEventButton(r)).join("")}
        ${items.length > 3 ? `<button class="calendar-more" type="button" data-calendar-select-day="${e(ymd)}">+${items.length - 3} ещё</button>` : ""}
      </div>
    </div>`;
  }
  els.calendarGrid.innerHTML = html;
  renderCalendarSelectedDay(byDate[selectedCalendarDate] || []);
  bindActionButtons();
  bindCalendarMonthButtons();
}

function calendarMonthEventButton(record) {
  const f = record.fields || {};
  const shortTitle = calendarEventShortTitle(record);
  const name = f["Имя клиента"] || f["Компания"] || "Без клиента";
  const time = f["Время записи"] || "";
  const status = f["Статус"] || "";
  const dir = recordDirection(record);
  const typeClass = calendarEventTypeClass(record);
  const online=calendarOnlineBookingInfo(record);
  const hint = [time, shortTitle, name, f["Услуга"], f["Адрес"]].filter(Boolean).join(" — ");
  return `<button class="event calendar-event-chip direction-${dir} ${typeClass} ${online.classes}" type="button" data-open="${e(record.id)}" title="${e(hint)}"><span>${e(time || "—")}</span><b>${e(shortTitle)}</b>${online.online?'<small class="calendar-online-label">Онлайн-запись</small>':''}${status ? `<small>${e(status)}</small>` : ""}</button>`;
}

function bindCalendarMonthButtons() {
  document.querySelectorAll("[data-calendar-select-day]").forEach((button) => {
    button.onclick = (event) => {
      event.stopPropagation();
      selectedCalendarDate = button.dataset.calendarSelectDay;
      render();
      openCalendarDayAgenda(true);
    };
  });
  document.querySelectorAll("[data-calendar-day]").forEach((day) => {
    day.onclick = (event) => {
      if (event.target.closest("[data-open], [data-calendar-select-day]")) return;
      selectedCalendarDate = day.dataset.calendarDay;
      render();
      openCalendarDayAgenda(true);
    };
  });
}

function renderCalendarSelectedDay(items) {
  if (!els.calendarSelectedDateTitle || !els.calendarSelectedEvents) return;
  const title = selectedCalendarDate ? formatDateRu(selectedCalendarDate, true) : "Выберите день";
  els.calendarSelectedDateTitle.textContent = title;
  els.calendarSelectedDateSummary.textContent = `${items.length} ${plural(items.length, "событие", "события", "событий")} на выбранный день. Нажмите на нужное время, чтобы сразу создать новую запись.`;
  const sorted = [...items].sort((a, b) => timeToMinutes((a.fields || {})["Время записи"]) - timeToMinutes((b.fields || {})["Время записи"]));
  els.calendarSelectedEvents.innerHTML = calendarDayTimelineHtml(sorted, selectedCalendarDate);
  bindCalendarCreateSlots();
}

function openCalendarDayAgenda(scroll = false) {
  if (!els.calendarDayAgenda) return;
  els.calendarDayAgenda.classList.remove("calendar-day-agenda-flash");
  if (scroll && !window.matchMedia("(max-width: 1000px)").matches) {
    requestAnimationFrame(() => {
      els.calendarDayAgenda.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => els.calendarDayAgenda.classList.add("calendar-day-agenda-flash"), 120);
      setTimeout(() => els.calendarDayAgenda.classList.remove("calendar-day-agenda-flash"), 1400);
    });
  }
}

function timeToMinutes(value) {
  const raw = String(value || "").trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return 24 * 60 + 1;
  const hh = Math.max(0, Math.min(23, Number(m[1]) || 0));
  const mm = Math.max(0, Math.min(59, Number(m[2]) || 0));
  return hh * 60 + mm;
}

function timelineHourLabel(minutes) {
  const safe = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
  const hh = String(Math.floor(safe / 60)).padStart(2, "0");
  return `${hh}:00`;
}

function calendarDayTimelineHtml(items, date = selectedCalendarDate) {
  const groups = new Map();
  items.forEach((record) => {
    const mins = timeToMinutes((record.fields || {})["Время записи"]);
    const hour = mins > 24 * 60 ? "unknown" : Math.floor(mins / 60);
    const key = String(hour);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  });

  const hourKeys = new Set();
  for (let hour = CALENDAR_CREATE_START_HOUR; hour <= CALENDAR_CREATE_END_HOUR; hour++) hourKeys.add(String(hour));
  groups.forEach((_, key) => { if (key !== "unknown") hourKeys.add(key); });
  const ordered = [...hourKeys].sort((a, b) => Number(a) - Number(b));
  if (groups.has("unknown")) ordered.push("unknown");

  const emptyNote = !items.length ? `<div class="calendar-agenda-empty">На этот день заявок нет. Выберите время ниже и создайте новую запись.</div>` : "";
  return `${emptyNote}<div class="calendar-timeline calendar-timeline-create">${ordered.map((key) => {
    const groupItems = groups.get(key) || [];
    const isUnknown = key === "unknown";
    const label = isUnknown ? "Без времени" : timelineHourLabel(Number(key) * 60);
    const createButton = isUnknown ? "" : calendarCreateSlotButton(date, label);
    return `<section class="calendar-time-slot calendar-time-slot-clickable" ${!isUnknown ? `data-calendar-create-slot-date="${e(date || today())}" data-calendar-create-slot-time="${e(label)}"` : ""}>
      <div class="calendar-time-slot-label">${e(label)}</div>
      <div class="calendar-time-slot-items">
        ${groupItems.map(calendarAgendaItemHtml).join("")}
        ${createButton}
      </div>
    </section>`;
  }).join("")}</div>`;
}

function calendarCreateSlotButton(date, time) {
  return `<button class="calendar-create-slot" type="button" data-calendar-create-slot-date="${e(date || today())}" data-calendar-create-slot-time="${e(time || "10:00")}"><span>+</span><b>Добавить на ${e(time || "10:00")}</b><small>Откроется новая заявка с этой датой и временем</small></button>`;
}

function bindCalendarCreateSlots() {
  document.querySelectorAll("[data-calendar-create-slot-date]").forEach((button) => {
    button.onclick = (event) => {
      if (event.target.closest("[data-open], .calendar-agenda-item, .calendar-event-chip")) return;
      event.preventDefault();
      event.stopPropagation();
      openQuickAddFromCalendarSlot(button.dataset.calendarCreateSlotDate, button.dataset.calendarCreateSlotTime);
    };
  });
}

function openQuickAddFromCalendarSlot(date, time = "10:00") {
  const safeDate = date || selectedCalendarDate || today();
  const safeTime = /^\d{2}:\d{2}$/.test(String(time || "")) ? time : "10:00";
  selectedCalendarDate = safeDate;
  openQuickAdd({
    date: safeDate,
    time: safeTime,
    direction: currentWorkspace === "auto" ? "auto" : "architecture",
    googleSync: true,
    calendarSlot: true
  });
  setTimeout(() => {
    if (els.quickName) els.quickName.focus();
  }, 80);
}

function calendarAgendaItemHtml(record) {
  const f = record.fields || {};
  const status = e(f["Статус"] || "");
  const dir = recordDirection(record);
  const typeClass = calendarEventTypeClass(record);
  const shortTitle = calendarEventShortTitle(record);
  const online=calendarOnlineBookingInfo(record);
  const client = [f["Имя клиента"], f["Компания"]].filter(Boolean).join(" · ");
  const serviceLine = [f["Услуга"], f["Адрес"]].filter(Boolean).join(" · ") || "—";
  return `<article class="calendar-agenda-item direction-${dir} ${typeClass} ${online.classes}" data-open="${e(record.id)}">
    <div class="calendar-agenda-time"><b>${e(f["Время записи"] || "—")}</b><span class="status" data-status="${status}">${status || "—"}</span></div>
    <div class="calendar-agenda-content">
      <h4>${e(shortTitle)} ${online.online?'<span class="calendar-online-label">Онлайн-запись</span>':''}</h4>
      <p>${e(serviceLine)}</p>
      <small>${client ? `<b>${e(client)}</b>` : "Без клиента"}${f["Телефон"] ? ` · ${phoneLink(f["Телефон"])}` : ""}</small>
    </div>
    <button class="open-btn" type="button" data-open="${e(record.id)}">Открыть</button>
  </article>`;
}


function requestDisplayNumber(recordOrId) {
  const record = typeof recordOrId === "object" && recordOrId ? recordOrId : records.find((r) => String(r.id) === String(recordOrId));
  if (!record) return recordOrId ? String(recordOrId) : "";
  const f = record.fields || {};
  const date = requestDateShort(f["Дата записи"] || f["Дата создания"] || f["Создано"] || f["CreatedAt"] || f["created_at"] || "");
  const base = requestNumberBase(record, f);
  return `${base} — ${date || "БЕЗ ДАТЫ"}`;
}

function requestNumberBase(record, f = {}) {
  const dir = record ? recordDirection(record) : String(f["Направление"] || "").toLowerCase();
  let raw = "";
  if (dir === "auto") raw = f["Авто"] || f["Автомобиль"] || f["Марка авто"] || f["Имя клиента"] || f["Компания"] || f["Услуга"];
  else raw = f["Адрес"] || f["Адрес объекта"] || f["Объект"] || f["Компания"] || f["Имя клиента"] || f["Услуга"];
  raw = String(raw || "ЗАЯВКА").trim();
  let value = raw
    .replace(/ё/g, "е").replace(/Ё/g, "Е")
    .replace(/\b(г\.?|город|екатеринбург|ул\.?|улица|пр\.?|проспект|пер\.?|переулок|дом|д\.?|офис|оф\.?|кв\.?)\b/gi, " ")
    .replace(/[^0-9a-zа-я]+/gi, " ")
    .trim()
    .replace(/\s+/g, " ")
    .toUpperCase();
  if (!value) value = dir === "auto" ? "АВТО" : "ЗАЯВКА";
  return value.slice(0, 34);
}

function requestDateShort(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}.${iso[2]}`;
  const ru = raw.match(/^(\d{1,2})[.\/\-](\d{1,2})(?:[.\/\-]\d{2,4})?/);
  if (ru) return `${String(ru[1]).padStart(2,"0")}.${String(ru[2]).padStart(2,"0")}`;
  const d = new Date(raw);
  if (!Number.isNaN(d.getTime())) return `${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}`;
  return raw.slice(0, 5).replace(/\/$/, "");
}

function ekbStreetList() {
  if(tyumenMode())return [];
  const list = Array.isArray(window.EKB_STREETS) ? window.EKB_STREETS : [];
  return [...new Set(list.map((x) => String(x || "").trim()).filter(Boolean))];
}
function scoreStreetSuggestion(query, street) {
  const q = norm(query || "").replace(/\b(г|город|екатеринбург|ул|улица|пр|проспект|пер|переулок|дом|д)\b/g, " ").replace(/\s+/g, " ").trim();
  const s = norm(street || "");
  if (!s) return 0;
  if (!q) return 100;
  if (s === q) return 1000;
  if (s.startsWith(q)) return 900 - Math.max(0, s.length - q.length);
  if (s.includes(q)) return 700 - s.indexOf(q);
  const parts = q.split(" ").filter(Boolean);
  if (parts.length && parts.every((part) => s.includes(part))) return 500 + parts.length * 25;
  return 0;
}
function initStreetAutocomplete(input) {
  if (!input || input.dataset.streetAutocompleteReady === "1") return;
  input.dataset.streetAutocompleteReady = "1";
  input.setAttribute("autocomplete", "off");
  const box = document.createElement("div");
  box.className = "street-suggest-box";
  box.hidden = true;
  input.insertAdjacentElement("afterend", box);
  const render = () => showStreetSuggestions(input, box);
  input.addEventListener("focus", render);
  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") box.hidden = true;
  });
  input.addEventListener("blur", () => setTimeout(() => { box.hidden = true; }, 160));
}
function showStreetSuggestions(input, box) {
  const streets = ekbStreetList();
  if (!input || !box || !streets.length) return;
  const value = String(input.value || "");
  const matches = streets
    .map((street, index) => ({ street, score: scoreStreetSuggestion(value, street), index }))
    .filter((x) => x.score > 0 || !value.trim())
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 14);
  if (!matches.length) { box.hidden = true; box.innerHTML = ""; return; }
  box.innerHTML = matches.map(({ street }) => `<button type="button" data-street="${e(street)}"><span>${e(street)}</span><small>Екатеринбург</small></button>`).join("");
  box.hidden = false;
  box.querySelectorAll("button[data-street]").forEach((btn) => {
    btn.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const street = btn.dataset.street || "";
      const currentValue = String(input.value || "").trim();
      const houseMatch = currentValue.match(/(?:^|\s|,)(?:д\.?|дом)?\s*(\d+[\wа-яА-Я\/-]*)\s*$/i);
      input.value = `г. Екатеринбург, ${street}${houseMatch ? ", д. " + houseMatch[1] : ""}`;
      box.hidden = true;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  });
}
function initAddressAutocompletes() {
  initStreetAutocomplete(els.editAddress);
  initStreetAutocomplete(els.quickAddress);
}


function formatDateRu(ymd, long = false) {
  if (!ymd) return "";
  const [yy, mm, dd] = ymd.split("-").map(Number);
  if (!yy || !mm || !dd) return ymd;
  return new Intl.DateTimeFormat("ru-RU", long ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(yy, mm - 1, dd));
}

function plural(n, one, few, many) {
  const v = Math.abs(Number(n)) % 100;
  const v1 = v % 10;
  if (v > 10 && v < 20) return many;
  if (v1 > 1 && v1 < 5) return few;
  if (v1 === 1) return one;
  return many;
}

function renderStats(all, arr) { const t = today(); const active = workspaceRecords(activeRecords()); els.statTotal.textContent = active.length; els.statNew.textContent = active.filter((r) => (r.fields || {})["Статус"] === "Новая заявка").length; els.statToday.textContent = active.filter((r) => (r.fields || {})["Дата записи"] === t).length; els.statWork.textContent = active.filter((r) => (r.fields || {})["Статус"] === "В работе").length; els.statFiltered.textContent = arr.length; els.statVolume.textContent = moneyNumber(arr.reduce((s, r) => s + getM2(r.fields || {}), 0)); }
function bindActionButtons() {
  document.querySelectorAll("[data-open]").forEach((button) => button.onclick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    openRequest(button.dataset.open);
  });
  document.querySelectorAll("[data-open-client]").forEach((button) => button.onclick = () => openClientCard(button.dataset.openClient));
  document.querySelectorAll("[data-edit-client-request]").forEach((button) => button.onclick = (event) => { event.stopPropagation(); openRequest(button.dataset.editClientRequest); setTimeout(focusClientEditBlock, 80); });
  document.querySelectorAll("[data-copy-request]").forEach((button) => button.onclick = (event) => { event.stopPropagation(); copyRequestById(button.dataset.copyRequest); });
  document.querySelectorAll("[data-edit-request]").forEach((button) => button.onclick = (event) => { event.stopPropagation(); openRequest(button.dataset.editRequest); setTimeout(focusRequestEditBlock, 80); });
  document.querySelectorAll("[data-restore]").forEach((button) => button.onclick = () => restoreRequest(button.dataset.restore));
  document.querySelectorAll("[data-file-preview]").forEach((button) => button.onclick = () => openFilePreview(button.dataset.filePreview));
  document.querySelectorAll("[data-file-open]").forEach((button) => button.onclick = () => openFileInDrive(button.dataset.fileOpen));
  document.querySelectorAll("[data-file-download]").forEach((button) => button.onclick = () => downloadAdminFile(button.dataset.fileDownload));
  document.querySelectorAll("[data-file-delete]").forEach((button) => button.onclick = () => deleteAdminFile(button.dataset.fileDelete));
  document.querySelectorAll("[data-trash-client]").forEach((button) => button.onclick = (event) => { event.stopPropagation(); trashClient(button.dataset.trashClient); });
  document.querySelectorAll("[data-trash-record]").forEach((button) => button.onclick = (event) => { event.stopPropagation(); trashRecordById(button.dataset.trashRecord); });
  document.querySelectorAll(".bulk-row-check").forEach((box) => box.onchange = (event) => { event.stopPropagation(); toggleBulkSelection(box.dataset.bulkId, box.checked); });
}

function updateBulkUI() {
  if (!els.bulkToolbar) return;
  const count = selectedRequestIds.size;
  els.bulkToolbar.hidden = count === 0;
  if (els.bulkSelectedCount) els.bulkSelectedCount.textContent = count ? `Выбрано: ${count}` : "";
  if (els.bulkSelectAll) {
    const pageCount = bulkLastPageIds.length;
    const selectedOnPage = bulkLastPageIds.filter((id) => selectedRequestIds.has(String(id))).length;
    els.bulkSelectAll.checked = pageCount > 0 && selectedOnPage === pageCount;
    els.bulkSelectAll.indeterminate = selectedOnPage > 0 && selectedOnPage < pageCount;
  }
}
function toggleBulkSelection(id, checked) {
  if (!id) return;
  if (checked) selectedRequestIds.add(String(id)); else selectedRequestIds.delete(String(id));
  updateBulkUI();
}
function setBulkPageSelection(checked) {
  bulkLastPageIds.forEach((id) => checked ? selectedRequestIds.add(String(id)) : selectedRequestIds.delete(String(id)));
  document.querySelectorAll(".bulk-row-check").forEach((box) => { box.checked = checked; });
  updateBulkUI();
}
function selectedBulkRecords() {
  return [...selectedRequestIds].map((id) => records.find((r) => String(r.id) === String(id))).filter(Boolean);
}
async function bulkMoveToTrash() {
  const list = selectedBulkRecords();
  if (!list.length) return msg("Выберите заявки");
  if (!confirm(`Удалить выбранные заявки (${list.length})? Они попадут в корзину.`)) return;
  for (const record of list) await moveRecordToTrash(record, "Массовое удаление");
  selectedRequestIds.clear();
  renderAll();
  msg(`Удалено заявок: ${list.length}`);
}
async function bulkApplyStatus() {
  const status = els.bulkStatusSelect?.value || "";
  const list = selectedBulkRecords();
  if (!status) return msg("Выберите статус");
  if (!list.length) return msg("Выберите заявки");
  for (const record of list) {
    let history = getHistoryForRecord(record);
    history = addHistory(record, "Массовое изменение статуса", `${record.fields?.["Статус"] || "—"} → ${status}`, history);
    await updateRecord(record.id, { "Статус": status, "История изменений": JSON.stringify(history) }, "Статус изменён", { silent: true });
  }
  selectedRequestIds.clear();
  renderAll();
  msg(`Статус изменён у заявок: ${list.length}`);
}
async function bulkApplyInstaller() {
  const installer = els.bulkInstallerSelect?.value || "";
  const list = selectedBulkRecords();
  if (!installer||!activeWorker(WORKER_BY_KEY[installer])) return msg("Выберите действующего исполнителя");
  if (!list.length) return msg("Выберите заявки");
  for (const record of list) {
    let history = getHistoryForRecord(record);
    history = addHistory(record, "Массовое назначение исполнителя", installer, history);
    await updateRecord(record.id, { "Монтажники": installer, "История изменений": JSON.stringify(history) }, "Исполнитель назначен", { silent: true });
  }
  selectedRequestIds.clear();
  renderAll();
  msg(`Исполнитель назначен заявкам: ${list.length}`);
}
function bulkExportSelected() {
  const list = selectedBulkRecords();
  if (!list.length) return msg("Выберите заявки");
  const headers = ["ID", "Дата", "Время", "Клиент", "Компания", "Телефон", "Услуга", "Адрес", "м2", "Монтажники", "Статус"];
  const rows = list.map((r) => { const f = r.fields || {}; return [r.id, f["Дата записи"], f["Время записи"], f["Имя клиента"], f["Компания"], f["Телефон"], f["Услуга"], f["Адрес"], f["Итоговый м2"] || f["м2"], f["Монтажники"], f["Статус"]].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(";"); });
  downloadText(`solncanet_selected_${today()}.csv`, [headers.join(";"), ...rows].join("\n"), "text/csv;charset=utf-8");
}
function ensureContextMenu() {
  if (contextMenuEl) return contextMenuEl;
  contextMenuEl = document.createElement("div");
  contextMenuEl.className = "row-context-menu";
  contextMenuEl.hidden = true;
  document.body.appendChild(contextMenuEl);
  document.addEventListener("click", () => hideContextMenu());
  window.addEventListener("scroll", () => hideContextMenu(), true);
  return contextMenuEl;
}
function hideContextMenu() { if (contextMenuEl) contextMenuEl.hidden = true; }
function showRowContextMenu(event, id) {
  event.preventDefault();
  const record = records.find((r) => String(r.id) === String(id));
  if (!record) return;
  const f = record.fields || {};
  const menu = ensureContextMenu();
  menu.innerHTML = `<button data-ctx="open">Открыть</button><button data-ctx="copy-request">Скопировать заявку</button><button data-ctx="copy-phone">Копировать телефон</button><button data-ctx="copy-address">Копировать адрес</button><button data-ctx="client">История клиента</button>${canDeleteRecords() ? `<button data-ctx="delete" class="danger-context" data-delete-only="1">${isOnlineBookingRecord(record)?'Удалить онлайн-запись':'Удалить'}</button>` : ""}`;
  menu.style.left = Math.min(event.clientX, window.innerWidth - 240) + "px";
  menu.style.top = Math.min(event.clientY, window.innerHeight - 230) + "px";
  menu.hidden = false;
  menu.querySelectorAll("button").forEach((btn) => btn.onclick = async (ev) => {
    ev.stopPropagation();
    const action = btn.dataset.ctx;
    hideContextMenu();
    if (action === "open") return openRequest(id);
    if (action === "copy-request") return copyRequestById(id);
    if (action === "copy-phone") { await navigator.clipboard?.writeText(String(f["Телефон"] || "")); return msg("Телефон скопирован"); }
    if (action === "copy-address") { await navigator.clipboard?.writeText(String(f["Адрес"] || "")); return msg("Адрес скопирован"); }
    if (action === "client") return openClientCard(clientKeyFromFields(f, record.id));
    if (action === "delete") return canDeleteRecords() ? trashRecordById(id) : msg("У вас нет прав на удаление.");
  });
}
function initContextMenu() {
  document.addEventListener("contextmenu", (event) => {
    const row = event.target.closest("tr[data-context-row], tr[data-open-row]");
    if (!row || rowClickIgnored(event.target)) return;
    const id = row.dataset.contextRow || row.dataset.openRow;
    if (id) showRowContextMenu(event, id);
  });
}


function normalizeAutoServiceItem(item = {}) {
  if (typeof item === "string") return { name: item, material: "", price: "" };
  const name = item.name ?? item.service ?? item["Услуга"] ?? item["Название"] ?? "";
  const material = item.material ?? item["Материал"] ?? item.film ?? item["Пленка"] ?? "";
  const price = item.price ?? item.cost ?? item.amount ?? item["Стоимость"] ?? item["Сумма"] ?? item["Цена"] ?? "";
  return { name: String(name || "").trim(), material: String(material || "").trim(), price: price === null || price === undefined ? "" : String(price).trim() };
}
function parseAutoServices(value, total = "", serviceName = "") {
  let arr = [];
  if (Array.isArray(value)) arr = value;
  else {
    try { const parsed = JSON.parse(value || "[]"); if (Array.isArray(parsed)) arr = parsed; } catch (_) {}
  }
  arr = arr.map(normalizeAutoServiceItem).filter((x) => x.name || x.material || x.price);
  if (arr.length) return arr;
  if (serviceName || total) return [{ name: serviceName || "Услуга", material: "", price: total || "" }];
  return [{ name: "", material: "", price: "" }];
}
function autoServicePriceValue(item = {}) {
  return parseFloat(String(item.price ?? item.cost ?? item.amount ?? item["Стоимость"] ?? item["Сумма"] ?? "").replace(",", ".")) || 0;
}
function autoServicesTotal(list) {
  return (list || []).reduce((sum, item) => sum + autoServicePriceValue(normalizeAutoServiceItem(item)), 0);
}
function autoServiceContainer(prefix) { return prefix === "quick" ? els.quickAutoServices : els.editAutoServices; }
function serviceModeForPrefix(prefix) {
  const value = prefix === "quick" ? (els.quickDirection?.value || currentWorkspace || "architecture") : (els.editDirection?.value || recordDirection(current) || "architecture");
  return value === "auto" ? "auto" : "architecture";
}
function serviceSuggestionsForMode(mode) {
  if (mode === "auto") return AUTO_PAY_RATES.map((r) => ({ name: r.service, price: r.price, percent: r.percent, rate: r }));
  return ARCHITECTURE_SERVICES.map((name) => ({ name, price: "", percent: "", rate: null }));
}
function initAutoServiceDatalist() {
  // Встроенный браузерный datalist отключён, чтобы не было двух списков подсказок.
  // Оставляем только наш красивый список .auto-suggest-box.
  const dl = document.getElementById("autoServiceDatalist");
  if (dl) dl.innerHTML = "";
}
function autoRateForService(name) {
  const n = norm(name);
  if (!n) return null;
  let rate = AUTO_PAY_RATES.find((r) => norm(r.service) === n);
  if (rate) return rate;
  rate = AUTO_PAY_RATES.find((r) => n.includes(norm(r.service)) || norm(r.service).includes(n));
  return rate || null;
}
function scoreAutoSuggestion(query, name) {
  const q = norm(query || "");
  const n = norm(name || "");
  if (!q || !n) return 0;
  if (n === q) return 1000;
  if (n.startsWith(q)) return 900 - Math.max(0, n.length - q.length);
  if (n.includes(q)) return 700 - n.indexOf(q);
  const parts = q.split(" ").filter(Boolean);
  if (parts.length && parts.every((part) => n.includes(part))) return 500 + parts.length * 20;
  let score = 0;
  parts.forEach((part) => { if (n.includes(part)) score += 80; });
  return score;
}
function hideAutoServiceSuggestions(row) {
  row?.querySelector(".auto-suggest-box")?.remove();
}
function showAutoServiceSuggestions(input, prefix) {
  const row = input?.closest("[data-auto-service-row]");
  if (!row) return;
  const q = input.value || "";
  const mode = serviceModeForPrefix(prefix);
  const source = serviceSuggestionsForMode(mode);
  const matches = norm(q).length < 1
    ? source.slice(0, 12).map((item, index) => ({ item, score: 1000 - index }))
    : source
        .map((item) => ({ item, score: scoreAutoSuggestion(q, item.name) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || String(a.item.name).localeCompare(String(b.item.name)))
        .slice(0, 12);
  if (!matches.length) { hideAutoServiceSuggestions(row); return; }
  let box = row.querySelector(".auto-suggest-box");
  if (!box) {
    box = document.createElement("div");
    box.className = "auto-suggest-box";
    row.appendChild(box);
  }
  box.innerHTML = matches.map(({ item }) => {
    const price = item.price !== undefined && item.price !== null && item.price !== "" ? `${moneyNumber(item.price)} ₽` : (item.percent ? `${Math.round(item.percent * 100)}%` : "");
    return `<button type="button" data-service="${e(item.name)}"><span>${e(item.name)}</span>${price ? `<small>${e(price)}</small>` : ""}</button>`;
  }).join("");
  box.querySelectorAll("button[data-service]").forEach((btn) => {
    btn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      const service = btn.dataset.service || "";
      input.value = service;
      if (mode === "auto") applyAutoServiceDefault(row);
      hideAutoServiceSuggestions(row);
      updateAutoTotal(prefix);
    });
  });
}
function autoServicePay(item) {
  const normalized = normalizeAutoServiceItem(item || {});
  const rate = autoRateForService(normalized.name || "");
  const price = autoServicePriceValue(normalized);
  if (!rate) return { amount: 0, rateText: "не найдено в прайсе", direction: "", code: "" };
  if (rate.payFromPrice) return { amount: price, rateText: "по сумме услуги", direction: rate.direction, code: rate.code };
  if (rate.percent) return { amount: price * rate.percent, rateText: `${Math.round(rate.percent * 100)}% от суммы`, direction: rate.direction, code: rate.code };
  return { amount: Number(rate.pay) || 0, rateText: moneyNumber(rate.pay), direction: rate.direction, code: rate.code };
}
function autoServicesPayTotal(list) {
  return (list || []).reduce((sum, item) => sum + autoServicePay(item).amount, 0);
}
function ensureRomanInstallerForAuto(prefix) {
  const isAuto = prefix === "quick" ? (els.quickDirection?.value || currentWorkspace) === "auto" : (els.editDirection?.value || recordDirection(current)) === "auto";
  if (!isAuto) return;
  if (prefix === "edit") {
    const checked = [...document.querySelectorAll('[name="installer"]')].some((c) => c.checked);
    if (requestCreateMode && !checked && activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])) document.querySelector('[name="installer"][value="Роман З"]')?.click();
    if (els.editResponsible && !els.editResponsible.value.trim()) els.editResponsible.value = AUTO_DEFAULT_RESPONSIBLE;
  }
}
function defaultAutoServicePrice(name) {
  const rate = autoRateForService(name || "");
  if (!rate) return "";
  if (rate.price !== undefined && rate.price !== null && rate.price !== "") return String(Number(rate.price) || "");
  return "";
}
function defaultAutoServiceMaterial(name) {
  const n = norm(name || "");
  if (!n) return "";
  return POLYURETHANE_DEFAULT_SERVICES.some((service) => {
    const s = norm(service);
    return n === s || n.includes(s) || s.includes(n);
  }) ? "полиуретан" : "";
}
function applyAutoServiceDefault(row) {
  if (!row) return;
  const nameInput = row.querySelector(".auto-service-name");
  const priceInput = row.querySelector(".auto-service-price");
  const materialInput = row.querySelector(".auto-service-material");
  if (!nameInput || !priceInput) return;
  const serviceName = String(nameInput.value || "").trim();
  const exactName = norm(serviceName);
  const rate = AUTO_PAY_RATES.find((r) => norm(r.service) === exactName);
  if (rate && !String(priceInput.value || "").trim()) {
    const p = defaultAutoServicePrice(rate.service);
    if (p) priceInput.value = p;
  }
  if (materialInput && !String(materialInput.value || "").trim()) {
    const defaultMaterial = defaultAutoServiceMaterial(rate?.service || serviceName);
    if (defaultMaterial) materialInput.value = defaultMaterial;
  }
}
function renderAutoServiceRows(prefix, list = null) {
  const box = autoServiceContainer(prefix);
  if (!box) return;
  const mode = serviceModeForPrefix(prefix);
  const isAuto = mode === "auto";
  const arr = list && list.length ? list : [{ name: "", material: "", price: "" }];
  box.classList.toggle("services-mode-auto", isAuto);
  box.classList.toggle("services-mode-architecture", !isAuto);
  box.innerHTML = arr.map((item) => {
    const name = item.name || "";
    const material = item.material || item["Материал"] || (isAuto ? defaultAutoServiceMaterial(name) : "");
    return `<div class="auto-service-row ${isAuto ? "service-row-auto" : "service-row-architecture"}" data-auto-service-row><input class="auto-service-name" autocomplete="off" placeholder="${isAuto ? "Полное название услуги" : "Название услуги"}" value="${e(name)}" /><input class="auto-service-material" placeholder="Материал" value="${e(material)}" ${isAuto ? "" : "hidden"} /><input class="auto-service-price" type="number" step="1" placeholder="Сумма" value="${e(item.price || "")}" /><button type="button" class="ghost-small" data-auto-service-remove>×</button></div>`;
  }).join("");
  box.querySelectorAll(".auto-service-name").forEach((input) => {
    input.addEventListener("input", () => { showAutoServiceSuggestions(input, prefix); updateAutoTotal(prefix); });
    input.addEventListener("focus", () => { showAutoServiceSuggestions(input, prefix); });
    input.addEventListener("change", () => { if (serviceModeForPrefix(prefix) === "auto") applyAutoServiceDefault(input.closest("[data-auto-service-row]")); updateAutoTotal(prefix); });
    input.addEventListener("blur", () => { const row = input.closest("[data-auto-service-row]"); setTimeout(() => hideAutoServiceSuggestions(row), 160); if (serviceModeForPrefix(prefix) === "auto") applyAutoServiceDefault(row); updateAutoTotal(prefix); });
  });
  box.querySelectorAll("input").forEach((input) => input.addEventListener("input", () => updateAutoTotal(prefix)));
  box.querySelectorAll("[data-auto-service-remove]").forEach((btn) => btn.addEventListener("click", () => { btn.closest("[data-auto-service-row]")?.remove(); updateAutoTotal(prefix); }));
  updateAutoTotal(prefix);
}
function addAutoServiceRow(prefix) {
  const list = collectAutoServices(prefix);
  list.push({ name: "", material: "", price: "" });
  renderAutoServiceRows(prefix, list);
  const rows = autoServiceContainer(prefix)?.querySelectorAll("[data-auto-service-row]");
  const input = rows && rows.length ? rows[rows.length - 1].querySelector(".auto-service-name") : null;
  if (input) {
    input.focus();
    showAutoServiceSuggestions(input, prefix);
  }
}
function collectAutoServices(prefix) {
  const box = autoServiceContainer(prefix);
  if (!box) return [];
  return [...box.querySelectorAll("[data-auto-service-row]")].map((row) => ({ name: row.querySelector(".auto-service-name")?.value.trim() || "", material: row.querySelector(".auto-service-material")?.value.trim() || "", price: row.querySelector(".auto-service-price")?.value || "" })).filter((x) => x.name || x.material || x.price);
}
function updateAutoTotal(prefix) {
  const total = autoServicesTotal(collectAutoServices(prefix));
  const target = prefix === "quick" ? els.quickAutoTotal : els.editAutoTotal;
  if (target) target.textContent = money(total) + " ₽";
}
function fillArchitectureServiceSelect() {
  if (!els.quickService) return;
  const current = els.quickService.value;
  els.quickService.innerHTML = ARCHITECTURE_SERVICES.map((name) => `<option>${e(name)}</option>`).join("");
  if (ARCHITECTURE_SERVICES.includes(current)) els.quickService.value = current;
}

function updateQuickDirectionUI() {
  const isAuto = (els.quickDirection?.value || currentWorkspace) === "auto";
  if (!isAuto) fillArchitectureServiceSelect();
  const existing = collectAutoServices("quick");
  if (els.quickAutoFields) {
    els.quickAutoFields.style.display = "block";
    els.quickAutoFields.classList.toggle("is-auto", isAuto);
    els.quickAutoFields.classList.toggle("is-architecture", !isAuto);
    els.quickAutoFields.querySelectorAll(".auto-only-fields").forEach((node) => { node.style.display = isAuto ? "" : "none"; });
    const title = els.quickAutoFields.querySelector("#quickServicesTitle");
    if (title) { title.textContent = ""; title.style.display = "none"; }
    const head = els.quickAutoFields.querySelector("#quickServicesHeadText");
    if (head) head.textContent = isAuto ? "Услуги и стоимость" : "Архитектурные услуги и стоимость";
  }
  if (els.quickServiceLabel) els.quickServiceLabel.style.display = "none";
  [els.quickM2Label, els.quickAddressLabel].forEach((node) => { if (node) node.style.display = isAuto ? "none" : ""; });
  renderAutoServiceRows("quick", existing.length ? existing : [{ name: "", material: "", price: "" }]);
}
function updateEditDirectionUI() {
  const isAuto = (els.editDirection?.value || "architecture") === "auto";
  const existing = collectAutoServices("edit");
  if (els.editAutoFields) {
    els.editAutoFields.style.display = "block";
    els.editAutoFields.classList.toggle("is-auto", isAuto);
    els.editAutoFields.classList.toggle("is-architecture", !isAuto);
    els.editAutoFields.querySelectorAll(".auto-only-fields").forEach((node) => { node.style.display = isAuto ? "" : "none"; });
    const title = els.editAutoFields.querySelector("#editServicesTitle");
    if (title) { title.textContent = ""; title.style.display = "none"; }
    const head = els.editAutoFields.querySelector("#editServicesHeadText");
    if (head) head.textContent = isAuto ? "Услуги и стоимость" : "Архитектурные услуги и стоимость";
  }
  if (els.editServiceLabel) els.editServiceLabel.style.display = "none";
  if (els.editM2?.parentElement) els.editM2.parentElement.style.display = isAuto ? "none" : "";
  if (els.editAddress?.parentElement) els.editAddress.parentElement.style.display = isAuto ? "none" : "";
  renderAutoServiceRows("edit", existing.length ? existing : [{ name: "", material: "", price: "" }]);
  ensureRomanInstallerForAuto("edit");
  updateOrderBonusUI();
}

function openRequest(id) {
  if(b2Uploading&&b2ActiveInput?.id==="requestFileInput"){msg("Дождитесь окончания загрузки файлов заявки.");return;}
  requestCreateMode = false;
  requestCreateCalendarEvent = null;
  current = records.find((r) => String(r.id) === String(id));
  if (!current) return;
  resetFileUploadSelection($("requestFileInput"));
  if($("requestB2Status"))$("requestB2Status").textContent="";
  clearFormError("request");
  setRequestCreateModeUI(false);
  const f = current.fields || {};
  els.dialogTitle.textContent = "Карточка заявки";
  bindActionButtons();
  els.editDate.value = f["Дата записи"] || "";
  els.editTime.value = f["Время записи"] || "";
  els.editStatus.value = f["Статус"] || "Новая заявка";
  if (els.editPaymentStatus) els.editPaymentStatus.value = f["Статус оплаты"] || "";
  if (els.editPaymentMethod) els.editPaymentMethod.value = f["Способ оплаты"] || "";
  updatePaymentMethodUI();
  els.editM2.value = f["Итоговый м2"] || f["м2"] || "";
  els.editResponsible.value = f["Ответственный"] || "";
  if (els.editName) els.editName.value = f["Имя клиента"] || "";
  if (els.editPhone) els.editPhone.value = formatQuickPhoneForTyping(f["Телефон"] || "");
  setNoPhone("edit", f["Нет номера"] === true || (!String(f["Телефон"] || "").trim()));
  if (els.editCompany) els.editCompany.value = f["Компания"] || "";
  if (els.editDirection) els.editDirection.value = recordDirection(current);
  if (els.editAuto) els.editAuto.value = f["Авто"] || "";
  if (els.editFilm) els.editFilm.value = f["Пленка"] || "";
  renderAutoServiceRows("edit", parseAutoServices(f["Авто услуги"], f["Общая стоимость"], f["Услуга"]));
  renderRequestInstallerChoices(splitInstallers(f["Монтажники"]));
  updateEditDirectionUI();
  els.editService.value = f["Услуга"] || "";
  els.editAddress.value = f["Адрес"] || "";
  els.editAdminComment.value = f["Комментарий администратора"] || "";
  els.cancelReason.value = "";
  setOrderBonusRows(getOrderBonuses(f));
  const onlineRecord = Boolean(f["Источник"] === "С сайта" || f["Тип записи"]);
  els.editStatus.disabled = onlineRecord;
  els.editDate.disabled = onlineRecord;
  els.editTime.disabled = onlineRecord;
  renderRequestFiles(current.id);
  onlineBookingFileLinks(current.id);
  renderRequestHistory(current);
  renderRequestComments(current);
  lastAutosaveSnapshot = JSON.stringify(currentEditFields());
  resetRequestDirtyState();
  setAutosaveStatus("Все изменения сохранены");
  updateRequestNotificationEditor();
  updateScheduleSmsEditor();
  renderRequestGoogleCalendar(current);
  els.dialog.showModal();
}

function requestCopyPrefill(record) {
  const f = record?.fields || {};
  const direction = recordDirection(record);
  const services = parseAutoServices(f["Авто услуги"], f["Общая стоимость"], f["Услуга"]);
  const commentParts = [f["Комментарий клиента"], f["Комментарий"], f["Комментарий администратора"]].filter(Boolean);
  return {
    copyFromNumber: requestDisplayNumber(record),
    name: f["Имя клиента"] || "",
    company: f["Компания"] || "",
    phone: f["Телефон"] || "",
    noPhone: f["Нет номера"] === true || !String(f["Телефон"] || "").trim(),
    direction,
    date: f["Дата записи"] || "",
    time: f["Время записи"] || "",
    address: direction === "auto" ? "" : (f["Адрес"] || ""),
    m2: direction === "auto" ? "" : (f["Итоговый m2"] || f["Итоговый м2"] || f["м2"] || ""),
    service: f["Услуга"] || "",
    autoServices: services.length ? services : [{ name: f["Услуга"] || "", price: f["Общая стоимость"] || "" }],
    auto: f["Авто"] || "",
    film: f["Пленка"] || "",
    comment: commentParts.join("\n"),
    googleSync: Boolean(f["Дата записи"] && f["Время записи"])
  };
}

function copyRequestById(id) {
  if(b2Uploading&&b2ActiveInput?.id==="requestFileInput")return msg("Дождитесь окончания загрузки файлов заявки.");
  const record = records.find((r) => String(r.id) === String(id));
  if (!record) return msg("Заявка для копирования не найдена");
  if (els.dialog?.open) els.dialog.close();
  if (els.clientCardDialog?.open) els.clientCardDialog.close();
  openQuickAdd(requestCopyPrefill(record));
}

function copyCurrentRequest() {
  if (!current) return msg("Откройте заявку, которую нужно скопировать");
  copyRequestById(current.id);
}


function clearFormError(scope) {
  const box = scope === "request" ? els.requestFormError : els.quickFormError;
  if (box) { box.hidden = true; box.innerHTML = ""; }
  const container = scope === "request" ? els.dialog : els.quickAddDialog;
  container?.querySelectorAll(".field-error").forEach((node) => node.classList.remove("field-error"));
}
function showFormError(scope, title, errors = [], fields = []) {
  const box = scope === "request" ? els.requestFormError : els.quickFormError;
  const container = scope === "request" ? els.dialog : els.quickAddDialog;
  if (!box) { msg([title].concat(errors).filter(Boolean).join(". ")); return; }
  container?.querySelectorAll(".field-error").forEach((node) => node.classList.remove("field-error"));
  const list = (Array.isArray(errors) ? errors : [errors]).filter(Boolean);
  box.innerHTML = `<b>${e(title || "Не удалось сохранить")}</b>${list.length ? `<ul>${list.map((x) => `<li>${e(x)}</li>`).join("")}</ul>` : ""}<span class="error-help">Исправьте подсвеченные поля и нажмите кнопку сохранения ещё раз.</span>`;
  box.hidden = false;
  box.classList.add("modal-error-sticky");
  const focusable = fields.find(Boolean);
  fields.filter(Boolean).forEach((el) => el.classList.add("field-error"));
  box.scrollIntoView({ behavior: "smooth", block: "center" });
  if (focusable && typeof focusable.focus === "function") setTimeout(() => focusable.focus({ preventScroll: true }), 180);
  msg(title || "Не удалось сохранить");
}
function digitsOnly(value) { return String(value || "").replace(/\D/g, ""); }
function validateServiceRows(prefix) {
  const rows = [...(autoServiceContainer(prefix)?.querySelectorAll("[data-auto-service-row]") || [])];
  const errors = [];
  const fields = [];
  const filledRows = rows.filter((row) => {
    const name = row.querySelector(".auto-service-name")?.value.trim() || "";
    const material = row.querySelector(".auto-service-material")?.value.trim() || "";
    const price = row.querySelector(".auto-service-price")?.value.trim() || "";
    return name || material || price;
  });
  if (!filledRows.length) {
    errors.push("Добавьте хотя бы одну услугу в блоке «Услуги и стоимость».");
    const first = rows[0]?.querySelector(".auto-service-name");
    if (first) fields.push(first);
  }
  filledRows.forEach((row, index) => {
    const nameInput = row.querySelector(".auto-service-name");
    const priceInput = row.querySelector(".auto-service-price");
    const name = nameInput?.value.trim() || "";
    const price = priceInput?.value.trim() || "";
    if (!name) {
      errors.push(`В услуге №${index + 1} заполните название услуги.`);
      if (nameInput) fields.push(nameInput);
    }
    if (price && Number(price) < 0) {
      errors.push(`В услуге №${index + 1} сумма не может быть отрицательной.`);
      if (priceInput) fields.push(priceInput);
    }
  });
  return { errors, fields };
}
function validateQuickAddBeforeSave() {
  clearFormError("quick");
  const errors = [];
  const fields = [];
  const need = (el, label) => { if (!String(el?.value || "").trim()) { errors.push(`Заполните поле «${label}».`); if (el) fields.push(el); } };
  need(els.quickName, "Фамилия и имя");
  if (!els.quickNoPhone?.checked) need(els.quickPhone, "Телефон");
  if (!els.quickNoPhone?.checked && els.quickPhone && String(els.quickPhone.value || "").trim() && digitsOnly(els.quickPhone.value).length < 10) { errors.push("Телефон заполнен не полностью. Укажите номер в формате +7..."); fields.push(els.quickPhone); }
  need(els.quickDate, "Дата записи");
  need(els.quickTime, "Время записи");
  const serviceCheck = validateServiceRows("quick");
  errors.push(...serviceCheck.errors);
  fields.push(...serviceCheck.fields);
  return { ok: !errors.length, errors, fields };
}
function validateRequestBeforeSave() {
  clearFormError("request");
  const errors = [];
  const fields = [];
  const need = (el, label) => { if (!String(el?.value || "").trim()) { errors.push(`Заполните поле «${label}».`); if (el) fields.push(el); } };
  need(els.editName, "ФИО клиента");
  if (!els.editNoPhone?.checked) need(els.editPhone, "Телефон");
  if (!els.editNoPhone?.checked && els.editPhone && String(els.editPhone.value || "").trim() && digitsOnly(els.editPhone.value).length < 10) { errors.push("Телефон заполнен не полностью. Укажите номер в формате +7..."); fields.push(els.editPhone); }
  need(els.editDate, "Дата записи");
  need(els.editTime, "Время записи");
  const selectedInstallers = [...document.querySelectorAll('[name="installer"]:checked')].map(x => x.value);
  orderBonusRows.forEach((bonus, i) => {
    const max = bonus.type === "percent" ? 1000 : 10000000;
    if (!["percent", "fixed"].includes(bonus.type) || !Number.isFinite(Number(bonus.value)) || Number(bonus.value) <= 0 || Number(bonus.value) > max) {
      errors.push(`Надбавка №${i + 1}: укажите сумму больше нуля (до 1000% или 10 000 000 ₽).`);
      fields.push(els.editOrderBonusRows?.querySelector(`[data-bonus-index="${i}"] [data-bonus-field="value"]`));
    }
    if (bonus.target !== "all" && !selectedInstallers.includes(bonus.target)) {
      errors.push(`Надбавка №${i + 1}: получатель не выбран среди монтажников заказа.`);
      fields.push(els.editOrderBonusRows?.querySelector(`[data-bonus-index="${i}"] [data-bonus-field="target"]`));
    }
    if (bonus.target === "all" && !selectedInstallers.length) errors.push(`Надбавка №${i + 1}: сначала выберите монтажников.`);
  });
  if (els.editPaymentStatus?.value === "Оплачен" && !els.editPaymentMethod?.value) {
    errors.push("Выберите способ оплаты: наличная или безналичная.");
    if (els.editPaymentMethod) fields.push(els.editPaymentMethod);
  }
  const serviceCheck = validateServiceRows("edit");
  errors.push(...serviceCheck.errors);
  fields.push(...serviceCheck.fields);
  return { ok: !errors.length, errors, fields };
}
function readableSaveError(error) {
  const text = error?.message || String(error || "Неизвестная ошибка");
  if (/Failed to fetch|NetworkError|Load failed/i.test(text)) return "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.";
  if (/auth|password|unauthorized|forbidden|403|401/i.test(text)) return "Нет прав или истекла авторизация. Обновите страницу и войдите снова.";
  return text;
}

function currentEditFields() {
  const direction = els.editDirection?.value || (requestCreateMode ? (currentWorkspace === "auto" ? "auto" : "architecture") : recordDirection(current));
  const autoServices = collectAutoServices("edit");
  const selectedInstallers = [...document.querySelectorAll('[name="installer"]:checked')].map((x) => x.value);
  if (requestCreateMode && direction === "auto" && !selectedInstallers.length && activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])) selectedInstallers.push(AUTO_DEFAULT_INSTALLER);
  const serviceTitle = autoServices.map((s) => s.name).filter(Boolean).join("; ");
  const fields = {
    "Направление": direction === "auto" ? "Авто" : "Архитектура",
    "Дата записи": els.editDate.value,
    "Время записи": els.editTime.value,
    "Статус": els.editStatus.value,
    "Статус оплаты": els.editPaymentStatus?.value || "",
    "Способ оплаты": els.editPaymentStatus?.value === "Оплачен" ? (els.editPaymentMethod?.value || "") : "",
    "Имя клиента": els.editName?.value.trim() || "",
    "Нет номера": Boolean(els.editNoPhone?.checked),
    "Телефон": els.editNoPhone?.checked ? "" : formatRussianPhone(els.editPhone?.value || ""),
    "Итоговый м2": direction === "auto" ? "" : els.editM2.value,
    "Ответственный": direction === "auto" ? (els.editResponsible.value.trim() || AUTO_DEFAULT_RESPONSIBLE) : els.editResponsible.value.trim(),
    "Компания": els.editCompany?.value.trim() || "",
    "Услуга": serviceTitle || (direction === "auto" ? "Авто" : (els.editService?.value.trim() || "Архитектура")),
    "Адрес": direction === "auto" ? "" : els.editAddress.value.trim(),
    "Комментарий администратора": els.editAdminComment.value.trim(),
    "Монтажники": selectedInstallers.join(", "),
    "Авто услуги": JSON.stringify(autoServices),
    "Общая стоимость": String(autoServicesTotal(autoServices))
  };
  if (hasFullAccess()) {
    fields["Надбавки заказов"] = JSON.stringify(orderBonusRows.map(b => ({type:b.type, value:Number(b.value), target:b.target})));
    // Old single-bonus keys are explicitly neutralized when saving the upgraded list.
    fields["Надбавка тип"] = "none";
    fields["Надбавка размер"] = "0";
    fields["Надбавка получатель"] = "all";
  }
  if (direction === "auto") {
    fields["Авто"] = els.editAuto?.value.trim() || "";
    fields["Пленка"] = els.editFilm?.value.trim() || "";
  }
  return fields;
}
async function saveRequest() {
  if (requestCreateMode) return createRequestFromFullDialog();
  if (!current) return;
  if (requestSaving) { msg("Заявка уже сохраняется. Дождитесь завершения, чтобы не было дублей."); return; }
  const validation = validateRequestBeforeSave();
  if (!validation.ok) {
    showFormError("request", "Заявка не сохранена — нужно заполнить обязательные поля", validation.errors, validation.fields);
    return;
  }
  requestSaving = true;
  const restoreButton = setButtonBusy(els.saveRequestBtn, true, "Сохраняю...");
  try {
    const oldFields = current.fields || {};
    const fields = currentEditFields();
    const changes = diffFields(oldFields, fields);
    let history = getHistoryForRecord(current);
    if (changes.length) history = addHistory(current, "Изменение заявки", changes.join("; "), history);
    fields["История изменений"] = JSON.stringify(history);
    await updateRecord(current.id, fields, "Заявка сохранена");
    resetRequestDirtyState();
    els.dialog.close();
    renderAll();
  } catch (error) {
    showFormError("request", "Заявка не сохранена", [readableSaveError(error)], []);
  } finally {
    requestSaving = false;
    restoreButton();
  }
}
async function deleteOnlineBooking(record, reason='Удалено вручную', confirmed=false) {
  if(!canDeleteRecords())return msg('У вас нет прав на удаление онлайн-записей.');
  if(!record||!isOnlineBookingRecord(record))throw new Error('Это не онлайн-запись');
  if(!confirmed && !confirm('Удалить онлайн-запись? Время освободится, а заявка попадёт в корзину.'))return false;
  try {
    const result=await onlineBookingAPI('/booking-admin',{
      method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({mode:'delete',requestId:record.id,reason})
    });
    await reloadRecordsFromSupabase();
    if(current&&String(current.id)===String(record.id)){
      current=null;
      if(els.dialog?.open)els.dialog.close();
    }
    renderAll();
    if(onlineBookingIsManager())await onlineBookingLoad(true);
    msg(result.calendarWarning?'Онлайн-запись удалена. '+result.calendarWarning:'Онлайн-запись удалена и перенесена в корзину.');
    return true;
  }catch(error){
    msg('Не удалось удалить онлайн-запись: '+error.message);
    throw error;
  }
}
async function cancelCurrentRequest() {
  if(b2Uploading&&b2ActiveInput?.id==="requestFileInput")return msg("Дождитесь окончания загрузки файлов заявки.");
  if (!canDeleteRecords()) return msg("У вас нет прав на удаление. Можно создавать и редактировать, но нельзя удалять.");
  if (!current) return;
  const reason = els.cancelReason.value.trim() || 'Удалено вручную';
  if (isOnlineBookingRecord(current)) return deleteOnlineBooking(current, reason);
  if (!confirm("Удалить заявку? Она сразу попадёт в корзину.")) return;
  const oldFields = current.fields || {};
  const adminComment = [oldFields["Комментарий администратора"] || "", `ОТМЕНА: ${dateTimeY()} — ${reason}`].filter(Boolean).join("\n");
  let history = getHistoryForRecord(current);
  history = addHistory(current, "Отмена / удаление в корзину", `Причина: ${reason}`, history);
  const fields = { "Удалено": true, "Дата удаления": dateTimeY(), "Дата отмены": today(), "Кто удалил": currentUserName(), "Причина отмены": reason, "Комментарий администратора": adminComment, "История изменений": JSON.stringify(history), "__moveToTrash": true };
  await updateRecord(current.id, fields, "Заявка удалена и перенесена в корзину");
  els.dialog.close();
  renderAll();
}
async function moveRecordToTrash(record, reason = "Удалено вручную") {
  if (!canDeleteRecords()) return msg("У вас нет прав на удаление. Можно создавать и редактировать, но нельзя удалять.");
  if (!record) return;
  if (isOnlineBookingRecord(record)) return deleteOnlineBooking(record, reason, true);
  const oldFields = record.fields || {};
  const adminComment = [oldFields["Комментарий администратора"] || "", `КОРЗИНА: ${dateTimeY()} — ${reason}`].filter(Boolean).join("\n");
  let history = getHistoryForRecord(record);
  history = addHistory(record, "Перенос в корзину", reason, history);
  const fields = {
    "Удалено": true,
    "Дата удаления": dateTimeY(),
    "Дата отмены": today(),
    "Кто удалил": currentUserName(),
    "Причина отмены": reason,
    "Комментарий администратора": adminComment,
    "История изменений": JSON.stringify(history),
    "__moveToTrash": true
  };
  await updateRecord(record.id, fields, "Запись удалена и перенесена в корзину");
}
async function trashRecordById(id, reason = "Удалено вручную") {
  if (!canDeleteRecords()) return msg("У вас нет прав на удаление. Можно создавать и редактировать, но нельзя удалять.");
  const record = records.find((r) => String(r.id) === String(id));
  if (!record) return msg("Запись не найдена. Обновите страницу.");
  if (!confirm(isOnlineBookingRecord(record) ? 'Удалить онлайн-запись? Бронь освободится, заявка попадёт в корзину.' : 'Удалить запись? Она сразу попадёт в корзину.')) return;
  await moveRecordToTrash(record, reason);
  renderAll();
}
async function trashClient(clientKey) {
  if (!canDeleteRecords()) return msg("У вас нет прав на удаление клиентов/заявок.");
  const list = records.filter((r) => !isTrashRecord(r) && clientKeyFromFields(r.fields || {}, r.id) === clientKey);
  if (!list.length) return msg("Активные заявки клиента не найдены");
  if (!confirm(`Перенести в корзину все активные заявки клиента (${list.length})?`)) return;
  for (const record of list) await moveRecordToTrash(record, "Удаление клиента: все заявки клиента перенесены в корзину");
  renderAll();
}
async function restoreRequest(id) {
  const record = records.find((r) => String(r.id) === String(id));
  if (!record) return;
  let history = getHistoryForRecord(record);
  history = addHistory(record, "Восстановление заявки", "Статус изменён на Новая заявка", history);
  await updateRecord(id, { "Статус": "Новая заявка", "Удалено": false, "Дата удаления": "", "Дата отмены": "", "Кто удалил": "", "Причина отмены": "", "История изменений": JSON.stringify(history) }, "Заявка восстановлена");
  renderAll();
}
async function updateRecord(id, fields, successText, options = {}) {
  try {
    const response = await crmFetch("/update-zayavka", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd() },
      body: JSON.stringify({ id, fields })
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      const extra = data.lastError || data.hint || data.error || "Ошибка сохранения";
      throw new Error(extra);
    }

    const saved = data.savedFields || fields || {};
    await reloadRecordsFromSupabase();
    const fresh = records.find((r) => String(r.id) === String(id));
    if (!fresh) throw new Error("Сохранение прошло, но запись не найдена при повторной проверке Supabase");

    const misses = verifyRecordFields(fresh, saved);
    if (misses.length) {
      throw new Error("Supabase сохранил не все данные: " + misses.slice(0, 3).join("; ") + (misses.length > 3 ? " ..." : ""));
    }

    if (current && String(current.id) === String(id)) current = fresh;
    renderAll();
    if (!options.silent) {
      if (data.calendarSync?.updated) msg((successText || "Сохранено в Supabase") + ". Google Календарь обновлён");
      else if (data.calendarSync && data.calendarSync.ok === false && !data.calendarSync.skipped) msg((successText || "Сохранено в Supabase") + ". Но Google Календарь не обновился: " + (data.calendarSync.error || "ошибка"));
      else msg(successText || "Сохранено в Supabase");
    }
    return { ...data, record: fresh };
  } catch (error) {
    msg("Не сохранено: " + error.message);
    throw error;
  }
}



function pulseEditBlock(node) {
  if (!node) return;
  node.classList.remove("edit-pulse");
  void node.offsetWidth;
  node.classList.add("edit-pulse");
  window.setTimeout(() => node.classList.remove("edit-pulse"), 1600);
}
function focusClientEditBlock() {
  if (!els.dialog?.open) return;
  if (els.editClientBox) els.editClientBox.scrollIntoView({ behavior: "smooth", block: "start" });
  pulseEditBlock(els.editClientBox);
  window.setTimeout(() => (els.editName || els.editPhone || els.editCompany)?.focus(), 180);
  setAutosaveStatus("Редактируйте карточку клиента и нажмите «Сохранить»");
}
function focusRequestEditBlock() {
  if (!els.dialog?.open) return;
  if (els.editRequestBox) els.editRequestBox.scrollIntoView({ behavior: "smooth", block: "start" });
  pulseEditBlock(els.editRequestBox);
  window.setTimeout(() => (els.editDate || els.editStatus || els.editAddress)?.focus(), 180);
  setAutosaveStatus("Редактируйте заявку и нажмите «Сохранить»");
}
function editClientCardFromClientDialog() {
  const rows = clientRecordsByKey(currentClientKey).slice().sort((a, b) => String((b.fields || {})["Дата записи"] || "").localeCompare(String((a.fields || {})["Дата записи"] || "")));
  const target = rows[0];
  if (!target) return msg("Заявки клиента не найдены");
  if (els.clientCardDialog?.open) els.clientCardDialog.close();
  openRequest(target.id);
  window.setTimeout(focusClientEditBlock, 120);
}

function currentUserName() {
  return currentUser?.name || localStorage.getItem(storage.userName) || "Сотрудник";
}
function setAutosaveStatus(text) {
  if (els.requestAutosaveStatus) els.requestAutosaveStatus.textContent = text || "";
}
function updatePaymentMethodUI() {
  const paid = els.editPaymentStatus?.value === "Оплачен";
  if (!paid && els.editPaymentMethod) els.editPaymentMethod.value = "";
  if (els.editPaymentMethodLabel) els.editPaymentMethodLabel.hidden = !paid;
  if (els.editPaymentMethod) els.editPaymentMethod.disabled = !paid;
}
function initRequestAutosave() {
  if (els.editPaymentStatus) els.editPaymentStatus.addEventListener("change", updatePaymentMethodUI);
  const targets = [els.editName, els.editPhone, els.editDate, els.editTime, els.editStatus, els.editPaymentStatus, els.editPaymentMethod, els.editM2, els.editResponsible, els.editCompany, els.editDirection, els.editAuto, els.editFilm, els.editService, els.editAddress, els.editAdminComment, els.editAutoServices];
  targets.forEach((el) => {
    if (!el) return;
    el.addEventListener("input", scheduleRequestAutosave);
    el.addEventListener("change", scheduleRequestAutosave);
  });
  document.querySelectorAll('[name="installer"]').forEach((el) => el.addEventListener("change", scheduleRequestAutosave));
}
function scheduleRequestAutosave() {
  if (!current || !els.dialog?.open) return;
  requestFormDirty = snapshotRequestForm() !== requestFormSnapshot;
  setAutosaveStatus(requestFormDirty ? "Есть несохранённые изменения" : "Все изменения сохранены");
}
async function runRequestAutosave() {
  // v61: автосохранение отключено, чтобы не было гонок и частичного сохранения.
  // Сохранение карточки выполняется только кнопкой «Сохранить» и обязательно проверяется повторным чтением из Supabase.
  return;
}
function getCommentsForRecord(record) {
  const f = record?.fields || {};
  let comments = [];
  try { comments = JSON.parse(f["Комментарии"] || "[]"); } catch (_) { comments = []; }
  const local = getLocalComments()[String(record?.id)] || [];
  return [...comments, ...local].filter(Boolean).sort((a,b)=>String(b.at||"").localeCompare(String(a.at||""))).slice(0,200);
}
function getLocalComments() { try { return JSON.parse(localStorage.getItem(storage.comments) || "{}"); } catch (_) { return {}; } }
function saveLocalComment(id, comment) { const all = getLocalComments(); all[String(id)] ||= []; all[String(id)].unshift(comment); localStorage.setItem(storage.comments, JSON.stringify(all)); }
function renderRequestComments(record) {
  if (!els.requestCommentsBox) return;
  const list = getCommentsForRecord(record);
  els.requestCommentsBox.innerHTML = list.length ? list.map((c)=>`<div class="comment-item"><b>${e(c.author||"Сотрудник")}</b><span>${e(c.at||"")}</span><p>${nl2br(c.text||"")}</p></div>`).join("") : '<p class="muted-text">Комментариев пока нет.</p>';
}
async function addRequestComment() {
  if (!current || !els.requestCommentText) return;
  const text = els.requestCommentText.value.trim();
  if (!text) return;
  const comment = { at: dateTimeY(), author: currentUserName(), text };
  const comments = getCommentsForRecord(current).filter((c)=>!c.localOnly);
  const next = [comment, ...comments].slice(0,200);
  let history = getHistoryForRecord(current);
  history = addHistory(current, "Комментарий", text, history);
  try {
    await updateRecord(current.id, { "Комментарии": JSON.stringify(next), "История изменений": JSON.stringify(history) }, "Комментарий добавлен");
  } catch (_) {
    saveLocalComment(current.id, { ...comment, localOnly: true });
  }
  els.requestCommentText.value = "";
  renderRequestComments(current);
  renderRequestHistory(current);
  renderActivity();
}
function getActivity() { try { return JSON.parse(localStorage.getItem(storage.activity) || "[]"); } catch (_) { return []; } }
function saveActivity(entry) { const list = getActivity(); list.unshift(entry); localStorage.setItem(storage.activity, JSON.stringify(list.slice(0,300))); }
function renderActivity() {
  if (!els.activityBody) return;
  const rows = getActivity();
  els.activityBody.innerHTML = rows.length ? rows.map((a)=>`<div class="activity-item"><div><b>${e(a.action||"")}</b><p>${e(a.details||"")}</p></div><span>${e(a.user||"")} · ${e(a.at||"")}</span></div>`).join("") : '<p class="muted-text">Активность появится после изменений в заявках.</p>';
}


function normalizePhoneDigits(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits[0] === "8") digits = "7" + digits.slice(1);
  else if (digits[0] === "9") digits = "7" + digits;
  else if (digits[0] !== "7") digits = "7" + digits;
  return digits.slice(0, 11);
}
function phoneKey(value) {
  const digits = normalizePhoneDigits(value);
  return digits.length >= 10 ? digits.slice(-10) : digits;
}
function phoneSearchKey(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  if ((digits[0] === "7" || digits[0] === "8") && digits.length > 1) digits = digits.slice(1);
  return digits.slice(0, 10);
}
function formatRussianPhone(value) {
  const digits = normalizePhoneDigits(value);
  if (!digits) return "";
  const rest = digits.slice(1);
  let out = "+7";
  if (rest.length > 0) out += " (" + rest.slice(0, 3);
  if (rest.length >= 3) out += ")";
  if (rest.length > 3) out += " " + rest.slice(3, 6);
  if (rest.length > 6) out += "-" + rest.slice(6, 8);
  if (rest.length > 8) out += "-" + rest.slice(8, 10);
  return out;
}
function formatQuickPhoneForTyping(value) {
  const digits = normalizePhoneDigits(value);
  if (!digits) return "";
  return "+" + digits;
}
function ensurePhonePrefix(input) {
  if (!input) return;
  if (!String(input.value || "").trim()) {
    input.value = "+7";
    try { input.setSelectionRange(input.value.length, input.value.length); } catch (_) {}
  }
}
function handlePhoneTypingInput(input, renderFn) {
  if (!input) return;
  const before = input.value;
  if (!String(before || "").trim()) {
    input.value = "";
  } else {
    input.value = formatQuickPhoneForTyping(before);
    try { input.setSelectionRange(input.value.length, input.value.length); } catch (_) {}
  }
  if (typeof renderFn === "function") renderFn();
}
function handlePhoneTypingKeydown(event, input, renderFn) {
  if (!input) return;
  if (event.key !== "Backspace" && event.key !== "Delete") return;
  const value = input.value || "";
  const start = input.selectionStart || 0;
  const end = input.selectionEnd || start;
  if (start !== end) return;
  if (event.key === "Backspace" && start <= 2) {
    event.preventDefault();
    input.value = "";
    if (typeof renderFn === "function") renderFn();
  }
}
function toggleNoPhone(scope) {
  const quick = scope === "quick";
  const input = quick ? els.quickPhone : els.editPhone;
  const check = quick ? els.quickNoPhone : els.editNoPhone;
  if (!input || !check) return;
  input.disabled = Boolean(check.checked);
  input.required = !check.checked;
  if (check.checked) {
    input.value = "";
    if (quick) hideQuickClientSuggestions(); else hideEditClientSuggestions();
  }
  input.placeholder = check.checked ? "Номер отсутствует" : (quick ? "+7 (___) ___-__-__" : "+7...");
}
function setNoPhone(scope, checked) {
  const check = scope === "quick" ? els.quickNoPhone : els.editNoPhone;
  if (!check) return;
  check.checked = Boolean(checked);
  toggleNoPhone(scope);
}
function handleQuickPhoneInput() { if (!els.quickNoPhone?.checked) handlePhoneTypingInput(els.quickPhone, renderQuickClientSuggestions); }
function handleQuickPhoneFocus() { if (!els.quickNoPhone?.checked) { ensurePhonePrefix(els.quickPhone); renderQuickClientSuggestions(); } }
function handleQuickPhoneKeydown(event) { handlePhoneTypingKeydown(event, els.quickPhone, renderQuickClientSuggestions); }
function handleEditPhoneInput() { if (!els.editNoPhone?.checked) handlePhoneTypingInput(els.editPhone, renderEditClientSuggestions); }
function handleEditPhoneFocus() { if (!els.editNoPhone?.checked) { ensurePhonePrefix(els.editPhone); renderEditClientSuggestions(); } }
function handleEditPhoneKeydown(event) {
  if (event.key === "Escape") return hideEditClientSuggestions();
  handlePhoneTypingKeydown(event, els.editPhone, renderEditClientSuggestions);
}
function clientSearchValues(scope) {
  const isQuick = scope === "quick";
  return {
    name: isQuick ? (els.quickName?.value || "") : (els.editName?.value || ""),
    company: isQuick ? (els.quickCompany?.value || "") : (els.editCompany?.value || ""),
    phone: isQuick ? (els.quickPhone?.value || "") : (els.editPhone?.value || "")
  };
}
function clientSuggestionKey(record) {
  const f = record?.fields || {};
  const key = clientKeyFromFields(f, record.id);
  if (key && key !== "unknown") return key;
  return [phoneKey(f["Телефон"]), norm(f["Имя клиента"]), norm(f["Компания"])].filter(Boolean).join("|") || String(record?.id || "");
}
function getClientMatchesByFields(scope) {
  const values = clientSearchValues(scope);
  const nameQ = norm(values.name);
  const companyQ = norm(values.company);
  const phoneQ = phoneSearchKey(values.phone);
  const hasName = nameQ.length >= 2;
  const hasCompany = companyQ.length >= 2;
  const hasPhone = phoneQ.length >= 1;
  if (!hasName && !hasCompany && !hasPhone) return [];

  const latest = new Map();
  activeRecords().slice().sort(sortByDateDesc).forEach((record) => {
    const key = clientSuggestionKey(record);
    if (!latest.has(key)) latest.set(key, record);
  });

  const scored = [];
  for (const record of latest.values()) {
    const f = record.fields || {};
    const recordName = norm(f["Имя клиента"] || "");
    const recordCompany = norm(f["Компания"] || "");
    const recordPhone = phoneKey(f["Телефон"] || "");
    let score = 0;
    if (hasPhone && recordPhone) {
      if (recordPhone.startsWith(phoneQ)) score += 100;
      else if (recordPhone.includes(phoneQ)) score += 70;
    }
    if (hasName && recordName) {
      if (recordName.startsWith(nameQ)) score += 60;
      else if (recordName.includes(nameQ)) score += 35;
    }
    if (hasCompany && recordCompany) {
      if (recordCompany.startsWith(companyQ)) score += 55;
      else if (recordCompany.includes(companyQ)) score += 30;
    }
    if (score > 0) scored.push({ record, score });
  }
  return scored.sort((a, b) => b.score - a.score || String((b.record.fields || {})["Дата записи"] || "").localeCompare(String((a.record.fields || {})["Дата записи"] || ""))).slice(0, 8).map((x) => x.record);
}
function getQuickClientMatches(value) {
  if (value !== undefined) {
    const phoneQ = phoneSearchKey(value);
    if (!phoneQ) return [];
    return getClientMatchesByFields("quick").filter((r) => {
      const key = phoneKey((r.fields || {})["Телефон"]);
      return key && (key.startsWith(phoneQ) || key.includes(phoneQ));
    }).slice(0, 8);
  }
  return getClientMatchesByFields("quick");
}
function findClientByPhone(value) {
  const key = phoneKey(value);
  if (!key || key.length < 10) return null;
  const matches = activeRecords().filter((r) => phoneKey((r.fields || {})["Телефон"]) === key).sort(sortByDateDesc);
  return matches[0] || null;
}
function quickClientSuggestionHtml(record, mode = "quick") {
  const f = record.fields || {};
  const attr = mode === "edit" ? "data-edit-client" : "data-quick-client";
  const lastDate = f["Дата записи"] ? " · последняя: " + e(f["Дата записи"]) : "";
  const address = f["Адрес"] ? " · " + e(f["Адрес"]) : "";
  return `<button type="button" class="quick-client-item" ${attr}="${e(record.id)}"><b>${e(f["Имя клиента"] || "Без имени")}</b>${f["Компания"] ? `<span>${e(f["Компания"])}</span>` : ""}<small>${e(f["Телефон"] || "")}${address}${lastDate}</small></button>`;
}
function renderClientSuggestions(scope) {
  const isQuick = scope === "quick";
  const hint = isQuick ? els.quickClientHint : els.editClientHint;
  const box = isQuick ? els.quickClientSuggestions : els.editClientSuggestions;
  if (!box) return;
  const values = clientSearchValues(scope);
  const phoneQ = phoneSearchKey(values.phone);
  const nameQ = norm(values.name);
  const companyQ = norm(values.company);
  const hasAnyQuery = phoneQ.length >= 1 || nameQ.length >= 2 || companyQ.length >= 2;
  if (hint) hint.classList.remove("is-found", "is-empty");
  if (!hasAnyQuery) {
    box.hidden = true;
    box.innerHTML = "";
    if (hint) hint.textContent = "Начните вводить ФИО, телефон или компанию — подходящие клиенты появятся списком ниже.";
    return;
  }
  const matches = getClientMatchesByFields(scope);
  if (!matches.length) {
    box.hidden = true;
    box.innerHTML = "";
    if (hint) {
      hint.classList.add("is-empty");
      hint.textContent = "Совпадений пока нет — будет создана новая карточка клиента.";
    }
    return;
  }
  box.hidden = false;
  box.innerHTML = matches.map((r) => quickClientSuggestionHtml(r, isQuick ? "quick" : "edit")).join("");
  const exact = findClientByPhone(values.phone);
  if (hint) {
    hint.classList.add("is-found");
    hint.textContent = exact ? "Клиент найден по номеру. Нажмите на карточку, чтобы подставить данные." : `Найдено клиентов: ${matches.length}. Нажмите на нужную карточку, чтобы подставить данные.`;
  }
}
function renderQuickClientSuggestions() { renderClientSuggestions("quick"); }
function hideQuickClientSuggestions() {
  if (!els.quickClientSuggestions) return;
  els.quickClientSuggestions.hidden = true;
}
function renderEditClientSuggestions() { renderClientSuggestions("edit"); }
function hideEditClientSuggestions() {
  if (!els.editClientSuggestions) return;
  els.editClientSuggestions.hidden = true;
}
function handleEditClientSuggestionClick(event) {
  const btn = event.target.closest("[data-edit-client]");
  if (!btn) return;
  const record = records.find((r) => String(r.id) === String(btn.dataset.editClient));
  if (!record) return;
  const f = record.fields || {};
  if (els.editName) els.editName.value = f["Имя клиента"] || "";
  if (els.editCompany) els.editCompany.value = f["Компания"] || "";
  if (els.editPhone) els.editPhone.value = formatQuickPhoneForTyping(f["Телефон"] || "");
  setNoPhone("edit", Boolean(f["Нет номера"] === true || !String(f["Телефон"] || "").trim()));
  if (els.editAddress && !els.editAddress.value.trim() && (els.editDirection?.value || recordDirection(record)) !== "auto") els.editAddress.value = f["Адрес"] || "";
  if (els.editClientHint) {
    els.editClientHint.classList.remove("is-empty");
    els.editClientHint.classList.add("is-found");
    els.editClientHint.textContent = `Выбран клиент: ${f["Имя клиента"] || "без имени"}${f["Компания"] ? " · " + f["Компания"] : ""}. Данные подставлены.`;
  }
  hideEditClientSuggestions();
  scheduleRequestAutosave();
}
function handleQuickClientSuggestionClick(event) {
  const btn = event.target.closest("[data-quick-client]");
  if (!btn) return;
  const record = records.find((r) => String(r.id) === String(btn.dataset.quickClient));
  if (record) applyQuickClient(record);
}
function applyQuickClient(record) {
  const f = record.fields || {};
  if (els.quickName) els.quickName.value = f["Имя клиента"] || "";
  if (els.quickCompany) els.quickCompany.value = f["Компания"] || "";
  if (els.quickPhone) els.quickPhone.value = formatQuickPhoneForTyping(f["Телефон"] || "");
  setNoPhone("quick", Boolean(f["Нет номера"] === true || !String(f["Телефон"] || "").trim()));
  if (els.quickAddress && !els.quickAddress.value.trim()) els.quickAddress.value = f["Адрес"] || "";
  if (els.quickClientHint) {
    els.quickClientHint.classList.remove("is-empty");
    els.quickClientHint.classList.add("is-found");
    els.quickClientHint.textContent = `Выбран клиент: ${f["Имя клиента"] || "без имени"}${f["Компания"] ? " · " + f["Компания"] : ""}. Данные подставлены.`;
  }
  hideQuickClientSuggestions();
}

function setRequestCreateModeUI(isCreate) {
  els.dialog?.classList.toggle("crm-request-create",Boolean(isCreate));
  els.dialog?.classList.remove("crm-request-more-open");
  const more=$("mobileRequestMore");if(more){more.setAttribute("aria-expanded","false");more.textContent="Ещё действия";}
  [els.copyRequestTopBtn, els.editRequestTopBtn, els.editClientTopBtn].filter(Boolean).forEach((btn) => { btn.hidden = Boolean(isCreate); });
  if (els.saveRequestBtn) els.saveRequestBtn.textContent = isCreate ? "Создать заявку" : "Сохранить";
  if (els.cancelRequestBtn) {
    els.cancelRequestBtn.hidden = Boolean(isCreate || !canDeleteRecords());
    els.cancelRequestBtn.textContent = !isCreate && current && isOnlineBookingRecord(current) ? 'Удалить онлайн-запись' : 'Удалить';
  }
  const cancelSection = els.cancelReason?.closest('.cancel-box');
  if (cancelSection) cancelSection.hidden = Boolean(isCreate || !canDeleteRecords());
  const title = document.querySelector('#requestDialog details.files-box summary');
  if (title && isCreate) title.textContent = "Файлы этой заявки — после создания";
  else if (title) title.textContent = "Файлы этой заявки";
  const requestFilesRefreshBtn = $("requestFilesRefreshBtn");
  const requestCreateForFilesBtn = $("requestCreateForFilesBtn");
  const filesDetails = $("requestFilesDetails");
  if (requestCreateForFilesBtn) requestCreateForFilesBtn.hidden = !Boolean(isCreate);
  if (filesDetails && isCreate) filesDetails.open = true;
  syncFileUploadControls();
  if (requestFilesRefreshBtn) requestFilesRefreshBtn.disabled = Boolean(isCreate);
  if (els.requestGoogleCreateBtn) els.requestGoogleCreateBtn.disabled = Boolean(isCreate);
  if (els.sendNotifyBtn) els.sendNotifyBtn.disabled = Boolean(isCreate);
  if (els.scheduleSmsBtn) els.scheduleSmsBtn.disabled = Boolean(isCreate);
  if (els.scheduleDefaultSmsBtn) els.scheduleDefaultSmsBtn.disabled = Boolean(isCreate);
  if (els.addRequestCommentBtn) els.addRequestCommentBtn.disabled = Boolean(isCreate);
}
function resetRequestDialogForCreate(prefill = {}) {
  current = null;
  requestCreateMode = true;
  resetFileUploadSelection($("requestFileInput"));
  if($("requestB2Status"))$("requestB2Status").textContent="";
  requestCreateCalendarEvent = prefill && prefill.calendarEvent ? prefill.calendarEvent : null;
  clearFormError("request");
  setRequestCreateModeUI(true);
  const direction = prefill?.direction || (currentWorkspace === "auto" ? "auto" : "architecture");
  if (els.dialogTitle) els.dialogTitle.textContent = prefill?.copyFromNumber ? `Новая заявка — копия ${prefill.copyFromNumber}` : "Новая заявка";
  if (els.editName) els.editName.value = prefill?.name || "";
  if (els.editCompany) els.editCompany.value = prefill?.company || "";
  if (els.editPhone) els.editPhone.value = prefill?.phone ? formatQuickPhoneForTyping(prefill.phone) : "";
  setNoPhone("edit", Boolean(prefill?.noPhone));
  if (els.editDate) els.editDate.value = prefill?.date || today();
  if (els.editTime) els.editTime.value = prefill?.time || "10:00";
  if (els.editStatus) els.editStatus.value = "Новая заявка";
  if (els.editPaymentStatus) els.editPaymentStatus.value = "Не оплачен";
  if (els.editPaymentMethod) els.editPaymentMethod.value = "";
  updatePaymentMethodUI();
  if (els.editDirection) els.editDirection.value = direction;
  if (els.editM2) els.editM2.value = direction === "auto" ? "" : (prefill?.m2 || "");
  if (els.editResponsible) els.editResponsible.value = direction === "auto" ? AUTO_DEFAULT_RESPONSIBLE : "";
  if (els.editService) els.editService.value = prefill?.service || "";
  if (els.editAddress) els.editAddress.value = direction === "auto" ? "" : (prefill?.address || "");
  if (els.editAdminComment) els.editAdminComment.value = prefill?.comment || "";
  if (els.editAuto) els.editAuto.value = prefill?.auto || "";
  if (els.editFilm) els.editFilm.value = prefill?.film || "";
  const copiedServices = Array.isArray(prefill?.autoServices) && prefill.autoServices.length ? prefill.autoServices : null;
  renderAutoServiceRows("edit", copiedServices || (prefill?.service ? [{ name: prefill.service, price: prefill?.price || "" }] : [{ name: "", material: "", price: "" }]));
  renderRequestInstallerChoices(direction==="auto"&&activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])?[AUTO_DEFAULT_INSTALLER]:[]);
  updateEditDirectionUI();
  setOrderBonusRows([]);
  if (els.requestFilesBox) els.requestFilesBox.innerHTML = '<div class="create-before-files-note"><b>Файлы можно добавить после создания заявки</b><span>Нажмите кнопку рядом с загрузкой файлов: «Создать заявку и перейти к файлам». После сохранения заявка откроется уже с активной загрузкой фото, видео, PDF и других файлов.</span></div>';
  if (els.requestHistoryBox) els.requestHistoryBox.innerHTML = '<p class="muted-text">История появится после создания заявки.</p>';
  if (els.requestCommentsBox) els.requestCommentsBox.innerHTML = '<p class="muted-text">Комментарии можно добавлять после создания заявки.</p>';
  if (els.requestGoogleCalendarBox) els.requestGoogleCalendarBox.innerHTML = '<div class="google-calendar-status is-empty"><span>Google Календарь</span><b>Создастся после сохранения</b><small>Заявка сначала должна получить номер в Supabase.</small></div>';
  if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = "После создания заявки можно будет создать или обновить событие Google Календаря.";
  if (els.requestNotifyStatus) els.requestNotifyStatus.textContent = "Уведомления доступны после создания заявки.";
  if (els.scheduleSmsStatus) els.scheduleSmsStatus.textContent = "Авто-SMS доступны после создания заявки.";
  if (els.cancelReason) els.cancelReason.value = "";
  lastAutosaveSnapshot = snapshotRequestForm();
  hideEditClientSuggestions();
  if (els.editClientHint) {
    els.editClientHint.classList.remove("is-found", "is-empty");
    els.editClientHint.textContent = "Начните вводить ФИО, телефон или компанию — подходящие клиенты появятся списком ниже.";
  }
  resetRequestDirtyState();
  setAutosaveStatus("Новая заявка ещё не сохранена");
}
function openFullRequestCreate(prefill = null) {
  if(b2Uploading&&b2ActiveInput?.id==="requestFileInput")return msg("Дождитесь окончания загрузки файлов заявки.");
  const restoredDraft = null;
  if (restoredDraft) prefill = restoredDraft;
  if (els.quickAddDialog?.open) els.quickAddDialog.close();
  if (els.clientCardDialog?.open) els.clientCardDialog.close();
  resetRequestDialogForCreate(prefill || {});
  if (!els.dialog.open) els.dialog.showModal();
  els.dialog.scrollTop = 0;
  // Do not open the virtual keyboard or jump into the middle of the form on touch screens.
  if (!window.matchMedia('(max-width: 1000px), (pointer: coarse)').matches) {
    els.editPhone?.focus({preventScroll:true});
  }
}
function fieldsForNewRequestFromDialog() {
  const fields = currentEditFields();
  fields["Статус"] = fields["Статус"] || "Новая заявка";
  fields["Cal Booking ID"] = requestCreateCalendarEvent?.id ? "gcal-" + requestCreateCalendarEvent.id : "manual-" + Date.now();
  if (requestCreateCalendarEvent?.id) {
    fields["Google Calendar Event ID"] = requestCreateCalendarEvent.id;
    fields["Ссылка на событие"] = requestCreateCalendarEvent.htmlLink || "";
    fields["Источник"] = "Google Календарь → полная быстрая запись";
  }
  fields["Комментарий клиента"] = fields["Комментарий администратора"] || "";
  if (!fields["История изменений"]) fields["История изменений"] = JSON.stringify([{ at: dateTimeY(), user: currentUserName(), action: "Создание заявки", details: "Создано из полной быстрой записи" }]);
  return fields;
}
async function createRequestFromFullDialog() {
  if (requestSaving) { msg("Заявка уже создаётся. Дождитесь завершения, чтобы не было дублей."); return; }
  const validation = validateRequestBeforeSave();
  if (!validation.ok) {
    showFormError("request", "Заявка не создана — нужно заполнить обязательные поля", validation.errors, validation.fields);
    return;
  }
  requestSaving = true;
  const restoreButton = setButtonBusy(els.saveRequestBtn, true, "Создаю...");
  try {
    const fields = fieldsForNewRequestFromDialog();
    const response = await crmFetch("/create-zayavka", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ fields }) });
    const data = await response.json().catch(() => ({ ok: false, error: "Сервер вернул не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || data.lastError || "Ошибка создания заявки");
    const createdId = extractCreatedRecordId(data);
    let googleResult = null;
    if (crmCalendarReady&&!requestCreateCalendarEvent?.id) {
      googleResult = await createGoogleCalendarEventForQuick(fields, createdId);
      if (googleResult?.ok && createdId && (googleResult.eventId || googleResult.htmlLink)) {
        await saveGoogleCalendarInfoToRecord(createdId, googleResult, googleResult.created === false ? "Полная быстрая запись → Google Календарь обновлён" : "Полная быстрая запись → Google Календарь");
      }
    }
    if (requestCreateCalendarEvent?.id) markCalendarEventImported(requestCreateCalendarEvent.id);
    requestCreateMode = false;
    requestCreateCalendarEvent = null;
    requestFormDirty = false;
    requestFormSnapshot = "";
    await load();
    const created = createdId || extractCreatedRecordId(data);
    if (els.dialog?.open) els.dialog.close();
    const shouldFocusFiles = focusFilesAfterCreate;
    focusFilesAfterCreate = false;
    if (created) {
      openRequest(created);
      if (shouldFocusFiles) focusRequestFilesBlock();
    } else {
      renderAll();
    }
    if (googleResult?.ok) msg("Заявка создана и продублирована в Google Календарь. Теперь можно добавить файлы.");
    else if (googleResult && !googleResult.ok) msg("Заявка создана. Google Календарь не создал событие: " + (googleResult.error || "ошибка") + ". Файлы уже можно добавлять.");
    else msg("Заявка создана. Теперь можно добавить файлы.");
  } catch (error) {
    focusFilesAfterCreate = false;
    showFormError("request", "Заявка не создана", [readableSaveError(error)], []);
  } finally {
    requestSaving = false;
    restoreButton();
    if (requestCreateMode && els.saveRequestBtn) els.saveRequestBtn.textContent = "Создать заявку";
  }
}

function createRequestAndOpenFiles() {
  focusFilesAfterCreate = true;
  return createRequestFromFullDialog();
}
function focusRequestFilesBlock() {
  const details = $("requestFilesDetails") || document.querySelector("#requestDialog details.files-box");
  if (details) details.open = true;
  const input = $("requestFileInput");
  const box = details || input || $("requestFilesBox");
  setTimeout(() => {
    if (box && typeof box.scrollIntoView === "function") box.scrollIntoView({ behavior: "smooth", block: "center" });
    if (details) {
      details.classList.add("attention-pulse");
      setTimeout(() => details.classList.remove("attention-pulse"), 2200);
    }
    const picker=$("requestPickFiles");if(picker&&!picker.disabled)picker.focus({preventScroll:true});
  }, 180);
}

function openQuickAdd(prefill = null) {
  return openFullRequestCreate(prefill);
}
async function saveQuickAdd() {
  if (quickAddSaving) {
    msg("Заявка уже создаётся. Дождитесь завершения, чтобы не было дублей.");
    return;
  }
  const validation = validateQuickAddBeforeSave();
  if (!validation.ok) {
    showFormError("quick", "Заявка не создана — нужно заполнить обязательные поля", validation.errors, validation.fields);
    return;
  }
  quickAddSaving = true;
  const oldButtonText = els.quickSaveBtn ? els.quickSaveBtn.textContent : "";
  if (els.quickSaveBtn) {
    els.quickSaveBtn.disabled = true;
    els.quickSaveBtn.textContent = "Создаю...";
  }
  const syncGoogle = crmCalendarReady&&Boolean(els.quickGoogleSync?.checked);
  try {
    const calendarId = quickCalendarEvent?.id ? "gcal-" + quickCalendarEvent.id : "manual-" + Date.now();
    const direction = els.quickDirection?.value || currentWorkspace || "architecture";
    const isAuto = direction === "auto";
    const autoServices = collectAutoServices("quick");
    if (!autoServices.length) { showFormError("quick", "Заявка не создана", ["Добавьте хотя бы одну услугу в блоке «Услуги и стоимость»."], []); return; }
    const autoServiceTitle = autoServices.map((s) => s.name).filter(Boolean).join("; ") || (isAuto ? "Авто" : "Архитектура");
    const record = {
      "Направление": isAuto ? "Авто" : "Архитектура",
      "Имя клиента": els.quickName.value.trim(),
      "Компания": els.quickCompany?.value.trim() || "",
      "Телефон": els.quickNoPhone?.checked ? "" : formatRussianPhone(els.quickPhone.value),
      "Нет номера": Boolean(els.quickNoPhone?.checked),
      "Услуга": autoServiceTitle,
      "Дата записи": els.quickDate.value,
      "Время записи": els.quickTime.value,
      "Адрес": isAuto ? "" : els.quickAddress.value.trim(),
      "м2": isAuto ? "" : (els.quickM2.value ? String(els.quickM2.value) : ""),
      "Комментарий клиента": els.quickComment.value.trim(),
      "Статус": "Новая заявка",
      "Cal Booking ID": calendarId,
      "Авто услуги": JSON.stringify(autoServices),
      "Общая стоимость": String(autoServicesTotal(autoServices))
    };
    if (isAuto) { record["Авто"] = els.quickAuto?.value.trim() || ""; record["Пленка"] = els.quickFilm?.value.trim() || ""; record["Монтажники"] = activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])?AUTO_DEFAULT_INSTALLER:""; record["Ответственный"] = AUTO_DEFAULT_RESPONSIBLE; }
    if (!record["Имя клиента"] || (!record["Телефон"] && !record["Нет номера"]) || !record["Дата записи"] || !record["Время записи"]) { showFormError("quick", "Заявка не создана", ["Заполните ФИО, телефон (или отметьте «Нет номера»), дату и время."], [els.quickName, els.quickPhone, els.quickDate, els.quickTime]); return; }

    const response = await crmFetch("/create-zayavka", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ fields: record }) });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка создания заявки");
    const createdId = extractCreatedRecordId(data);
    let googleResult = null;
    if (syncGoogle && !quickCalendarEvent?.id) {
      googleResult = await createGoogleCalendarEventForQuick(record, createdId);
      if (googleResult?.ok && createdId && (googleResult.eventId || googleResult.htmlLink)) {
        await saveGoogleCalendarInfoToRecord(createdId, googleResult, googleResult.created === false ? "Быстрая запись → Google Календарь обновлён" : "Быстрая запись → Google Календарь");
      }
    }
    clearQuickDraft();
    resetQuickDirtyState();
    els.quickAddDialog.close();
    if (quickCalendarEvent?.id) markCalendarEventImported(quickCalendarEvent.id);
    quickCalendarEvent = null;
    await load();
    if (syncGoogle && googleResult?.ok) msg(googleResult.created === false ? "Быстрая заявка создана, событие Google Календаря обновлено" : "Быстрая заявка создана и продублирована в Google Календарь");
    else if (syncGoogle && googleResult && !googleResult.ok) msg("Заявка создана, но Google Календарь не создал событие: " + (googleResult.error || "ошибка"));
    else msg("Быстрая заявка создана");
  } catch (error) {
    showFormError("quick", "Заявка не создана", [readableSaveError(error)], []);
  } finally {
    quickAddSaving = false;
    if (els.quickSaveBtn) {
      els.quickSaveBtn.disabled = false;
      els.quickSaveBtn.textContent = oldButtonText || "Создать заявку";
    }
  }
}

function extractCreatedRecordId(data) {
  const r = data?.nocodbResponse;
  if (Array.isArray(r)) return r[0]?.id || r[0]?.Id || r[0]?.fields?.Id || r[0]?.fields?.id || "";
  if (Array.isArray(r?.list)) return r.list[0]?.id || r.list[0]?.Id || "";
  if (Array.isArray(r?.data)) return r.data[0]?.id || r.data[0]?.Id || "";
  return r?.id || r?.Id || r?.fields?.id || r?.fields?.Id || "";
}

async function createGoogleCalendarEventForQuick(fields, recordId) {
  if(!crmCalendarReady)return null;
  try {
    const response = await crmFetch("/calendar-create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd() },
      body: JSON.stringify({ fields, recordId, source: "quickAdd" })
    });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция календаря вернула не JSON" }));
    if (!response.ok || !data.ok) return { ok: false, error: data.error || data.appsScript?.error || "Ошибка Google Календаря", details: data };
    return data;
  } catch (error) {
    return { ok: false, error: error.message || "Ошибка Google Календаря" };
  }
}

async function saveGoogleCalendarInfoToRecord(recordId, googleResult, source = "Быстрая запись → Google Календарь") {
  const fields = {
    "Google Calendar Event ID": googleResult.eventId || "",
    "Ссылка на событие": googleResult.htmlLink || "",
    "Источник": source
  };
  try {
    await crmFetch("/update-zayavka", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ id: recordId, fields }) });
  } catch (_) {}
}

function googleEventInfoFromFields(f = {}) {
  return {
    eventId: f["Google Calendar Event ID"] || "",
    htmlLink: f["Ссылка на событие"] || "",
    source: f["Источник"] || ""
  };
}

function renderRequestGoogleCalendar(record) {
  if (!els.requestGoogleCalendarBox) return;
  const f = record?.fields || {};
  const info = googleEventInfoFromFields(f);
  const hasEvent = Boolean(info.eventId || info.htmlLink);
  els.requestGoogleCalendarBox.innerHTML = `
    <div class="google-calendar-status ${hasEvent ? "is-linked" : "is-empty"}">
      <span>${hasEvent ? "Событие связано" : "Событие ещё не создано"}</span>
      <b>${hasEvent ? e(info.eventId || "ID не записан") : "Нет выгрузки"}</b>
      <small>${e(info.source || (hasEvent ? "Google Календарь" : "Нажмите кнопку ниже, чтобы создать событие"))}</small>
    </div>`;
  if (els.requestGoogleOpenLink) {
    els.requestGoogleOpenLink.hidden = !info.htmlLink;
    if (info.htmlLink) els.requestGoogleOpenLink.href = info.htmlLink;
  }
  if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = hasEvent ? "Можно обновить событие после изменения даты, времени, адреса или услуги." : "Создаст событие в Google Календаре и запишет ID обратно в Supabase.";
}

function fieldsForGoogleFromCurrent() {
  if (!current) return {};
  const base = { ...(current.fields || {}) };
  const edited = currentEditFields();
  return { ...base, ...edited };
}

async function createOrUpdateGoogleCalendarForCurrent() {
  if (!current) return;
  if (requestGoogleSyncInFlight) {
    if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = "Событие уже отправляется в Google Календарь. Дождитесь завершения.";
    return;
  }
  const fields = fieldsForGoogleFromCurrent();
  if (!fields["Дата записи"] || !fields["Время записи"]) { if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = "Для выгрузки нужны дата и время записи."; return; }
  requestGoogleSyncInFlight = true;
  const oldButtonText = els.requestGoogleCreateBtn ? els.requestGoogleCreateBtn.textContent : "";
  if (els.requestGoogleCreateBtn) {
    els.requestGoogleCreateBtn.disabled = true;
    els.requestGoogleCreateBtn.textContent = "Отправляю...";
  }
  if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = "Отправляю событие в Google Календарь...";
  try {
    const oldEventId = (current.fields || {})["Google Calendar Event ID"] || "";
    const res = await crmFetch("/calendar-create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd() },
      body: JSON.stringify({ action: "upsert", eventId: oldEventId, fields, recordId: current.id, source: "requestCard" })
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Функция календаря вернула не JSON" }));
    if (!res.ok || !data.ok) throw new Error(data.error || data.appsScript?.error || "Ошибка Google Календаря");
    const resultEventId = data.eventId || oldEventId || "";
    const wasRecreated = Boolean(oldEventId && resultEventId && resultEventId !== oldEventId && data.created !== false);
    const wasCreated = Boolean(data.created) || !oldEventId || wasRecreated;
    const updateFields = {
      "Google Calendar Event ID": resultEventId,
      "Ссылка на событие": data.htmlLink || "",
      "Источник": wasRecreated ? "Заявка → событие пересоздано в Google Календаре" : (wasCreated ? "Заявка → Google Календарь" : "Заявка → обновлено в Google Календаре")
    };
    let history = getHistoryForRecord(current);
    const historyAction = wasRecreated ? "Google Календарь" : (wasCreated ? "Выгрузка в Google Календарь" : "Google Календарь");
    const historyText = wasRecreated ? "Событие было удалено в Google и создано заново" : (wasCreated ? "Событие создано" : "Событие обновлено");
    history = addHistory(current, historyAction, historyText, history);
    updateFields["История изменений"] = JSON.stringify(history);
    await updateRecord(current.id, updateFields, wasRecreated ? "Событие Google Календаря создано заново" : (wasCreated ? "Событие Google Календаря создано" : "Событие Google Календаря обновлено"));
    current.fields = { ...(current.fields || {}), ...updateFields };
    renderRequestGoogleCalendar(current);
    renderRequestHistory(current);
    await load();
  } catch (error) {
    if (els.requestGoogleStatus) els.requestGoogleStatus.textContent = error.message;
    msg(error.message);
  } finally {
    requestGoogleSyncInFlight = false;
    if (els.requestGoogleCreateBtn) {
      els.requestGoogleCreateBtn.disabled = false;
      els.requestGoogleCreateBtn.textContent = oldButtonText || "Создать / обновить событие";
    }
  }
}


function recordHay(f, id = "") {
  return norm([requestDisplayNumber(records.find((r) => String(r.id) === String(id)) || id), "#" + id, f["Имя клиента"], f["Компания"], f["Телефон"], f["Услуга"], f["Адрес"], f["Монтажники"], f["Статус"], f["Комментарий клиента"], f["Комментарий администратора"], f["Файлы"], f["Cal Booking ID"]].join(" "));
}
function sectionRecords(opts = {}) {
  const { q = "", from = "", to = "", service = "", status = "", installer = "", film = "", m2Min = "", m2Max = "", includeTrash = false } = opts;
  return (includeTrash ? records : activeRecords()).filter((r) => {
    const f = r.fields || {};
    const date = String(f["Дата записи"] || "");
    const m2 = getM2(f);
    const hay = recordHay(f, r.id);
    const installers = splitInstallers(f["Монтажники"]);
    if (from && date && date < from) return false;
    if (to && date && date > to) return false;
    if (service && f["Услуга"] !== service) return false;
    if (status && f["Статус"] !== status) return false;
    if (installer && !installers.includes(installer)) return false;
    if (film && !hay.includes(norm(film))) return false;
    if (m2Min !== "" && m2 < num(m2Min)) return false;
    if (m2Max !== "" && m2 > num(m2Max)) return false;
    if (q && !hay.includes(norm(q))) return false;
    return true;
  }).sort(sortByDateDesc);
}
function clearClientFilters() { [els.clientsSearchInput, els.clientsDateFrom, els.clientsDateTo, els.clientsFilmFilter].forEach((el) => { if (el) el.value = ""; }); [els.clientsServiceFilter, els.clientsStatusFilter].forEach((el) => { if (el) el.value = ""; }); renderClients(); }
function clearObjectFilters() { [els.objectsSearchInput, els.objectsDateFrom, els.objectsDateTo, els.objectsM2Min, els.objectsM2Max].forEach((el) => { if (el) el.value = ""; }); [els.objectsServiceFilter, els.objectsStatusFilter, els.objectsInstallerFilter].forEach((el) => { if (el) el.value = ""; }); renderObjects(); }
function clearInstallerFilters() { [els.installersSearchInput, els.installersDateFrom, els.installersDateTo].forEach((el) => { if (el) el.value = ""; }); [els.installersStatusFilter, els.installersServiceFilter].forEach((el) => { if (el) el.value = ""; }); renderInstallers(); }

function renderClients() {
  const rows = sectionRecords({ q: els.clientsSearchInput?.value || "", from: els.clientsDateFrom?.value || "", to: els.clientsDateTo?.value || "", service: els.clientsServiceFilter?.value || "", status: els.clientsStatusFilter?.value || "", film: els.clientsFilmFilter?.value || "" });
  const map = new Map();
  rows.forEach((r) => {
    const f = r.fields || {}, name = f["Имя клиента"] || "Без имени", company = f["Компания"] || "", phone = f["Телефон"] || "", key = clientKeyFromFields(f, r.id);
    const item = map.get(key) || { key, name, company, phone, count: 0, last: "", id: r.id, m2: 0, service: "", address: "" };
    item.count++; item.m2 += getM2(f);
    if (String(f["Дата записи"] || "") >= String(item.last || "")) { item.last = f["Дата записи"] || ""; item.id = r.id; item.service = f["Услуга"] || ""; item.address = f["Адрес"] || ""; item.company = f["Компания"] || item.company || ""; }
    map.set(key, item);
  });
  const clients = [...map.values()].sort((a, b) => String(b.last).localeCompare(String(a.last)));
  if (els.clientsStatCount) els.clientsStatCount.textContent = clients.length;
  if (els.clientsStatRequests) els.clientsStatRequests.textContent = rows.length;
  if (els.clientsStatM2) els.clientsStatM2.textContent = moneyNumber(rows.reduce((s, r) => s + getM2(r.fields || {}), 0));
  if (els.clientsStatRepeat) els.clientsStatRepeat.textContent = clients.filter((x) => x.count > 1).length;
  els.clientsBody.innerHTML = clients.map((x) => `<tr class="clickable-row" data-open-client-row="${e(x.key)}"><td><b>${e(x.name)}</b></td><td>${e(x.company || "—")}</td><td>${phoneLink(x.phone)}</td><td>${x.count}</td><td>${e(x.service || "—")}</td><td>${e(x.address || "—")}</td><td>${moneyNumber(x.m2)}</td><td>${e(x.last)}</td><td><button class="open-btn" data-open-client="${e(x.key)}">Карточка</button></td></tr>`).join("") || '<tr><td colspan="9">Клиенты не найдены</td></tr>';
  bindActionButtons();
}
function renderObjects() {
  const rows = sectionRecords({ q: els.objectsSearchInput?.value || "", from: els.objectsDateFrom?.value || "", to: els.objectsDateTo?.value || "", service: els.objectsServiceFilter?.value || "", status: els.objectsStatusFilter?.value || "", installer: els.objectsInstallerFilter?.value || "", m2Min: els.objectsM2Min?.value || "", m2Max: els.objectsM2Max?.value || "" });
  if (els.objectsStatCount) els.objectsStatCount.textContent = rows.length;
  if (els.objectsStatM2) els.objectsStatM2.textContent = moneyNumber(rows.reduce((s, r) => s + getM2(r.fields || {}), 0));
  if (els.objectsStatDone) els.objectsStatDone.textContent = rows.filter((r) => PAYROLL_STATUSES.has((r.fields || {})["Статус"] || "")).length;
  if (els.objectsStatWork) els.objectsStatWork.textContent = rows.filter((r) => (r.fields || {})["Статус"] === "В работе").length;
  els.objectsBody.innerHTML = rows.map((r) => { const f = r.fields || {}; return `<tr class="clickable-row" data-open-row="${e(r.id)}"><td>${e(f["Дата записи"] || "")}<br><small>${e(requestDisplayNumber(r))}</small></td><td><b>${e(f["Имя клиента"] || "—")}</b><br>${phoneLink(f["Телефон"])}</td><td>${e(f["Компания"] || "—")}</td><td>${e(f["Адрес"] || "—")}</td><td>${e(f["Услуга"] || "—")}</td><td>${moneyNumber(getM2(f))}</td><td>${e(displayInstallers(f["Монтажники"]) || "—")}</td><td class="status-cell"><span class="status" data-status="${e(f["Статус"] || "")}">${e(f["Статус"] || "—")}</span></td><td><button class="open-btn" data-edit-request="${e(r.id)}">Редактировать заявку</button></td></tr>`; }).join("") || '<tr><td colspan="9">Объекты не найдены</td></tr>';
  bindActionButtons();
}
function installerRowsForSection() {
  return sectionRecords({ q: els.installersSearchInput?.value || "", from: els.installersDateFrom?.value || "", to: els.installersDateTo?.value || "", service: els.installersServiceFilter?.value || "", status: els.installersStatusFilter?.value || "" });
}
function renderInstallers() {
  const rows = installerRowsForSection();
  const payroll = buildPayroll(rows, { useUi: false, selectedWorkers: WORKERS, statusModeOverride: els.installersStatusFilter?.value ? "report-filter" : "all-active" });
  const summary = payroll.summary;
  const summaryRows = WORKERS.filter(w=>activeWorker(WORKER_BY_KEY[w])||summary[w]?.jobs>0).map((w) => summary[w] || emptyPayrollSummary(w));
  if (els.installersStatJobs) els.installersStatJobs.textContent = summaryRows.reduce((s, x) => s + x.jobs, 0);
  if (els.installersStatM2) els.installersStatM2.textContent = moneyNumber(rows.filter(r => splitInstallers((r.fields || {})["Монтажники"]).length).reduce((s, r) => s + getM2(r.fields || {}), 0));
  if (els.installersStatAmount) els.installersStatAmount.textContent = money(summaryRows.reduce((s, x) => s + x.amount, 0));
  if (els.installersStatTotal) els.installersStatTotal.textContent = money(summaryRows.reduce((s, x) => s + x.total, 0));
  els.installersBody.innerHTML = summaryRows.map((x) => `<tr class="installer-row clickable-row ${selectedInstaller === x.worker ? "selected" : ""}" data-installer-row="${e(x.worker)}"><td><button class="installer-open-name" data-installer="${e(x.worker)}" type="button"><b>${e(workerLabel(x.worker))}</b><br><small>${e(x.worker)}</small></button></td><td>${x.jobs}</td><td>${moneyNumber(x.m2)}</td><td>${money(x.amount)}</td><td>${money(x.orderBonus)}</td><td>${money(x.bonus)}</td><td>${money(x.advance)}</td><td><b>${money(x.total)}</b></td><td>${e(x.last || "—")}</td><td><button class="open-btn" data-installer="${e(x.worker)}" type="button">История работ</button></td></tr>`).join("");
  bindInstallerButtons();
}
function bindInstallerButtons() {
  document.querySelectorAll("[data-installer]").forEach((button) => button.onclick = () => openInstallerDetails(button.dataset.installer));
  document.querySelectorAll("[data-installer-row]").forEach((row) => row.ondblclick = () => openInstallerDetails(row.dataset.installerRow));
}
function openInstallerDetails(worker) {
  selectedInstaller = canonicalWorker(worker);
  if (els.installerDetailsPanel) els.installerDetailsPanel.style.display = "block";
  renderInstallers();
  renderInstallerDetails();
  setTimeout(() => els.installerDetailsPanel?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
}
function closeInstallerDetails() {
  selectedInstaller = null;
  if (els.installerDetailsPanel) els.installerDetailsPanel.style.display = "none";
  renderInstallers();
}
function clearInstallerDetailsFilters() {
  [els.installerDetailsSearchInput, els.installerDetailsDateFrom, els.installerDetailsDateTo, els.installerDetailsM2Min, els.installerDetailsM2Max].forEach((el) => { if (el) el.value = ""; });
  [els.installerDetailsStatusFilter, els.installerDetailsServiceFilter].forEach((el) => { if (el) el.value = ""; });
  renderInstallerDetails();
}
function installerDetailRows() {
  if (!selectedInstaller) return [];
  return records.filter((r) => {
    const f = r.fields || {};
    const names = splitInstallers(f["Монтажники"]);
    if (!names.includes(selectedInstaller)) return false;
    const q = norm(els.installerDetailsSearchInput?.value || "");
    const from = els.installerDetailsDateFrom?.value || "";
    const to = els.installerDetailsDateTo?.value || "";
    const status = els.installerDetailsStatusFilter?.value || "";
    const service = els.installerDetailsServiceFilter?.value || "";
    const m2 = getM2(f);
    const date = String(f["Дата записи"] || "");
    const hay = recordHay(f, r.id);
    if (from && date && date < from) return false;
    if (to && date && date > to) return false;
    if (status && f["Статус"] !== status) return false;
    if (service && f["Услуга"] !== service) return false;
    if (els.installerDetailsM2Min?.value !== "" && m2 < num(els.installerDetailsM2Min.value)) return false;
    if (els.installerDetailsM2Max?.value !== "" && m2 > num(els.installerDetailsM2Max.value)) return false;
    if (q && !hay.includes(q)) return false;
    return true;
  }).sort(sortByDateDesc);
}
function payrollDetailsForInstaller(rows) {
  const payroll = buildPayroll(rows, { useUi: false, selectedWorkers: [selectedInstaller], statusModeOverride: "report-filter" });
  const detailsById = new Map();
  payroll.details.filter((d) => d.worker === selectedInstaller).forEach((d) => detailsById.set(String(d.id), d));
  return { payroll, detailsById };
}
function renderInstallerDetails() {
  if (!els.installerDetailsPanel || !selectedInstaller) return;
  const rows = installerDetailRows();
  const { detailsById } = payrollDetailsForInstaller(rows);
  const detailRows = rows.map((r) => {
    const f = r.fields || {};
    const calc = detailsById.get(String(r.id));
    return `<tr class="clickable-row" data-open-row="${e(r.id)}"><td>${e(f["Дата записи"] || "")}<br><small>${e(f["Время записи"] || "")} · ${e(requestDisplayNumber(r))}</small></td><td><b>${e(f["Имя клиента"] || "—")}</b></td><td>${e(f["Компания"] || "—")}</td><td>${phoneLink(f["Телефон"])}</td><td>${e(f["Адрес"] || "—")}</td><td>${e(f["Услуга"] || "—")}</td><td>${payrollNumber(getM2(f))}</td><td>${splitInstallers(f["Монтажники"]).length || "—"}</td><td>${calc ? payrollNumber(calc.rate) : "—"}</td><td>${calc ? payrollMoney(calc.total) : "—"}</td><td><button class="open-btn" data-open="${e(r.id)}">Открыть / редактировать</button></td></tr>`;
  });
  const amount = [...detailsById.values()].reduce((s, d) => s + d.total, 0);
  const m2 = rows.reduce((s, r) => s + getM2(r.fields || {}), 0);
  const rateAvg = m2 ? amount / m2 : 0;
  els.installerDetailsTitle.textContent = `История работ: ${workerLabel(selectedInstaller)}`;
  els.installerDetailsInfo.textContent = `Найдено объектов: ${rows.length}. Можно искать по клиенту, компании, телефону, адресу, услуге, статусу и м².`;
  if (els.installerDetailsStatJobs) els.installerDetailsStatJobs.textContent = rows.length;
  if (els.installerDetailsStatM2) els.installerDetailsStatM2.textContent = payrollNumber(m2);
  if (els.installerDetailsStatAmount) els.installerDetailsStatAmount.textContent = payrollMoney(amount);
  if (els.installerDetailsStatRate) els.installerDetailsStatRate.textContent = payrollMoney(rateAvg);
  els.installerDetailsBody.innerHTML = detailRows.join("") || '<tr><td colspan="11">По этому монтажнику ничего не найдено</td></tr>';
  bindActionButtons();
}
function renderTrash() { const arr = records.filter(isTrashRecord).sort(sortByDateDesc); els.trashBody.innerHTML = arr.map((r) => { const f = r.fields || {}; return `<tr class="clickable-row" data-open-row="${e(r.id)}"><td>${e(f["Дата записи"] || "")}<br><small>${e(requestDisplayNumber(r))}</small></td><td><b>${e(f["Имя клиента"] || "—")}</b></td><td>${e(f["Компания"] || "—")}</td><td>${phoneLink(f["Телефон"])}</td><td>${e(f["Услуга"] || "")}</td><td>${e(f["Адрес"] || "")}</td><td>${nl2br(f["Причина отмены"] || lastCancelReason(f) || f["Комментарий администратора"] || "")}</td><td class="status-cell"><span class="status" data-status="${e(f["Статус"] || "")}">${e(f["Статус"] || "—")}</span></td><td><button class="open-btn" data-open="${e(r.id)}">Открыть</button> ${isOnlineBookingRecord(r)?'':`<button class="restore-btn" data-restore="${e(r.id)}">Восстановить</button>`}</td></tr>`; }).join("") || '<tr><td colspan="9">Корзина пустая</td></tr>'; bindActionButtons(); }
function renderFiles() {
  renderFilesRequestSelect();
  const q = norm(els.filesSearchInput?.value || ""), type = norm(els.filesTypeFilter?.value || "");
  const byRequest = groupFilesByRequest(filesCache);
  const ids = new Set(Object.keys(byRequest));
  const rows = [...ids].map((id) => ({ record: records.find((r) => String(r.id) === String(id)), id, files: byRequest[id] || [] }))
    .filter(({ record, id, files }) => {
      if (!files.length) return false;
      const f = record?.fields || {};
      const filesText = files.map((file) => [file.originalName, file.fileType, file.contentType, file.client, file.phone, file.address, file.service].join(" ")).join(" ");
      const hay = norm([requestDisplayNumber(record || id), "#" + id, f["Имя клиента"], f["Компания"], f["Телефон"], f["Адрес"], f["Услуга"], f["Статус"], f["Комментарий клиента"], f["Комментарий администратора"], f["Файлы"], filesText].join(" "));
      if (q && !hay.includes(q)) return false;
      if (type && !files.some((file) => fileMatchesType(file, type))) return false;
      return true;
    })
    .map(row=>({...row,files:sortFileList(type?row.files.filter(file=>fileMatchesType(file,type)):row.files)}))
    .sort((a,b)=>String(b.files[0]?.uploadedAt||"").localeCompare(String(a.files[0]?.uploadedAt||"")) || String(b.id).localeCompare(String(a.id),"ru",{numeric:true}));

  if (!els.filesBody) return;
  els.filesBody.classList.add("files-cards");
  const summary=$("filesTotalSummary");if(summary)summary.textContent="Файлы: "+rows.reduce((n,r)=>n+r.files.length,0)+" · Заявки: "+rows.length;
  els.filesBody.innerHTML = rows.map(({ record, id, files }) => {
    const f = record?.fields || {};
    const client = f["Имя клиента"] || files[0]?.client || "—";
    const phone = f["Телефон"] || files[0]?.phone || "";
    const address = f["Адрес"] || files[0]?.address || "—";
    const status = f["Статус"] || files[0]?.status || "—";
    const fileHtml = files.length ? fileListHtml(files) : `<p class="muted-text">Пока нет файлов</p>`;
    return `<article class="files-request-card" data-open-row="${e(id)}">
      <div class="files-request-head">
        <div class="files-request-id"><span>Заявка</span><b>${e(record ? requestDisplayNumber(record) : id)}</b></div>
        <div class="files-request-info"><span>Клиент</span><b>${e(client)}</b></div>
        <div class="files-request-info"><span>Телефон</span><b>${phoneLink(phone) || "—"}</b></div>
        <div class="files-request-info"><span>Адрес / объект</span><b>${e(address)}</b></div>
        <div class="files-request-status"><span class="status" data-status="${e(status)}">${e(status)}</span></div>
        <div class="files-request-actions">${record ? `<button class="open-btn" data-open="${e(id)}" type="button">Открыть заявку</button>` : ""}</div>
      </div>
      <div class="files-request-files">${fileHtml}</div>
    </article>`;
  }).join("") || '<div class="files-empty-state">Нет заявок с прикреплёнными файлами</div>';
  bindActionButtons();
}

function getHistoryForRecord(record) {
  const f = record.fields || {};
  const fromField = parseHistoryField(f["История изменений"]);
  const local = getLocalHistory()[String(record.id)] || [];
  const merged = [...fromField, ...local];
  const byKey = new Map();
  merged.forEach((item) => byKey.set([item.at, item.action, item.details].join("|"), item));
  return [...byKey.values()].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
function addHistory(record, action, details, currentHistory = null) { const history = currentHistory || getHistoryForRecord(record); const entry = { at: dateTimeY(), id: String(record.id), user: currentUserName(), client: (record.fields || {})["Имя клиента"] || "", phone: (record.fields || {})["Телефон"] || "", action, details }; saveLocalHistory(record.id, entry); saveActivity({ at: entry.at, user: entry.user, action, details: `${entry.client || "Заявка " + requestDisplayNumber(record)}: ${details || ""}`, id: entry.id }); return [entry, ...history].slice(0, 200); }
function saveLocalHistory(id, entry) { const all = getLocalHistory(); all[String(id)] ||= []; all[String(id)].unshift(entry); all[String(id)] = all[String(id)].slice(0, 200); localStorage.setItem(storage.history, JSON.stringify(all)); }
function getLocalHistory() { try { return JSON.parse(localStorage.getItem(storage.history) || "{}"); } catch (_) { return {}; } }
function parseHistoryField(value) { if (!value) return []; if (Array.isArray(value)) return value; try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch (_) { return String(value).split("\n").filter(Boolean).map((line) => ({ at: "", action: "Запись", details: line })); } }
function renderRequestHistory(record) { const history = getHistoryForRecord(record); els.requestHistoryBox.innerHTML = history.length ? history.map((h) => `<div class="history-item"><b>${e(h.at || "—")}</b><span>${e(h.action || "")} · ${e(h.user || "")}</span><p>${e(h.details || "")}</p></div>`).join("") : '<p class="muted-text">Истории изменений пока нет.</p>'; }
function renderHistorySection() { const q = norm(els.historySearchInput?.value || ""); const rows = []; records.forEach((r) => getHistoryForRecord(r).forEach((h) => rows.push({ record: r, h }))); rows.sort((a, b) => String(b.h.at).localeCompare(String(a.h.at))); const filteredRows = rows.filter(({ record, h }) => { const f = record.fields || {}; const hay = norm([h.at, h.action, h.details, record.id, f["Имя клиента"], f["Телефон"]].join(" ")); return !q || hay.includes(q); }); els.historyBody.innerHTML = filteredRows.map(({ record, h }) => `<tr class="clickable-row" data-open-row="${e(record.id)}"><td>${e(h.at || "—")}</td><td>${e(requestDisplayNumber(record))}</td><td>${e((record.fields || {})["Имя клиента"] || h.client || "—")}</td><td><b>${e(h.action || "")}</b></td><td>${e(h.details || "")}</td><td><button class="open-btn" data-open="${e(record.id)}">Открыть</button></td></tr>`).join("") || '<tr><td colspan="6">Истории пока нет</td></tr>'; bindActionButtons(); }
function clearLocalHistory() { if (!confirm("Очистить локальную историю изменений в этом браузере? Данные в Supabase не удаляются.")) return; localStorage.removeItem(storage.history); renderHistorySection(); msg("Локальная история очищена"); }


function openReport(type) {
  if(tyumenMode()&&type==="autoPayroll")return;
  if(!hasFullAccess()) return;
  currentReportType = type;
  const titles = { requests: "Отчёт по заявкам", payroll: "Отчёт по зарплате монтажников", autoPayroll: "Отчет по авто", objects: "Отчёт по объектам и объёму", clients: "Отчёт по клиентам" };
  els.reportTitle.textContent = titles[type] || "Настройка отчёта";
  els.reportDateFrom.value = els.dateFrom.value || "";
  els.reportDateTo.value = els.dateTo.value || "";
  els.reportStatus.value = "";
  if (els.reportFormat) els.reportFormat.value = (type === "payroll" || type === "autoPayroll") ? "xls" : (els.reportFormat.value || "xls");
  els.reportAllInstallers.checked = true;
  if($("payrollShowAllRates"))$("payrollShowAllRates").checked=false;
  document.querySelectorAll('[name="reportInstaller"]').forEach((c) => c.checked = false);
  if (els.reportInstallersFieldset) {
    els.reportInstallersFieldset.style.display = type === "autoPayroll" ? "none" : "block";
  }
  els.payrollOptions.style.display = type === "payroll" ? "block" : "none";
  refreshReportInstallerChoices();
  renderPayrollSettings();
  updateReportPreview();
  els.reportDialog.showModal();
}
function reportSelectedInstallers() { return els.reportAllInstallers.checked ? (currentReportType==="payroll"?payrollParticipants(payrollRecordsForReport(true)):WORKERS) : [...document.querySelectorAll('[name="reportInstaller"]:checked')].map((x) => x.value); }
function reportFiltered(ignoreInstallers=false) {
  const from = els.reportDateFrom.value, to = els.reportDateTo.value, status = els.reportStatus.value, selected = ignoreInstallers?[]:reportSelectedInstallers();
  return records.filter((r) => {
    const f = r.fields || {}, date = String(f["Дата записи"] || ""), names = splitInstallers(f["Монтажники"]);
    if (!status && isTrashRecord(r)) return false;
    if(currentReportType==="payroll"&&(from||to)&&!date)return false;
    if (from && date < from) return false;
    if (to && date > to) return false;
    if (status && f["Статус"] !== status) return false;
    if (!ignoreInstallers && !els.reportAllInstallers.checked && (!names.length || !names.some((n) => selected.includes(n)))) return false;
    return true;
  }).sort(sortByDateDesc);
}

function autoReportRows() {
  const from = els.reportDateFrom?.value || "";
  const to = els.reportDateTo?.value || "";
  const status = els.reportStatus?.value || "";
  return records.filter((r) => {
    if (isTrashRecord(r)) return false;
    if (recordDirection(r) !== "auto") return false;
    const f = r.fields || {};
    const date = String(f["Дата записи"] || "");
    if (from && date < from) return false;
    if (to && date > to) return false;
    if (status && f["Статус"] !== status) return false;
    return true;
  }).sort((a, b) => String((a.fields || {})["Дата записи"] || "").localeCompare(String((b.fields || {})["Дата записи"] || "")) || String((a.fields || {})["Время записи"] || "").localeCompare(String((b.fields || {})["Время записи"] || "")) || String(a.id).localeCompare(String(b.id)));
}
function autoMaterialText(f) {
  return String(f["Пленка"] || f["Плёнка"] || f["Материал"] || f["Пленка / материал"] || "").trim();
}
function autoRecordServices(f) {
  const parsed = parseAutoServices(f["Авто услуги"], f["Общая стоимость"] || f["Стоимость"] || "", f["Услуга"] || "");
  return parsed.filter((x) => String(x.name || x.price || "").trim());
}
function autoOrderBonuses(f, base) {
  const members = splitInstallers(f["Монтажники"]);
  const crew = members.length ? members : activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])?[AUTO_DEFAULT_INSTALLER]:[];
  return moneyNumber(crew.reduce((sum, worker) => sum + calcOrderBonus(f, worker, worker === AUTO_DEFAULT_INSTALLER ? base : 0, crew), 0));
}
function autoRecordPay(f) {
  const base = autoServicesPayTotal(autoRecordServices(f));
  return moneyNumber(base + autoOrderBonuses(f, base));
}
function renderAutoPayrollPreview() {
  const rows = autoReportRows();
  const totalOrder = rows.reduce((sum, r) => sum + (num((r.fields || {})["Общая стоимость"] || (r.fields || {})["Стоимость"]) || autoServicesTotal(autoRecordServices(r.fields || {}))), 0);
  const totalPay = rows.reduce((sum, r) => sum + autoRecordPay(r.fields || {}), 0);
  const servicesCount = rows.reduce((sum, r) => sum + autoRecordServices(r.fields || {}).length, 0);
  if (!els.reportPreview) return;
  els.reportPreview.innerHTML = `<div class="report-mini-grid"><div><b>${rows.length}</b><span>авто</span></div><div><b>${servicesCount}</b><span>услуг</span></div><div><b>${moneyNumber(totalOrder)} ₽</b><span>сумма заказов</span></div><div><b>${moneyNumber(totalPay)} ₽</b><span>оплата</span></div></div>`;
}
function downloadAutoPayrollReport() {
  const rows = autoReportRows();
  const data = buildAutoPayrollWorkbookData(rows);
  const xml = buildAutoPayrollSpreadsheetXml(data);
  const period = `${data.from || "start"}_${data.to || "end"}`.replace(/[^0-9a-zA-Zа-яА-Я_-]+/g, "_");
  downloadText(`solncanet_otchet_po_avto_${period}.xls`, "\uFEFF" + xml, "application/vnd.ms-excel;charset=utf-8");
  els.reportDialog.close();
}
function buildAutoPayrollWorkbookData(rows) {
  const autoRows = rows.map((r) => {
    const f = r.fields || {};
    const services = autoRecordServices(f);
    const orderTotal = num(f["Общая стоимость"] || f["Стоимость"]) || autoServicesTotal(services);
    const basePay = autoServicesPayTotal(services);
    const orderBonus = autoOrderBonuses(f, basePay);
    const payTotal = moneyNumber(basePay + orderBonus);
    return {
      id: String(r.id || ""),
      date: String(f["Дата записи"] || ""),
      time: String(f["Время записи"] || ""),
      client: String(f["Имя клиента"] || ""),
      company: String(f["Компания"] || ""),
      phone: String(f["Телефон"] || ""),
      auto: String(f["Авто"] || f["Марка"] || f["Модель"] || ""),
      material: autoMaterialText(f),
      services,
      servicesText: services.map((s) => `${s.name || "Услуга"}${s.material ? ` (${s.material})` : ""}${s.price ? ` — ${moneyNumber(num(s.price))} ₽` : ""}`).join("; "),
      address: String(f["Адрес"] || ""),
      status: String(f["Статус"] || ""),
      installer: displayInstallers(f["Монтажники"]||(activeWorker(WORKER_BY_KEY[AUTO_DEFAULT_INSTALLER])?AUTO_DEFAULT_INSTALLER:"")),
      orderTotal,
      basePay,
      orderBonus,
      payTotal,
      comment: String(f["Комментарий администратора"] || f["Комментарий"] || f["Комментарий клиента"] || "")
    };
  });
  const serviceRows = [];
  autoRows.forEach((r) => r.services.forEach((s) => {
    const pay = autoServicePay(s);
    serviceRows.push({
      id: r.id, date: r.date, client: r.client, auto: r.auto, material: String(s.material || r.material || ""),
      service: String(s.name || ""), price: autoServicePriceValue(s), pay: pay.amount, rateText: pay.rateText, code: pay.code || (pay.amount ? "" : "НЕ НАЙДЕНО"), direction: pay.direction
    });
  }));
  return { generatedAt: dateTimeY(), from: els.reportDateFrom?.value || "", to: els.reportDateTo?.value || "", autoRows, serviceRows };
}
function buildAutoPayrollSpreadsheetXml(data) {
  const styles = `
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Arial" ss:Size="10"/></Style>
    <Style ss:ID="Title"><Font ss:FontName="Arial" ss:Size="16" ss:Bold="1" ss:Color="#0B2A66"/></Style>
    <Style ss:ID="Header"><Interior ss:Color="#4F46E5" ss:Pattern="Solid"/><Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="Cell"><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders><Alignment ss:Vertical="Top" ss:WrapText="1"/></Style>
    <Style ss:ID="Money"><NumberFormat ss:Format="# ##0 ₽"/><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="Number"><NumberFormat ss:Format="0"/><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="Kpi"><Interior ss:Color="#EEF2FF" ss:Pattern="Solid"/><Font ss:FontName="Arial" ss:Bold="1" ss:Size="11"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
  </Styles>`;
  const sheets = [buildAutoSummarySheet(data), buildAutoMainSheet(data), buildAutoServicesSheet(data), buildAutoRatesSheet(data)];
  return `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">\n<DocumentProperties xmlns="urn:schemas-microsoft-com:office:office"><Author>СОЛНЦАНЕТ</Author><Company>СОЛНЦАНЕТ</Company><Title>Отчет по авто</Title><Created>${new Date().toISOString()}</Created></DocumentProperties>\n<ExcelWorkbook xmlns="urn:schemas-microsoft-com:office:excel"><WindowHeight>9000</WindowHeight><WindowWidth>16000</WindowWidth><ProtectStructure>False</ProtectStructure><ProtectWindows>False</ProtectWindows></ExcelWorkbook>\n${styles}\n${sheets.join("\n")}\n</Workbook>`;
}
function buildAutoSummarySheet(data) {
  const totalOrders = data.autoRows.reduce((s, r) => s + r.orderTotal, 0);
  const totalPay = data.autoRows.reduce((s, r) => s + r.payTotal, 0);
  const avgCheck = data.autoRows.length ? totalOrders / data.autoRows.length : 0;
  const byService = new Map();
  data.serviceRows.forEach((r) => {
    const key = r.service || "Без названия";
    const cur = byService.get(key) || { count: 0, revenue: 0, pay: 0 };
    cur.count += 1; cur.revenue += r.price; cur.pay += r.pay; byService.set(key, cur);
  });
  const rows = [];
  rows.push(xRow([xCell("Отчет по авто", "Title")], 22));
  rows.push(xRow([xCell("Период", "Kpi"), xCell(`${data.from || "—"} — ${data.to || "—"}`, "Cell") ]));
  rows.push(xRow([xCell("Создан", "Kpi"), xCell(data.generatedAt, "Cell") ]));
  rows.push(xRow([xCell("Автомобилей", "Kpi"), xCell(data.autoRows.length, "Number", "Number") ]));
  rows.push(xRow([xCell("Услуг", "Kpi"), xCell(data.serviceRows.length, "Number", "Number") ]));
  rows.push(xRow([xCell("Сумма заказов", "Kpi"), xCell(totalOrders, "Money", "Number") ]));
  rows.push(xRow([xCell("Оплата за авто", "Kpi"), xCell(totalPay, "Money", "Number") ]));
  rows.push(xRow([xCell("Средний чек", "Kpi"), xCell(avgCheck, "Money", "Number") ]));
  rows.push(xRow([xCell("", "Cell")], 4));
  rows.push(xRow(["Услуга", "Кол-во", "Сумма услуг", "Оплата"].map((h) => xCell(h, "Header"))));
  [...byService.entries()].sort((a,b)=>b[1].pay-a[1].pay).forEach(([name, x]) => rows.push(xRow([xCell(name), xCell(x.count,"Number","Number"), xCell(x.revenue,"Money","Number"), xCell(x.pay,"Money","Number")])));
  return xWorksheet("Сводка", [28, 16, 18, 18], rows, 10);
}
function buildAutoMainSheet(data) {
  const rows = [];
  rows.push(xRow(["ID", "Дата", "Время", "Клиент", "Компания", "Телефон", "Авто", "Материал", "Услуги", "Адрес", "Статус", "Монтажник", "Сумма заказа", "Оплата с надбавкой", "Комментарий", "Базовая оплата", "Надбавка заказа"].map((h) => xCell(h, "Header"))));
  data.autoRows.forEach((r) => rows.push(xRow([xCell(r.id), xCell(r.date), xCell(r.time), xCell(r.client), xCell(r.company), xCell(r.phone), xCell(r.auto), xCell(r.material), xCell(r.servicesText), xCell(r.address), xCell(r.status), xCell(r.installer), xCell(r.orderTotal,"Money","Number"), xCell(r.payTotal,"Money","Number"), xCell(r.comment), xCell(r.basePay,"Money","Number"), xCell(r.orderBonus,"Money","Number")])));
  rows.push(xRow([xCell("ИТОГО", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell(data.autoRows.reduce((s,r)=>s+r.orderTotal,0),"Money","Number"), xCell(data.autoRows.reduce((s,r)=>s+r.payTotal,0),"Money","Number"), xCell("", "Kpi"), xCell(data.autoRows.reduce((s,r)=>s+r.basePay,0),"Money","Number"), xCell(data.autoRows.reduce((s,r)=>s+r.orderBonus,0),"Money","Number") ]));
  return xWorksheet("Авто", [10, 12, 10, 24, 24, 18, 28, 24, 52, 42, 18, 18, 16, 18, 42, 18, 16], rows, 1);
}
function buildAutoServicesSheet(data) {
  const rows = [];
  rows.push(xRow(["ID", "Дата", "Клиент", "Авто", "Материал", "Услуга", "Код прайса", "Направление", "Сумма услуги", "Правило оплаты", "Оплата"].map((h) => xCell(h, "Header"))));
  data.serviceRows.forEach((r) => rows.push(xRow([xCell(r.id), xCell(r.date), xCell(r.client), xCell(r.auto), xCell(r.material), xCell(r.service), xCell(r.code), xCell(r.direction), xCell(r.price,"Money","Number"), xCell(r.rateText), xCell(r.pay,"Money","Number")])));
  rows.push(xRow([xCell("ИТОГО", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell("", "Kpi"), xCell(data.serviceRows.reduce((s,r)=>s+r.price,0),"Money","Number"), xCell("", "Kpi"), xCell(data.serviceRows.reduce((s,r)=>s+r.pay,0),"Money","Number") ]));
  return xWorksheet("Детализация услуг", [10, 12, 24, 28, 24, 34, 18, 18, 16, 18, 16], rows, 1);
}
function buildAutoRatesSheet(data) {
  const rows = [];
  rows.push(xRow(["Код", "Группа", "Услуга", "Ед.", "Стоимость", "Оплата сотруднику", "Процент", "Особое правило"].map((h) => xCell(h, "Header"))));
  AUTO_PAY_RATES.forEach((r) => rows.push(xRow([xCell(r.code), xCell(r.direction), xCell(r.service), xCell(r.unit), xCell(r.price || 0,"Money","Number"), xCell(r.pay || 0,"Money","Number"), xCell(r.percent ? Math.round(r.percent * 100) + "%" : ""), xCell(r.payFromPrice ? "по сумме услуги" : "")])));
  return xWorksheet("Прайс оплаты", [20, 18, 40, 12, 14, 16, 12, 22], rows, 1);
}

function updateReportPreview() {
  if (!els.reportPreview) return;
  refreshReportInstallerChoices();
  if (currentReportType === "payroll") { syncPayrollRatesScope(); renderPayrollPreview(); }
  else if (currentReportType === "autoPayroll") renderAutoPayrollPreview();
  else {
    const rows = reportFiltered();
    const m2 = rows.reduce((s, r) => s + getM2(r.fields || {}), 0);
    els.reportPreview.innerHTML = `<p class="modal-note">В отчёт попадёт строк: <b>${rows.length}</b>. Общий объём: <b>${moneyNumber(m2)} м²</b>. Формат: <b>${els.reportFormat?.value === "xls" ? "Excel .xls" : "CSV"}</b>.</p>`;
  }
}
function downloadReport() {
  if (currentReportType === "payroll") return downloadPayrollReport();
  if (currentReportType === "autoPayroll") return downloadAutoPayrollReport();
  const rows = reportFiltered();
  const format = els.reportFormat?.value || "xls";
  let fields, title, filename;
  if (currentReportType === "objects") { title = "Отчёт по объектам"; filename = "solncanet_report_objects"; fields = ["Дата записи", "Время записи", "Имя клиента", "Компания", "Телефон", "Адрес", "Услуга", "Итоговый м2", "м2", "Статус", "Монтажники"]; }
  else if (currentReportType === "clients") { title = "Отчёт по клиентам"; filename = "solncanet_report_clients"; fields = ["Имя клиента", "Компания", "Телефон", "Дата записи", "Услуга", "Адрес", "Статус", "Итоговый м2", "м2"]; }
  else { title = "Отчёт по заявкам"; filename = "solncanet_report_requests"; fields = ["Дата записи", "Время записи", "Имя клиента", "Компания", "Телефон", "Услуга", "Адрес", "Итоговый м2", "м2", "Монтажники", "Статус", "Комментарий администратора"]; }
  if (format === "csv") downloadCsv(filename + ".csv", rows, fields);
  else downloadExcel(filename + ".xls", title, [{ title: "Данные", headers: fields, rows: rows.map((r) => { const f = r.fields || {}; return fields.map((k) => f[k] || ""); }) }]);
  els.reportDialog.close();
}
function downloadCsv(filename, rows, fields) { const csv = [fields.join(";"), ...rows.map((r) => { const f = r.fields || {}; return fields.map((k) => csvCell(f[k])).join(";"); })].join("\n"); downloadText(filename, "\uFEFF" + csv, "text/csv;charset=utf-8"); }


function defaultPayrollSettings() {
  const rates = {};
  WORKER_PROFILES.forEach((w) => rates[w.key] = { ...w.defaultRates, bonus: 0, advance: 0, comment: "" });
  return { splitMode: "full-m2-crew-rate", statusMode: "all-active", rates };
}
function migratePayrollSettings(saved) {
  const base = defaultPayrollSettings();
  if (!saved || typeof saved !== "object") return base;
  base.splitMode = "full-m2-crew-rate";
  base.statusMode = "all-active";
  WORKERS.forEach((w) => {
    const old = saved.rates?.[w] || {};
    const target = base.rates[w];
    [1,2,3,4,5].forEach((n) => { if (old[n] !== undefined && old[n] !== "") target[n] = num(old[n]); });
    if (old.rate) target[1] = num(old.rate);
    target.bonus = num(old.bonus);
    target.advance = num(old.advance);
    target.comment = old.comment || "";
  });
  return base;
}
function getPayrollSettings() { if (!hasFullAccess()) return defaultPayrollSettings(); try { return migratePayrollSettings(JSON.parse(localStorage.getItem(storage.payroll) || "{}")); } catch (_) { return defaultPayrollSettings(); } }
function savePayrollSettings(settings) { if(hasFullAccess()) localStorage.setItem(storage.payroll, JSON.stringify(settings)); }
function renderPayrollSettings() {
  const settings = getPayrollSettings();
  if (els.payrollSplitMode) els.payrollSplitMode.value = "full-m2-crew-rate";
  if (els.payrollStatusMode) els.payrollStatusMode.value = settings.statusMode || "all-active";
  if (!els.payrollSettingsBody) return;
  if (!hasFullAccess()) {els.payrollSettingsBody.innerHTML=""; return;}
  els.payrollSettingsBody.innerHTML = WORKER_PROFILES.map((w) => { const r = settings.rates?.[w.key] || {}; return `<tr data-payroll-worker="${e(w.key)}"><td><b>${e(w.full)}</b><br><small>${e(w.key)}</small></td><td><input data-payroll-rate="${e(w.key)}" data-crew="1" type="number" step="1" value="${e(r[1] ?? 0)}"></td><td><input data-payroll-rate="${e(w.key)}" data-crew="2" type="number" step="1" value="${e(r[2] ?? 0)}"></td><td><input data-payroll-rate="${e(w.key)}" data-crew="3" type="number" step="1" value="${e(r[3] ?? 0)}"></td><td><input data-payroll-rate="${e(w.key)}" data-crew="4" type="number" step="1" value="${e(r[4] ?? 0)}"></td><td><input data-payroll-rate="${e(w.key)}" data-crew="5" type="number" step="1" value="${e(r[5] ?? 0)}"></td><td><input data-payroll-bonus="${e(w.key)}" type="number" step="1" value="${e(r.bonus || 0)}"></td><td><input data-payroll-advance="${e(w.key)}" type="number" step="1" value="${e(r.advance || 0)}"></td><td><input data-payroll-comment="${e(w.key)}" value="${e(r.comment || "")}"></td></tr>`; }).join("");
  syncPayrollRatesScope();
}
function syncPayrollRatesScope(){
  if(!els.payrollSettingsBody)return;
  const eligible=new Set(currentReportType==="payroll"?payrollParticipants(payrollRecordsForReport()):[]);
  const showAll=$("payrollShowAllRates")?.checked;
  els.payrollSettingsBody.querySelectorAll("[data-payroll-worker]").forEach(row=>{
    const key=row.dataset.payrollWorker;
    row.hidden=currentReportType==="payroll"&&!eligible.has(key)&&!(showAll&&activeWorker(WORKER_BY_KEY[key]));
  });
}
function savePayrollSettingsFromForm() {
  if(!hasFullAccess()) return defaultPayrollSettings();
  const settings = getPayrollSettings();
  settings.splitMode = "full-m2-crew-rate";
  settings.statusMode = els.payrollStatusMode?.value || "all-active";
  els.payrollSettingsBody?.querySelectorAll("[data-payroll-worker]").forEach(row=>{
    const current=settings.rates[row.dataset.payrollWorker];if(!current)return;
    for(const n of [1,2,3,4,5]){const input=row.querySelector(`[data-crew="${n}"]`);if(input)current[n]=num(input.value);}
    const b=row.querySelector("[data-payroll-bonus]"),a=row.querySelector("[data-payroll-advance]"),c=row.querySelector("[data-payroll-comment]");
    if(b)current.bonus=num(b.value);if(a)current.advance=num(a.value);if(c)current.comment=c.value;
  });
  savePayrollSettings(settings);
  return settings;
}
function emptyPayrollSummary(worker) { return { worker, jobs: 0, m2: 0, amount: 0, orderBonus: 0, bonus: 0, advance: 0, total: 0, last: "", comment: "" }; }
function payrollParticipants(rows){
  const keys=new Set(rows.flatMap(r=>splitInstallers((r.fields||{})["Монтажники"])));
  return WORKERS.filter(w=>keys.has(w));
}
function payrollRecordsForReport(ignoreInstallers=false) {
  const settings = getPayrollSettings();
  const rows = reportFiltered(ignoreInstallers).filter((r) => !isTrashRecord(r) && recordDirection(r) !== "auto");
  const statusMode = els.payrollStatusMode?.value || settings.statusMode || "all-active";
  if (statusMode === "report-filter") return rows;
  if (statusMode === "all-active") return rows.filter((r) => !isTrashRecord(r));
  return rows.filter((r) => PAYROLL_STATUSES.has((r.fields || {})["Статус"] || ""));
}
function getWorkerRate(settings, worker, crewSize, mode) {
  const size = mode === "one-rate-full" ? 1 : Math.min(Math.max(Number(crewSize) || 1, 1), 5);
  return payrollCeil(num(settings.rates?.[worker]?.[size]));
}
function buildPayroll(sourceRows = payrollRecordsForReport(), options = {}) {
  const settings = getPayrollSettings();
  const mode = "full-m2-crew-rate";
  const selected = options.selectedWorkers || reportSelectedInstallers();
  const statusMode = options.statusModeOverride || (options.useUi === false ? "all-active" : (els.payrollStatusMode?.value || settings.statusMode || "all-active"));
  const source = sourceRows.filter(r => !isTrashRecord(r) && (statusMode !== "completed" || PAYROLL_STATUSES.has((r.fields || {})["Статус"] || "")));
  const summary = Object.fromEntries(WORKERS.map((w) => [w, emptyPayrollSummary(w)]));
  const details = [];
  source.forEach((r) => {
    const f = r.fields || {};
    const allNames = splitInstallers(f["Монтажники"]);
    const names = allNames.filter((n) => selected.includes(n));
    if (!names.length) return;
    const totalM2 = payrollCeil(getM2(f));
    const crewSize = Math.min(Math.max(allNames.length || names.length || 1, 1), 5);
    names.forEach((name) => {
      const shareM2 = totalM2;
      const rate = getWorkerRate(settings, name, crewSize, mode);
      const amount = payrollCeil(shareM2 * rate);
      const orderBonus = calcOrderBonus(f, name, amount, allNames);
      const item = summary[name] || emptyPayrollSummary(name);
      item.jobs++;
      item.m2 += shareM2;
      item.amount += amount;
      item.orderBonus += orderBonus;
      if (String(f["Дата записи"] || "") >= String(item.last || "")) item.last = f["Дата записи"] || "";
      summary[name] = item;
      details.push({ id: r.id, date: f["Дата записи"] || "", time: f["Время записи"] || "", client: f["Имя клиента"] || "", company: f["Компания"] || "", phone: f["Телефон"] || "", address: f["Адрес"] || "", service: f["Услуга"] || "", status: f["Статус"] || "", worker: name, workerFull: workerLabel(name), installers: displayInstallers(allNames.join(", ")), crewSize, totalM2, shareM2, rate, amount, orderBonus, total: payrollCeil(amount + orderBonus) });
    });
  });
  WORKERS.forEach((w) => { const r = settings.rates?.[w] || {}; summary[w].bonus = payrollCeil(num(r.bonus)); summary[w].advance = payrollCeil(num(r.advance)); summary[w].comment = r.comment || ""; summary[w].m2 = payrollCeil(summary[w].m2); summary[w].amount = payrollCeil(summary[w].amount); summary[w].orderBonus = payrollCeil(summary[w].orderBonus); summary[w].total = payrollCeil(summary[w].amount + summary[w].orderBonus + summary[w].bonus - summary[w].advance); });
  return { summary, details, settings, mode };
}
function renderPayrollPreview() {
  savePayrollSettingsFromForm();
  const payroll = buildPayroll();
  const summaryRows = WORKERS.map((w) => payroll.summary[w]).filter((x) => x.jobs > 0);
  const total = summaryRows.reduce((s, x) => s + x.total, 0);
  const summaryHtml = summaryRows.length ? `<h3>Итого к выплате: ${payrollMoney(total)}</h3><div class="table-mini-wrap"><table class="table-mini"><thead><tr><th>Монтажник</th><th>Объектов</th><th>Полный м²</th><th>Начислено</th><th>Надбавки заказов</th><th>Доплата</th><th>Аванс/удерж.</th><th>Итого</th></tr></thead><tbody>${summaryRows.map((x) => `<tr><td><b>${e(workerLabel(x.worker))}</b></td><td>${x.jobs}</td><td>${payrollNumber(x.m2)}</td><td>${payrollMoney(x.amount)}</td><td>${payrollMoney(x.orderBonus)}</td><td>${payrollMoney(x.bonus)}</td><td>${payrollMoney(x.advance)}</td><td><b>${payrollMoney(x.total)}</b></td></tr>`).join("")}</tbody></table></div>` : '<p class="modal-note">По выбранным условиям нет работ для расчёта зарплаты.</p>';
  const detailsHtml = payroll.details.length ? `<h3>Детализация</h3><div class="table-mini-wrap"><table class="table-mini"><thead><tr><th>Дата</th><th>Заявка</th><th>Клиент</th><th>Компания</th><th>Объект</th><th>Кол-во чел</th><th>Монтажник</th><th>Общий м²</th><th>Ставка</th><th>Базовая оплата</th><th>Надбавка</th><th>Итого</th></tr></thead><tbody>${payroll.details.slice(0, 120).map((d) => `<tr><td>${e(d.date)}</td><td>${e(requestDisplayNumber(d.id))}</td><td>${e(d.client)}</td><td>${e(d.company || "—")}</td><td>${e(d.address)}</td><td>${d.crewSize}</td><td>${e(d.workerFull)}</td><td>${payrollNumber(d.shareM2)}</td><td>${payrollNumber(d.rate)}</td><td>${payrollMoney(d.amount)}</td><td>${payrollMoney(d.orderBonus)}</td><td>${payrollMoney(d.total)}</td></tr>`).join("")}</tbody></table></div>` : "";
  els.reportPreview.innerHTML = summaryHtml + detailsHtml;
}
function downloadPayrollReport() {
  savePayrollSettingsFromForm();
  const format = els.reportFormat?.value || "xls";
  if (format === "csv") return downloadPayrollCsvReport();
  downloadPayrollSmartWorkbook();
  els.reportDialog.close();
}
function downloadPayrollCsvReport() {
  const { summary, details, settings, mode } = buildPayroll();
  const summaryRows = WORKERS.map((w) => summary[w]).filter((x) => x.jobs > 0);
  const summaryTable = { title: "Сводка к выплате", headers: ["Сотрудник", "Кратко", "Объектов", "Полный м²", "Начислено", "Надбавки заказов", "Доплата", "Аванс/удержание", "Итого к выплате", "Комментарий"], rows: summaryRows.map((x) => [workerLabel(x.worker), x.worker, x.jobs, payrollCeil(x.m2), payrollCeil(x.amount), payrollCeil(x.orderBonus), payrollCeil(x.bonus), payrollCeil(x.advance), payrollCeil(x.total), x.comment]) };
  const detailsTable = { title: "Детализация по объектам", headers: ["Дата", "Время", "Заявка", "Клиент", "Компания", "Телефон", "Адрес", "Услуга", "Кол-во чел", "Монтажник", "Все монтажники", "Общий м² объекта", "Полный м² каждому", "Ставка по бригаде", "Базовая оплата", "Надбавка заказа", "К выплате за заказ"], rows: details.map((d) => [d.date, d.time, requestDisplayNumber(d.id), d.client, d.company || "", d.phone, d.address, d.service, d.crewSize, d.workerFull, d.installers, payrollCeil(d.totalM2), payrollCeil(d.shareM2), payrollCeil(d.rate), payrollCeil(d.amount), payrollCeil(d.orderBonus), payrollCeil(d.total)]) };
  const ratesTable = { title: "Ставки за м²", headers: ["Сотрудник", "1 чел", "2 чел", "3 чел", "4 чел", "5 чел", "Доплата", "Аванс/удержание", "Комментарий"], rows: WORKER_PROFILES.filter(w=>summaryRows.some(x=>x.worker===w.key)).map((w) => { const r = settings.rates[w.key] || {}; return [w.full, payrollCeil(r[1]), payrollCeil(r[2]), payrollCeil(r[3]), payrollCeil(r[4]), payrollCeil(r[5]), payrollCeil(r.bonus), payrollCeil(r.advance), r.comment || ""]; }) };
  const metaTable = { title: "Параметры отчёта", headers: ["Параметр", "Значение"], rows: [["Период", `${els.reportDateFrom.value} — ${els.reportDateTo.value}`], ["Метод расчёта", payrollModeText(mode)], ["Статусы", payrollStatusText(els.payrollStatusMode?.value || settings.statusMode)], ["Создан", dateTimeY()]] };
  const lines = [];
  [metaTable, ratesTable, summaryTable, detailsTable].forEach((tbl) => { lines.push([tbl.title].join(";")); lines.push(tbl.headers.join(";")); tbl.rows.forEach((row) => lines.push(row.map(csvCell).join(";"))); lines.push(""); });
  downloadText("solncanet_report_payroll.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
  els.reportDialog.close();
}
function downloadPayrollSmartWorkbook() {
  const data = buildPayrollWorkbookData();
  const xml = buildPayrollSpreadsheetXml(data);
  const period = `${data.from || "start"}_${data.to || "end"}`.replace(/[^0-9a-zA-Zа-яА-Я_-]+/g, "_");
  downloadText(`solncanet_zp_smart_${period}.xls`, "\uFEFF" + xml, "application/vnd.ms-excel;charset=utf-8");
}
function buildPayrollWorkbookData() {
  const settings = getPayrollSettings();
  const mode = "full-m2-crew-rate";
  const selected = reportSelectedInstallers();
  const rows = payrollRecordsForReport().filter(r=>splitInstallers((r.fields||{})["Монтажники"]).some(key=>selected.includes(key))).slice().sort((a, b) => String((a.fields || {})["Дата записи"] || "").localeCompare(String((b.fields || {})["Дата записи"] || "")) || String(a.id).localeCompare(String(b.id)));
  const mainRows = rows.map((r) => {
    const f = r.fields || {};
    const installers = splitInstallers(f["Монтажники"]);
    return {
      id: String(r.id || ""),
      date: String(f["Дата записи"] || ""),
      time: String(f["Время записи"] || ""),
      status: String(f["Статус"] || ""),
      client: String(f["Имя клиента"] || ""),
      company: String(f["Компания"] || ""),
      phone: String(f["Телефон"] || ""),
      address: String(f["Адрес"] || ""),
      service: String(f["Услуга"] || ""),
      m2: payrollCeil(getM2(f)),
      installers: installers.map(workerLabel).filter(Boolean).join(", "),
      comment: String(f["Комментарий администратора"] || f["Комментарий"] || ""),
      orderBonuses: getOrderBonuses(f),
      orderBonusType: getOrderBonuses(f)[0]?.type || "none",
      orderBonusValue: payrollCeil(getOrderBonuses(f)[0]?.value || 0),
      orderBonusTarget: getOrderBonuses(f)[0]?.target || "all"
    };
  });
  const workers = payrollParticipants(rows).filter(key=>selected.includes(key));
  const bonusRows = [];
  rows.forEach((r,index) => {
    const f=r.fields||{}, crew=splitInstallers(f["Монтажники"]);
    if (!crew.length) return;
    const m2=payrollCeil(getM2(f));
    getOrderBonuses(f).forEach(bonus => {
      crew.filter(worker=>workers.includes(worker)).forEach(worker => {
        const base=payrollCeil(m2*getWorkerRate(settings,worker,crew.length,mode));
        const amount=calcOneOrderBonus(bonus,worker,base,crew);
        if (amount) bonusRows.push({id:String(r.id||""),worker,workerFull:workerLabel(worker),type:bonus.type,value:payrollCeil(bonus.value),amount,orderIndex:index});
      });
    });
  });
  const maxRows = Math.max(mainRows.length + 100, 300);
  const maxBonusRows = Math.max(bonusRows.length + 30, 100);
  return {
    generatedAt: dateTimeY(),
    from: els.reportDateFrom.value || "",
    to: els.reportDateTo.value || "",
    statusText: payrollStatusText(els.payrollStatusMode?.value || settings.statusMode),
    mode,
    modeText: payrollModeText(mode),
    settings,
    workers,
    mainRows,
    bonusRows,
    maxBonusRows,
    maxRows,
    mainHeaderRow: 1,
    mainDataStartRow: 2,
    employeeDataStartRow: 6
  };
}
function buildPayrollSpreadsheetXml(data) {
  const workbookStyles = `
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Arial" ss:Size="10"/></Style>
    <Style ss:ID="Title"><Font ss:FontName="Arial" ss:Size="16" ss:Bold="1" ss:Color="#0B2A66"/></Style>
    <Style ss:ID="SubTitle"><Font ss:FontName="Arial" ss:Size="10" ss:Color="#4B5563"/><Alignment ss:WrapText="1"/></Style>
    <Style ss:ID="Header"><Interior ss:Color="#0B7A75" ss:Pattern="Solid"/><Font ss:FontName="Arial" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="Cell"><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders><Alignment ss:Vertical="Top" ss:WrapText="1"/></Style>
    <Style ss:ID="Editable"><NumberFormat ss:Format="0.00"/><Interior ss:Color="#FFF7ED" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDBA74"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDBA74"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDBA74"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDBA74"/></Borders><Alignment ss:Vertical="Top" ss:WrapText="1"/></Style>
    <Style ss:ID="Formula"><NumberFormat ss:Format="0.00"/><Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BFDBFE"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BFDBFE"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BFDBFE"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BFDBFE"/></Borders><Alignment ss:Vertical="Top" ss:WrapText="1"/></Style>
    <Style ss:ID="Money"><NumberFormat ss:Format="# ##0 ₽"/><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="Number"><NumberFormat ss:Format="0.00"/><Alignment ss:Horizontal="Right"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/></Borders></Style>
    <Style ss:ID="Kpi"><NumberFormat ss:Format="0.00"/><Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/><Font ss:FontName="Arial" ss:Bold="1" ss:Size="11"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders></Style>
    <Style ss:ID="Warn"><Interior ss:Color="#FEF2F2" ss:Pattern="Solid"/><Font ss:FontName="Arial" ss:Color="#991B1B" ss:Bold="1"/><Alignment ss:WrapText="1"/></Style>
  </Styles>`;
  const sheets = [
    buildPayrollRatesSheet(data),
    buildPayrollMainSheet(data),
    buildPayrollBonusesSheet(data),
    buildPayrollSummarySheet(data),
    ...data.workers.map((w) => buildPayrollEmployeeSheet(data, w))
  ];
  return `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" xmlns:html="http://www.w3.org/TR/REC-html40">\n<DocumentProperties xmlns="urn:schemas-microsoft-com:office:office"><Author>СОЛНЦАНЕТ</Author><Company>СОЛНЦАНЕТ</Company><Title>Зарплатный отчёт монтажников</Title><Created>${new Date().toISOString()}</Created></DocumentProperties>\n<ExcelWorkbook xmlns="urn:schemas-microsoft-com:office:excel"><WindowHeight>9000</WindowHeight><WindowWidth>16000</WindowWidth><ProtectStructure>False</ProtectStructure><ProtectWindows>False</ProtectWindows></ExcelWorkbook>\n${workbookStyles}\n${sheets.join("\n")}\n</Workbook>`;
}
function buildPayrollRatesSheet(data) {
  const rows = [];
  rows.push(xRow(["Кратко", "Сотрудник", "1 чел", "2 чел", "3 чел", "4 чел", "5 чел", "Доплата", "Аванс / удержание", "Комментарий"].map((h) => xCell(h, "Header"))));
  data.workers.map(key=>WORKER_BY_KEY[key]).forEach((w) => {
    const r = data.settings.rates?.[w.key] || {};
    rows.push(xRow([
      xCell(w.key, "Cell"), xCell(w.full, "Cell"),
      xCell(payrollCeil(num(r[1])), "Editable", "Number"), xCell(payrollCeil(num(r[2])), "Editable", "Number"), xCell(payrollCeil(num(r[3])), "Editable", "Number"), xCell(payrollCeil(num(r[4])), "Editable", "Number"), xCell(payrollCeil(num(r[5])), "Editable", "Number"),
      xCell(payrollCeil(num(r.bonus)), "Editable", "Number"), xCell(payrollCeil(num(r.advance)), "Editable", "Number"), xCell(r.comment || "", "Editable")
    ]));
  });
  return xWorksheet("Ставки", [16, 24, 12, 12, 12, 12, 12, 14, 18, 36], rows, 1);
}
function buildPayrollMainSheet(data) {
  const rows = [];
  rows.push(xRow(["ID", "Дата", "Время", "Клиент", "Компания", "Телефон", "Адрес / объект", "Услуга", "Общий м²", "Монтажники", "Кол-во чел", "Комментарий", "Первая надбавка: тип", "Размер", "Кому", "Все надбавки заказа"].map((h) => xCell(h, "Header"))));
  for (let i = 0; i < data.maxRows; i++) {
    const r = data.mainRows[i] || {};
    rows.push(xRow([
      xCell(r.id || "", "Editable"),
      xCell(r.date || "", "Editable"),
      xCell(r.time || "", "Editable"),
      xCell(r.client || "", "Editable"),
      xCell(r.company || "", "Editable"),
      xCell(r.phone || "", "Editable"),
      xCell(r.address || "", "Editable"),
      xCell(r.service || "", "Editable"),
      xCell(r.m2 || 0, "Editable", "Number"),
      xCell(r.installers || "", "Editable"),
      xCell(0, "Formula", "Number", `=IF(RC[-1]="","",LEN(RC[-1])-LEN(SUBSTITUTE(RC[-1],",",""))+1)`),
      xCell(r.comment || "", "Editable"),
      xCell(r.orderBonusType || "none", "Editable"),
      xCell(r.orderBonusValue || 0, "Editable", "Number"),
      xCell(r.orderBonusTarget || "all", "Editable"),
      xCell((r.orderBonuses||[]).map(b=>`${b.target==='all'?'Вся бригада':workerLabel(b.target)}: ${b.value}${b.type==='percent'?'%':' ₽'}`).join('; '), "Cell")
    ]));
  }
  return xWorksheet("Монтажи", [12, 12, 10, 24, 24, 18, 42, 28, 12, 46, 14, 46, 18, 14, 20, 45], rows, 1);
}
function buildPayrollBonusesSheet(data) {
  const rows=[];
  rows.push(xRow(["Ключ: заявка / сотрудник", "ID заявки", "Сотрудник", "Тип", "Размер", "Начислено, ₽"].map(h=>xCell(h,"Header"))));
  for(let i=0;i<data.maxBonusRows;i++){
    const b=data.bonusRows[i];
    if(!b){rows.push(xRow([xCell("", "Editable"),xCell("", "Editable"),xCell("", "Editable"),xCell("", "Editable"),xCell(0,"Editable","Number"),xCell(0,"Editable","Number")]));continue;}
    const key=b.id+"|"+b.worker;
    const employeeRow=data.employeeDataStartRow+b.orderIndex;
    const formula=b.type==='percent'?`=${payrollExcelUp(`'${xlSheet(b.workerFull)}'!R${employeeRow}C13*RC[-1]/100`)}`:null;
    rows.push(xRow([xCell(key,"Cell"),xCell(b.id,"Cell"),xCell(b.workerFull,"Cell"),xCell(b.type,"Cell"),xCell(b.value,"Editable","Number"), formula?xCell(0,"Formula","Number",formula):xCell(b.amount,"Editable","Number")]));
  }
  return xWorksheet("Надбавки",[45,38,27,17,13,16],rows,1);
}
function buildPayrollSummarySheet(data) {
  const rows = [];
  const start = data.employeeDataStartRow;
  const end = data.employeeDataStartRow + data.maxRows - 1;
  rows.push(xRow(["Сотрудник", "Объектов", "Полный м²", "Начислено", "Надбавки заказов", "Ручные корректировки", "Доплата", "Аванс / удержание", "Итого к выплате", "Комментарий"].map((h) => xCell(h, "Header"))));
  data.workers.forEach((key) => {
    const full = workerLabel(key);
    const rateRow = 2 + data.workers.indexOf(key);
    const sh = xlSheet(full);
    rows.push(xRow([
      xCell(full, "Cell"),
      xCell(0, "Formula", "Number", `=COUNTIF('${sh}'!R${start}C2:R${end}C2,"<>")`),
      xCell(0, "Formula", "Number", `=SUM('${sh}'!R${start}C11:R${end}C11)`),
      xCell(0, "Formula", "Number", `=SUM('${sh}'!R${start}C13:R${end}C13)`),
      xCell(0, "Formula", "Number", `=SUM('${sh}'!R${start}C14:R${end}C14)`),
      xCell(0, "Formula", "Number", `=SUM('${sh}'!R${start}C15:R${end}C15)`),
      xCell(0, "Formula", "Number", `='Ставки'!R${rateRow}C8`),
      xCell(0, "Formula", "Number", `='Ставки'!R${rateRow}C9`),
      xCell(0, "Formula", "Number", `=${payrollExcelUp("RC[-5]+RC[-4]+RC[-3]+RC[-2]-RC[-1]")}`),
      xCell("", "Formula", "String", `='Ставки'!R${rateRow}C10`)
    ]));
  });
  rows.push(xRow([xCell("ИТОГО", "Kpi"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", `=SUM('Монтажи'!R${data.mainDataStartRow}C9:R${data.mainDataStartRow+data.maxRows-1}C9)`), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell(0, "Kpi", "Number", data.workers.length?`=SUM(R[-${data.workers.length}]C:R[-1]C)`:"=0"), xCell("", "Kpi")]));
  return xWorksheet("Сводка", [28, 12, 14, 16, 18, 20, 14, 18, 18, 32], rows, 1);
}
function buildPayrollEmployeeSheet(data, workerKey) {
  const full = workerLabel(workerKey);
  const key = workerKey;
  const rows = [];
  const start = data.employeeDataStartRow;
  const end = data.employeeDataStartRow + data.maxRows - 1;
  const rateRow = 2 + data.workers.indexOf(workerKey);
  rows.push(xRow([xCell(full, "Title")], 22));
  rows.push(xRow(["Объектов", "Полный м²", "Начислено", "Надбавки заказов", "Корректировки", "Доплата", "Аванс", "Итого"].map((h) => xCell(h, "Header"))));
  rows.push(xRow([
    xCell(0, "Formula", "Number", `=COUNTIF(R${start}C2:R${end}C2,"<>")`),
    xCell(0, "Formula", "Number", `=SUM(R${start}C11:R${end}C11)`),
    xCell(0, "Formula", "Number", `=SUM(R${start}C13:R${end}C13)`),
    xCell(0, "Formula", "Number", `=SUM(R${start}C14:R${end}C14)`),
    xCell(0, "Formula", "Number", `=SUM(R${start}C15:R${end}C15)`),
    xCell(0, "Formula", "Number", `='Ставки'!R${rateRow}C8`),
    xCell(0, "Formula", "Number", `='Ставки'!R${rateRow}C9`),
    xCell(0, "Formula", "Number", `=${payrollExcelUp("RC[-5]+RC[-4]+RC[-3]+RC[-2]-RC[-1]")}`)
  ]));
  rows.push(xRow([xCell("", "Cell")], 6));
  rows.push(xRow(["№", "ID", "Дата", "Клиент", "Компания", "Телефон", "Адрес", "Услуга", "Общий м²", "Кол-во чел", "Полный м²", "Ставка", "Начислено", "Надбавка заказа", "Корректировка", "Итого", "Комментарий"].map((h) => xCell(h, "Header"))));
  for (let i = 0; i < data.maxRows; i++) {
    const mainRow = data.mainDataStartRow + i;
    const test = workerInMainFormula(full, key, mainRow);
    const rateIndex = `MAX(1,MIN(5,'Монтажи'!R${mainRow}C11))`;
    const m2Formula = `=IF(${test},'Монтажи'!R${mainRow}C9,"")`;
    const bonusFormula = `=IF(RC[-12]="","",SUMIF('Надбавки'!R2C1:R${data.maxBonusRows+1}C1,RC[-12]&"|"&"${xlFormulaText(key)}",'Надбавки'!R2C6:R${data.maxBonusRows+1}C6))`;
    rows.push(xRow([
      xCell(0, "Formula", "Number", `=IF(RC[1]="","",ROW()-${start - 1})`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C1,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C2,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C4,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C5,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C6,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C7,"")`),
      xCell("", "Formula", "String", `=IF(${test},'Монтажи'!R${mainRow}C8,"")`),
      xCell(0, "Formula", "Number", `=IF(${test},'Монтажи'!R${mainRow}C9,"")`),
      xCell(0, "Formula", "Number", `=IF(${test},'Монтажи'!R${mainRow}C11,"")`),
      xCell(0, "Formula", "Number", m2Formula),
      xCell(0, "Formula", "Number", `=IF(RC[-10]="","",INDEX('Ставки'!R2C3:R${data.workers.length+1}C7,MATCH("${xlFormulaText(full)}",'Ставки'!R2C2:R${data.workers.length+1}C2,0),${rateIndex}))`),
      xCell(0, "Formula", "Number", `=IF(RC[-11]="","",${payrollExcelUp("RC[-2]*RC[-1]")})`),
      xCell(0, "Formula", "Number", bonusFormula),
      xCell(0, "Editable", "Number"),
      xCell(0, "Formula", "Number", `=IF(RC[-14]="","",${payrollExcelUp("RC[-3]+RC[-2]+RC[-1]")})`),
      xCell("", "Editable")
    ]));
  }
  return xWorksheet(full, [8, 12, 12, 24, 24, 18, 42, 28, 12, 10, 12, 12, 14, 16, 16, 14, 16, 32], rows, 5);
}
function workerInMainFormula(full, key, mainRow) {
  return `OR(ISNUMBER(SEARCH(\"${xlFormulaText(full)}\",'Монтажи'!R${mainRow}C10)),ISNUMBER(SEARCH(\"${xlFormulaText(key)}\",'Монтажи'!R${mainRow}C10)))`;
}
function xWorksheet(name, widths, rows, freezeRow = 0) {
  const cols = widths.map((w) => `<Column ss:Width="${Number(w) * 6}"/>`).join("");
  return `<Worksheet ss:Name="${xmlAttr(xlSheet(name))}"><Table>${cols}${rows.join("")}</Table>${worksheetOptions(freezeRow)}</Worksheet>`;
}
function worksheetOptions(freezeRow) {
  if (!freezeRow) return `<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><PageSetup><Layout x:Orientation="Landscape"/></PageSetup></WorksheetOptions>`;
  return `<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><PageSetup><Layout x:Orientation="Landscape"/></PageSetup><FreezePanes/><FrozenNoSplit/><SplitHorizontal>${freezeRow}</SplitHorizontal><TopRowBottomPane>${freezeRow}</TopRowBottomPane><ActivePane>2</ActivePane></WorksheetOptions>`;
}
function xRow(cells, height) {
  const h = height ? ` ss:Height="${height}"` : "";
  return `<Row${h}>${cells.join("")}</Row>`;
}
function xCell(value, style = "Cell", type = "String", formula = "") {
  const isNumber = type === "Number";
  const dataValue = isNumber ? String(Number(value) || 0) : xmlText(value);
  const formulaAttr = formula ? ` ss:Formula="${xmlAttr(formula)}"` : "";
  return `<Cell ss:StyleID="${style}"${formulaAttr}><Data ss:Type="${isNumber ? "Number" : "String"}">${dataValue}</Data></Cell>`;
}
function xmlText(value) { return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function xmlAttr(value) { return xmlText(value).replace(/"/g, "&quot;").replace(/'/g, "&apos;"); }
function xlSheet(name) { return String(name || "Лист").replace(/[\\/?*\[\]:]/g, " ").slice(0, 31); }
function xlFormulaText(value) { return String(value || "").replace(/"/g, "\"\""); }
function payrollModeText(mode) { return "Общий м² каждому, ставка зависит от числа монтажников; надбавки отдельно"; }
function payrollStatusText(mode) { return mode === "all-active" ? "Все активные монтажи" : mode === "report-filter" ? "Как выбран статус в фильтре отчёта" : "Только Выполнено и Оплачено"; }
function downloadExcel(filename, title, tables) {
  const style = `<style>body{font-family:Arial}h1{color:#0b2a66}h2{margin-top:22px;color:#0b2a66}table{border-collapse:collapse;margin-bottom:20px}th{background:#0b7a75;color:#fff;font-weight:bold}th,td{border:1px solid #d0d7de;padding:7px 9px}td.num{text-align:right} .total{font-weight:bold;background:#f1f5f9}</style>`;
  const body = `<h1>${escapeHtml(title)}</h1>` + tables.map((tbl) => `<h2>${escapeHtml(tbl.title)}</h2><table><thead><tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${tbl.rows.map((row) => `<tr>${row.map((cell) => `<td${typeof cell === "number" ? ' class="num"' : ""}>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8">${style}</head><body>${body}</body></html>`;
  downloadText(filename, "\uFEFF" + html, "application/vnd.ms-excel;charset=utf-8");
}
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

function diffFields(oldF, newF) { const labels = { "Дата записи": "дата", "Время записи": "время", "Статус": "статус", "Итоговый м2": "м²", "Ответственный": "ответственный", "Компания": "компания", "Услуга": "услуга", "Адрес": "адрес", "Комментарий администратора": "комментарий администратора", "Монтажники": "монтажники", "Надбавка тип": "тип надбавки", "Надбавка размер": "размер надбавки", "Надбавка получатель": "получатель надбавки" }; const changes = []; for (const key of Object.keys(newF)) { const oldVal = String(oldF[key] || (key === "Итоговый м2" ? oldF["м2"] || "" : "")).trim(); const newVal = String(newF[key] || "").trim(); if (oldVal !== newVal) changes.push(`${labels[key] || key}: «${oldVal || "—"}» → «${newVal || "—"}»`); } return changes; }
function lastCancelReason(f) { const text = String(f["Комментарий администратора"] || ""); const lines = text.split("\n").filter((x) => x.includes("ОТМЕНА:")); return lines.at(-1) || ""; }
function msg(text) { els.message.textContent = text; }
function e(value) { return String(value || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c])); }
function nl2br(value) { return e(value).replace(/\n/g, "<br>"); }
function phoneLink(value) { const phone = String(value || "").trim(); return phone ? `<a href="tel:${e(phone)}">${e(phone)}</a>` : "—"; }
function ymdLocal(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function today() { return dateY(new Date()); }
function monthStart() { return today().slice(0, 8) + "01"; }
function dateY(d) { const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Yekaterinburg", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d); return parts.find((p) => p.type === "year").value + "-" + parts.find((p) => p.type === "month").value + "-" + parts.find((p) => p.type === "day").value; }
function timeY(d) { return new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Yekaterinburg", hour: "2-digit", minute: "2-digit", hour12: false }).format(d); }
function dateTimeY() { const d = new Date(); return dateY(d) + " " + timeY(d); }
function csvCell(value) { return `"${String(value || "").replace(/\r?\n/g, " ").replace(/"/g, '""')}"`; }
function canonicalWorker(value) { const raw = String(value || "").trim(); if (!raw) return ""; const n = norm(raw); const found = WORKER_PROFILES.find((w) => w.aliases.some((a) => norm(a) === n) || norm(w.key) === n || norm(w.full) === n); return found ? found.key : raw; }
function workerLabel(key) { return WORKER_BY_KEY[key]?.full || key || ""; }
function displayInstallers(value) { return splitInstallers(value).map(workerLabel).join(", "); }
function splitInstallers(value) { return String(value || "").split(/[,;]+/).map((x) => canonicalWorker(x)).filter(Boolean); }
function getM2(f) { return Number(String(f["Итоговый м2"] || f["м2"] || 0).replace(",", ".")) || 0; }
function getOrderBonuses(f = {}) {
  // New format takes precedence, including an explicit empty array. Old requests retain their bonus.
  if (Object.prototype.hasOwnProperty.call(f,"Надбавки заказов")) {
    let rows = f["Надбавки заказов"];
    if (typeof rows === "string") { try { rows = JSON.parse(rows); } catch (_) { rows = []; } }
    if (!Array.isArray(rows)) return [];
    return rows.filter(x => x && ["fixed", "percent"].includes(x.type)).slice(0,MAX_ORDER_BONUS_ROWS)
      .map(x => ({type:x.type,value:Number(x.value)||0,target:String(x.target||"all")}));
  }
  const type = String(f["Надбавка тип"] || "none");
  if (!["fixed", "percent"].includes(type)) return [];
  return [{type, value:Number(String(f["Надбавка размер"]||0).replace(",","."))||0, target:String(f["Надбавка получатель"]||"all")}];
}
function calcOneOrderBonus(bonus, worker, basePay, crew) {
  const {type,value,target} = bonus;
  if (!value || (target !== "all" && canonicalWorker(target) !== worker)) return 0;
  if (type === "percent") return payrollCeil(basePay * payrollCeil(value) / 100);
  if (type !== "fixed") return 0;
  if (target !== "all") return payrollCeil(value);
  const members = Array.isArray(crew) ? crew : [];
  const size = Math.max(members.length || Number(crew) || 1, 1);
  const cents = Math.ceil(value * 100 - 1e-9);
  const centsEach = Math.floor(cents / size);
  const rest = cents - centsEach * size;
  const index = Math.max(members.indexOf(worker), 0);
  return (centsEach + (index < rest ? 1 : 0)) / 100;
}
function calcOrderBonus(f,worker,basePay,crew) {
  return payrollCeil(getOrderBonuses(f).reduce((sum,b)=>sum+calcOneOrderBonus(b,worker,basePay,crew),0));
}
function selectedBonusInstallers() {return [...document.querySelectorAll('[name="installer"]:checked')].map(x=>x.value);}
function setOrderBonusRows(rows) {
  orderBonusRows = (Array.isArray(rows)?rows:[]).slice(0,MAX_ORDER_BONUS_ROWS).map(b=>({...b,value:String(b.value??"")}));
  updateOrderBonusUI();
}
function addOrderBonusRow() {
  if (!hasFullAccess() || orderBonusRows.length>=MAX_ORDER_BONUS_ROWS) return;
  orderBonusRows.push({type:"fixed",value:"",target:selectedBonusInstallers()[0]||"all"});
  renderOrderBonusRows(); renderOrderBonusPreview();
  els.editOrderBonusRows?.lastElementChild?.querySelector('[data-bonus-field="value"]')?.focus();
}
function handleOrderBonusRowInput(event) {
  const input = event.target.closest('[data-bonus-field]');
  const row = input?.closest('[data-bonus-index]');
  if (!row) return;
  const index = Number(row.dataset.bonusIndex), field=input.dataset.bonusField;
  if (!orderBonusRows[index] || !["type","value","target"].includes(field)) return;
  orderBonusRows[index][field] = input.value;
  if (field==="type" && event.type==="change") renderOrderBonusRows();
  renderOrderBonusPreview();
}
function handleOrderBonusRowClick(event) {
  const button = event.target.closest('[data-remove-bonus]');
  if (!button || !hasFullAccess()) return;
  const idx=Number(button.dataset.removeBonus);
  if (Number.isInteger(idx) && idx>=0 && idx<orderBonusRows.length) {
    orderBonusRows.splice(idx,1);renderOrderBonusRows();renderOrderBonusPreview();
  }
}
function renderOrderBonusRows() {
  if (!els.editOrderBonusRows) return;
  const selected=selectedBonusInstallers();
  const readOnly=!hasFullAccess();
  els.editOrderBonusRows.innerHTML=orderBonusRows.length ? orderBonusRows.map((row,i)=>{
    const validTargets = ['all',...selected];
    const targets = [['all','Всей бригаде'],...selected.map(w=>[w,workerLabel(w)])];
    if (!validTargets.includes(row.target)) targets.push([row.target,workerLabel(row.target)+' (не выбран)']);
    return `<div class="order-bonus-row" data-bonus-index="${i}">
      <label>Тип надбавки<select data-bonus-field="type" ${readOnly?'disabled':''}>
        <option value="fixed" ${row.type==='fixed'?'selected':''}>Сумма, ₽</option><option value="percent" ${row.type==='percent'?'selected':''}>Процент, %</option>
      </select></label>
      <label>Размер ${row.type==='percent'?'(%)':'(₽)'}<input data-bonus-field="value" type="number" min="0.01" max="${row.type==='percent'?1000:10000000}" step="0.01" value="${e(row.value)}" ${readOnly?'disabled':''} /></label>
      <label>Кому начислить<select data-bonus-field="target" ${readOnly?'disabled':''}>${targets.map(([key,label])=>`<option value="${e(key)}" ${row.target===key?'selected':''}>${e(label)}</option>`).join('')}</select></label>
      <button type="button" class="ghost-small order-bonus-remove" data-remove-bonus="${i}" ${readOnly?'disabled':''} aria-label="Удалить надбавку № ${i+1}">Удалить</button>
    </div>`;
  }).join(''):'<div class="order-bonus-empty">Надбавок пока нет.</div>';
  if (els.editOrderBonusAddBtn) els.editOrderBonusAddBtn.disabled=readOnly||orderBonusRows.length>=MAX_ORDER_BONUS_ROWS;
}
function updateOrderBonusUI(){
  if(els.requestPayrollBonus)els.requestPayrollBonus.hidden=!hasFullAccess();
  renderOrderBonusRows();renderOrderBonusPreview();
}
function renderOrderBonusPreview() {
  if (!els.editOrderBonusPreview || !hasFullAccess()) return;
  const selected=selectedBonusInstallers();
  if (!selected.length) {els.editOrderBonusPreview.textContent='Для расчёта выберите монтажников.';return;}
  const f={"Надбавки заказов":JSON.stringify(orderBonusRows)};
  if (els.editDirection?.value==='auto') {
    const base=autoServicesPayTotal(collectAutoServices('edit'));
    const crew=selected;
    const result=selected.map(w=>{
      const p=w===AUTO_DEFAULT_INSTALLER?base:0;
      const add=calcOrderBonus(f,w,p,crew);
      return `${workerLabel(w)}: ${money(p)} + ${money(add)} = ${money(p+add)}`;
    });
    els.editOrderBonusPreview.textContent='Авто · оплата по прайсу: '+money(base)+'. '+result.join('; ');
    return;
  }
  const m2=num(els.editM2?.value),rates=getPayrollSettings();
  els.editOrderBonusPreview.textContent=`Общий объём: ${moneyNumber(m2)} м². `+selected.map(w=>{
    const base=moneyNumber(m2*getWorkerRate(rates,w,selected.length,'full-m2-crew-rate'));
    const add=calcOrderBonus(f,w,base,selected);
    return `${workerLabel(w)}: ${money(base)} + ${money(add)} = ${money(base+add)}`;
  }).join('; ');
}

function num(value) { return Number(String(value || 0).replace(",", ".")) || 0; }
function moneyNumber(value) { return Math.round((Number(value) || 0) * 100) / 100; }
// Отчёт по зарплате: только в большую сторону до двух знаков после запятой.
function payrollCeil(value) { const n = Number(value); return Number.isFinite(n) ? Math.ceil(n * 100 - 1e-9) / 100 : 0; }
function payrollNumber(value) { return payrollCeil(value).toLocaleString("ru-RU", {minimumFractionDigits:2, maximumFractionDigits:2}); }
function payrollMoney(value) { return payrollNumber(value) + " ₽"; }
function payrollExcelUp(expr) { return `-INT(-(${expr})*100)/100`; }

function money(value) { return moneyNumber(value).toLocaleString("ru-RU") + " ₽"; }
function norm(value) { return String(value || "").toLowerCase().replace(/ё/g, "е").trim(); }
function fieldText(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(fieldText).filter(Boolean).join(" ");
  if (typeof value === "object") {
    return [value.name, value.title, value.value, value.label, value.text, value.display, value.status, value.Name, value.Title]
      .filter((v) => v !== null && v !== undefined && v !== "")
      .map(String)
      .join(" ") || JSON.stringify(value);
  }
  return String(value);
}
function downloadText(filename, content, type = "text/plain;charset=utf-8") { const blob = new Blob([content], { type }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href); }


// CRM storage: Backblaze B2 for new staff uploads, legacy Google Drive files remain readable.
async function b2Api(action, options={}, params={}) {
  const response=await crmFetch('/b2-files?'+new URLSearchParams({action,...params}),{...options,cache:'no-store',headers:{'x-admin-password':pwd(),...(options.headers||{})}});
  if(action==='read'&&response.ok)return response.blob();
  const data=await response.json().catch(()=>({error:'Сервер вернул некорректный ответ'}));
  if(!response.ok||!data.ok)throw new Error((data.error||'Ошибка Backblaze B2')+(data.stage?' · этап: '+data.stage:'')+(data.version?' · сервер: '+data.version:' · сервер вернул ответ без номера новой версии'));
  return data;
}
let b2TestRunning=false;
function setB2ConnectionStatus(state,text){
 for(const id of ['b2FilesConnectionStatus','b2SettingsConnectionStatus']){
  const el=$(id);if(!el)continue;el.hidden=false;el.dataset.state=state;el.textContent=text;
 }
}
async function testB2Storage(){
 if(b2TestRunning)return;b2TestRunning=true;
 const buttons=[$('googleDriveTestBtn'),$('googleDriveTestBtnSettings')].filter(Boolean);
 const labels=buttons.map(b=>b.textContent);
 buttons.forEach(b=>{b.disabled=true;b.textContent='Проверяю…';});
 setB2ConnectionStatus('pending','Проверяем Backblaze B2: загрузка, чтение и удаление тестового файла…');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
 try{const vr=await crmFetch('/app-version?_='+Date.now(),{cache:'no-store',signal:controller.signal});const v=await vr.json();if(v.version!=='2026.12.25-10')throw Error('На сервере работает версия '+(v.version||'неизвестна')+'. Требуется 2026.12.25-10. Проверьте Production deployment Cloudflare Pages.');const d=await b2Api('test',{method:'POST',signal:controller.signal});if(d.version!==v.version)throw Error('Ответ B2 получен от старого обработчика. Требуется Production deployment новой версии.');const text='Backblaze B2 подключён. '+d.message+' · '+d.bucket+' · сервер: '+d.version;setB2ConnectionStatus('success',text);msg(text);}
 catch(e){const text='Проверка не пройдена: '+(e.name==='AbortError'?'сервер не ответил за 45 секунд. Повторите проверку.':e.message);setB2ConnectionStatus('error',text);msg(text);}
 finally{clearTimeout(timer);b2TestRunning=false;buttons.forEach((b,i)=>{b.disabled=false;b.textContent=labels[i];});}
}
const B2_MAX_FILE_BYTES=25*1024*1024;

function pendingBox(input){return $(input?.id==='requestFileInput'?'requestFilesPendingList':'filesPendingList');}
function showPendingFiles(input,states=[],snapshot=null){
 if(b2Uploading&&input===b2ActiveInput&&!snapshot)return;
 const box=pendingBox(input);if(!box)return;
 const list=snapshot||Array.from(input?.files||[]);
 box.hidden=!list.length;box.replaceChildren();if(!list.length)return;
 const title=document.createElement('b');title.textContent='Файлов: '+list.length;box.append(title);
 list.forEach((f,i)=>{
  const row=document.createElement('div');row.className='file-pending-row';row.dataset.uploadIndex=String(i);
  const top=document.createElement('div');top.className='file-pending-heading';
  const name=document.createElement('span');name.className='file-pending-name';name.textContent=f.name;name.title=f.name;
  const pct=document.createElement('b');pct.className='file-pending-percent';pct.textContent='0%';const indicator=document.createElement('span');indicator.className='file-pending-indicator';indicator.append(gallerySpinner(),pct);top.append(name,indicator);
  const bar=document.createElement('progress');bar.max=100;bar.value=0;bar.setAttribute('aria-label','Загрузка: '+f.name);bar.className='file-upload-progress';
  const sub=document.createElement('small');sub.className='file-pending-status';row.append(top,bar,sub);box.append(row);
  updatePendingFile(input,i,states[i]||{pct:0,state:'waiting',text:'Ожидает загрузки · '+formatFileSize(f.size)});
 });
}
function updatePendingFile(input,index,state){
 const row=pendingBox(input)?.querySelector('[data-upload-index="'+index+'"]');if(!row)return;
 const pct=Math.max(0,Math.min(100,Math.round(Number(state.pct)||0)));
 row.dataset.state=state.state;row.querySelector('progress').value=pct;row.querySelector('.file-pending-percent').textContent=pct+'%';row.querySelector('.file-pending-status').textContent=state.text||'';
}
async function uploadB2XHR(requestId,file,onProgress){
 const preview=await galleryCompress(file).catch(()=>null);
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest(),form=new FormData();form.append('requestId',String(requestId));form.append('file',file,file.name);if(preview)form.append('preview',preview,'preview.jpg');
  xhr.open('POST','/b2-files?action=upload');xhr.setRequestHeader('x-admin-password',pwd());xhr.setRequestHeader('x-crm-branch',crmActiveBranch);xhr.timeout=300000;
  xhr.upload.addEventListener('progress',event=>{if(event.lengthComputable&&event.total)onProgress(Math.min(99,Math.floor(event.loaded/event.total*100)),'Передача файла…');else onProgress(null,'Передача файла…');});
  xhr.upload.addEventListener('load',()=>onProgress(99,'Передано · сохраняем в хранилище…'));
  xhr.onload=()=>{let data;try{data=JSON.parse(xhr.responseText);}catch{reject(Error('Сервер вернул некорректный ответ (HTTP '+xhr.status+')'));return;}
   if(xhr.status>=200&&xhr.status<300&&data.ok){resolve(data);return;}
   reject(Error((data.error||'Ошибка загрузки (HTTP '+xhr.status+')')+(data.stage?' · этап: '+data.stage:'')));
  };
  xhr.onerror=()=>reject(Error('Соединение прервано. Проверьте список файлов перед повторной загрузкой.'));
  xhr.ontimeout=()=>reject(Error('Истекло время ожидания. Проверьте список файлов перед повторной загрузкой.'));
  xhr.onabort=()=>reject(Error('Загрузка прервана'));
  xhr.send(form);
 });
}
function fileUploadScope(input){return input?.id==='requestFileInput'?'request':'files';}
function fileUploadTarget(input){
 return fileUploadScope(input)==='request'?(requestCreateMode?'':String(current?.id||'')):String($('filesRequestSelect')?.value||'');
}
function uploadBatchMatches(input,requestId=fileUploadTarget(input)){
 return Boolean(b2UploadBatch&&b2UploadBatch.input===input&&b2UploadBatch.requestId===String(requestId)&&b2UploadBatch.branch===crmActiveBranch);
}
function fileUploadBlockReason(input){
 if(!fileUploadTarget(input))return fileUploadScope(input)==='request'?'Сначала создайте заявку':'Сначала выберите заявку';
 if(b2Uploading&&(!uploadBatchMatches(input)||!b2UploadBatch.accepting))return 'Дождитесь завершения загрузки';
 return '';
}
function syncFileUploadControls(){
 for(const [scope,id] of [['files','filesUploadInput'],['request','requestFileInput']]){
  const input=$(id),zone=$(scope+'AutoDrop'),pick=$(scope+'PickFiles'),retry=$(scope+'RetryBtn');
  if(!input||!zone||!pick)continue;
  const reason=fileUploadBlockReason(input),active=uploadBatchMatches(input);
  const retryBatch=b2RetryBatches.get(id);
  input.disabled=pick.disabled=Boolean(reason);
  zone.dataset.state=reason?'blocked':active?'uploading':'idle';
  if(reason)zone.classList.remove('is-dragover');
  pick.querySelector('strong').textContent=reason|| (active?'Добавить ещё файлы':'Выбрать файлы');
  pick.querySelector('.crm-upload-caption').textContent=reason?(active?'Обновляем список вложений':b2Uploading?'Другая загрузка ещё продолжается':scope==='request'?'Файлы можно добавить после сохранения':'Загрузка станет доступна после выбора заявки'):active?'Новые файлы добавятся в очередь':'Загрузка начнётся автоматически';
  if(retry){
   retry.hidden=!retryBatch||retryBatch.requestId!==fileUploadTarget(input)||retryBatch.branch!==crmActiveBranch;
   retry.disabled=b2Uploading||Boolean(reason);
   if(!retry.hidden)retry.textContent='Повторить неудачные загрузки ('+retryBatch.files.length+')';
  }
 }
 if($('filesRequestSelect'))$('filesRequestSelect').disabled=b2Uploading;
}
function resetFileUploadSelection(input){
 if(!input||b2UploadBatch?.input===input)return;
 input.value='';b2RetryBatches.delete(input.id);showPendingFiles(input);syncFileUploadControls();
}
function uploadStatusForInput(input,text){
 if(fileUploadScope(input)==='request'){
  if($('requestB2Status'))$('requestB2Status').textContent=text;
 }else setFilesStatus(text);
}
async function startFileUpload(input,selected){
 const files=Array.from(selected||[]);
 if(!files.length)return;
 const reason=fileUploadBlockReason(input);
 if(reason){uploadStatusForInput(input,reason+'.');msg(reason+'.');return;}
 const requestId=fileUploadTarget(input);
 await uploadFiles(requestId,files,input,text=>uploadStatusForInput(input,text));
}
function retryFailedFiles(input){
 const retry=b2RetryBatches.get(input?.id);
 if(!retry||retry.requestId!==fileUploadTarget(input)||retry.branch!==crmActiveBranch||b2Uploading)return;
 // Explicit retry only, because a connection failure can leave an upload's server result uncertain.
 if(retry.uncertain&&!confirm('При обрыве связи файл мог сохраниться. Проверьте список вложений, чтобы избежать дублей. Повторить неудачные загрузки?'))return;
 return startFileUpload(input,retry.files);
}
function isFileDrag(event){
 const dt=event.dataTransfer;return Boolean(dt&&(Array.from(dt.types||[]).some(t=>t==='Files'||t==='application/x-moz-file')||dt.files?.length));
}
function bindAutoUpload(input,zone,pick,retry){
 if(!input||!zone||!pick)return;
 pick.addEventListener('click',()=>{if(!fileUploadBlockReason(input))input.click();});
 input.addEventListener('change',()=>{
  const selected=Array.from(input.files||[]);
  // Reset immediately, so selecting the same file again still dispatches change.
  input.value='';
  if(selected.length)void startFileUpload(input,selected);
 });
 retry?.addEventListener('click',()=>void retryFailedFiles(input));
 zone.addEventListener('dragover',event=>{
  if(!isFileDrag(event))return;
  event.preventDefault();
  const blocked=Boolean(fileUploadBlockReason(input));
  if(event.dataTransfer)event.dataTransfer.dropEffect=blocked?'none':'copy';
  zone.classList.toggle('is-dragover',!blocked);
 });
 zone.addEventListener('dragleave',event=>{if(!event.relatedTarget||!zone.contains(event.relatedTarget))zone.classList.remove('is-dragover');});
 zone.addEventListener('drop',event=>{
  if(!isFileDrag(event))return;
  event.preventDefault();event.stopPropagation();zone.classList.remove('is-dragover');
  if(event.dataTransfer?.files?.length)void startFileUpload(input,event.dataTransfer.files);
 });
}
async function uploadFilesB2(requestId,fileList,input,statusFn=setFilesStatus){
 const incoming=Array.from(fileList||[]);
 if(!incoming.length)return statusFn('Выберите файлы для загрузки');
 if(!input||!requestId||String(requestId)!==fileUploadTarget(input))return statusFn('Выберите заявку для привязки файлов.');
 const waiting=f=>({pct:0,state:'waiting',text:'Ожидает загрузки · '+formatFileSize(f.size)});
 if(b2Uploading){
  if(!uploadBatchMatches(input,requestId)||!b2UploadBatch.accepting)return statusFn('Дождитесь окончания предыдущей загрузки');
  // One serial queue for a single request; never run simultaneous B2 mutations from this browser.
  b2UploadBatch.files.push(...incoming);
  b2UploadBatch.states.push(...incoming.map(waiting));
  showPendingFiles(input,b2UploadBatch.states,b2UploadBatch.files);
  statusFn('Добавлено в очередь: '+incoming.length+' · всего файлов: '+b2UploadBatch.files.length);
  return;
 }
 const batch={input,requestId:String(requestId),branch:crmActiveBranch,files:incoming,states:incoming.map(waiting),accepting:true};
 b2UploadBatch=batch;b2Uploading=true;b2ActiveInput=input;b2RetryBatches.delete(input.id);
 const {files,states}=batch;
 let count=0,failure='',uncertain=false;const failed=[];
 syncFileUploadControls();showPendingFiles(input,states,files);
 const set=(i,state,pct,message)=>{states[i]={pct:pct==null?states[i].pct:Math.max(states[i].pct,pct),state,text:message};updatePendingFile(input,i,states[i]);};
 try{
  for(let i=0;i<files.length;i++){
   const file=files[i];
   try{
    if(!file.size||file.size>B2_MAX_FILE_BYTES)throw Error('Размер файла должен быть от 1 байта до 25 МиБ');
    if(!window.CRMFileViewer||!Object.hasOwn(window.CRMFileViewer.formats,window.CRMFileViewer.ext(file.name)))throw Error('Формат файла не поддерживается');
    set(i,'uploading',0,'Начинаем загрузку…');statusFn('Загрузка: '+(i+1)+' из '+files.length+' — '+file.name);
    const result=await uploadB2XHR(requestId,file,(pct,message)=>set(i,'uploading',pct,message));
    count++;set(i,'done',100,'Загружен и прикреплён к заявке');
    if(result.file){try{filesCache=mergeFilesUnique([normalizeFileMeta(result.file,requestId),...filesCache]);renderFiles();if(current&&String(current.id)===String(requestId))renderRequestFiles(requestId);}catch(err){console.warn('Файл сохранён, но обновление списка отложено',err);}}
   }catch(e){failed.push(file);if(/соединение|время ожидания|прервана|некорректный ответ/i.test(e.message))uncertain=true;set(i,'error',null,'Ошибка: '+e.message);if(!failure)failure=e.message;}
  }
 }finally{
  batch.accepting=false;syncFileUploadControls();
  statusFn('Обновляем список вложений…');
  try{await reloadRecordsFromSupabase();if(current&&String(current.id)===String(requestId))current=records.find(r=>String(r.id)===String(current.id))||current;await loadFiles(true);renderAll();}
  catch(e){failure+=(failure?' · ':'')+'Не удалось обновить список: '+e.message;}
  input.value='';
  if(failed.length)b2RetryBatches.set(input.id,{requestId:batch.requestId,branch:batch.branch,files:failed,uncertain});
  b2Uploading=false;b2ActiveInput=null;b2UploadBatch=null;
  // Retain results and progress for every file, including those added while uploading.
  showPendingFiles(input,states,files);syncFileUploadControls();
  const notice='Загружено: '+count+' из '+files.length+(failed.length?' · Ошибок: '+failed.length:'')+(failure?' · '+failure:'');
  statusFn(notice);msg(notice);
 }
}
let b2PreviewUrl='',b2PreviewSeq=0,b2PreviewController=null,b2PreviewUrls=[],b2PreviewCleanup=[];
function releaseB2Preview(){
 b2PreviewSeq++;b2PreviewController?.abort();b2PreviewController=null;
 for(const fn of b2PreviewCleanup.splice(0).reverse()){try{fn();}catch{}}
 for(const url of b2PreviewUrls.splice(0))URL.revokeObjectURL(url);
 b2PreviewUrl='';
}
async function previewB2(file){
 const dialog=$('filePreviewDialog'),content=$('filePreviewContent'),open=$('filePreviewOpenLink'),download=$('filePreviewDownloadLink');
 if(!dialog||!content)return msg('Предпросмотр недоступен');
 releaseB2Preview();const seq=b2PreviewSeq;const controller=new AbortController();b2PreviewController=controller;
 $('filePreviewTitle').textContent=file.originalName||file.name;
 $('filePreviewMeta').textContent='Backblaze B2 · '+formatFileSize(file.size);
 content.classList.add('fv-mode');content.textContent='Загружаю файл…';for(const a of [open,download]){if(a){a.removeAttribute('href');a.style.display='none';}}
 if(!dialog.open)dialog.showModal();
 const active=()=>seq===b2PreviewSeq&&dialog.open;
 const ctx={active,url(blob){if(!active())throw Error('Просмотр закрыт');const url=URL.createObjectURL(blob);b2PreviewUrls.push(url);return url;},cleanup(fn){if(active())b2PreviewCleanup.push(fn);else fn();}};
 try{
  const blob=await b2Api('read',{signal:controller.signal},{requestId:file.requestId,key:file.key});
  if(!active())return;
  // Always download the original as a non-executable blob, never navigate to user-controlled HTML/SVG.
  b2PreviewUrl=ctx.url(new Blob([blob],{type:'application/octet-stream'}));
  if(download){download.href=b2PreviewUrl;download.download=file.originalName||file.name;download.style.display='';}
  const view=document.createElement('div');view.className='fv-view';content.replaceChildren(view);
  if(!window.CRMFileViewer)throw Error('Просмотрщик не загрузился. Обновите CRM.');
  await window.CRMFileViewer.render(blob,file.originalName||file.name,view,ctx);
  const photo=view.querySelector("img.fv-image");if(active()&&photo)ctx.cleanup(attachSinglePhotoViewport(photo,view));
 }catch(e){if(active()){content.textContent='Не удалось показать файл: '+e.message+(b2PreviewUrl?' · Скачайте оригинал.':'');}}
}
async function downloadB2(file){
 try{msg('Загружаю '+file.originalName+'...');const blob=await b2Api('read',{},{requestId:file.requestId,key:file.key});const url=URL.createObjectURL(new Blob([blob],{type:"application/octet-stream"}));const a=document.createElement('a');a.href=url;a.download=file.originalName||file.name||'file';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
 catch(e){msg(e.message);}
}
async function deleteB2(file){
 if(!confirm('Удалить файл из Backblaze B2 без возможности восстановления?'))return;
 try{await b2Api('delete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requestId:file.requestId,key:file.key})});await reloadRecordsFromSupabase();if(current)current=records.find(r=>String(r.id)===String(current.id))||current;await loadFiles(true);renderAll();msg('Файл удалён');}
 catch(e){msg('Ошибка удаления: '+e.message);}
}

function initFileServiceEvents() {
  const refreshBtn=$("filesRefreshBtn"),testBtn=$("googleDriveTestBtn"),testBtnSettings=$("googleDriveTestBtnSettings");
  const requestFilesRefreshBtn=$("requestFilesRefreshBtn");
  if(refreshBtn)refreshBtn.addEventListener("click",()=>load());
  if(testBtn)testBtn.addEventListener("click",testB2Storage);
  if(testBtnSettings)testBtnSettings.addEventListener("click",testB2Storage);
  $("filePreviewDialog")?.addEventListener("close",()=>{releaseB2Preview();});
  if (requestFilesRefreshBtn) requestFilesRefreshBtn.addEventListener("click", async () => {requestFilesRefreshBtn.disabled=true;try{await reloadRecordsFromSupabase();if(current)current=records.find(r=>String(r.id)===String(current.id))||current;await loadFiles(false);if(current)renderRequestFiles(current.id);}catch(e){if($("requestB2Status"))$("requestB2Status").textContent="Ошибка обновления: "+e.message;}finally{requestFilesRefreshBtn.disabled=false;}});
  bindAutoUpload($("filesUploadInput"),$("filesAutoDrop"),$("filesPickFiles"),$("filesRetryBtn"));
  bindAutoUpload($("requestFileInput"),$("requestAutoDrop"),$("requestPickFiles"),$("requestRetryBtn"));
  $("filesRequestSelect")?.addEventListener("change",()=>{resetFileUploadSelection($("filesUploadInput"));setFilesStatus("");syncFileUploadControls();});
  // Dropping files outside the marked areas must not navigate away from the CRM.
  document.addEventListener("dragover",event=>{if(isFileDrag(event))event.preventDefault();});
  document.addEventListener("drop",event=>{if(isFileDrag(event))event.preventDefault();});
  syncFileUploadControls();
}
async function loadFiles(silent = false) {
  filesCache = parseFilesFromRecords(records);
  try {
    const response = await crmFetch('/booking-files?mode=all', {
      cache: 'no-store', headers: {'x-admin-password': pwd()}
    });
    const data=await response.json();
    if(response.ok&&data.ok&&Array.isArray(data.files)){
      const onlineFiles=data.files.map(f=>normalizeFileMeta({
        id:f.external_id||f.id,key:'drive:'+(f.external_id||f.id),
        name:f.name,originalName:f.name,url:f.url,downloadUrl:f.url,
        size:f.size_bytes,contentType:f.mime_type,uploadedAt:f.created_at,
        requestId:f.zayavka_id,fileType:fileTypeByMime(f.mime_type,f.name)
      },f.zayavka_id));
      filesCache=mergeFilesUnique([...filesCache,...onlineFiles]);
    }
  } catch(error) { console.warn('Не удалось загрузить вложения онлайн-записей',error.message); }
  renderFiles();
  if (current) renderRequestFiles(current.id);
  if (!silent) setFilesStatus(`Файлов в заявках: ${filesCache.length}`);
}
function setFilesStatus(text) {
  const el = $("filesStatus");
  if (el) el.textContent = text || "";
}

function openGoogleDriveTest() {testB2Storage();}
function renderFilesRequestSelect() {
  const select = $("filesRequestSelect");
  if (!select) return;
  const currentValue = select.value;
  select.innerHTML = '<option value="">'+(records.length?'Выберите заявку':'Нет заявок')+'</option>'+records.slice().sort(sortByDateDesc).map((r) => {
    const f = r.fields || {};
    const label = `${requestDisplayNumber(r)} — ${f["Имя клиента"] || "без имени"} — ${f["Адрес"] || f["Авто"] || f["Услуга"] || "без адреса"}`;
    return `<option value="${e(r.id)}">${e(label)}</option>`;
  }).join("");
  if(currentValue&&[...select.options].some(o=>o.value===currentValue))select.value=currentValue;
  else if(currentValue)resetFileUploadSelection($("filesUploadInput"));
  syncFileUploadControls();
}
function getLocalFilesFallback() {
  try { return JSON.parse(localStorage.getItem(storage.filesFallback) || "{}"); } catch (_) { return {}; }
}
function setLocalFilesFallback(requestId, files) {
  const all = getLocalFilesFallback();
  all[String(requestId)] = files || [];
  localStorage.setItem(storage.filesFallback, JSON.stringify(all));
}
function mergeFilesUnique(files) {
  const out = [];
  const seen = new Set();
  for (const file of files || []) {
    const key = String(file.key || file.id || file.fileId || file.url || file.downloadUrl || file.originalName || Math.random());
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(file);
  }
  return out;
}
function parseRecordFiles(record) {
  const f = record?.fields || {};
  const raw = f["Файлы"] || f["Файл"] || f["Вложения"] || f["Google Drive"] || "";
  let list = [];
  if (raw) {
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) list = parsed;
      else if (parsed && typeof parsed === "object") list = [parsed];
    } catch (_) {
      list = String(raw).split(/\n+/).map((line) => ({ originalName: line.trim(), url: line.trim() })).filter((x) => x.originalName);
    }
  }
  const local = (getLocalFilesFallback()[String(record?.id)] || []).filter(f=>f.provider!=='b2');
  return mergeFilesUnique([...list, ...local]).map((file) => normalizeFileMeta(file, record.id, f));
}
function parseFilesFromRecords(sourceRecords) {
  return (sourceRecords || []).flatMap((record) => parseRecordFiles(record)).sort((a, b) => String(b.uploadedAt || "").localeCompare(String(a.uploadedAt || "")));
}
function normalizeFileMeta(file, requestId, fields = {}) {
  const id = file.id || file.fileId || String(file.key || "").replace(/^drive:/, "");
  const key = file.key || (id ? `drive:${id}` : `${requestId}-${file.originalName || file.name || Date.now()}`);
  return {
    ...file,
    id,
    key,
    requestId: String(file.requestId || requestId || ""),
    originalName: file.originalName || file.name || "Файл",
    name: file.name || file.originalName || "Файл",
    contentType: file.contentType || file.mimeType || "",
    fileType: file.fileType || fileTypeByMime(file.contentType || file.mimeType || "", file.originalName || file.name || ""),
    size: Number(file.size || 0),
    uploadedAt: file.uploadedAt || "",
    client: file.client || fields["Имя клиента"] || "",
    phone: file.phone || fields["Телефон"] || "",
    address: file.address || fields["Адрес"] || "",
    service: file.service || fields["Услуга"] || "",
    status: file.status || fields["Статус"] || "",
    url: file.url || file.webViewLink || "",
    downloadUrl: file.downloadUrl || file.webContentLink || file.url || file.webViewLink || ""
  };
}
function groupFilesByRequest(files) {
  return (files || []).reduce((acc, file) => {
    const id = String(file.requestId || "");
    if (!id) return acc;
    (acc[id] ||= []).push(file);
    return acc;
  }, {});
}
function fileTypeByMime(mime, name) {
  const m = String(mime || "").toLowerCase();
  const n = String(name || "").toLowerCase();
  if (m.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|heic)$/i.test(n)) return "фото";
  if (m.startsWith("video/") || /\.(mp4|mov|avi|mkv|webm|m4v|mpg|mpeg|wmv|ogv|3gp)$/i.test(n)) return "видео";
  if (m.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|flac|opus)$/i.test(n)) return "аудио";
  if (m.includes("pdf") || /\.pdf$/i.test(n)) return "pdf";
  return "документ";
}
function fileMatchesType(file, type) {
  const t = norm(type);
  const hay = norm([file.fileType, file.contentType, file.originalName, file.name].join(" "));
  if (t === "фото") return hay.includes("фото") || hay.includes("image") || /\.(jpg|jpeg|png|webp|gif|heic)$/i.test(file.originalName || "");
  if (t === "видео") return hay.includes("видео") || hay.includes("video") || /\.(mp4|mov|avi|mkv|webm)$/i.test(file.originalName || "");
  if (t === "pdf") return hay.includes("pdf") || /\.pdf$/i.test(file.originalName || "");
  return hay.includes(t);
}
function sortFileList(files){return [...files].sort((a,b)=>String(b.uploadedAt||"").localeCompare(String(a.uploadedAt||""))||String(a.originalName||a.name||"").localeCompare(String(b.originalName||b.name||""),"ru"));}
function fileListHtml(files){
 return '<div class="crm-file-list" role="list">'+sortFileList(files).map(fileMiniHtml).join('')+'</div>';
}
function fileMiniHtml(file) {
 const name=file.originalName||file.name||"Файл",ext=(String(name).split(".").length>1?String(name).split(".").pop().slice(0,6).toUpperCase():fileIcon(file))||"FILE";
 const storageLabel=file.provider==="b2"?"Backblaze B2":file.url||file.downloadUrl?"Google Drive / ссылка":"Вложение";
 const deleteButton=canDeleteRecords()?`<button type="button" class="crm-file-delete" data-file-delete="${e(file.key)}" data-delete-only="1">Удалить</button>`:"";
 return `<div class="file-chip crm-file-row" role="listitem"><div class="crm-file-main"><span class="crm-file-type-icon" aria-hidden="true">${e(ext)}</span><div class="crm-file-name-wrap"><button type="button" class="crm-file-name" data-file-preview="${e(file.key)}" title="${e(name)}">${e(name)}</button><div class="crm-file-info"><span>${e(file.fileType||"Файл")}</span><span>${file.size?formatFileSize(file.size):"Размер не указан"}</span><span>${e(formatDateTime(file.uploadedAt)||"Дата не указана")}</span><span>${e(storageLabel)}</span></div></div></div><div class="crm-file-actions"><button type="button" class="crm-file-view" data-file-preview="${e(file.key)}">Посмотреть</button><button type="button" data-file-download="${e(file.key)}">Скачать</button>${deleteButton}</div></div>`;
}
function renderRequestFiles(requestId) {
  const box = $("requestFilesBox");
  if (!box) return;
  const record = records.find((r) => String(r.id) === String(requestId)) || current;
  const fromRecord = record ? parseRecordFiles(record) : [];
  const fromCache = filesCache.filter((file) => String(file.requestId) === String(requestId));
  const files = sortFileList(mergeFilesUnique([...fromRecord, ...fromCache]));
  box.innerHTML = files.length
    ? `<div class="files-list-head"><b>Загружено файлов: ${files.length}</b><span>${formatFileSize(files.reduce((sum,f)=>sum+(Number(f.size)||0),0))}</span></div>${fileListHtml(files)}`
    : '<p class="muted-text">К этой заявке файлы пока не загружены.</p>';
  bindActionButtons();
  renderGallery(box,files);
}
async function uploadFiles(requestId, fileList, input, statusFn = setFilesStatus) {
  return uploadFilesB2(requestId,fileList,input,statusFn);
}
async function uploadFilesLegacyDrive(requestId, fileList, input, statusFn = setFilesStatus) {
  const files = [...(fileList || [])];
  if (!files.length) return statusFn("Выберите файлы для загрузки");
  const record = records.find((r) => String(r.id) === String(requestId));
  if (!record) return statusFn("Заявка не найдена. Обновите список заявок.");
  const f = record.fields || {};
  const form = new FormData();
  form.append("requestId", String(requestId));
  form.append("client", f["Имя клиента"] || "");
  form.append("phone", f["Телефон"] || "");
  form.append("address", f["Адрес"] || "");
  form.append("service", f["Услуга"] || "");
  form.append("status", f["Статус"] || "");
  files.forEach((file) => form.append("files", file, file.name));
  statusFn(`Загружаю в Google Drive: ${files.length}...`);
  try {
    const response = await crmFetch("/upload-file", { method: "POST", headers: { "x-admin-password": pwd() }, body: form });
    const data = await response.json().catch(() => ({ ok: false, error: "Cloudflare Function вернула не JSON" }));
    if (!response.ok || !data.uploaded?.length) {
      const details = [data.hint, data.details?.hint, data.details?.rawSnippet].filter(Boolean).join(" | ");
      throw new Error((data.error || "Ошибка загрузки") + (details ? " — " + details : ""));
    }
    const uploaded = data.uploaded.map((file) => normalizeFileMeta(file, requestId, f));
    const merged = mergeFilesUnique([...parseRecordFiles(record), ...uploaded]);
    setLocalFilesFallback(requestId, merged);
    const filesJson = JSON.stringify(merged);
    let history = getHistoryForRecord(record);
    history = addHistory(record, "Загрузка файлов в Google Drive", uploaded.map((x) => x.originalName).join(", "), history);
    const updateFields = { "Файлы": filesJson, "История изменений": JSON.stringify(history) };
    try {
      await updateRecord(requestId, updateFields, "Файлы загружены");
    } catch (saveError) {
      statusFn("Файл загружен в Google Drive, но список не сохранился в Supabase: " + saveError.message + ". Проверьте, что в таблице заявок есть поле Файлы типа Long text.");
    }
    record.fields = { ...(record.fields || {}), ...updateFields };
    if (current && String(current.id) === String(requestId)) current.fields = { ...(current.fields || {}), ...updateFields };
    filesCache = parseFilesFromRecords(records);
    renderFiles();
    renderRequestFiles(requestId);
    if (input) input.value = "";
    const googleText = await syncGoogleCalendarFilesForRecord(record, merged, statusFn);
    await load();
    const refreshed = records.find((r) => String(r.id) === String(requestId));
    if (refreshed && current && String(current.id) === String(requestId)) current = refreshed;
    filesCache = parseFilesFromRecords(records);
    renderFiles();
    renderRequestFiles(requestId);
    statusFn(`Загружено файлов: ${uploaded.length}.${googleText ? " " + googleText : ""}`);
  } catch (error) {
    statusFn("Ошибка загрузки: " + error.message);
  }
}

async function syncGoogleCalendarFilesForRecord(record, files = null, statusFn = null) {
  if (!record) return "";
  const f = record.fields || {};
  if (!f["Дата записи"] || !f["Время записи"]) {
    return "В Google Календарь не отправлено: нет даты или времени записи.";
  }
  const list = files || parseRecordFiles(record);
  const fields = { ...f, "Файлы": JSON.stringify(list) };
  const eventId = f["Google Calendar Event ID"] || "";
  try {
    if (statusFn) statusFn("Обновляю Google Календарь и ссылки на файлы...");
    const res = await crmFetch("/calendar-create", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd() },
      body: JSON.stringify({ action: eventId ? "upsert" : "create", eventId, fields, recordId: record.id, source: "files" })
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Функция календаря вернула не JSON" }));
    if (!res.ok || !data.ok) throw new Error(data.error || data.appsScript?.error || "ошибка календаря");
    const updateFields = {
      "Google Calendar Event ID": data.eventId || eventId || "",
      "Ссылка на событие": data.htmlLink || f["Ссылка на событие"] || "",
      "Источник": "Файлы → Google Календарь"
    };
    let history = getHistoryForRecord(record);
    const att = data.attachmentResult;
    const attText = att?.ok ? `, вложений: ${att.count || list.length}` : ", ссылки добавлены в описание";
    history = addHistory(record, "Файлы в Google Календаре", `${list.length} файл(ов)${attText}`, history);
    updateFields["История изменений"] = JSON.stringify(history);
    await updateRecord(record.id, updateFields, "Google Календарь обновлён");
    record.fields = { ...(record.fields || {}), ...updateFields };
    if (current && String(current.id) === String(record.id)) {
      current.fields = { ...(current.fields || {}), ...updateFields };
      renderRequestGoogleCalendar(current);
      renderRequestHistory(current);
    }
    if (data.attachmentResult?.ok) return "Файлы добавлены в событие Google Календаря.";
    return "Ссылки на файлы добавлены в описание события Google Календаря.";
  } catch (error) {
    return "Google Календарь не обновился: " + error.message;
  }
}

function fileIcon(file) {
  const type = String(file.fileType || "").toLowerCase();
  if (type.includes("pdf")) return "PDF";
  if (type.includes("видео")) return "▶";
  if (type.includes("фото")) return "IMG";
  return "DOC";
}
function getDriveFileId(file) {
  return String(file.id || file.fileId || String(file.key || "").replace(/^drive:/, "") || "").trim();
}
function fileDrivePreviewUrl(file) {
  const id = getDriveFileId(file);
  if (file.previewUrl) return file.previewUrl;
  if (id) return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
  return file.url || file.webViewLink || file.downloadUrl || "";
}
function fileOpenUrl(file) {
  return file.url || file.webViewLink || fileDrivePreviewUrl(file) || file.downloadUrl || "";
}
function fileDownloadUrl(file) {
  const id = getDriveFileId(file);
  return file.downloadUrl || (id ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}` : fileOpenUrl(file));
}
function openFileInDrive(key) {
  const file = filesCache.find((x) => x.key === key);
  if(file?.provider==='b2')return previewB2(file);
  if (!file) return msg("Файл не найден. Обновите страницу.");
  const url = fileOpenUrl(file);
  if (!url) return msg("У файла нет ссылки Google Drive");
  window.open(url, "_blank", "noopener");
}
function openFilePreview(key) {
  const file = filesCache.find((x) => x.key === key);
  if(file?.provider==='b2'&&galleryIsPhoto(file))return galleryOpen(file);
  if(file?.provider==='b2')return previewB2(file);
  releaseB2Preview();
  if (!file) return msg("Файл не найден. Обновите страницу.");
  const dialog = $("filePreviewDialog");
  const title = $("filePreviewTitle");
  const meta = $("filePreviewMeta");
  const content = $("filePreviewContent");
  const openLink = $("filePreviewOpenLink");
  const downloadLink = $("filePreviewDownloadLink");
  if (!dialog || !title || !content) return openFileInDrive(key);
  content.classList.remove("fv-mode");

  title.textContent = file.originalName || file.name || "Просмотр файла";
  meta.innerHTML = `Заявка: <b>${e(requestDisplayNumber(file.requestId) || file.requestId || "—")}</b> · Клиент: <b>${e(file.client || "—")}</b> · Тип: <b>${e(file.fileType || "файл")}</b> · Размер: <b>${formatFileSize(file.size)}</b><br>Адрес: ${e(file.address || "—")}`;

  const validPreviewUrl = value => { try { const u=new URL(value);return u.protocol==="https:"?u.href:""; } catch {return "";} };
  const previewUrl = validPreviewUrl(fileDrivePreviewUrl(file));
  const downloadUrl = validPreviewUrl(fileDownloadUrl(file));
  const openUrl = validPreviewUrl(fileOpenUrl(file));
  if (openLink) {openLink.href = openUrl || previewUrl || "#";openLink.style.display="";openLink.textContent="Открыть в Google Drive";}
  if (downloadLink) {downloadLink.href = downloadUrl || openUrl || previewUrl || "#";downloadLink.style.display="";downloadLink.removeAttribute("download");}

  if (fileMatchesType(file, "фото")) {
    content.innerHTML = `<img src="${e(downloadUrl || openUrl || previewUrl)}" alt="${e(file.originalName || "Файл")}">`;
  } else if (fileMatchesType(file, "видео")) {
    if (getDriveFileId(file)) content.innerHTML = `<iframe class="file-preview-frame" src="${e(previewUrl)}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    else content.innerHTML = `<video class="file-preview-video" controls src="${e(downloadUrl || openUrl)}"></video>`;
  } else if (fileMatchesType(file, "pdf") || getDriveFileId(file)) {
    content.innerHTML = `<iframe class="file-preview-frame" src="${e(previewUrl)}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  } else {
    content.innerHTML = `<div class="file-preview-empty">Предпросмотр для этого типа файла может быть недоступен.<br><br><a class="dialog-link-button" href="${e(openUrl || downloadUrl)}" target="_blank" rel="noopener">Открыть файл</a></div>`;
  }

  if(!dialog.open)dialog.showModal();
  const photo=content.querySelector(":scope > img");if(photo)b2PreviewCleanup.push(attachSinglePhotoViewport(photo,content));
}

async function downloadAdminFile(key) {
  const file = filesCache.find((x) => x.key === key);
  if(file?.provider==='b2')return downloadB2(file);
  if (!file) return msg("Файл не найден в заявках. Обновите страницу.");
  const url = fileDownloadUrl(file);
  if (!url) return msg("У файла нет ссылки Google Drive");
  window.open(url, "_blank", "noopener");
}
async function deleteAdminFile(key) {
  const file = filesCache.find((x) => x.key === key);
  if(file?.provider==='b2')return deleteB2(file);
  if (!file) return msg("Файл не найден в заявках. Обновите страницу.");
  if (!confirm("Удалить файл из Google Drive и убрать его из заявки?")) return;
  try {
    const response = await crmFetch("/delete-file", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ fileId: file.id, key: file.key }) });
    const data = await response.json().catch(() => ({ ok: false, error: "Cloudflare Function вернула не JSON" }));
    if (!response.ok || !data.ok) {
      const details = [data.hint, data.details?.hint, data.details?.rawSnippet].filter(Boolean).join(" | ");
      throw new Error((data.error || "Не удалось удалить файл") + (details ? " — " + details : ""));
    }
    const record = records.find((r) => String(r.id) === String(file.requestId));
    if (record) {
      const kept = parseRecordFiles(record).filter((x) => x.key !== key);
      setLocalFilesFallback(record.id, kept);
      const filesJson = JSON.stringify(kept);
      let history = getHistoryForRecord(record);
      history = addHistory(record, "Удаление файла", file.originalName || file.name || "Файл", history);
      const updateFields = { "Файлы": filesJson, "История изменений": JSON.stringify(history) };
      await updateRecord(record.id, updateFields, "Файл удалён");
      record.fields = { ...(record.fields || {}), ...updateFields };
      if (current && String(current.id) === String(record.id)) current.fields = { ...(current.fields || {}), ...updateFields };
      await syncGoogleCalendarFilesForRecord(record, kept);
    }
    await load();
  } catch (error) { msg(error.message); }
}
function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return "0 Б";
  if (n < 1024) return n + " Б";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1).replace(".", ",") + " КБ";
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1).replace(".", ",") + " МБ";
  return (n / 1024 / 1024 / 1024).toFixed(1).replace(".", ",") + " ГБ";
}
function formatDateTime(value) {
  if (!value) return "";
  try { return new Intl.DateTimeFormat("ru-RU", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Yekaterinburg" }).format(new Date(value)); } catch (_) { return value; }
}


// ===== Уведомления v19 =====

function initNotifications() {
  if (els.notifyTemplate) els.notifyTemplate.addEventListener("change", updateRequestNotificationEditor);
  if (els.notifyChannel) els.notifyChannel.addEventListener("change", updateRequestNotificationEditor);
  if (els.sendNotifyBtn) els.sendNotifyBtn.addEventListener("click", () => sendCurrentRequestNotification());
  if (els.copyNotifyBtn) els.copyNotifyBtn.addEventListener("click", () => copyTextFrom(els.notifyMessage, els.requestNotifyStatus));
  if (els.notificationCheckBtn) els.notificationCheckBtn.addEventListener("click", checkNotificationsConnection);
  if (els.smsBalanceBtn) els.smsBalanceBtn.addEventListener("click", checkSigmaBalance);
  if (els.sendTestNotifyBtn) els.sendTestNotifyBtn.addEventListener("click", sendTestNotification);
  if (els.copyTestNotifyBtn) els.copyTestNotifyBtn.addEventListener("click", () => copyTextFrom(els.testNotifyMessage, els.notificationStatus));
  initSmsQueue();
  renderNotificationTemplates();
  renderNotificationLog();
}

function renderNotificationTemplates() {
  if (!els.notificationTemplatesList) return;
  els.notificationTemplatesList.innerHTML = Object.entries(NOTIFICATION_TEMPLATES).filter(([key]) => key !== "custom").map(([key, tpl]) => `<button class="template-chip" type="button" data-template-pick="${e(key)}"><b>${e(tpl.title)}</b><p>${e(tpl.text)}</p></button>`).join("");
  els.notificationTemplatesList.querySelectorAll("[data-template-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setSection("requests");
      msg("Шаблон выбран: " + (NOTIFICATION_TEMPLATES[btn.dataset.templatePick]?.title || ""));
    });
  });
}

function updateRequestNotificationEditor() {
  if (!current || !els.notifyTemplate || !els.notifyMessage) return;
  const key = els.notifyTemplate.value || "reschedule";
  const tpl = NOTIFICATION_TEMPLATES[key] || NOTIFICATION_TEMPLATES.reschedule;
  if (key !== "custom" || !els.notifyMessage.value.trim()) {
    els.notifyMessage.value = fillNotificationTemplate(tpl.text, current);
  }
  if (els.requestNotifyStatus) els.requestNotifyStatus.textContent = "";
}

function fillNotificationTemplate(template, record) {
  const f = (record && record.fields) || {};
  const values = {
    id: record?.id || "",
    client: f["Имя клиента"] || "клиент",
    company: f["Компания"] || "",
    phone: f["Телефон"] || "",
    service: f["Услуга"] || "услуга",
    date: formatRuDate(f["Дата записи"] || ""),
    time: f["Время записи"] || "",
    address: f["Адрес"] || "адрес уточняется",
    m2: f["Итоговый м2"] || f["м2"] || ""
  };
  return String(template || "").replace(/\{(id|client|company|phone|service|date|time|address|m2)\}/g, (_, key) => values[key] || "").replace(/\s+/g, " ").trim();
}

function formatRuDate(value) {
  if (!value) return "";
  try {
    const raw = String(value).trim();
    const mRu = raw.match(/^(\d{2})\.(\d{2})(?:\.\d{4})?/);
    if (mRu) return `${mRu[1]}.${mRu[2]}`;
    const [y, m, d] = raw.slice(0, 10).split("-").map(Number);
    if (!y || !m || !d) return raw;
    return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
  } catch (_) { return value; }
}

async function sendCurrentRequestNotification() {
  if (!current) return;
  clearFormError("request");
  setRequestCreateModeUI(false);
  const f = current.fields || {};
  const channel = els.notifyChannel?.value || "sms";
  const messageText = els.notifyMessage?.value.trim() || "";
  const to = channel === "sms" ? (f["Телефон"] || "") : "";
  if (!messageText) return setNotificationStatus(els.requestNotifyStatus, "Введите текст уведомления", false);
  if (channel === "sms" && !to) return setNotificationStatus(els.requestNotifyStatus, "В заявке нет телефона клиента", false);
  setNotificationStatus(els.requestNotifyStatus, "Отправляю...", true);
  const result = await sendNotificationApi({ channel, to, message: messageText, recordId: current.id, client: f["Имя клиента"] || "" });
  if (result.ok) {
    const successText = smsSendSuccessText(result);
    setNotificationStatus(els.requestNotifyStatus, successText, true);
    saveNotificationLog({ channel, to: to || "Telegram администратор", message: messageText, status: successText });
    let history = getHistoryForRecord(current);
    history = addHistory(current, "Уведомление", `${channel.toUpperCase()}: ${successText} · ${messageText}`, history);
    await updateRecord(current.id, { "История изменений": JSON.stringify(history) }, "Уведомление отправлено и записано в историю").catch(() => null);
    if (result.smsId && els.sigmaStatusId) els.sigmaStatusId.value = result.smsId;
    await loadSmsQueue(true);
    await load();
  } else {
    const err = result.error || result.result?.status_text || "Ошибка отправки";
    setNotificationStatus(els.requestNotifyStatus, err, false);
    saveNotificationLog({ channel, to, message: messageText, status: "Ошибка: " + err });
  }
}

function smsSendSuccessText(result) {
  if (result.provider !== "sigma") return "Уведомление отправлено";
  const parts = ["SIGMA принял сообщение"];
  if (result.smsId) parts.push(`ID: ${result.smsId}`);
  if (result.cost !== undefined && result.cost !== "") parts.push(`стоимость: ${result.cost} ₽`);
  if (result.balance !== undefined && result.balance !== "") parts.push(`баланс: ${result.balance} ₽`);
  if (result.statusText) parts.push(result.statusText);
  if (result.testMode) parts.push("ВНИМАНИЕ: тестовый режим, SMS реально не уйдёт");
  return parts.join(" · ");
}

async function checkSigmaBalance() {
  const target = els.smsBalanceText || els.notificationStatus;
  setNotificationStatus(target, "Проверяю баланс SIGMA...", true);
  try {
    const response = await crmFetch("/sms-balance", { headers: { "x-admin-password": pwd(), "Cache-Control": "no-cache" } });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция баланса вернула не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка проверки баланса");
    setNotificationStatus(target, `Баланс SIGMA: ${data.balance} ₽`, true);
  } catch (error) {
    setNotificationStatus(target, error.message, false);
  }
}

async function sendTestNotification() {
  const channel = els.testNotifyChannel?.value || "sms";
  const to = els.testNotifyTo?.value || "";
  const messageText = els.testNotifyMessage?.value.trim() || "";
  if (!messageText) return setNotificationStatus(els.notificationStatus, "Введите текст тестового сообщения", false);
  if (channel === "sms" && !String(to).replace(/\D/g, "")) return setNotificationStatus(els.notificationStatus, "Введите телефон клиента", false);
  setNotificationStatus(els.notificationStatus, "Отправляю тест...", true);
  const result = await sendNotificationApi({ channel, to, message: messageText, recordId: "TEST", client: "Тестовая отправка", type: "Тестовая SMS" });
  if (result.ok) {
    const successText = smsSendSuccessText(result);
    setNotificationStatus(els.notificationStatus, "Тест: " + successText, true);
    saveNotificationLog({ channel, to: to || "Telegram администратор", message: messageText, status: successText });
    if (result.smsId && els.sigmaStatusId) els.sigmaStatusId.value = result.smsId;
    await loadSmsQueue(true);
  } else {
    const err = result.error || "Ошибка отправки";
    setNotificationStatus(els.notificationStatus, err, false);
    saveNotificationLog({ channel, to, message: messageText, status: "Ошибка: " + err });
    await loadSmsQueue(true);
  }
}

async function checkNotificationsConnection() {
  setNotificationStatus(els.notificationStatus, "Проверяю подключение...", true);
  try {
    const response = await crmFetch("/send-notification", { headers: { "x-admin-password": pwd() } });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция вернула не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка проверки");
    if (els.notificationSmsStatus) { els.notificationSmsStatus.textContent = data.sms ? "готово" : "нет API-ключа"; els.notificationSmsStatus.className = "pill-status " + (data.sms ? "ok" : "bad"); }
    if (els.notificationTelegramStatus) { els.notificationTelegramStatus.textContent = data.telegram ? "готово" : "нет токена/chat_id"; els.notificationTelegramStatus.className = "pill-status " + (data.telegram ? "ok" : "bad"); }
    setNotificationStatus(els.notificationStatus, "Проверка завершена", true);
  } catch (error) {
    setNotificationStatus(els.notificationStatus, error.message, false);
  }
}

async function sendNotificationApi(payload) {
  try {
    const response = await crmFetch("/send-notification", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify(payload) });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция уведомлений вернула не JSON" }));
    if (!response.ok && !data.error) data.error = "HTTP " + response.status;
    return data;
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

function saveNotificationLog(entry) {
  const log = getNotificationLog();
  log.unshift({ at: dateTimeY(), ...entry });
  localStorage.setItem(storage.notificationLog, JSON.stringify(log.slice(0, 300)));
  renderNotificationLog();
}

function getNotificationLog() {
  try { return JSON.parse(localStorage.getItem(storage.notificationLog) || "[]"); } catch (_) { return []; }
}

function renderNotificationLog() {
  if (!els.notificationLogBody) return;
  const log = getNotificationLog();
  els.notificationLogBody.innerHTML = log.map((x) => `<tr><td>${e(x.at)}</td><td>${e(x.channel)}</td><td>${e(x.to || "—")}</td><td>${e(x.message)}</td><td>${e(x.status)}</td></tr>`).join("") || '<tr><td colspan="5">Пока нет отправок</td></tr>';
}

function setNotificationStatus(el, text, ok) {
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("success", Boolean(ok));
  el.classList.toggle("error", !ok);
}


// ===== SMS-очередь и автонапоминания v25 =====
function initSmsQueue() {
  document.querySelectorAll("[data-sms-refresh]").forEach((btn) => btn.addEventListener("click", () => loadSmsQueue(false)));
  [els.smsQueueSearch, els.smsQueueStatus, els.smsQueueFrom, els.smsQueueTo].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderSmsQueue);
    el.addEventListener("change", renderSmsQueue);
  });
  if (els.smsQueueBody) els.smsQueueBody.addEventListener("click", handleSmsQueueClick);
  if (els.smsQueueRunBtn) els.smsQueueRunBtn.addEventListener("click", runSmsCronNow);
  if (els.checkSigmaStatusBtn) els.checkSigmaStatusBtn.addEventListener("click", checkManualSigmaStatus);
  if (els.scheduleSmsBtn) els.scheduleSmsBtn.addEventListener("click", scheduleSmsForCurrentRequest);
  if (els.scheduleDefaultSmsBtn) els.scheduleDefaultSmsBtn.addEventListener("click", scheduleDefaultSmsForCurrentRequest);
  if (els.scheduleSmsTemplate) els.scheduleSmsTemplate.addEventListener("change", updateScheduleSmsEditor);
  if (els.scheduleSmsDate) els.scheduleSmsDate.addEventListener("change", updateScheduleSmsEditor);
  if (els.scheduleSmsTime) els.scheduleSmsTime.addEventListener("change", updateScheduleSmsEditor);
  if (els.testNotifyTo) initRuPhoneInput(els.testNotifyTo);
  if (els.smsDetailCheckBtn) els.smsDetailCheckBtn.addEventListener("click", checkCurrentSmsStatusFromCard);
  if (els.smsDetailCopyIdBtn) els.smsDetailCopyIdBtn.addEventListener("click", copyCurrentSmsIdFromCard);
  if (els.smsDetailSendNowBtn) els.smsDetailSendNowBtn.addEventListener("click", () => currentSmsId && sendSmsQueueNow(currentSmsId));
  if (els.smsDetailOpenRequestBtn) els.smsDetailOpenRequestBtn.addEventListener("click", openCurrentSmsRequestFromCard);
  if (els.smsDetailCancelBtn) els.smsDetailCancelBtn.addEventListener("click", cancelCurrentSmsFromCard);
  loadSmsQueue(true);
}

function initRuPhoneInput(input) {
  const setPrefix = () => {
    const v = String(input.value || "").trim();
    if (!v) input.value = "+7";
  };
  input.addEventListener("focus", setPrefix);
  input.addEventListener("input", () => {
    const raw = String(input.value || "");
    if (!raw.trim()) return;
    if (raw.startsWith("+7")) return;
    const digits = raw.replace(/\D/g, "");
    if (!digits) { input.value = "+7"; return; }
    if (digits.startsWith("8") && digits.length >= 1) input.value = "+7" + digits.slice(1);
    else if (digits.startsWith("7")) input.value = "+" + digits;
    else if (digits.startsWith("9")) input.value = "+7" + digits;
    else input.value = "+7" + digits;
  });
}

async function runSmsCronNow() {
  if (!els.smsQueueRunBtn) return;
  els.smsQueueRunBtn.disabled = true;
  setNotificationStatus(els.smsQueueStatusText, "Проверяю и отправляю запланированные SMS...", true);
  try {
    const response = await crmFetch("/sms-cron", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd(), "Cache-Control": "no-cache" },
      body: JSON.stringify({ source: "admin-button" })
    });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция sms-cron вернула не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка запуска SMS-cron");
    await loadSmsQueue(true);
    const sent = Number(data.sent || 0);
    const errors = Number(data.errors || 0);
    const processed = Number(data.processed || 0);
    const skipped = Number(data.skipped || 0);
    const extra = [processed ? `обработано ${processed}` : "обработано 0", sent ? `отправлено ${sent}` : "", errors ? `ошибок ${errors}` : "", skipped ? `пропущено ${skipped}` : ""].filter(Boolean).join(" · ");
    setNotificationStatus(els.smsQueueStatusText, `Проверка очереди завершена: ${extra}`, errors === 0);
  } catch (error) {
    setNotificationStatus(els.smsQueueStatusText, error.message || "Ошибка запуска SMS-cron", false);
  } finally {
    els.smsQueueRunBtn.disabled = false;
  }
}

async function loadSmsQueue(silent = false) {
  if (!els.smsQueueBody) return;
  if (!silent) setNotificationStatus(els.smsQueueStatusText, "Загружаю SMS-историю...", true);
  const refreshButtons = document.querySelectorAll("[data-sms-refresh], #smsQueueRefreshBtn");
  refreshButtons.forEach((btn) => { if (btn) btn.disabled = true; });
  try {
    const response = await crmFetch(`/sms-queue?t=${Date.now()}`, { headers: { "x-admin-password": pwd(), "Cache-Control": "no-cache" } });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция SMS-очереди вернула не JSON" }));
    if (data.setupRequired) {
      smsQueueCache = [];
      renderSmsQueue();
      if (!silent) setNotificationStatus(els.smsQueueStatusText, "SMS-очередь работает через Supabase", false);
      return;
    }
    if (!response.ok || !data.ok) {
      const details = data.nocodbResponse?.msg || data.nocodbResponse?.message || data.error || "Ошибка загрузки SMS-истории";
      throw new Error(details);
    }
    smsQueueCache = data.records || [];
    renderSmsQueue();
    if (!silent) setNotificationStatus(els.smsQueueStatusText, `SMS-история обновлена. Записей: ${smsQueueCache.length}`, true);
  } catch (error) {
    smsQueueCache = [];
    renderSmsQueue();
    if (!silent) setNotificationStatus(els.smsQueueStatusText, error.message, false);
  } finally {
    refreshButtons.forEach((btn) => { if (btn) btn.disabled = false; });
  }
}

function smsValue(item, key, fallback = "") {
  const f = (item && item.fields) || {};
  return f[key] ?? fallback;
}
function smsSigmaId(item) {
  const f = (item && item.fields) || {};
  return String(f["ID SIGMA"] || f["SIGMA ID"] || f["ID SMS.ru"] || f["smsId"] || f["sms_id"] || "").trim();
}
function smsClientId(item) {
  const f = (item && item.fields) || {};
  return String(f["Стоимость SMS"] || f["Стоимость"] || f["Баланс после отправки"] || "").trim();
}
function smsRecordId(item) { return String(item?.id || ""); }
function smsStatusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s.includes("ошиб") || s.includes("reject") || s.includes("error")) return "bad";
  if (s.includes("отправ") || s.includes("delivered")) return "ok";
  if (s.includes("отмен")) return "muted";
  return "wait";
}
function smsStatusTitle(status) {
  const map = {
    "100": "Принято / в очереди SIGMA",
    "101": "Передаётся оператору",
    "102": "Отправлено, в пути",
    "103": "Доставлено",
    "104": "Не доставлено: истёк срок жизни",
    "105": "Не доставлено: удалено оператором",
    "106": "Не доставлено: сбой в телефоне",
    "107": "Не доставлено: неизвестная причина",
    "108": "Не доставлено: отклонено",
    "150": "Не найден маршрут",
    "OK": "Принято SIGMA",
    "ERROR": "Ошибка SIGMA"
  };
  const key = String(status || "");
  return map[key] || status || "—";
}
function formatSmsDateTime(f) {
  const fact = f["Дата фактической отправки"] || "";
  const scheduled = `${f["Дата отправки"] || ""} ${f["Время отправки"] || ""}`.trim();
  if (fact) return `<b>${e(formatDateTime(fact) || fact)}</b><small>факт. отправка</small>`;
  return `<b>${e(scheduled || "—")}</b><small>плановая дата</small>`;
}
function renderSmsStats(arr = smsQueueCache) {
  const total = arr.length;
  const planned = arr.filter((r) => (r.fields || {})["Статус"] === "Запланировано").length;
  const sent = arr.filter((r) => ["Отправлено"].includes((r.fields || {})["Статус"])).length;
  const errors = arr.filter((r) => ["Ошибка"].includes((r.fields || {})["Статус"])).length;
  if (els.smsStatTotal) els.smsStatTotal.textContent = total;
  if (els.smsStatPlanned) els.smsStatPlanned.textContent = planned;
  if (els.smsStatSent) els.smsStatSent.textContent = sent;
  if (els.smsStatErrors) els.smsStatErrors.textContent = errors;
}
function smsQueueFiltered() {
  const q = norm(els.smsQueueSearch?.value || "");
  const status = els.smsQueueStatus?.value || "";
  const from = els.smsQueueFrom?.value || "";
  const to = els.smsQueueTo?.value || "";
  return smsQueueCache.filter((r) => {
    const f = r.fields || {};
    const d = String(f["Дата отправки"] || f["Дата фактической отправки"] || "").slice(0, 10);
    const hay = norm([r.id, f["ID заявки"], f["ФИО"], f["Компания"], f["Телефон"], f["Тип уведомления"], f["Текст SMS"], f["Статус"], f["Ошибка"], f["ID SIGMA"], f["ID SMS.ru"], f["Стоимость"], f["Статус доставки"], f["Ответ сервиса"]].join(" "));
    if (status && f["Статус"] !== status) return false;
    if (from && d && d < from) return false;
    if (to && d && d > to) return false;
    if (q && !hay.includes(q)) return false;
    return true;
  }).sort((a, b) => {
    const af = a.fields || {}, bf = b.fields || {};
    const ad = String(af["Дата фактической отправки"] || `${af["Дата отправки"] || ""}T${af["Время отправки"] || "00:00"}`);
    const bd = String(bf["Дата фактической отправки"] || `${bf["Дата отправки"] || ""}T${bf["Время отправки"] || "00:00"}`);
    return bd.localeCompare(ad);
  });
}

function renderSmsQueue() {
  if (!els.smsQueueBody) return;
  renderSmsStats(smsQueueCache);
  const arr = smsQueueFiltered();
  if (!arr.length) {
    els.smsQueueBody.innerHTML = `<tr><td colspan="7">${smsQueueCache.length ? "По фильтрам ничего не найдено" : "SMS-история пуста или ещё не подключена"}</td></tr>`;
    return;
  }
  els.smsQueueBody.innerHTML = arr.map((r) => {
    const f = r.fields || {};
    const status = f["Статус"] || "—";
    const delivery = f["Статус доставки"] || "";
    const pid = smsSigmaId(r);
    const cid = smsClientId(r);
    const idAttr = e(smsRecordId(r));
    const statusBtn = pid ? `<button class="open-btn" type="button" data-sms-status="${e(pid)}" data-sms-nocodb="${idAttr}">Статус</button>` : "";
    const openBtn = f["ID заявки"] ? `<button class="open-btn" type="button" data-sms-open-request="${e(f["ID заявки"])}">Заявка</button>` : "";
    const actions = [
      `<button class="open-btn" type="button" data-sms-open-card="${idAttr}">Карточка</button>`,
      status === "Запланировано" ? `<button class="open-btn" type="button" data-sms-send-now="${idAttr}">Сейчас</button>` : "",
      status === "Запланировано" ? `<button class="open-btn danger-inline" type="button" data-sms-cancel="${idAttr}">Отменить</button>` : "",
      status === "Отменено" ? `<button class="open-btn" type="button" data-sms-restore="${idAttr}">Вернуть</button>` : "",
      statusBtn,
      openBtn
    ].filter(Boolean).join("");
    return `<tr class="sms-row" data-sms-open-card="${idAttr}">
      <td>${formatSmsDateTime(f)}</td>
      <td><b>${e(f["ФИО"] || "—")}</b>${f["Компания"] ? `<small>${e(f["Компания"])}</small>` : ""}</td>
      <td><b>${e(formatPhoneForView(f["Телефон"] || ""))}</b></td>
      <td><div class="sms-message-preview"><b>${e(f["Тип уведомления"] || "SMS")}</b><span>${e(f["Текст SMS"] || "")}</span></div></td>
      <td><div class="sms-id-cell">${pid ? `<b>${e(pid)}</b>` : `<span>нет ID</span>`}${cid ? `<small>Стоимость: ${e(cid)}</small>` : ""}${delivery ? `<small>${e(smsStatusTitle(delivery))}</small>` : ""}</div></td>
      <td><span class="sms-status-pill ${smsStatusClass(status)}">${e(status)}</span>${delivery ? `<small class="sms-delivery ${smsStatusClass(delivery)}">${e(delivery)}</small>` : ""}</td>
      <td class="sms-actions">${actions}</td>
    </tr>`;
  }).join("");
}

function formatPhoneForView(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("7")) return `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9)}`;
  if (digits.length === 10) return `+7 ${digits.slice(0, 3)} ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  return value || "—";
}

function handleSmsQueueClick(event) {
  const cancel = event.target.closest("[data-sms-cancel]");
  const restore = event.target.closest("[data-sms-restore]");
  const sendNow = event.target.closest("[data-sms-send-now]");
  const open = event.target.closest("[data-sms-open-request]");
  const checkStatus = event.target.closest("[data-sms-status]");
  const openCard = event.target.closest("[data-sms-open-card]");
  if (checkStatus) { event.stopPropagation(); return checkSmsDeliveryStatus(checkStatus.dataset.smsStatus, checkStatus.dataset.smsNocodb); }
  if (cancel) { event.stopPropagation(); return updateSmsQueueItem(cancel.dataset.smsCancel, { action: "cancel", reason: "Отменено вручную" }); }
  if (restore) { event.stopPropagation(); return updateSmsQueueItem(restore.dataset.smsRestore, { action: "restore" }); }
  if (sendNow) { event.stopPropagation(); return sendSmsQueueNow(sendNow.dataset.smsSendNow); }
  if (open) { event.stopPropagation(); return openRequest(open.dataset.smsOpenRequest); }
  if (openCard) return openSmsCard(openCard.dataset.smsOpenCard);
}

function getCurrentSms() {
  return smsQueueCache.find((r) => String(r.id) === String(currentSmsId));
}
function openSmsCard(id) {
  const item = smsQueueCache.find((r) => String(r.id) === String(id));
  if (!item) return setNotificationStatus(els.smsQueueStatusText, "SMS не найдена. Обновите историю.", false);
  currentSmsId = String(id);
  renderSmsCard(item);
  if (els.smsDetailDialog) els.smsDetailDialog.showModal();
}
function prettyServiceResponse(value) {
  if (!value) return "—";
  if (typeof value !== "string") return JSON.stringify(value, null, 2);
  try { return JSON.stringify(JSON.parse(value), null, 2); } catch (_) { return value; }
}
function renderSmsCard(item) {
  const f = item.fields || {};
  const pid = smsSigmaId(item);
  const status = f["Статус"] || "—";
  const delivery = f["Статус доставки"] || "—";
  if (els.smsDetailTitle) els.smsDetailTitle.textContent = `SMS #${item.id}`;
  if (els.smsDetailSubtitle) els.smsDetailSubtitle.textContent = `${f["Дата отправки"] || ""} ${f["Время отправки"] || ""} · ${f["Тип уведомления"] || "SMS"}`.trim();
  if (els.smsDetailStatusPill) { els.smsDetailStatusPill.textContent = status; els.smsDetailStatusPill.className = `pill-status ${smsStatusClass(status)}`; }
  if (els.smsDetailClient) els.smsDetailClient.textContent = [f["ФИО"] || "—", f["Компания"] || ""].filter(Boolean).join(" / ");
  if (els.smsDetailPhone) els.smsDetailPhone.textContent = formatPhoneForView(f["Телефон"] || "");
  if (els.smsDetailRequestId) els.smsDetailRequestId.textContent = f["ID заявки"] || "—";
  if (els.smsDetailSigmaId) els.smsDetailSigmaId.textContent = pid || "—";
  if (els.smsDetailClientId) els.smsDetailClientId.textContent = (f["Стоимость SMS"] || f["Стоимость"] || "—");
  if (els.smsDetailDelivery) els.smsDetailDelivery.textContent = smsStatusTitle(delivery) || "—";
  if (els.smsDetailMessage) els.smsDetailMessage.textContent = f["Текст SMS"] || "—";
  if (els.smsDetailService) els.smsDetailService.textContent = [f["Ошибка"] ? `Ошибка: ${f["Ошибка"]}` : "", f["Ответ сервиса"] ? prettyServiceResponse(f["Ответ сервиса"]) : ""].filter(Boolean).join("\n\n") || "—";
  if (els.smsDetailStatusText) els.smsDetailStatusText.textContent = pid ? "ID SIGMA найден. Можно проверить точный статус." : "ID SIGMA пока нет. Он появится после отправки через SIGMA.";
  if (els.sigmaStatusId && pid) els.sigmaStatusId.value = pid;
  if (els.smsDetailCheckBtn) els.smsDetailCheckBtn.disabled = !pid;
  if (els.smsDetailCopyIdBtn) els.smsDetailCopyIdBtn.disabled = !pid;
  if (els.smsDetailSendNowBtn) els.smsDetailSendNowBtn.style.display = status === "Запланировано" ? "" : "none";
  if (els.smsDetailCancelBtn) els.smsDetailCancelBtn.style.display = status === "Запланировано" ? "" : "none";
  if (els.smsDetailOpenRequestBtn) els.smsDetailOpenRequestBtn.style.display = f["ID заявки"] ? "" : "none";
}
async function checkCurrentSmsStatusFromCard() {
  const item = getCurrentSms();
  const pid = smsSigmaId(item);
  if (!pid) return setNotificationStatus(els.smsDetailStatusText, "У этой SMS нет ID SIGMA", false);
  await checkSmsDeliveryStatus(pid, smsRecordId(item), els.smsDetailStatusText);
  const fresh = smsQueueCache.find((r) => String(r.id) === String(currentSmsId));
  if (fresh) renderSmsCard(fresh);
}
async function copyCurrentSmsIdFromCard() {
  const pid = smsSigmaId(getCurrentSms());
  if (!pid) return setNotificationStatus(els.smsDetailStatusText, "ID SIGMA отсутствует", false);
  try { await navigator.clipboard.writeText(pid); setNotificationStatus(els.smsDetailStatusText, "ID SIGMA скопирован", true); }
  catch (_) { setNotificationStatus(els.smsDetailStatusText, "Не удалось скопировать ID", false); }
}
function openCurrentSmsRequestFromCard() {
  const item = getCurrentSms();
  const rid = item?.fields?.["ID заявки"] || "";
  if (!rid) return setNotificationStatus(els.smsDetailStatusText, "У SMS нет ID заявки", false);
  if (els.smsDetailDialog) els.smsDetailDialog.close();
  openRequest(rid);
}
async function cancelCurrentSmsFromCard() {
  if (!currentSmsId) return;
  await updateSmsQueueItem(currentSmsId, { action: "cancel", reason: "Отменено из карточки SMS" });
  const fresh = smsQueueCache.find((r) => String(r.id) === String(currentSmsId));
  if (fresh) renderSmsCard(fresh);
}

async function checkManualSigmaStatus() {
  const smsId = els.sigmaStatusId?.value.trim() || "";
  if (!smsId) return setNotificationStatus(els.sigmaStatusText, "Введите ID SIGMA / smsId", false);
  return checkSmsDeliveryStatus(smsId, "", els.sigmaStatusText);
}

async function checkSmsDeliveryStatus(smsId, nocodbId = "", statusEl = null) {
  const target = statusEl || els.sigmaStatusText || els.smsQueueStatusText;
  setNotificationStatus(target, "Проверяю статус SIGMA...", true);
  try {
    const response = await crmFetch("/sms-status", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ smsId, nocodbId }) });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция статуса вернула не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка проверки статуса");
    const statusText = data.statusText || data.statusCode || "—";
    const costText = data.cost ? ` · стоимость ${data.cost} ₽` : "";
    const deliveryMark = data.delivered ? "✅ доставлено" : (data.failed ? "❌ не доставлено" : "ℹ️ статус получен");
    const text = `Статус SIGMA: ${deliveryMark} · ${smsStatusTitle(statusText)} (${statusText}). ID: ${data.smsId || smsId}${costText}`;
    setNotificationStatus(target, text, true);
    if (els.sigmaStatusId) els.sigmaStatusId.value = data.smsId || smsId;
    await loadSmsQueue(true);
  } catch (error) {
    setNotificationStatus(target, error.message, false);
  }
}

async function updateSmsQueueItem(id, payload) {
  try {
    const response = await crmFetch("/sms-queue", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ id, ...payload }) });
    const data = await response.json().catch(() => ({ ok: false, error: "Функция SMS-очереди вернула не JSON" }));
    if (!response.ok || !data.ok) throw new Error(data.error || data.nocodbResponse?.msg || "Ошибка обновления SMS");
    await loadSmsQueue(true);
    setNotificationStatus(els.smsQueueStatusText, "SMS-история обновлена", true);
  } catch (error) {
    setNotificationStatus(els.smsQueueStatusText, error.message, false);
  }
}

async function sendSmsQueueNow(id) {
  const item = smsQueueCache.find((r) => String(r.id) === String(id));
  if (!item) return;
  const f = item.fields || {};
  setNotificationStatus(els.smsQueueStatusText, "Отправляю SMS из очереди...", true);
  const result = await sendNotificationApi({ channel: "sms", to: f["Телефон"], message: f["Текст SMS"], recordId: f["ID заявки"], client: f["ФИО"] || "", company: f["Компания"] || "", type: f["Тип уведомления"] || "Ручное SMS", queueId: id, skipSmsLog: true });
  if (result.ok) {
    await updateSmsQueueItem(id, { action: "mark_sent", smsId: result.smsId || "", deliveryStatus: result.statusCode || result.status || "OK", serviceResponse: result.result || result, cost: result.cost || "", balance: result.balance || "" });
    saveNotificationLog({ channel: "sms", to: f["Телефон"], message: f["Текст SMS"], status: `Отправлено из очереди${result.smsId ? " · ID " + result.smsId : ""}` });
    if (currentSmsId && String(currentSmsId) === String(id)) {
      const fresh = smsQueueCache.find((r) => String(r.id) === String(id));
      if (fresh) renderSmsCard(fresh);
    }
  } else {
    await updateSmsQueueItem(id, { action: "mark_error", error: result.error || "Ошибка отправки", serviceResponse: result.result || result });
  }
}

function updateScheduleSmsEditor() {
  if (!current || !els.scheduleSmsTemplate || !els.scheduleSmsMessage) return;
  if (!els.scheduleSmsDate?.value) els.scheduleSmsDate.value = current.fields?.["Дата записи"] || today();
  if (!els.scheduleSmsTime?.value) els.scheduleSmsTime.value = "18:00";
  const key = els.scheduleSmsTemplate.value || "reschedule";
  const tpl = NOTIFICATION_TEMPLATES[key] || NOTIFICATION_TEMPLATES.reschedule;
  if (key !== "custom" || !els.scheduleSmsMessage.value.trim()) els.scheduleSmsMessage.value = fillNotificationTemplate(tpl.text, current);
  if (els.scheduleSmsStatus) els.scheduleSmsStatus.textContent = "";
}

async function scheduleSmsForCurrentRequest() {
  if (!current) return;
  clearFormError("request");
  setRequestCreateModeUI(false);
  const f = current.fields || {};
  const date = els.scheduleSmsDate?.value || "";
  const time = els.scheduleSmsTime?.value || "";
  const messageText = els.scheduleSmsMessage?.value.trim() || "";
  const type = NOTIFICATION_TEMPLATES[els.scheduleSmsTemplate?.value]?.title || "SMS";
  if (!f["Телефон"]) return setNotificationStatus(els.scheduleSmsStatus, "В заявке нет телефона клиента", false);
  if (!date || !time) return setNotificationStatus(els.scheduleSmsStatus, "Укажите дату и время отправки", false);
  if (!messageText) return setNotificationStatus(els.scheduleSmsStatus, "Введите текст SMS", false);
  await scheduleSmsApi({ recordId: current.id, client: f["Имя клиента"] || "", company: f["Компания"] || "", phone: f["Телефон"], type, date, time, message: messageText });
}

async function scheduleDefaultSmsForCurrentRequest() {
  if (!current) return;
  clearFormError("request");
  setRequestCreateModeUI(false);
  const f = current.fields || {};
  if (!f["Телефон"]) return setNotificationStatus(els.scheduleSmsStatus, "В заявке нет телефона клиента", false);
  if (!f["Дата записи"] || !f["Время записи"]) return setNotificationStatus(els.scheduleSmsStatus, "В заявке нет даты или времени записи", false);
  const slots = defaultReminderSlots(f["Дата записи"], f["Время записи"]);
  if (!slots.length) return setNotificationStatus(els.scheduleSmsStatus, "Не удалось рассчитать время напоминаний", false);
  try {
    setNotificationStatus(els.scheduleSmsStatus, "Создаю напоминания...", true);
    for (const slot of slots) {
      const templateKey = slot.templateKey || "reminder";
      const text = fillNotificationTemplate((NOTIFICATION_TEMPLATES[templateKey] || NOTIFICATION_TEMPLATES.reminder).text, current);
      await scheduleSmsApi({ recordId: current.id, client: f["Имя клиента"] || "", company: f["Компания"] || "", phone: f["Телефон"], type: slot.type, date: slot.date, time: slot.time, message: text }, true);
    }
    await loadSmsQueue(true);
    setNotificationStatus(els.scheduleSmsStatus, "Напоминания за день и за 2 часа созданы", true);
  } catch (error) {
    setNotificationStatus(els.scheduleSmsStatus, error.message, false);
  }
}

function defaultReminderSlots(dateStr, timeStr) {
  const d = new Date(`${dateStr}T${timeStr || "10:00"}:00`);
  if (Number.isNaN(d.getTime())) return [];
  const now = new Date();
  const moreThanDay = d.getTime() - now.getTime() > 24 * 60 * 60 * 1000;
  return [
    { type: "Напоминание за день", templateKey: "reminder", ms: 24 * 60 * 60 * 1000, requireMoreThanDay: true },
    { type: "Напоминание за 2 часа", templateKey: "reminder2h", ms: 2 * 60 * 60 * 1000 }
  ].map((x) => {
    const t = new Date(d.getTime() - x.ms);
    return { type: x.type, templateKey: x.templateKey, requireMoreThanDay: x.requireMoreThanDay, at: t, date: ymdLocal(t), time: String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0") };
  }).filter((x) => x.at > now && (!x.requireMoreThanDay || moreThanDay));
}

async function scheduleSmsApi(payload, silent = false) {
  if (!silent) setNotificationStatus(els.scheduleSmsStatus, "Планирую SMS...", true);
  const response = await crmFetch("/sms-queue", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ action: "schedule", ...payload }) });
  const data = await response.json().catch(() => ({ ok: false, error: "Функция SMS-очереди вернула не JSON" }));
  if (data.setupRequired) throw new Error("Проверьте SUPABASE_URL и SUPABASE_SECRET_KEY в Cloudflare");
  if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка планирования SMS");
  await loadSmsQueue(true);
  if (!silent) setNotificationStatus(els.scheduleSmsStatus, "SMS запланировано", true);
  return data;
}


async function copyTextFrom(input, statusEl) {
  const text = input?.value || input?.textContent || "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    setNotificationStatus(statusEl, "Текст скопирован", true);
  } catch (_) {
    setNotificationStatus(statusEl, "Не удалось скопировать автоматически", false);
  }
}

// v22: ручной импорт заявок из Google Календаря
function initCalendarImport() {
  if (els.calendarImportFrom && !els.calendarImportFrom.value) els.calendarImportFrom.value = today();
  if (els.calendarImportTo && !els.calendarImportTo.value) els.calendarImportTo.value = addDaysY(today(), 7);
  if (els.calendarImportCheckBtn) els.calendarImportCheckBtn.addEventListener("click", checkCalendarImportConnection);
  if (els.calendarImportLoadBtn) els.calendarImportLoadBtn.addEventListener("click", loadCalendarImportEvents);
  if (els.calendarImportTodayBtn) els.calendarImportTodayBtn.addEventListener("click", () => { els.calendarImportFrom.value = today(); els.calendarImportTo.value = today(); loadCalendarImportEvents(); });
  if (els.calendarImportWeekBtn) els.calendarImportWeekBtn.addEventListener("click", () => { els.calendarImportFrom.value = today(); els.calendarImportTo.value = addDaysY(today(), 7); loadCalendarImportEvents(); });
  [els.calendarImportSearch, els.calendarImportFrom, els.calendarImportTo, els.calendarImportMode].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderCalendarImport);
    el.addEventListener("change", renderCalendarImport);
  });
  if (els.calendarImportList) {
    els.calendarImportList.addEventListener("click", handleCalendarImportClick);
  }
}

function addDaysY(dateStr, days) {
  const d = dateStr ? new Date(dateStr + "T00:00:00") : new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function checkCalendarImportConnection() {
  setCalendarImportStatus("Проверяю подключение к Google Календарю...", true);
  try {
    const res = await crmFetch("/calendar-events?action=health", { headers: { "x-admin-password": pwd() } });
    const data = await res.json().catch(() => ({ ok: false, error: "Функция календаря вернула не JSON" }));
    if (!res.ok || !data.ok) throw new Error(data.error || data.appsScript?.error || "Ошибка проверки календаря");
    setCalendarImportStatus(data.message || "Google Календарь подключён", true);
  } catch (error) {
    setCalendarImportStatus(error.message, false);
  }
}

async function loadCalendarImportEvents() {
  const from = els.calendarImportFrom?.value || today();
  const to = els.calendarImportTo?.value || addDaysY(from, 7);
  setCalendarImportStatus("Загружаю события календаря...", true);
  try {
    const res = await crmFetch("/calendar-events", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": pwd() },
      body: JSON.stringify({ action: "list", dateFrom: from, dateTo: to })
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Функция календаря вернула не JSON" }));
    if (!res.ok || !data.ok) throw new Error(data.error || data.appsScript?.error || "Ошибка загрузки календаря");
    calendarImportEvents = Array.isArray(data.events) ? data.events : [];
    setCalendarImportStatus(`Загружено событий: ${calendarImportEvents.length}`, true);
    renderCalendarImport();
  } catch (error) {
    calendarImportEvents = [];
    renderCalendarImport();
    setCalendarImportStatus(error.message, false);
  }
}

function setCalendarImportStatus(text, ok) {
  if (!els.calendarImportStatus) return;
  els.calendarImportStatus.textContent = text || "";
  els.calendarImportStatus.classList.toggle("success", Boolean(ok));
  els.calendarImportStatus.classList.toggle("error", !ok);
}

function getCalendarHiddenIds() {
  try { return new Set(JSON.parse(localStorage.getItem(storage.calendarHidden) || "[]")); } catch (_) { return new Set(); }
}
function saveCalendarHiddenIds(set) {
  localStorage.setItem(storage.calendarHidden, JSON.stringify([...set]));
}
function hideCalendarEvent(id) {
  const set = getCalendarHiddenIds();
  set.add(String(id));
  saveCalendarHiddenIds(set);
  renderCalendarImport();
}
function restoreCalendarEvent(id) {
  const set = getCalendarHiddenIds();
  set.delete(String(id));
  saveCalendarHiddenIds(set);
  renderCalendarImport();
}
function markCalendarEventImported(id) {
  // Импортированные события определяются по Cal Booking ID = gcal-<eventId> в Supabase.
  // В скрытые добавляем только личные / нерабочие события, чтобы статистика не путалась.
  if (!id) return;
}

function existingRecordForCalendarEvent(id) {
  if (!id) return null;
  const needle = "gcal-" + id;
  // Важно: удалённая заявка не считается перенесённой из Google Календаря.
  // Иначе после удаления события повторный перенос блокируется статусом «Уже перенесено».
  return records.find((r) => !isTrashRecord(r) && String((r.fields || {})["Cal Booking ID"] || "") === needle) || null;
}

function calendarEventHay(ev) {
  return norm([ev.id, ev.title, ev.description, ev.location, ev.startText, ev.endText, ev.creator, ev.organizer].join(" "));
}

function analyzeCalendarEvent(ev) {
  const parsed = parseCalendarEvent(ev);
  const text = calendarEventHay(ev);
  const hasPhone = Boolean(parsed.phone);
  const workKeywords = ["тонир", "плен", "плён", "балкон", "окн", "витрин", "замер", "брон", "фары", "фар", "полиур", "ppf", "атерм", "офис", "перегород", "стекл", "солнцанет"];
  const isWorkLike = hasPhone || workKeywords.some((w) => text.includes(w));
  return { ...parsed, isWorkLike };
}

function renderCalendarImport() {
  if (!els.calendarImportList) return;
  const hidden = getCalendarHiddenIds();
  const q = norm(els.calendarImportSearch?.value || "");
  const mode = els.calendarImportMode?.value || "all";
  const items = calendarImportEvents.map((ev) => ({ ev, parsed: analyzeCalendarEvent(ev), hidden: hidden.has(String(ev.id)), existing: existingRecordForCalendarEvent(ev.id) }));
  const total = items.length;
  const work = items.filter((x) => x.parsed.isWorkLike).length;
  const imported = items.filter((x) => x.existing).length;
  const hiddenCount = items.filter((x) => x.hidden).length;
  if (els.calendarImportStatTotal) els.calendarImportStatTotal.textContent = total;
  if (els.calendarImportStatWork) els.calendarImportStatWork.textContent = work;
  if (els.calendarImportStatImported) els.calendarImportStatImported.textContent = imported;
  if (els.calendarImportStatHidden) els.calendarImportStatHidden.textContent = hiddenCount;

  let filteredItems = items.filter((x) => {
    if (mode === "work-like" && !x.parsed.isWorkLike) return false;
    if (mode === "not-imported" && (x.existing || x.hidden)) return false;
    if (mode === "hidden" && !x.hidden) return false;
    if (mode !== "hidden" && x.hidden) return false;
    if (q && !calendarEventHay(x.ev).includes(q) && !norm(Object.values(x.parsed).join(" ")).includes(q)) return false;
    return true;
  });
  filteredItems.sort((a, b) => String(a.ev.start || "").localeCompare(String(b.ev.start || "")));

  els.calendarImportList.innerHTML = filteredItems.map(calendarImportCardHtml).join("") || '<div class="calendar-event-card empty">События не найдены. Выберите период и нажмите «Загрузить события».</div>';
}

function calendarImportCardHtml(item) {
  const { ev, parsed, hidden, existing } = item;
  const scoreClass = existing ? "imported" : hidden ? "hidden" : parsed.isWorkLike ? "work" : "weak";
  const statusText = existing ? "Уже перенесено" : hidden ? "Скрыто" : parsed.isWorkLike ? "Похоже на заявку" : "Сомнительное";
  const description = String(ev.description || "").trim();
  return `<article class="calendar-event-card ${scoreClass}" data-calendar-event-card="${e(ev.id)}">
    <div class="calendar-event-main">
      <div class="calendar-event-time"><b>${e(ev.date || "")}</b><span>${e(ev.startTime || "")}–${e(ev.endTime || "")}</span></div>
      <div class="calendar-event-content">
        <div class="calendar-event-title"><b>${e(ev.title || "Без названия")}</b><span class="calendar-event-pill">${e(statusText)}</span></div>
        <div class="calendar-event-fields">
          <span><b>Клиент:</b> ${e(parsed.name || "—")}</span>
          <span><b>Компания:</b> ${e(parsed.company || "—")}</span>
          <span><b>Телефон:</b> ${parsed.phone ? phoneLink(parsed.phone) : "—"}</span>
          <span><b>Услуга:</b> ${e(parsed.service || "—")}</span>
          <span><b>Адрес:</b> ${e(parsed.address || ev.location || "—")}</span>
        </div>
        ${description ? `<details class="calendar-event-description"><summary>Описание события</summary><pre>${e(description)}</pre></details>` : ""}
      </div>
    </div>
    <div class="calendar-event-actions">
      ${existing ? `<button class="open-btn" data-open="${e(existing.id)}" type="button">Открыть заявку</button>` : `<button class="btn-green mini-action" data-calendar-create="${e(ev.id)}" type="button">Создать заявку</button><button class="mini-action" data-calendar-prefill="${e(ev.id)}" type="button">Проверить / заполнить</button>`}
      ${hidden ? `<button class="mini-action" data-calendar-restore="${e(ev.id)}" type="button">Вернуть</button>` : `<button class="mini-action ghost-mini" data-calendar-hide="${e(ev.id)}" type="button">Не работа</button>`}
      ${ev.htmlLink ? `<a class="mini-link" href="${e(ev.htmlLink)}" target="_blank" rel="noopener">Открыть в Google</a>` : ""}
    </div>
  </article>`;
}

function handleCalendarImportClick(event) {
  const open = event.target.closest("[data-open]");
  if (open) return;
  const create = event.target.closest("[data-calendar-create]");
  if (create) return createCalendarLead(create.dataset.calendarCreate);
  const prefill = event.target.closest("[data-calendar-prefill]");
  if (prefill) return prefillQuickFromCalendar(prefill.dataset.calendarPrefill);
  const hide = event.target.closest("[data-calendar-hide]");
  if (hide) return hideCalendarEvent(hide.dataset.calendarHide);
  const restore = event.target.closest("[data-calendar-restore]");
  if (restore) return restoreCalendarEvent(restore.dataset.calendarRestore);
}

function getCalendarEventById(id) {
  return calendarImportEvents.find((ev) => String(ev.id) === String(id));
}

function prefillQuickFromCalendar(id) {
  const ev = getCalendarEventById(id);
  if (!ev) return;
  openQuickAdd(calendarPrefillData(ev));
}

async function createCalendarLead(id) {
  const ev = getCalendarEventById(id);
  if (!ev) return;
  const parsed = calendarPrefillData(ev);
  if (!parsed.phone) {
    setCalendarImportStatus("В событии не найден телефон. Нажмите «Проверить / заполнить» и внесите данные вручную.", false);
    return openQuickAdd(parsed);
  }
  if (!parsed.name) parsed.name = "Клиент из календаря";
  const fields = {
    "Имя клиента": parsed.name,
    "Компания": parsed.company || "",
    "Телефон": formatRussianPhone(parsed.phone),
    "Услуга": parsed.service || "Замер / консультация",
    "Дата записи": parsed.date || today(),
    "Время записи": parsed.time || "10:00",
    "Адрес": parsed.address || "",
    "м2": parsed.m2 || "",
    "Комментарий клиента": parsed.comment || "Источник: Google Календарь",
    "Статус": "Новая заявка",
    "Cal Booking ID": "gcal-" + ev.id
  };
  try {
    setCalendarImportStatus("Создаю заявку из события календаря...", true);
    const response = await crmFetch("/create-zayavka", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-password": pwd() }, body: JSON.stringify({ fields }) });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || "Ошибка создания заявки");
    markCalendarEventImported(ev.id);
    await load();
    setCalendarImportStatus("Заявка создана из Google Календаря", true);
  } catch (error) {
    setCalendarImportStatus(error.message, false);
  }
}


/* v24: закреплённая панель, глобальный поиск и карточка клиента */
function clientKeyFromFields(f = {}, recordId = "") {
  const phone = phoneKey(f["Телефон"] || "");
  if (phone && phone.length >= 5) return "phone:" + phone;
  if (recordId) return "no-phone-request:" + recordId;
  const name = norm(f["Имя клиента"] || "");
  const company = norm(f["Компания"] || "");
  return "name:" + [name, company].filter(Boolean).join("|");
}

function clientRecordsByKey(key) {
  if (!key) return [];
  return records.filter((r) => clientKeyFromFields(r.fields || {}, r.id) === key).sort(sortByDateDesc);
}

function clientSummaryFromRows(rows) {
  const first = rows[0] || { fields: {} };
  const f0 = first.fields || {};
  const last = rows[0]?.fields || {};
  const name = last["Имя клиента"] || f0["Имя клиента"] || "Без имени";
  const company = last["Компания"] || f0["Компания"] || "";
  const phone = last["Телефон"] || f0["Телефон"] || "";
  const requests = rows.length;
  const m2 = rows.reduce((s, r) => s + getM2(r.fields || {}), 0);
  const done = rows.filter((r) => PAYROLL_STATUSES.has((r.fields || {})["Статус"] || "")).length;
  const lastDate = rows.map((r) => (r.fields || {})["Дата записи"] || "").filter(Boolean).sort().pop() || "—";
  return { name, company, phone, requests, m2, done, lastDate };
}

function openClientCard(key) {
  const rows = clientRecordsByKey(key);
  if (!rows.length || !els.clientCardDialog) return;
  currentClientKey = key;
  const s = clientSummaryFromRows(rows);
  els.clientCardTitle.textContent = s.name || "Карточка клиента";
  els.clientCardSubtitle.textContent = [s.company, s.phone].filter(Boolean).join(" · ");
  els.clientCardStatRequests.textContent = s.requests;
  els.clientCardStatM2.textContent = moneyNumber(s.m2);
  els.clientCardStatDone.textContent = s.done;
  els.clientCardStatLast.textContent = s.lastDate;

  const phones = uniqueValues(rows.map((r) => (r.fields || {})["Телефон"]));
  const companies = uniqueValues(rows.map((r) => (r.fields || {})["Компания"]));
  const services = uniqueValues(rows.map((r) => (r.fields || {})["Услуга"]));
  const addresses = uniqueValues(rows.map((r) => (r.fields || {})["Адрес"]));
  els.clientCardInfo.innerHTML = `
    <p><b>ФИО:</b> ${e(s.name || "—")}</p>
    <p><b>Компания:</b> ${e(companies.join(", ") || "—")}</p>
    <p><b>Телефон:</b> ${phones.length ? phones.map(phoneLink).join("<br>") : "—"}</p>
    <p><b>Услуги:</b> ${e(services.join(", ") || "—")}</p>
  `;
  els.clientCardAddresses.innerHTML = addresses.length ? addresses.map((a) => `<span>${e(a)}</span>`).join("") : '<p class="muted-text">Адресов пока нет.</p>';
  els.clientCardRequestsBody.innerHTML = rows.map((r) => {
    const f = r.fields || {};
    return `<tr class="clickable-row" data-open-row="${e(r.id)}"><td>${e(f["Дата записи"] || "")}<br><small>${e(requestDisplayNumber(r))}</small></td><td>${e(f["Услуга"] || "—")}</td><td>${e(f["Адрес"] || "—")}</td><td>${moneyNumber(getM2(f))}</td><td><span class="status" data-status="${e(f["Статус"] || "")}">${e(f["Статус"] || "—")}</span></td><td><button class="open-btn" data-copy-request="${e(r.id)}">Скопировать</button><button class="open-btn" data-edit-request="${e(r.id)}">Редактировать заявку</button></td></tr>`;
  }).join("") || '<tr><td colspan="6">Заявок пока нет</td></tr>';

  const requestIds = new Set(rows.map((r) => String(r.id)));
  const files = filesCache.filter((file) => requestIds.has(String(file.requestId)));
  els.clientCardFiles.innerHTML = files.length ? fileListHtml(files) : '<p class="muted-text">Файлов по клиенту пока нет.</p>';

  const comments = rows.map((r) => {
    const f = r.fields || {};
    const text = [f["Комментарий клиента"], f["Комментарий"], f["Комментарий администратора"]].filter(Boolean).join("\n");
    if (!text) return "";
    return `<div class="history-item"><b>${e(requestDisplayNumber(r))} · ${e(f["Дата записи"] || "")}</b><p>${nl2br(text)}</p></div>`;
  }).filter(Boolean);
  els.clientCardComments.innerHTML = comments.join("") || '<p class="muted-text">Комментариев пока нет.</p>';
  bindActionButtons();
  els.clientCardDialog.showModal();
}

function quickAddFromClientCard() {
  const rows = clientRecordsByKey(currentClientKey);
  if (!rows.length) return;
  const f = rows[0].fields || {};
  if (els.clientCardDialog?.open) els.clientCardDialog.close();
  openQuickAdd({
    name: f["Имя клиента"] || "",
    company: f["Компания"] || "",
    phone: f["Телефон"] || "",
    address: f["Адрес"] || "",
    service: f["Услуга"] || "Замер / консультация",
    comment: "Повторное обращение клиента"
  });
}

function uniqueValues(list) {
  return [...new Set((list || []).map((x) => String(x || "").trim()).filter(Boolean))];
}

function renderGlobalSearch(allowOpen = true) {
  if (!els.globalSearchInput || !els.globalSearchResults) return;
  const q = norm(els.globalSearchInput.value || "");
  if (!q || q.length < 2) { els.globalSearchResults.hidden = true; els.globalSearchResults.innerHTML = ""; return; }
  const items = [];
  const seenClients = new Set();
  records.forEach((r) => {
    const f = r.fields || {};
    const hay = norm([r.id, f["Имя клиента"], f["Компания"], f["Телефон"], f["Услуга"], f["Адрес"], f["Статус"], f["Монтажники"], f["Комментарий клиента"], f["Комментарий администратора"]].join(" "));
    if (hay.includes(q)) {
      items.push({ type: "Заявка", title: `${requestDisplayNumber(r)} — ${f["Имя клиента"] || "Без имени"}`, sub: [f["Компания"], f["Телефон"], f["Услуга"], f["Адрес"], f["Статус"]].filter(Boolean).join(" · "), action: "open", id: r.id });
      const ck = clientKeyFromFields(f, r.id);
      if (ck && !seenClients.has(ck)) {
        seenClients.add(ck);
        items.push({ type: "Клиент", title: f["Имя клиента"] || f["Компания"] || f["Телефон"] || "Клиент", sub: [f["Компания"], f["Телефон"], "карточка клиента"].filter(Boolean).join(" · "), action: "client", id: ck });
      }
    }
  });
  filesCache.forEach((file) => {
    const hay = norm([file.originalName, file.name, file.client, file.phone, file.address, file.service, file.fileType, file.requestId].join(" "));
    if (hay.includes(q)) items.push({ type: "Файл", title: file.originalName || file.name || "Файл", sub: [requestDisplayNumber(file.requestId) || file.requestId || "—", file.client, file.address, file.fileType].filter(Boolean).join(" · "), action: "file", id: file.key });
  });
  const limited = items.slice(0, 18);
  els.globalSearchResults.innerHTML = limited.length ? limited.map((item) => `<button type="button" class="global-search-item" data-global-action="${e(item.action)}" data-global-id="${e(item.id)}"><span>${e(item.type)}</span><b>${e(item.title)}</b><small>${e(item.sub)}</small></button>`).join("") : '<div class="global-search-empty">Ничего не найдено</div>';
  els.globalSearchResults.hidden = false;
}

function handleGlobalSearchClick(event) {
  const btn = event.target.closest("[data-global-action]");
  if (!btn) return;
  const action = btn.dataset.globalAction;
  const id = btn.dataset.globalId;
  els.globalSearchResults.hidden = true;
  if (action === "open") openRequest(id);
  if (action === "client") openClientCard(id);
  if (action === "file") openFilePreview(id);
}

function calendarPrefillData(ev) {
  const parsed = parseCalendarEvent(ev);
  return {
    ...parsed,
    date: ev.date || String(ev.start || "").slice(0, 10),
    time: ev.startTime || "10:00",
    address: parsed.address || ev.location || "",
    calendarEvent: ev,
    comment: buildCalendarComment(ev, parsed)
  };
}

function buildCalendarComment(ev, parsed) {
  const parts = [
    "Источник: Google Календарь",
    ev.title ? "Событие: " + ev.title : "",
    parsed.company ? "Компания: " + parsed.company : "",
    ev.location ? "Адрес из календаря: " + ev.location : "",
    ev.description ? "Описание: " + ev.description : "",
    ev.htmlLink ? "Ссылка на событие: " + ev.htmlLink : ""
  ];
  return parts.filter(Boolean).join("\n");
}

function parseCalendarEvent(ev) {
  const title = String(ev.title || "");
  const description = String(ev.description || "");
  const location = String(ev.location || "");
  const all = [title, description, location].join("\n");
  const phone = extractPhone(all);
  const company = extractCompany(all);
  const service = detectServiceFromText(all);
  const m2Match = all.match(/(\d+(?:[\.,]\d+)?)\s*(?:м2|м²|кв\.?\s*м)/i);
  const m2 = m2Match ? m2Match[1].replace(",", ".") : "";
  let name = extractNameFromTitle(title, phone, service, company);
  const address = extractAddress(all, location);
  return { phone, company, service, name, address, m2 };
}

function extractPhone(text) {
  const m = String(text || "").match(/(?:\+?7|8)?[\s\-()]*\d{3}[\s\-()]*\d{3}[\s\-()]*\d{2}[\s\-()]*\d{2}/);
  return m ? formatQuickPhoneForTyping(m[0]) : "";
}

function extractCompany(text) {
  const s = String(text || "");
  const m = s.match(/((?:ООО|ИП|АО|ПАО|ЗАО)\s+[«\"А-ЯA-ZЁ0-9][^\n,;]{1,80})/i);
  return m ? m[1].trim() : "";
}

function extractNameFromTitle(title, phone, service, company) {
  let s = String(title || "");
  if (phone) s = s.replace(phone, "").replace(formatRussianPhone(phone), "");
  s = s.replace(/(?:\+?7|8)?[\s\-()]*\d{3}[\s\-()]*\d{3}[\s\-()]*\d{2}[\s\-()]*\d{2}/g, " ");
  [service, company, "тонировка", "атермальная", "балкон", "окна", "окно", "витрина", "витрины", "замер", "бронирование", "фары", "пленка", "плёнка", "монтаж", "солнцанет"].forEach((word) => { if (word) s = s.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), " "); });
  s = s.replace(/[—–_:;,.|/\\]+/g, " ").replace(/\s+/g, " ").trim();
  return s.length >= 2 && s.length <= 80 ? s : "";
}

function extractAddress(text, location) {
  if (location) return String(location).trim();
  const lines = String(text || "").split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const addr = lines.find((line) => /(?:ул\.|улица|проспект|пр-т|пер\.|переулок|шоссе|бульвар|наб\.|дом|д\.|офис|Екатеринбург)/i.test(line));
  return addr || "";
}

function detectServiceFromText(text) {
  const s = norm(text);
  if (/фар/.test(s)) return "Бронирование фар";
  if (/полиур|ppf|капот|бампер|кузов|антиграв/.test(s)) return "Защита авто полиуретановой пленкой";
  if (/атерм/.test(s)) return "Атермальная тонировка автомобиля";
  if (/балкон|лоджи|окн/.test(s)) return "Тонировка балконов и окон";
  if (/офис|перегород/.test(s)) return "Декоративное тонирование офисных перегородок";
  if (/брон|укреп|safety|безопас|стекл/.test(s) && /витрин|стекл/.test(s)) return "Бронирование стекол и витрин";
  if (/витрин/.test(s)) return "Тонирование витрин";
  if (/авто|машин|лобов|задн|передн|тонир/.test(s)) return "Тонировка стекол автомобиля";
  if (/замер|консультац/.test(s)) return "Замер / консультация";
  return "Замер / консультация";
}

// admin-recovery-cache-fix 2026-09-02


/* This file is concatenated into assets/admin.js and shares the original CRM scope. */
var onlineBookingLastLoad=0;
var onlineBookingRows=[];
var onlineBookingServices=[];
function onlineBookingIsManager(){return currentUser?.access==='full';}
function onlineBookingEnable(){
  const panel=$('onlineBookingPanel');if(!panel)return;
  panel.hidden=!onlineBookingIsManager();
  if(!panel.hidden)onlineBookingLoad();
}
async function onlineBookingAPI(url,init={}){
 // Authorize the request using the existing CRM login. There is no second browser password dialog.
 const res=await crmFetch(url,{cache:'no-store',...init,headers:{'x-admin-password':pwd(),...(init.headers||{})}});
 const raw=await res.text();let data;try{data=JSON.parse(raw);}catch{throw new Error('Cloudflare вернул не JSON (HTTP '+res.status+')');}
 if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка онлайн-записи');
 return data;
}
function onlineBookingMsg(message,error=false){const e=$('onlineBookingMessage');if(e){e.textContent=message||'';e.classList.toggle('error',Boolean(error));}}
async function onlineBookingLoad(silent=false){if(!onlineBookingIsManager())return;try{
  if(!silent)onlineBookingMsg('Проверяем новые онлайн-заявки…');
  const d=await onlineBookingAPI('/booking-admin?mode=requests&_='+Date.now());onlineBookingRows=d.bookings||[];onlineBookingLastLoad=Date.now();onlineBookingRender();onlineBookingMsg('Данные обновлены');
 }catch(error){
   // Never leave a misleading zero counter and an endless loading placeholder.
   const badge=$('onlineBookingBadge');if(badge)badge.textContent='—';
   const list=$('onlineBookingItems');if(list)list.innerHTML='<p class="online-booking-load-error">Не удалось загрузить заявки: '+e(error.message)+'. Нажмите «Обновить» для повторной попытки.</p>';
   onlineBookingMsg(error.message,true);
 }}
function onlineBookingRender(){const active=['pending','proposed','change_requested','cancel_requested'];const pending=onlineBookingRows.filter(b=>active.includes(b.status));$('onlineBookingBadge').textContent=String(pending.length);
 const statuses={pending:'Ожидает подтверждения',confirmed:'Подтверждена',proposed:'Предложено другое время',expired:'Резерв истёк',rejected:'Отказано',cancelled:'Отменена',change_requested:'Запрос на перенос',cancel_requested:'Запрос на отмену'};
 const list=[...pending,...onlineBookingRows.filter(b=>!active.includes(b.status)).slice(0,10)];
 $('onlineBookingItems').innerHTML=list.map(b=>{
 const z=b.zayavki||{},c=z.clients||{},s=b.booking_services||{};
 const local=b.start_at?new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(b.start_at)):'Дата и время не назначены';
 const waiting=['pending','proposed','expired'].includes(b.status);const canConfirm=['pending','proposed','expired'].includes(b.status);
 const actions=`<button type="button" data-booking-id="${e(b.id)}" data-booking-action="open">Открыть заявку</button>`+
  (canConfirm?`<button class="online-confirm" type="button" data-booking-id="${e(b.id)}" data-booking-action="confirm">${b.start_at?'Подтвердить':'Назначить замер'}</button>`:'')+
  (waiting||b.status==='confirmed'||b.status==='change_requested'?`<button type="button" data-booking-id="${e(b.id)}" data-booking-action="propose">Другое время</button>`:'')+
  (waiting?`<button class="online-deny" type="button" data-booking-id="${e(b.id)}" data-booking-action="reject">Отказать</button>`:'')+
  (b.status==='cancel_requested'?`<button class="online-deny" type="button" data-booking-id="${e(b.id)}" data-booking-action="cancel">Подтвердить отмену</button>`:'')+
  (['change_requested','cancel_requested'].includes(b.status)?`<button type="button" data-booking-id="${e(b.id)}" data-booking-action="dismiss_change">Отклонить запрос клиента</button>`:'')+
  (b.status==='confirmed'?`<button type="button" data-booking-id="${e(b.id)}" data-booking-action="calendar_sync">Синхр. Google</button>`:'')+
  (canDeleteRecords()?`<button class="online-deny" type="button" data-booking-id="${e(b.id)}" data-booking-action="delete">Удалить онлайн-запись</button>`:'');
 return `<article class="online-booking-item ${e(b.status)}"><div class="online-booking-title"><strong>${e(b.kind)} · ${e(s.name||z.service||'')} · №${e(b.id.slice(0,8).toUpperCase())}</strong><span>${e(statuses[b.status]||b.status)}</span></div><div class="online-booking-sub">${e(local)} · ${e(c.name||'Клиент')} · ${e(c.phone||'')} ${z.address?' · '+e(z.address):''}</div>${b.status==='pending'&&b.hold_until?`<div class="online-booking-sub">Бронь до: ${e(new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(b.hold_until)))}</div>`:''}${b.note?`<div class="online-booking-sub">Комментарий: ${e(b.note)}</div>`:''}<div class="online-booking-actions">${actions}</div></article>`;
 }).join('')||'<p class="muted-text">Онлайн-заявок пока нет.</p>';
}
async function onlineBookingAction(evn){const button=evn.target.closest('[data-booking-action]');if(!button)return;const b=onlineBookingRows.find(x=>x.id===button.dataset.bookingId);if(!b)return;
 const action=button.dataset.bookingAction;if(action==='open'){const id=b.zayavka_id;const rec=records.find(r=>String(r.id)===id);if(rec)openRequest(id);else{await load({silent:true});openRequest(id);}return;}
 if(action==='delete'){
   if(!canDeleteRecords())return onlineBookingMsg('У вас нет прав на удаление.',true);
   if(!confirm('Удалить онлайн-запись? Время освободится, а заявка попадёт в корзину.'))return;
   const reason=prompt('Причина удаления (необязательно):','');if(reason===null)return;
   button.disabled=true;
   try{
     const result=await onlineBookingAPI('/booking-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'delete',requestId:b.zayavka_id,reason})});
     await reloadRecordsFromSupabase();renderAll();await onlineBookingLoad(true);
     onlineBookingMsg(result.calendarWarning?'Запись удалена. '+result.calendarWarning:'Онлайн-запись удалена и перенесена в корзину.',Boolean(result.calendarWarning));
   }catch(error){onlineBookingMsg(error.message,true);}finally{button.disabled=false;}
   return;
 }
 let date=null,time=null,reason='';
 if(action==='propose'){
   date=prompt('Новая дата для записи (ГГГГ-ММ-ДД):',new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(b.start_at||Date.now()+86400000)));if(date===null)return;
   time=prompt('Новое местное время (ЧЧ:ММ):',b.start_at?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(b.start_at)):'10:00');if(time===null)return;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)){onlineBookingMsg('Введите корректную дату и время',true);return;}
   if(!confirm('Новое время согласовано с клиентом по телефону?'))return;
 }
 if(action==='reject'||action==='cancel'){reason=prompt('Причина отказа / отмены (необязательно):','');if(reason===null)return;}
 if(action==='confirm'&&!b.start_at){
    date=prompt('Дата бесплатного замера (ГГГГ-ММ-ДД). Сначала согласуйте её с клиентом:',new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg'}).format(new Date(Date.now()+86400000)));
    if(date===null)return;
    time=prompt('Местное время замера (ЧЧ:ММ):','10:00');
    if(time===null)return;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)){onlineBookingMsg('Введите корректную дату и время',true);return;}
  }
  if(action==='confirm'&&!confirm('Подтвердить эту заявку? После подтверждения клиенту будет поставлено SMS в очередь.'))return;
 button.disabled=true;onlineBookingMsg('Сохраняем решение…');
 try{const data=await onlineBookingAPI('/booking-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:action==='calendar_sync'?'calendar_sync':'action',id:b.id,action,date,time,reason})});onlineBookingMsg(data.calendarWarning?'Заявка обработана, но Google Календарь: '+data.calendarWarning:('Сохранено: '+action),Boolean(data.calendarWarning));await onlineBookingLoad(true);await load({silent:true});}catch(error){onlineBookingMsg(error.message,true);}finally{button.disabled=false;}
}
async function onlineBookingLoadServices(){if(!onlineBookingIsManager())return;try{const d=await onlineBookingAPI('/booking-admin?mode=services');onlineBookingServices=d.services||[];const wrap=$('onlineBookingServices');wrap.innerHTML=onlineBookingServices.map(s=>`<div class="online-service-row" data-service-row="${e(s.id)}"><div><b>${e(s.kind)} · ${e(s.name)}</b><small>${e(s.direction)}</small></div><label>${s.kind==='Замер'?'Замер бесплатно':(s.direction==='Архитектура'?'Цена от, ₽/м²':(s.name==='Бронирование порогов'?'Цена от, ₽/шт.':'Цена от, ₽'))}<input data-field="price" type="number" min="0" step="0.01" value="${s.kind==='Замер'?0:(s.price_from??'')}" ${s.kind==='Замер'?'disabled':''} /></label><label>Минут<input data-field="duration" type="number" min="15" max="720" step="15" value="${s.duration_minutes??''}" /></label><label>Шаг, мин<input data-field="step" type="number" min="15" max="180" step="15" value="${s.slot_step_minutes??30}" /></label><label class="online-publish"><input data-field="published" type="checkbox" ${s.published?'checked':''}/>На сайте</label><button data-save-booking-service="${e(s.id)}" type="button">Сохранить</button></div>`).join('');}catch(error){onlineBookingMsg(error.message,true);}}
async function onlineBookingSaveService(evn){const btn=evn.target.closest('[data-save-booking-service]');if(!btn)return;const row=btn.closest('[data-service-row]');const get=(key)=>row.querySelector('[data-field="'+key+'"]');btn.disabled=true;
 try{await onlineBookingAPI('/booking-admin',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:'service',id:btn.dataset.saveBookingService,priceFrom:get('price').value,durationMinutes:get('duration').value,stepMinutes:get('step').value,published:get('published').checked})});onlineBookingMsg('Услуга сохранена. Настройки сайта обновились.');}catch(error){onlineBookingMsg(error.message,true);}finally{btn.disabled=false;}}
function initOnlineBookingPanel(){const panel=$('onlineBookingPanel');if(!panel)return;
 $('onlineBookingRefresh').addEventListener('click',()=>onlineBookingLoad());
 $('onlineBookingItems').addEventListener('click',onlineBookingAction);
 $('onlineBookingServicesRefresh').addEventListener('click',onlineBookingLoadServices);
 $('onlineBookingServices').addEventListener('click',onlineBookingSaveService);
 panel.querySelectorAll('.online-booking-settings').forEach(node=>node.addEventListener('toggle',()=>{if(node.open)onlineBookingLoadServices();}));
 // Without Telegram, the CRM still updates its new-booking counter while open.
 if(!window.__solncanetOnlineBookingPoll){
   window.__solncanetOnlineBookingPoll=window.setInterval(()=>{
     if(document.visibilityState==='visible'&&onlineBookingIsManager()&&Date.now()-onlineBookingLastLoad>45000)onlineBookingLoad(true);
   },60000);
 }
}
async function onlineBookingFileLinks(recordId){const target=$('requestR2FilesBox');if(!target||!recordId)return;target.textContent='Проверяем вложения клиента…';
 try{const response=await crmFetch('/booking-files?requestId='+encodeURIComponent(recordId),{cache:'no-store',headers:{'x-admin-password':pwd()}});const data=await response.json();if(!response.ok||!data.ok)throw new Error(data.error||'Не удалось получить файлы');if(current?.id!==recordId)return;
   target.innerHTML=data.files?.filter(f=>f.source==='r2').length?'<b>Вложения из онлайн-записи (Cloudflare R2)</b>'+data.files.filter(f=>f.source==='r2').map(f=>`<div class="r2-line"><a href="${e(f.url)}" target="_blank" rel="noopener">${e(f.name)}</a><span>${(Number(f.size_bytes)/1048576).toFixed(1)} МБ</span></div>`).join(''):'';
 }catch(e){target.textContent='Вложения: '+e.message;}
}

async function payrollApi(action,params={},body) {
  const url="/payroll?"+new URLSearchParams({action,...params});
  const response=await crmFetch(url,{cache:"no-store",headers:{"x-admin-password":pwd(),"content-type":"application/json"},method:body?"POST":"GET",...(body?{body:JSON.stringify(body)}:{})});
  const data=await readJsonResponse(response,"Выплаты");
  if(!response.ok||!data.ok) throw new Error(data.error||"Ошибка сервера");
  return data;
}
async function loadSharedPayrollSettings(){
  if(!hasFullAccess()) {renderPayrollSettings();return;}
  const status=$("payrollSyncStatus");
  try{
    const data=await payrollApi("settings");
    if(data.shared){savePayrollSettings(migratePayrollSettings(data.shared.settings));status.textContent="Ставки загружены из общей базы. Изменения публикуются кнопкой «Сохранить ставки для всех».";}
    else status.textContent="Общих ставок пока нет. Проверьте прежние ставки на своём устройстве и сохраните их для всех.";
  }catch(error){status.textContent=error.message+" Локальные настройки сохранены.";}
  renderPayrollSettings();
}
async function publishPayrollSettings(){
  if(!hasFullAccess()||payrollSettingsPublishing)return;
  payrollSettingsPublishing=true;
  els.savePayrollSettingsBtn.disabled=true;
  const status=$("payrollSyncStatus");
  try{
    const settings=savePayrollSettingsFromForm();
    const data=await payrollApi("settings",{}, {settings});
    savePayrollSettings(migratePayrollSettings(data.shared.settings));
    renderPayrollSettings();
    updateReportPreview();
    status.textContent="Ставки сохранены в общей базе и доступны сотрудникам.";
    msg("Ставки сохранены для всех");
  }catch(error){status.textContent=error.message;msg(error.message);}
  finally{payrollSettingsPublishing=false;els.savePayrollSettingsBtn.disabled=false;}
}
function clearPersonalPayroll(){
  personalPayrollSequence++;
  if($("myPayrollResult"))$("myPayrollResult").innerHTML="";
  if(els.reportPreview)els.reportPreview.innerHTML="";
  if(els.payrollSettingsBody)els.payrollSettingsBody.innerHTML="";
  if(els.installersBody)els.installersBody.innerHTML="";
  payoutRequestId=null;payoutRequestFingerprint="";
  if($("myPayrollMessage"))$("myPayrollMessage").textContent="";
  if($("payoutAmount"))$("payoutAmount").value="";
  if($("payoutComment"))$("payoutComment").value="";
  if($("myPayrollWorker"))$("myPayrollWorker").value="";
}
function initPersonalPayroll(){
  const worker=$("myPayrollWorker");
  worker.innerHTML=WORKER_PROFILES.map(w=>'<option value="'+e(w.key)+'">'+e(w.full)+'</option>').join("");
   $("myPayrollFrom").value="";$("myPayrollTo").value="";$("payoutDate").value=today();$("payoutDate").max=today();
  $("myPayrollRefresh").addEventListener("click",loadPersonalPayroll);
  ["myPayrollWorker","myPayrollFrom","myPayrollTo"].forEach(id=>$(id).addEventListener("change",loadPersonalPayroll));
  document.querySelectorAll("[data-payroll-period]").forEach(b=>b.addEventListener("click",()=>{
    const now=today();
    if(b.dataset.payrollPeriod==="all"){ $("myPayrollFrom").value="";$("myPayrollTo").value=""; }
    else if(b.dataset.payrollPeriod==="month"){ $("myPayrollFrom").value=monthStart();$("myPayrollTo").value=now; }
    else if(b.dataset.payrollPeriod==="last"){const d=new Date(now.slice(0,7)+"-01T12:00:00+05:00");d.setUTCDate(0);const last=dateY(d);$("myPayrollFrom").value=last.slice(0,7)+"-01";$("myPayrollTo").value=last;}
    else {$("myPayrollFrom").value=now.slice(0,4)+"-01-01";$("myPayrollTo").value=now;}
    loadPersonalPayroll();
  }));
  $("payoutForm").addEventListener("submit",savePersonalPayout);
}
function getPersonalPayrollWorker(){
  return hasFullAccess()? $("myPayrollWorker").value:currentUser?.worker;
}
async function loadPersonalPayroll(){
  if(!currentUser||activeSection!=="myPayroll") return;
  const sequence=++personalPayrollSequence;
  const admin=hasFullAccess();
  $("myPayrollWorkerLabel").hidden=!admin;
  $("payoutForm").hidden=!admin;
  if(admin&&!$("myPayrollWorker").value) $("myPayrollWorker").value=currentUser.worker||WORKERS[0];
  const worker=getPersonalPayrollWorker();
  if(!worker){$("myPayrollMessage").textContent="Добавьте монтажника и выберите сотрудника."; $("myPayrollResult").innerHTML="";return;}
  $("myPayrollName").textContent=workerLabel(worker);
  const from=$("myPayrollFrom").value,to=$("myPayrollTo").value;
  document.querySelectorAll("[data-payroll-period]").forEach(b=>{const period=b.dataset.payrollPeriod,now=today(),d=new Date(now.slice(0,7)+"-01T12:00:00+05:00");d.setUTCDate(0);const last=dateY(d);const active=period==="all"?!from&&!to:period==="month"?from===monthStart()&&to===now:period==="year"?from===now.slice(0,4)+"-01-01"&&to===now:from===last.slice(0,7)+"-01"&&to===last;b.setAttribute("aria-pressed",String(Boolean(active)));});
  const status=$("myPayrollMessage"),result=$("myPayrollResult");
  result.innerHTML="";
  if(from&&to&&from>to){status.textContent="Укажите корректные даты начала и окончания.";return;}
  status.textContent="Загружаем данные…";
  try{
    const data=await payrollApi("personal",{worker,from,to});
    if(sequence!==personalPayrollSequence)return;
    const r=data.report;
    const card=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
    const paid=card("Выплачено",payrollMoney(data.paid));
    let blocks=paid+card("Монтажей",r.jobs);
    if(data.configured){
      blocks+=card("Расчёт за монтажи",payrollMoney(r.accrued))+card("Объём архитектуры, м²",payrollNumber(r.m2));
    }
    const breakdown=data.configured?'<section class="card personal-payroll-breakdown"><h2>Расчёт за выбранный период</h2><dl><div><dt>Архитектура</dt><dd>'+payrollMoney(r.architecture)+'</dd></div>'+(tyumenMode()?'':'<div><dt>Авто</dt><dd>'+payrollMoney(r.auto)+'</dd></div>')+'<div><dt>Надбавки по заказам</dt><dd>'+payrollMoney(r.orderBonus)+'</dd></div><div><dt>Доплата *</dt><dd>'+payrollMoney(r.adjustment)+'</dd></div><div><dt>Аванс / удержание *</dt><dd>'+payrollMoney(r.advance)+'</dd></div><div><dt>Итого к выплате *</dt><dd>'+payrollMoney(r.accrued+r.adjustment-r.advance)+'</dd></div></dl><p class="muted-text">* Доплата и удержание не привязаны к выбранным датам.</p></section>':'<section class="card"><p>Суммы появятся после сохранения ставок администратором.</p></section>';
    const detail=r?'<section class="card"><h2>Мои монтажи</h2><div class="personal-payroll-table"><table><thead><tr><th>Дата</th><th>Объект</th><th>Кол-во чел</th><th>м²</th><th>Ставка</th><th>Базовая оплата</th><th>Надбавка</th><th>Итого</th></tr></thead><tbody>'+ (r.details.map(d=>'<tr><td>'+e(d.date)+'</td><td>'+e(d.object)+'<small>'+e(d.direction)+'</small></td><td>'+d.crewSize+'</td><td>'+(d.direction==="Авто"?"—":payrollNumber(d.m2))+'</td><td>'+(d.direction==="Авто"?"—":(data.configured?payrollMoney(d.rate):"—"))+'</td><td>'+(data.configured?payrollMoney(d.amount):"—")+'</td><td>'+(data.configured?payrollMoney(d.bonus):"—")+'</td><td><b>'+(data.configured?payrollMoney(d.total):"—")+'</b></td></tr>').join("")||'<tr><td colspan="8">Нет работ за период</td></tr>')+'</tbody></table></div></section>':'';
    const payoutRows=data.payouts.map(p=>'<tr><td>'+e(p.paid_on)+'</td><td><b>'+payrollMoney(p.amount)+'</b></td><td>'+e(p.comment||"—")+'</td></tr>').join("")||'<tr><td colspan="3">Нет выплат за период</td></tr>';
    result.innerHTML='<section class="stats personal-payroll-stats">'+blocks+'</section>'+breakdown+'<section class="card"><h2>История выплат</h2><div class="personal-payroll-table"><table><thead><tr><th>Дата выплаты</th><th>Сумма</th><th>Комментарий</th></tr></thead><tbody>'+payoutRows+'</tbody></table></div></section>'+detail;
    status.textContent=data.configured?"":"Ставки пока не сохранены.";
  }catch(error){if(sequence===personalPayrollSequence)status.textContent=error.message;}
}
var payoutRequestId, payoutRequestFingerprint;
async function savePersonalPayout(event){
  event.preventDefault();
  if(!hasFullAccess()||payoutSaving)return;
  const worker=getPersonalPayrollWorker();
  const amount=Number($("payoutAmount").value);
  if(!worker||!amount||amount<=0)return;
  if(!confirm("Записать выплату "+payrollMoney(amount)+" — "+workerLabel(worker)+"?"))return;
  payoutSaving=true;$("payoutSave").disabled=true;
  try{
    const payload={worker,date:$("payoutDate").value,amount,comment:$("payoutComment").value};
    const fingerprint=JSON.stringify(payload);
    if(!payoutRequestId||payoutRequestFingerprint!==fingerprint){payoutRequestId=crypto.randomUUID();payoutRequestFingerprint=fingerprint;}
    await payrollApi("payout",{}, {id:payoutRequestId,...payload});
    payoutRequestId=null;payoutRequestFingerprint="";$("payoutAmount").value="";$("payoutComment").value="";
    msg("Выплата записана");await loadPersonalPayroll();
  }catch(error){$("myPayrollMessage").textContent=error.message;}
  finally{payoutSaving=false;$("payoutSave").disabled=false;}
}

// Shared, server-authorized directory. Account passwords are write-only.
async function crmDirectoryApi(body){
 const r=await crmFetch('/crm-directory',{method:body?'POST':'GET',headers:{'x-admin-password':pwd(),'content-type':'application/json'},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});
 const d=await readJsonResponse(r,'Настройки филиала');if(!r.ok||!d.ok)throw Error(d.error||'Не удалось сохранить настройки');return d;
}
function directoryMessage(text,error=false){const node=$('directoryMessage');node.textContent=text;node.classList.toggle('is-error',error);}
function renderBranchDirectory(){
 const d=crmDirectoryState;if(!d)return;
 $('directoryCity').textContent=crmCityName();
 const accounts=d.accounts.filter(a=>a.role!=='owner'||crmActiveBranch==='ekb');
 const rows=accounts.map(a=>({a,w:d.installers.find(w=>w.key===a.worker)}));
 for(const w of d.installers)if(!w.deleted&&!accounts.some(a=>a.worker===w.key))rows.push({a:null,w});
 $('directoryAccounts').innerHTML=rows.map(({a,w})=>{
  const role=a?.role==='owner'?'Владелец':a?.role==='admin'?'Руководитель':'Сотрудник';
  const canEdit=!a||d.canManageAdmins||a.id===currentUser.id||a.role==='staff';
  const attr=a?'data-dir-account="'+e(a.id)+'"':'data-dir-worker="'+e(w.key)+'"';
  return '<tr><td><b>'+e(w?.full||a.name)+'</b></td><td>'+role+(w&&w.active!==false?' · Монтажник':'')+'</td><td>'+(!a?'Без аккаунта':a.active?'Активен':'Отключён')+'</td><td>'+(canEdit?'<button type="button" class="ghost-small" '+attr+'>Изменить</button>':'—')+'</td></tr>';
 }).join('')||'<tr><td colspan="4">Нет сотрудников</td></tr>';
}
async function loadBranchDirectory(){
 if(!hasFullAccess())return;directoryMessage('Загрузка…');
 try{crmDirectoryState=await crmDirectoryApi();setWorkerDirectory(crmDirectoryState.installers);renderBranchDirectory();directoryMessage('');}catch(error){directoryMessage(error.message,true);}
}
function openAccountEditor(id='',key=''){
 const d=crmDirectoryState;if(!d)return;const a=d.accounts.find(x=>x.id===id),w=d.installers.find(x=>x.key===(a?.worker||key));
 $('accountEditor').hidden=false;$('accountId').value=a?.id||'';$('accountWorker').value=w?.key||'';$('accountName').value=w?.full||a?.name||'';$('accountPassword').value='';
 const own=a?.id===currentUser.id;
 const roles=a?.role==='owner'?[['owner','Владелец обоих филиалов']]:d.canManageAdmins?[['staff','Сотрудник'],['admin','Руководитель филиала']]:own&&a.role==='admin'?[['admin','Руководитель филиала']]:[['staff','Сотрудник']];
 $('accountRole').innerHTML=roles.map(([val,title])=>'<option value="'+val+'">'+title+'</option>').join('');$('accountRole').value=a?.role||'staff';$('accountRole').disabled=own||a?.role==='owner'||(!a&&!!w);$('accountPassword').oninput=()=>{if(!a&&w){$('accountRole').disabled=!$('accountPassword').value.trim();$('accountActive').disabled=!$('accountPassword').value.trim();}};
 $('accountInstaller').checked=!!w&&w.active!==false;$('accountActive').checked=a?.active!==false;$('accountActive').disabled=own||a?.role==='owner'||(!a&&!!w);
 $('accountPassword').required=!a&&!w;$('accountPassword').placeholder=a?'Оставьте пустым, чтобы не менять':w?'Для создания аккаунта — от 10 символов':'Не менее 10 символов';
 $('directoryDeleteEmployee').hidden=(!a&&!w)||own||a?.role==='owner';$('accountName').focus();
}
function applyEmployeeDirectory(data,message){crmDirectoryState=data;setWorkerDirectory(data.installers);renderPayrollSettings();$('accountEditor').hidden=true;renderBranchDirectory();renderAll();directoryMessage(message);}
function initBranchDirectoryUI(){
 const a=$('directoryAccounts');if(!a)return;
 a.addEventListener('click',ev=>{const b=ev.target.closest('[data-dir-account],[data-dir-worker]');if(b)openAccountEditor(b.dataset.dirAccount||'',b.dataset.dirWorker||'');});
 $('directoryAddAccount').onclick=()=>openAccountEditor();$('directoryRefresh').onclick=loadBranchDirectory;
 document.querySelectorAll('[data-dir-close]').forEach(b=>b.onclick=()=>{$('accountEditor').hidden=true;});
 $('accountEditor').onsubmit=async ev=>{
  ev.preventDefault();if(!crmDirectoryState)return;const b=$('directoryAccountSave');b.disabled=true;$('directoryDeleteEmployee').disabled=true;
  const password=$('accountPassword').value.trim(),id=$('accountId').value,key=$('accountWorker').value,name=$('accountName').value,installer=$('accountInstaller').checked;
  try{
   const payload=!id&&key&&!password?{action:'installer',key,full:name,active:installer}:{action:'account',id,name,role:$('accountRole').value,worker:key,installer,active:$('accountActive').checked,password};
   const data=await crmDirectoryApi({...payload,revision:crmDirectoryState.revision});
   if(id===currentUser.id){if(password)localStorage.setItem(storage.password,password);location.reload();return;}
   applyEmployeeDirectory(data,'Сотрудник сохранён.');
  }catch(error){directoryMessage(error.message,true);}finally{b.disabled=false;$('directoryDeleteEmployee').disabled=false;}
 };
 $('directoryDeleteEmployee').onclick=async()=>{
  if(!confirm('Удалить сотрудника? Доступ будет закрыт, история монтажей и выплат сохранится.'))return;
  const b=$('directoryDeleteEmployee');b.disabled=true;$('directoryAccountSave').disabled=true;
  try{const data=await crmDirectoryApi({action:'deleteEmployee',revision:crmDirectoryState.revision,id:$('accountId').value,key:$('accountWorker').value});applyEmployeeDirectory(data,'Сотрудник удалён.');}catch(error){directoryMessage(error.message,true);}finally{b.disabled=false;$('directoryAccountSave').disabled=false;}
 };
}

// Fast gallery: session-only bounded cache; originals never retained in cache.

function galleryClear(){
 galleryEpoch++;galleryViewSeq++;galleryCache.clear();galleryPending.clear();galleryBytes=0;
 if($('filePreviewContent')?.classList.contains('gallery-mode'))$('filePreviewDialog').close();
 document.querySelectorAll('.crm-gallery').forEach(x=>x.remove());
}
function galleryIsPhoto(f){return /\.(jpe?g|png|webp|bmp|avif|gif)$/i.test(f.originalName||f.name||'');}
async function galleryCompress(blob){
 if(!/\.(jpe?g|png|webp|bmp|avif|gif)$/i.test(blob.name||'')&&!/^image\/(jpeg|png|webp|bmp|avif|gif)$/.test(blob.type))return null;
 const url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);for(const q of [.78,.62,.45,.3]){const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b&&b.size<=524288)return b;}return null;}finally{URL.revokeObjectURL(url);}
}
function galleryKey(f){return JSON.stringify([crmActiveBranch,currentUser?.id,f.requestId,f.key,f.uploadedAt]);}
function galleryTrim(){const now=Date.now();for(const [k,v] of galleryCache){if(now-v.time>7*86400000){galleryBytes-=v.blob.size;galleryCache.delete(k);}}while(galleryBytes>100*1024*1024){const k=galleryCache.keys().next().value;galleryBytes-=galleryCache.get(k).blob.size;galleryCache.delete(k);}}
async function galleryRead(f,quality,signal){
 const controller=new AbortController();
 const abort=()=>controller.abort();
 if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,60000);
 try{return await b2Api('read',{signal:controller.signal},{requestId:f.requestId,key:f.key,...(quality==='SD'?{quality:'preview'}:{})});}
 catch(e){if(e.name==='AbortError'&&!signal?.aborted)throw Error('Истекло время ожидания. Повторите попытку.');throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
async function gallerySmall(f){
 const k=galleryKey(f);galleryTrim();
 if(galleryCache.has(k)){const v=galleryCache.get(k);galleryCache.delete(k);galleryCache.set(k,v);return v.blob;}
 if(galleryPending.has(k))return galleryPending.get(k);
 const epoch=galleryEpoch;
 const task=(async()=>{
  const raw=await galleryRead(f,'SD');
  const b=f.previewId&&raw.type==='image/jpeg'&&raw.size<=524288?raw:await galleryCompress(raw);
  if(!b)throw Error('Маленькая копия недоступна');
  if(epoch===galleryEpoch){galleryCache.set(k,{blob:b,time:Date.now()});galleryBytes+=b.size;galleryTrim();}
  return b;
 })();
 galleryPending.set(k,task);try{return await task;}finally{if(galleryPending.get(k)===task)galleryPending.delete(k);}
}
// Create the image off-screen; attach it only after it has loaded, never show a broken image.
async function galleryImage(blob,name){
 const img=new Image();img.alt=name||'Фото';img.decoding='async';img.draggable=false;
 const url=URL.createObjectURL(blob);
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Не удалось декодировать фото'));img.src=url;});return img;}
 finally{img.onload=img.onerror=null;URL.revokeObjectURL(url);}
}
function gallerySpinner(){
 const spinner=document.createElement('span');spinner.className='crm-spinner';spinner.setAttribute('aria-hidden','true');return spinner;
}
function renderGallery(box,files){
 const photos=files.filter(f=>f.provider==='b2'&&galleryIsPhoto(f));
 const panel=document.createElement('section');panel.className='crm-gallery';
 const zip=document.createElement('button');zip.type='button';zip.textContent='Скачать все файлы ZIP';zip.onclick=()=>galleryZip(files,zip);
 if(files.length)panel.append(zip);
 if(!photos.length){if(files.length)box.prepend(panel);return;}
 const status=document.createElement('p');status.className='crm-gallery-status';status.setAttribute('role','status');status.textContent='Подготовка фото…';panel.append(status);
 const grid=document.createElement('div');grid.className='crm-gallery-grid';panel.append(grid);
 let done=0,failed=0;const epoch=galleryEpoch;
 const active=()=>panel.isConnected&&epoch===galleryEpoch;
 const jobs=photos.map(f=>{
  const b=document.createElement('button');b.type='button';b.className='crm-gallery-tile';b.dataset.state='loading';b.setAttribute('aria-busy','true');
  const name=f.originalName||f.name||'Фото';b.title=name;b.setAttribute('aria-label','Просмотреть '+name);
  const media=document.createElement('span');media.className='crm-gallery-media';
  const placeholder=document.createElement('span');placeholder.className='crm-gallery-placeholder';placeholder.append(gallerySpinner());media.append(placeholder);
  const label=document.createElement('span');label.className='crm-gallery-label';label.textContent=name;
  b.append(media,label);b.onclick=()=>galleryOpen(f,photos);grid.append(b);
  return async()=>{
   try{
    const blob=await gallerySmall(f);if(!active())return;
    const img=await galleryImage(blob,name);if(!active())return;
    media.replaceChildren(img);b.dataset.state='ready';
   }catch{
    failed++;if(active()){
     placeholder.textContent='Не загрузилось';const retry=document.createElement('small');retry.textContent='Нажмите для просмотра';placeholder.append(retry);b.dataset.state='error';
    }
   }finally{
    done++;if(active()){b.removeAttribute('aria-busy');status.textContent=`Фото: ${done-failed} из ${photos.length}${failed?' · не загрузилось: '+failed:''}`;}
   }
  };
 });
 let next=0;const run=async()=>{while(active()&&next<jobs.length)await jobs[next++]();};
 box.prepend(panel);void Promise.all([run(),run(),run()]);
}
// A local image viewport, independent of page scrolling and browser zoom.
// Scale is relative to the image fitted inside the stage (1 = fit).
function createPhotoViewport(stage,surface,onSwipe){
 let image=null,scale=1,x=0,y=0,w=0,h=0,vw=0,vh=0,dead=false;
 const pointers=new Map(),listeners=[];let start=null,multi=false,dragged=false;
 const reset=document.createElement('button');reset.type='button';reset.className='crm-zoom-reset';reset.hidden=true;
 reset.title='Вернуть исходный масштаб';reset.setAttribute('aria-label','Сбросить масштаб фото');stage.append(reset);
 const add=(target,name,fn,options)=>{target.addEventListener(name,fn,options);listeners.push(()=>target.removeEventListener(name,fn,options));};
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const draw=()=>{
  if(!image||!w||!h||!vw||!vh)return;
  x=w*scale<=vw?(vw-w*scale)/2:clamp(x,vw-w*scale,0);
  y=h*scale<=vh?(vh-h*scale)/2:clamp(y,vh-h*scale,0);
  image.style.width=w+'px';image.style.height=h+'px';image.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  stage.classList.toggle('is-zoomed',scale>1.001);reset.hidden=scale<=1.001;reset.textContent=Math.round(scale*100)+'% · сброс';
 };
 const center=()=>({u:w?clamp((vw/2-x)/(w*scale),0,1):.5,v:h?clamp((vh/2-y)/(h*scale),0,1):.5});
 const fit=(preserve=true,point=null)=>{
  const c=point||center();vw=stage.clientWidth;vh=stage.clientHeight;
  if(!image||!vw||!vh||!image.naturalWidth||!image.naturalHeight)return;
  const ratio=Math.min(vw/image.naturalWidth,vh/image.naturalHeight);
  w=image.naturalWidth*ratio;h=image.naturalHeight*ratio;
  if(!preserve)scale=1;
  x=vw/2-(preserve?c.u:.5)*w*scale;y=vh/2-(preserve?c.v:.5)*h*scale;draw();
 };
 const local=ev=>{const r=stage.getBoundingClientRect();return {x:ev.clientX-r.left,y:ev.clientY-r.top};};
 const zoom=(target,at)=>{
  if(!image)return;
  const next=clamp(target,1,16),k=next/scale;
  x=at.x-(at.x-x)*k;y=at.y-(at.y-y)*k;scale=next;draw();
 };
 const resetZoom=()=>{scale=1;x=0;y=0;draw();};
 add(reset,'click',resetZoom);
 add(stage,'wheel',ev=>{
  if(!image||!surface.contains(ev.target))return;
  ev.preventDefault();const delta=ev.deltaY*(ev.deltaMode===1?16:ev.deltaMode===2?vh:1);
  zoom(scale*Math.exp(-clamp(delta,-600,600)*.002),local(ev));
 },{passive:false});
 const pair=()=>[...pointers.values()].slice(0,2);
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 add(stage,'pointerdown',ev=>{
  if(!image||!surface.contains(ev.target)||(ev.pointerType==='mouse'&&ev.button!==0))return;
  const p=local(ev);pointers.set(ev.pointerId,p);
  if(pointers.size===1){start={...p,type:ev.pointerType};dragged=false;multi=false;}
  else{multi=true;dragged=true;}
  try{stage.setPointerCapture(ev.pointerId);}catch(_){}
  if(scale>1||pointers.size>1)stage.classList.add('is-dragging');
  ev.preventDefault();
 });
 add(stage,'pointermove',ev=>{
  const old=pointers.get(ev.pointerId);if(!old)return;
  const current=local(ev),before=pair();
  pointers.set(ev.pointerId,current);
  if(pointers.size>=2){
   const after=pair(),a=midpoint(...before),b=midpoint(...after);
   const d0=distance(...before),d1=distance(...after);
   if(d0>2&&d1>2)zoom(scale*d1/d0,a);
   x+=b.x-a.x;y+=b.y-a.y;draw();
   multi=true;dragged=true;
  }else if(scale>1.001){
   x+=current.x-old.x;y+=current.y-old.y;draw();dragged=true;
  }
  ev.preventDefault();
 });
 const end=(ev,cancel=false)=>{
  if(!pointers.has(ev.pointerId))return;
  const p=local(ev);pointers.delete(ev.pointerId);
  if(!pointers.size){
   stage.classList.remove('is-dragging');
   if(!cancel&&!multi&&!dragged&&start?.type==='touch'&&scale<=1.001){
    const dx=p.x-start.x,dy=p.y-start.y;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.3)onSwipe?.(dx<0?1:-1);
   }
   start=null;multi=false;dragged=false;
  }
 };
 add(stage,'pointerup',ev=>end(ev));
 add(stage,'pointercancel',ev=>end(ev,true));
 add(stage,'lostpointercapture',ev=>end(ev,true));
 add(stage,'dblclick',ev=>{if(image&&surface.contains(ev.target)){ev.preventDefault();scale>1.001?resetZoom():zoom(2.5,local(ev));}});
 add(stage,'keydown',ev=>{
  if(!image||!['+','=','-','0'].includes(ev.key))return;
  ev.preventDefault();if(ev.key==='0')resetZoom();else zoom(scale*(ev.key==='-'?1/1.35:1.35),{x:vw/2,y:vh/2});
 });
 const resize=()=>{if(!dead)fit(true);};
 let observer=null;if(typeof ResizeObserver==='function'){observer=new ResizeObserver(resize);observer.observe(stage);}else add(window,'resize',resize);
 return {
  setImage(img,preserve=false){const c=center();image=img;img.draggable=false;surface.replaceChildren(img);fit(preserve,c);},
  clear(){image=null;scale=1;x=y=w=h=0;surface.replaceChildren();reset.hidden=true;pointers.clear();start=null;stage.classList.remove('is-zoomed','is-dragging');},
  destroy(){dead=true;observer?.disconnect();listeners.forEach(fn=>fn());pointers.clear();reset.remove();}
 };
}
function attachSinglePhotoViewport(img,container){
 const stage=document.createElement('div');stage.className='crm-single-photo-stage';stage.tabIndex=0;
 stage.setAttribute('aria-label','Фото: колесо мыши или жест двумя пальцами для масштаба, перетаскивание для перемещения');
 const surface=document.createElement('div');surface.className='crm-gallery-surface';stage.append(surface);img.before(stage);
 const view=createPhotoViewport(stage,surface);
 const show=()=>{if(img.naturalWidth&&stage.isConnected)view.setImage(img);};
 if(img.complete){if(img.naturalWidth)show();else stage.remove();}
 else{surface.append(img);img.addEventListener('load',show,{once:true});img.addEventListener('error',()=>stage.remove(),{once:true});}
 return ()=>{img.removeEventListener('load',show);view.destroy();};
}
function galleryOpen(file,photos){
 photos=photos||sortFileList(filesCache.filter(f=>String(f.requestId)===String(file.requestId)&&f.provider==='b2'&&galleryIsPhoto(f)));
 if(!photos.some(f=>f.key===file.key))photos=[file];
 let index=photos.findIndex(f=>f.key===file.key);
 const d=$('filePreviewDialog'),content=$('filePreviewContent');
 releaseB2Preview();content.classList.remove('fv-mode');content.classList.add('gallery-mode');
 $('filePreviewOpenLink').style.display='none';$('filePreviewDownloadLink').style.display='none';
 if(!d.open)d.showModal();
 const seq=++galleryViewSeq,previewSeq=b2PreviewSeq;
 let frame=0,controller=null,quality='SD',displayed='',displayedKey='',img=null;
 const active=()=>d.open&&seq===galleryViewSeq&&previewSeq===b2PreviewSeq;
 const wrap=document.createElement('div');wrap.className='crm-gallery-view';
 const nav=document.createElement('div');nav.className='crm-gallery-nav';
 const button=(label,cls,fn,title)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;if(title){b.title=title;b.setAttribute('aria-label',title);}return b;};
 const prev=button('‹','gallery-arrow',()=>move(-1),'Предыдущее фото');
 const next=button('›','gallery-arrow',()=>move(1),'Следующее фото');
 prev.disabled=next.disabled=photos.length<2;
 const qualityGroup=document.createElement('div');qualityGroup.className='gallery-quality';qualityGroup.setAttribute('role','group');qualityGroup.setAttribute('aria-label','Качество фото');
 const sd=button('SD','gallery-quality-button',()=>show('SD'),'SD — сжатое фото');
 const hd=button('HD','gallery-quality-button',()=>show('HD'),'HD — оригинальное качество');
 qualityGroup.append(sd,hd);
 const download=button('Скачать','gallery-download',async()=>{const f=photos[index];download.disabled=true;try{await downloadB2(f);}finally{download.disabled=false;}},'Скачать оригинальное фото');
 nav.append(prev,qualityGroup,next,download);
 const stage=document.createElement('div');stage.className='crm-gallery-stage';
 const surface=document.createElement('div');surface.className='crm-gallery-surface';
 const notice=document.createElement('div');notice.className='crm-gallery-notice';notice.setAttribute('role','status');
 stage.append(surface,notice);wrap.append(nav,stage);content.replaceChildren(wrap);
 stage.tabIndex=0;stage.setAttribute('aria-label','Фото: колесо мыши или жест двумя пальцами для масштаба, перетаскивание для перемещения');
 const viewport=createPhotoViewport(stage,surface,n=>move(n));
 const select=q=>{quality=q;sd.setAttribute('aria-pressed',String(q==='SD'));hd.setAttribute('aria-pressed',String(q==='HD'));};
 const loading=q=>{notice.dataset.state='loading';notice.hidden=false;notice.replaceChildren(gallerySpinner(),document.createTextNode(q==='HD'?'Загрузка HD…':'Загрузка фото…'));stage.setAttribute('aria-busy','true');};
 const error=(q,err)=>{notice.dataset.state='error';notice.hidden=false;notice.replaceChildren(document.createTextNode(q==='HD'?'Не удалось загрузить HD. ':'Не удалось загрузить SD. '),button('Повторить','gallery-retry',()=>show(q)));notice.title=err?.message||'';};
 const show=async(q='SD')=>{
  if(!active())return;
  const f=photos[index],name=f.originalName||f.name||'Фото',key=galleryKey(f);
  // Retain the current image during a quality change, but never show the previous photo on navigation.
  const same=displayedKey===key&&!!img;
  if(same&&displayed===q){++frame;controller?.abort();select(q);notice.hidden=true;stage.removeAttribute('aria-busy');return;}
  if(quality===q&&same&&stage.getAttribute('aria-busy')==='true')return;
  const ticket=++frame;controller?.abort();controller=new AbortController();const signal=controller.signal;
  if(!same){viewport.clear();img=null;displayed='';displayedKey='';stage.classList.remove('has-image');}
  select(q);$('filePreviewTitle').textContent=name;$('filePreviewMeta').textContent=`Фото ${index+1} из ${photos.length}`;loading(q);
  const currentFrame=()=>active()&&ticket===frame&&!signal.aborted;
  try{
   const blob=q==='HD'?await galleryRead(f,'HD',signal):await gallerySmall(f);
   if(!currentFrame())return;
   const candidate=await galleryImage(blob,name);if(!currentFrame())return;
   viewport.setImage(candidate,same);img=candidate;displayed=q;displayedKey=key;stage.classList.add('has-image');notice.hidden=true;
  }catch(err){
   if(currentFrame()){if(same)select(displayed);error(q,err);}
  }finally{if(currentFrame())stage.removeAttribute('aria-busy');}
 };
 const move=n=>{if(photos.length<2)return;index=(index+n+photos.length)%photos.length;void show('SD');};
 const keys=ev=>{if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();move(ev.key==='ArrowLeft'?-1:1);}};
 d.addEventListener('keydown',keys);
 b2PreviewCleanup.push(()=>{controller?.abort();viewport.destroy();d.removeEventListener('keydown',keys);content.classList.remove('gallery-mode');content.replaceChildren();});
 void show('SD');
}
// ZIP STORE, UTF-8 filenames, CRC32; bounded memory on mobile.
async function galleryZip(files,button){const limit=250*1024*1024;let total=0,offset=0;const parts=[],central=[],used=new Set();const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});const header=(n)=>{const a=new Uint8Array(n),v=new DataView(a.buffer);return {a,w:(p,x)=>v.setUint16(p,x,true),d:(p,x)=>v.setUint32(p,x,true)};};button.disabled=true;try{if(files.some(f=>f.provider!=='b2'))throw Error('В заявке есть старые вложения Google Drive. Скачайте их отдельно: доступ к оригиналам зависит от Google.');if(files.reduce((n,f)=>n+f.size,0)>limit)throw Error('Архив больше 250 МиБ. Скачайте файлы отдельно.');for(const [i,f] of files.entries()){button.textContent=`Архив: ${i+1} из ${files.length}`;const blob=await b2Api('read',{},{requestId:f.requestId,key:f.key});total+=blob.size;if(total>limit)throw Error('Архив больше 250 МиБ');let name=(f.originalName||'file').replace(/[\\/\x00-\x1f]/g,'_');if(name==='.'||name==='..')name='file';const base=name;let n=1;while(used.has(name))name=`${n++}_${base}`;used.add(name);const bytes=new TextEncoder().encode(name);let crc=0xffffffff;for(const b of new Uint8Array(await blob.arrayBuffer()))crc=table[(crc^b)&255]^(crc>>>8);crc=(crc^0xffffffff)>>>0;const h=header(30);h.d(0,0x04034b50);h.w(4,20);h.w(6,2048);h.d(14,crc);h.d(18,blob.size);h.d(22,blob.size);h.w(26,bytes.length);parts.push(h.a,bytes,blob);const c=header(46);c.d(0,0x02014b50);c.w(4,20);c.w(6,20);c.w(8,2048);c.d(16,crc);c.d(20,blob.size);c.d(24,blob.size);c.w(28,bytes.length);c.d(42,offset);central.push(c.a,bytes);offset+=30+bytes.length+blob.size;}const end=header(22);end.d(0,0x06054b50);end.w(8,files.length);end.w(10,files.length);end.d(12,central.reduce((n,a)=>n+a.length,0));end.d(16,offset);const url=URL.createObjectURL(new Blob([...parts,...central,end.a],{type:'application/zip'}));const a=document.createElement('a');a.href=url;a.download='Заявка-'+files[0].requestId+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}catch(e){msg(e.message);alert(e.message);}finally{button.disabled=false;button.textContent='Скачать все файлы ZIP';}}
