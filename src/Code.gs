/** @OnlyCurrentDoc */
/** NET WORTH TRACKER v3.2 — builder + automation. Menu "💰 Tracker".
 *  Free template · GitHub: https://github.com/siddarthkrishnamoorthi-hue
 *  LinkedIn: https://www.linkedin.com/in/siddarth-krishnamoorthi/
 *  This script holds NO personal data. Everything you own, owe or earn lives in the sheet.
 *  Rebuilding the layout keeps your data: old tabs are parked, your rows are copied into the
 *  new layout by column name, checked, and only then are the old tabs removed. */
const NAMES = {DASH:'Net Worth Dashboard', MOB:'📱 Mobile', STK:'Stocks', MF:'MF', BND:'Bonds & EPF', GLD:'Gold & Silver', DEBT:'Debt', PAY:'Payments', INC:'Passive Income', CF:'Income & Tax', OTH:'Other Assets', GOAL:'Goals & Plans', INS:'Insurance', SNAP:'Snapshots', SET:'Settings', HELP:'How to use'};
const ORDER = ['DASH','MOB','STK','MF','BND','GLD','DEBT','PAY','INC','CF','OTH','GOAL','INS','SNAP','SET','HELP'];
const C = {navy:'#0F172A', navy2:'#1E293B', indigo:'#4F46E5', teal:'#0D9488', green:'#16A34A', red:'#DC2626', amber:'#F59E0B', gold:'#B7791F', violet:'#7C3AED',
  inHdr:'#FEF3C7', inBg:'#FFFBEB', autoHdr:'#E2E8F0', grey:'#F1F5F9', card:'#FFFFFF', page:'#F8FAFC', line:'#E2E8F0', muted:'#64748B', ink:'#0F172A', fill:'#FDE68A', soft:'#EEF2FF'};
const INR = '[>=100000]"₹"##\\,##\\,##0;[<=-100000]"₹"##\\,##\\,##0;"₹"#,##0';
const INR2 = '[>=100000]"₹"##\\,##\\,##0.00;[<=-100000]"₹"##\\,##\\,##0.00;"₹"#,##0.00';
const PCT = '0.00%';
const DT = 'dd-mmm-yyyy';
const PAL = ['#4F46E5','#0D9488','#F59E0B','#EC4899','#0EA5E9','#8B5CF6','#94A3B8','#F97316','#22C55E','#64748B'];
const OLD = '__old_';
const Q = k => `'${NAMES[k]}'`;
const D = (k,c) => `FILTER(${Q(k)}!$${c}$5:$${c},ROW(${Q(k)}!$${c}$5:$${c})>ROW(${Q(k)}!$${c}$5))`;   // data rows of a column (row 5 = header)
const R = (k,c) => `${Q(k)}!$${c}$5:$${c}`;           // header + data (for SUMIFS / XLOOKUP)
const d = c => `FILTER($${c}$5:$${c},ROW($${c}$5:$${c})>ROW($${c}$5))`;
const r = c => `$${c}$5:$${c}`;
const inrT = e => `LET(v_,${e},IF(ISNUMBER(v_),TEXT(v_,IF(ABS(v_)>=100000,"₹##\\,##\\,##0","₹#,##0")),v_))`;
const hide = (flag,e) => `IF(${flag},"₹ ••••••",${e})`;
const FYT = e => `"FY "&(YEAR(${e})-IF(MONTH(${e})<4,1,0))&"-"&RIGHT(YEAR(${e})-IF(MONTH(${e})<4,1,0)+1,2)`;
const slabTax = (x,tbl) => `LET(x_,${x},lo_,FILTER(INDEX(${tbl},0,1),ISNUMBER(INDEX(${tbl},0,1))),rt_,FILTER(INDEX(${tbl},0,2),ISNUMBER(INDEX(${tbl},0,1))),n_,ROWS(lo_),SUM(MAP(SEQUENCE(n_),LAMBDA(i_,INDEX(rt_,i_)*MAX(0,MIN(x_,IF(i_<n_,INDEX(lo_,i_+1),9E+99))-INDEX(lo_,i_))))))`;
function colL(n){ let s=''; while(n>0){ const m=(n-1)%26; s=String.fromCharCode(65+m)+s; n=Math.floor((n-1)/26); } return s; }

/* Dropdown lists (Settings row 4 headers, values from row 5). Order fixes the column letters (Y = first). */
const VERSION = '3.2';
const CLASSES = ['Equity','Debt','Gold & Silver','Hybrid','Retirement','Cash','Real Estate','Crypto','Other'];
const LISTS = [
  ['Markets',['India','US']],
  ['Stock Txn Types',['Opening','Buy','Sell']],
  ['Brokers / Platforms',['Zerodha','Groww','Upstox','Angel One','INDmoney','Vested','Bond Platform','Bank','Post Office','EPFO','Crypto exchange','Other']],
  ['Asset Classes',CLASSES],
  ['MF Modes',['Opening','SIP','Lumpsum','Redeem']],
  ['Bond / Deposit Types',['G-Sec / T-Bill','State Dev Loan (SDL)','Corporate Bond','SGB','FD','RD','Post Office (NSC / KVP / SCSS / MIS)','P2P lending','Other']],
  ['Payout Freq',['Monthly','Quarterly','Half-yearly','Yearly','Cumulative']],
  ['Metals',['Gold','Silver']],
  ['Item Source',['Bought','Gifted','Inherited']],
  ['Debt Types',['Personal Loan','Credit Card Bill','Credit Card EMI','Consumer EMI','Home Loan','Vehicle Loan','Education Loan','Gold Loan','Other']],
  ['Status',['Active','Closed']],
  ['Other Asset Types',['Cash','Savings Account','Wallet / prepaid','Meal card (Pluxee)','Crypto','Land','Property','Unlisted shares / ESOP','Vehicle','Money lent (receivable)','Insurance cash value (ULIP / endowment)','Collectibles / art','Other']],
  ['Other Asset Class',['Cash','Cash','Cash','Cash','Crypto','Real Estate','Real Estate','Equity','Other','Other','Other','Other','Other']],
  ['Sectors',['Banking','FMCG','IT','Metals & Mining','Agrochemicals','Energy','Auto','Pharma','Infra','Index ETF','IT ETF','Gold ETF','Silver ETF','Debt ETF','REIT / InvIT','International','Crypto ETF','Other']],
  ['Income Types',['Bond interest','Bond principal repaid','Bond maturity','Dividend','FD / RD interest','Savings interest','REIT / InvIT distribution','Rent','Opening (mixed)','Other income']],
  ['Currencies',['INR','USD']],
  ['Payment Types',['EMI','Bill payment','Prepayment','New charge / spend','Interest / fee']],
  ['Paid From / To',['Savings account','Salary account','Cash','Credit card','Other']],
  ['Holdings filter',['All'].concat(CLASSES)],
  ['Goal funded from',['Manual (type saved amount)','Liquid savings','Net worth','Total assets']],
  ['Insurance types',['Term life','Health','Super top-up','Personal accident','Vehicle','Other']],
  ['Bought via',['Personal','Employer']],
  ['Policy status',['Active','Lapsed']],
  ['Yes / No',['Yes','No']],
  ['PF / retirement accounts',['EPF','VPF','PPF','NPS','Sukanya Samriddhi','Other pension']],
  ['Tax categories',['Auto','Equity-oriented','Debt / specified MF','Other listed','Other unlisted / FoF','Foreign shares']]
];
const LCOL = {}; LISTS.forEach((l,i)=>LCOL[l[0]] = colL(25+i));
const LST = n => `${LCOL[n]}5:${LCOL[n]}`;

/* What the rebuild carries over from the old tabs. */
const KEEP_TABLES = [ // [tab, header row (number or header text to find in firstCol), firstCol, lastCol]
  ['STK',5,1,10],['MF',5,1,8],['BND',5,1,13],['BND',5,20,23],['GLD',5,1,10],['DEBT',5,1,12],['PAY',5,1,6],['INC',5,1,6],['OTH',5,1,6],
  ['CF',5,1,10],['GOAL',5,1,7,false,15],['INS',5,1,11],['SNAP',4,1,6+CLASSES.length],
  ['SET',4,5,12],['SET',4,14,21],['SET',4,24,24],['SET','Effective from',1,3,true],['SET','New regime — income above ₹',1,2,true],['SET','Old regime — income above ₹',1,2,true]
];  // 5th item true = Settings table that ends at the next section title; 6th = most rows to read
const ALIAS = {'Monthly take-home ₹ (bank)':['Monthly take-home ₹']};
const KEEP_NAMES = ['PRIV_D','FOCUS_D','PRIV_M','FOCUS_M','FC_LOAN','SCN_LOAN','SCN_AMT','SCN_EQDROP','SCN_GDROP','SCN_SAL','TAX_FY','TAX_PROJ','TAX_OTH','TAX_80C'];

function onOpen(){
  SpreadsheetApp.getUi().createMenu('💰 Tracker')
    .addItem('Refresh everything now','refreshEverything')
    .addItem('Take net-worth snapshot now','takeSnapshot')
    .addItem('Recalibrate gold & silver (uses Settings reference rates)','recalibrateMetals')
    .addItem('Re-install auto triggers','installTriggers')
    .addSeparator()
    .addItem('Rebuild layout after a code update (keeps your data)','rebuildFromMenu')
    .addToUi();
}
function rebuildFromMenu(){
  const ui = SpreadsheetApp.getUi();
  const a = ui.alert('Rebuild layout?', 'Use this after pasting a newer Code.gs. Your rows are copied into the new layout and checked; the old tabs are removed only if every check passes. It takes a few minutes and continues by itself. Continue?', ui.ButtonSet.YES_NO);
  if (a === ui.Button.YES) rebuildTracker();
}

/* ---------------- rebuild that keeps your data ---------------- */
function rebuildTracker(){
  const ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetLocale('en_IN');
  ss.setSpreadsheetTimeZone('Asia/Kolkata');
  const P = PropertiesService.getDocumentProperties();
  const parked = ORDER.some(k => ss.getSheetByName(OLD+NAMES[k]));
  const resume = P.getProperty('RB_STEP') !== null && parked && !!ss.getSheetByName('__bak');
  if (parked && !resume) throw new Error('Parked "' + OLD + '…" tabs from an earlier rebuild still exist. Check them, copy anything missing into the live tabs, delete the parked tabs and the hidden "__bak" tab, then run the rebuild again.');
  P.setProperty('RB_STEP','0');   // hourly refresh and snapshots skip while this is set
  ScriptApp.getProjectTriggers().forEach(t => { if (['takeSnapshot','refreshNAV','refreshAll','rebuildContinue'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  if (resume) {
    // a previous run stopped half-way: the parked tabs and the stored backup are the source of truth — never back up again
    ORDER.forEach(k => { const cur = ss.getSheetByName(NAMES[k]); if (cur) ss.deleteSheet(cur); });
  } else {
    // 1. park the current tabs, 2. store everything worth keeping in a hidden tab (survives between runs)
    ORDER.forEach(k => { const cur = ss.getSheetByName(NAMES[k]); if (cur) cur.setName(OLD+NAMES[k]); });
    saveBak(ss, backupAll(ss));
  }
  ss.getNamedRanges().forEach(n => n.remove());
  // 3. new empty tabs, then build in stages (Google stops a single run after 6 minutes)
  ORDER.forEach(k => ss.insertSheet(NAMES[k]));
  ORDER.forEach((k,i) => { ss.setActiveSheet(ss.getSheetByName(NAMES[k])); ss.moveActiveSheet(i+1); });
  rebuildContinue();
}
const RB_T0 = Date.now();   // start of this run (Google allows 6 minutes per run)
const RB_STEPS = ['Settings','Stocks','MF','Bonds','Gold','Debt','Payments','Income','CashTax','Other','Goals','Insurance','Snapshots','Dashboard','Mobile','Help','restore','finish'];
function rebuildContinue(){
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(10000)) return;   // another rebuild step is already running
  try { rebuildSteps(); } finally { lock.releaseLock(); }
}
function rebuildSteps(){
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'rebuildContinue') ScriptApp.deleteTrigger(t); });
  const ss = SpreadsheetApp.getActive(), P = PropertiesService.getDocumentProperties(), t0 = RB_T0;
  let i = Number(P.getProperty('RB_STEP') || 0);
  while (i < RB_STEPS.length) {
    if (Date.now() - t0 > 200000) {
      ScriptApp.newTrigger('rebuildContinue').timeBased().after(60 * 1000).create();
      console.log('Paused before ' + RB_STEPS[i] + ' — continues automatically in about a minute.');
      return;
    }
    const st = RB_STEPS[i];
    if (st === 'restore') {
      const report = restoreAll(ss, loadBak(ss));
      P.setProperty('RB_REPORT', JSON.stringify(report));
    } else if (st === 'finish') {
      rebuildFinish(ss, JSON.parse(P.getProperty('RB_REPORT') || '[]'));
    } else {
      const key = ORDER.find(k => ('build' + st) === BUILDER[k]);
      if (key) resetSheet(sht(ss,key));
      globalThis['build' + st](ss);
    }
    i++; P.setProperty('RB_STEP', String(i));
    console.log('✓ ' + st + ' · ' + Math.round((Date.now()-t0)/1000) + 's');
  }
  P.deleteProperty('RB_STEP'); P.deleteProperty('RB_REPORT');
}
function rebuildRunning_(){ return PropertiesService.getDocumentProperties().getProperty('RB_STEP') !== null; }
const BUILDER = {SET:'buildSettings',STK:'buildStocks',MF:'buildMF',BND:'buildBonds',GLD:'buildGold',DEBT:'buildDebt',PAY:'buildPayments',INC:'buildIncome',CF:'buildCashTax',OTH:'buildOther',GOAL:'buildGoals',INS:'buildInsurance',SNAP:'buildSnapshots',DASH:'buildDashboard',MOB:'buildMobile',HELP:'buildHelp'};
function resetSheet(sh){
  sh.getCharts().forEach(c => sh.removeChart(c));
  sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(p => p.remove());
  sh.getBandings().forEach(b => b.remove());
  sh.setConditionalFormatRules([]);
  const rg = sh.getRange(1,1,sh.getMaxRows(),sh.getMaxColumns());
  rg.breakApart(); rg.clearDataValidations(); sh.clear();
}
function rebuildFinish(ss, report){
  PropertiesService.getDocumentProperties().deleteProperty('RB_STEP');   // automation may run again (refresh + snapshot below)
  SpreadsheetApp.flush();
  const st = sht(ss,'SET');
  if (!(Number(st.getRange('B21').getValue()) > 0) || !(Number(st.getRange('B23').getValue()) > 0)) calibrateMetals(ss);
  try { ss.setRecalculationInterval(SpreadsheetApp.RecalculationInterval.HOUR); } catch (e) {}
  try { refreshNAV(ss); } catch (e) {}
  SpreadsheetApp.flush();
  refreshAll(ss);
  const bad = report.filter(x => x.ok === false);
  console.log(report.map(x => (x.ok===false?'✗ ':'✓ ') + x.what + ' · old rows ' + x.oldRows + ' · new rows ' + x.newRows + (x.note?(' · '+x.note):'')).join('\n'));
  if (bad.length === 0) {
    ss.getSheets().forEach(s => { if (s.getName().indexOf(OLD) === 0 || s.getName() === '__bak') ss.deleteSheet(s); });
    takeSnapshot(ss);
    console.log('Rebuild OK — parked tabs removed.');
  } else {
    console.log('⚠ Some data did not match — parked "' + OLD + '…" tabs were KEPT so nothing is lost.');
  }
  try { installTriggers(); } catch (e) {}
  ss.setActiveSheet(ss.getSheetByName(NAMES.DASH));
}
function saveBak(ss, bak){
  let sh = ss.getSheetByName('__bak'); if (sh) ss.deleteSheet(sh);
  sh = ss.insertSheet('__bak'); sh.hideSheet();
  const js = JSON.stringify(bak, function(k,v){ return (this[k] instanceof Date) ? {__d:this[k].getTime()} : v; });
  const parts = []; for (let i=0;i<js.length;i+=40000) parts.push([js.slice(i,i+40000)]);
  sh.getRange(1,1,parts.length,1).setNumberFormat('@').setValues(parts);
}
function loadBak(ss){
  const sh = ss.getSheetByName('__bak');
  const js = sh.getRange(1,1,sh.getLastRow(),1).getValues().map(r=>r[0]).join('');
  return JSON.parse(js, (k,v) => (v && typeof v === 'object' && v.__d !== undefined) ? new Date(v.__d) : v);
}

function findHdrRow(sh, hr, col){
  if (typeof hr === 'number') return hr;
  const v = sh.getRange(1,col,Math.min(sh.getMaxRows(),400),1).getValues();
  for (let i=0;i<v.length;i++) if (String(v[i][0]).trim() === hr) return i+1;
  return 0;
}
const isBlankRow = r => r.every(x => x === '' || x === null);
function grabTable(sh, hr, c1, c2, stopAtTitle, maxRows){
  const h = findHdrRow(sh, hr, c1); if (!h) return null;
  const n = c2-c1+1, hdr = sh.getRange(h,c1,1,n).getValues()[0].map(x=>String(x).trim());
  let last = sh.getLastRow(); if (maxRows) last = Math.min(last, h+maxRows); if (last <= h) return {hdr, rows:[], filled:0};
  const rg = sh.getRange(h+1,c1,last-h,n), v = rg.getValues(), f = rg.getFormulas();
  let rows = v.map((row,i)=>row.map((x,j)=>f[i][j] ? f[i][j] : x));
  // Input tabs: read every row down to the last used one — blank gaps between rows are kept, never treated as the end.
  // Settings tables sit one under another, so they end at the next section title (text in their first column).
  if (stopAtTitle) { const i0 = rows.findIndex(x => typeof x[0] === 'string' && x[0] !== '' && x[0].charAt(0) !== '='); if (i0 >= 0) rows = rows.slice(0, i0); }
  while (rows.length && isBlankRow(rows[rows.length-1])) rows.pop();
  return {hdr, rows, filled: rows.filter(r => !isBlankRow(r)).length};
}
function backupAll(ss){
  const bak = {tables:{}, kv:{}, names:{}, lists:null};
  KEEP_TABLES.forEach(t => {
    const sh = ss.getSheetByName(OLD+NAMES[t[0]]); if (!sh) return;
    const g = grabTable(sh, t[1], t[2], t[3], t[4], t[5]); if (g) bak.tables[t.slice(0,4).join('|')] = g;
  });
  const so = ss.getSheetByName(OLD+NAMES.SET);
  if (so) {
    const last = Math.min(so.getLastRow(), 400);
    const rg = so.getRange(1,1,last,3), v = rg.getValues(), f = rg.getFormulas();
    v.forEach((row,i) => { const k = row[0]; if (typeof k === 'string' && k.trim() && !f[i][1] && row[1] !== '' && row[1] !== null) bak.kv[k.trim()] = {b:row[1], c:row[2]}; });
    const hdr = so.getRange(4,25,1,so.getMaxColumns()-24).getValues()[0];
    bak.lists = {};
    hdr.forEach((h,j) => { if (!h) return; const col = so.getRange(5,25+j,Math.max(1,so.getLastRow()-4),1).getValues().map(x=>x[0]).filter(x=>x!==''&&x!==null); bak.lists[String(h).trim()] = col; });
  }
  KEEP_NAMES.forEach(n => { const rg = ss.getRangeByName(n); if (rg) { const f = rg.getFormula(); bak.names[n] = f ? f : rg.getValue(); } });
  return bak;
}
function restoreAll(ss, bak){
  const report = [];
  KEEP_TABLES.forEach(t => {
    const key = t.slice(0,4).join('|'), old = bak.tables[key]; if (!old || !old.rows.length) return;
    const sh = sht(ss,t[0]), h = findHdrRow(sh, t[1], t[2]);
    const what = NAMES[t[0]] + ' ' + colL(t[2]) + ':' + colL(t[3]);
    if (!h) { report.push({what, oldRows:old.rows.length, newRows:0, ok:false, note:'header not found'}); return; }
    const n = t[3]-t[2]+1, nh = sh.getRange(h,t[2],1,n).getValues()[0].map(x=>String(x).trim());
    const out = old.rows.map(()=>new Array(n).fill(''));
    let matched = 0, oldSum = 0, newSum = 0;
    nh.forEach((hd,j) => {
      let k = old.hdr.indexOf(hd);
      if (k < 0 && ALIAS[hd]) ALIAS[hd].some(a => (k = old.hdr.indexOf(a)) >= 0);
      if (k < 0) return;
      matched++;
      old.rows.forEach((row,i) => { out[i][j] = row[k]; if (typeof row[k] === 'number') newSum += row[k]; });
    });
    old.hdr.forEach((hd,k) => { if (!hd) return; const used = nh.indexOf(hd) >= 0 || Object.keys(ALIAS).some(a => nh.indexOf(a)>=0 && ALIAS[a].indexOf(hd)>=0);
      old.rows.forEach(row => { if (typeof row[k] === 'number' && used) oldSum += row[k]; }); });
    const lost = old.hdr.filter((hd,k) => hd && nh.indexOf(hd) < 0 && !Object.keys(ALIAS).some(a => nh.indexOf(a)>=0 && ALIAS[a].indexOf(hd)>=0) && old.rows.some(row => row[k] !== '' && row[k] !== null));
    sh.getRange(h+1,t[2],out.length,n).setValues(out);
    const filledNew = out.filter(r => !isBlankRow(r)).length, filledOld = old.filled === undefined ? old.rows.filter(r => !isBlankRow(r)).length : old.filled;
    const ok = lost.length === 0 && Math.abs(oldSum-newSum) < 0.01 && filledNew === filledOld;
    report.push({what, oldRows:filledOld, newRows:filledNew, ok, note:(lost.length?'columns with data not carried: '+lost.join(', '):'') + (matched?'':' no columns matched') + (filledNew !== filledOld ? ' row count differs' : '')});
  });
  // Settings label → value pairs (column A label, B value) + calibration notes
  const st = sht(ss,'SET'), last = st.getLastRow();
  const rg = st.getRange(1,1,last,3), v = rg.getValues(), f = rg.getFormulas();
  let kvN = 0;
  v.forEach((row,i) => {
    const k = row[0]; if (typeof k !== 'string' || !bak.kv[k.trim()] || f[i][1]) return;
    st.getRange(i+1,2).setValue(bak.kv[k.trim()].b); kvN++;
    if (/grams of .* per unit/.test(k) && bak.kv[k.trim()].c) st.getRange(i+1,3).setValue(bak.kv[k.trim()].c);
  });
  report.push({what:'Settings values', oldRows:Object.keys(bak.kv).length, newRows:kvN});
  // dropdown lists: your items first, then any new built-in items
  if (bak.lists) {
    const hdr = st.getRange(4,25,1,LISTS.length).getValues()[0].map(x=>String(x).trim());
    hdr.forEach((h,j) => {
      if (h === 'Other Asset Class') return;
      const old = bak.lists[h]; if (!old) return;
      const def = LISTS[j][1];
      let vals, cls = null;
      if (h === 'Other Asset Types') {
        const oc = bak.lists['Other Asset Class'] || [];
        const dc = LISTS[j+1][1];
        vals = old.slice(); cls = old.map((x,i)=>{ const p = def.indexOf(x); return p >= 0 ? dc[p] : (oc[i] || 'Other'); });
        def.forEach((x,i) => { if (vals.indexOf(x) < 0) { vals.push(x); cls.push(dc[i]); } });
      } else { vals = old.slice(); def.forEach(x => { if (vals.indexOf(x) < 0) vals.push(x); }); }
      st.getRange(5,25+j,60,1).clearContent();
      st.getRange(5,25+j,vals.length,1).setValues(vals.map(x=>[x]));
      if (cls) { st.getRange(5,26+j,60,1).clearContent(); st.getRange(5,26+j,cls.length,1).setValues(cls.map(x=>[x])); }
    });
  }
  // single input cells (filters, pickers, what-if inputs, tax choices)
  Object.keys(bak.names).forEach(n => { const rg2 = ss.getRangeByName(n); if (rg2 && bak.names[n] !== '' && bak.names[n] !== null) { const x = bak.names[n]; if (typeof x === 'string' && x.charAt(0) === '=') { if (x.indexOf(OLD) < 0) rg2.setFormula(x); } else rg2.setValue(x); } });   // a formula that points at a parked tab keeps the fresh default
  return report;
}

/* ---------------- helpers ---------------- */
function sht(ss,k){ return ss.getSheetByName(NAMES[k]); }
function ensureCols(sh,n){ if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns()); }
function baseFont(sh){ sh.getRange(1,1,sh.getMaxRows(),sh.getMaxColumns()).setFontFamily('Roboto').setFontSize(10).setVerticalAlignment('middle').setFontColor(C.ink); }
function banner(sh,title,sub,lastCol){
  sh.getRange(1,1,1,lastCol).merge().setValue(title).setBackground(C.navy).setFontColor('#FFFFFF').setFontSize(15).setFontWeight('bold').setHorizontalAlignment('left');
  sh.setRowHeight(1,42);
  if (sub) sh.getRange(2,1,1,lastCol).merge().setValue(sub).setFontColor(C.muted).setFontStyle('italic').setFontSize(9).setWrap(true);
  sh.setRowHeight(2,34);
}
function section(sh,row,col,n,text,bg,fg){ sh.getRange(row,col,1,n).merge().setValue(text).setBackground(bg).setFontColor(fg||C.navy).setFontWeight('bold').setFontSize(10); sh.setRowHeight(row,26); }
function headers(sh,row,col,arr,bg,fg){ sh.getRange(row,col,1,arr.length).setValues([arr]).setBackground(bg).setFontColor(fg).setFontWeight('bold').setWrap(true).setHorizontalAlignment('center'); sh.setRowHeight(row,40); }
function autoHdr(sh,a1){ sh.getRange(a1).setBackground(C.autoHdr).setFontColor(C.navy).setFontWeight('bold').setWrap(true).setHorizontalAlignment('center'); }
function darkHdr(sh,a1){ sh.getRange(a1).setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true).setHorizontalAlignment('center'); }
function setF(sh,a1,f){ sh.getRange(a1).setFormula(f); }
function fmt(sh,a1,f){ sh.getRange(a1).setNumberFormat(f); }
function widths(sh,arr,start){ arr.forEach((w,i)=>sh.setColumnWidth((start||1)+i,w)); }
function dv(ss,sh,a1,src,strict,help){
  const rg = (typeof src === 'string') ? sht(ss,'SET').getRange(src) : src;
  const b = SpreadsheetApp.newDataValidation().requireValueInRange(rg,true).setAllowInvalid(!strict);
  if (help) b.setHelpText(help);
  sh.getRange(a1).setDataValidation(b.build());
}
function dvDate(sh,a1){ sh.getRange(a1).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).setHelpText('Enter a date, e.g. 2026-12-20').build()); }
function protectWarn(sh,a1){ sh.getRange(a1).protect().setDescription('Auto-calculated — do not type here').setWarningOnly(true); }
function addRules(sh,rules){ sh.setConditionalFormatRules(sh.getConditionalFormatRules().concat(rules)); }
function posNeg(sh,a1s){
  const rs = a1s.map(a=>sh.getRange(a));
  addRules(sh,[
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0).setFontColor(C.red).setRanges(rs).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setFontColor(C.green).setRanges(rs).build()]);
}
function txtColor(sh,a1s,pairs){
  const rs = a1s.map(a=>sh.getRange(a));
  addRules(sh, pairs.map(p=>{ const b=SpreadsheetApp.newConditionalFormatRule().whenTextContains(p[0]).setFontColor(p[1]).setRanges(rs); if(p[2]) b.setBackground(p[2]); if(p[3]) b.setBold(true); return b.build(); }));
}
function kpiRow(sh,row,col,pairs){
  pairs.forEach((p,i)=>{
    const c = col + i*2;
    sh.getRange(row,c).setValue(p[0]).setFontSize(8).setFontWeight('bold').setFontColor(C.muted).setHorizontalAlignment('right').setBackground(C.soft).setWrap(true);
    sh.getRange(row,c+1).setFormula(p[1]).setNumberFormat(p[2]).setFontWeight('bold').setFontSize(11).setBackground(C.soft).setHorizontalAlignment('left');
  });
  sh.setRowHeight(row,30);
}
function inputArea(sh,a1){ sh.getRange(a1).setBackground(C.inBg); }
function zebra(sh,a1){ const rg=sh.getRange(a1); const n=rg.getNumRows(); for(let i=0;i<n;i++) rg.offset(i,0,1).setBackground(i%2?'#F8FAFC':'#FFFFFF'); }
function band(sh,a1){ sh.getRange(a1).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY,false,false); }
function nr(ss,sh,map){ Object.keys(map).forEach(k=>ss.setNamedRange(k, sh.getRange(map[k]))); }
function spark(v,max,color){ return `SPARKLINE(MAX(0,MIN(${max},N(${v}))),{"charttype","bar";"max",${max};"color1",${color}})`; }
/* label | value | note block. rows: [label, value/formula, note, format, name, 'in'|'auto'] */
function kvBlock(ss,sh,row,title,rows,bg){
  section(sh,row,1,3,title,bg||C.inHdr);
  headers(sh,row+1,1,['Parameter','Value','Notes'],C.navy2,'#FFFFFF');
  const names = {};
  rows.forEach((x,i)=>{
    const rr = row+2+i;
    sh.getRange(rr,1).setValue(x[0]);
    if (typeof x[1] === 'string' && x[1].charAt(0) === '=') sh.getRange(rr,2).setFormula(x[1]); else sh.getRange(rr,2).setValue(x[1]);
    sh.getRange(rr,3).setValue(x[2]||'');
    if (x[3]) sh.getRange(rr,2).setNumberFormat(x[3]);
    sh.getRange(rr,2).setBackground(x[5]==='in' ? C.inBg : C.grey);
    if (x[4]) names[x[4]] = 'B'+rr;
  });
  sh.getRange(row+2,3,rows.length,1).setFontColor(C.muted).setFontSize(9).setWrap(true);
  nr(ss,sh,names);
  return row+2+rows.length;
}

/* ---------------- SETTINGS ---------------- */
function buildSettings(ss){
  const sh = sht(ss,'SET');
  ensureCols(sh,24+LISTS.length+2); baseFont(sh);
  banner(sh,'⚙  SETTINGS — your income, goals, assumptions, tax rules, masters & dropdown lists','Yellow cells are yours to type in; grey cells are automatic. Nothing personal is stored in the script — it all lives here and in the other tabs. Metal rates come automatically from NSE Gold/Silver ETFs.',24+LISTS.length);
  section(sh,3,1,3,'KEY PARAMETERS',C.inHdr);
  headers(sh,4,1,['Parameter','Value','Notes'],C.navy2,'#FFFFFF');
  const p = [
    ['USD/INR (live)','=IFERROR(GOOGLEFINANCE("CURRENCY:USDINR"),B6)','Live from Google Finance; falls back to B6'],
    ['USD/INR manual fallback',90,'Used only if live FX fails'],
    ['Monthly take-home NOW (auto)','=IFERROR(XLOOKUP(TODAY(),$A$43:$A$58,$B$43:$B$58,"",-1),"")','Picked automatically from the income schedule (row 43+)'],
    ['Next take-home change on (auto)','=LET(d,MINIFS($A$43:$A$58,$A$43:$A$58,">"&TODAY()),IF(d=0,"",d))','Next dated row in the income schedule'],
    ['Next take-home amount (auto)','=IF(ISNUMBER(B8),XLOOKUP(B8,$A$43:$A$58,$B$43:$B$58),B7)',''],
    ['Monthly living expenses excl. EMIs (₹)','','Your estimate of rent, food, bills etc. Once you log "Spends" in Income & Tax, the average of the last 3 months is used instead'],
    ['Net-worth goal (₹)','','Your target — type it here'],
    ['Goal date','','Date you want to reach it'],
    ['GST on foreclosure charge',0.18,''],
    ['Drift alert threshold',0.05,'Dashboard flags |actual − target| above this'],
    ['AMFI NAV last refresh','Not run yet','Written by the script daily'],
    ['Sheet auto-refresh last ran','Not run yet','Written by the script every hour']
  ];
  sh.getRange(5,1,p.length,3).setValues(p);
  fmt(sh,'B5:B6','0.00'); fmt(sh,'B7',INR); fmt(sh,'B8',DT); fmt(sh,'B9:B11',INR); fmt(sh,'B12',DT); fmt(sh,'B13:B14','0%');
  sh.getRange('B6').setBackground(C.inBg); sh.getRange('B10:B14').setBackground(C.inBg); sh.getRange('B10').setBackground(C.fill);
  sh.getRange('B7:B9').setBackground(C.grey); sh.getRange('B15:B16').setBackground(C.grey);

  section(sh,18,1,3,'GOLD & SILVER RATES — automatic from NSE ETFs',C.inHdr);
  headers(sh,19,1,['Item','Value','Source / notes'],C.navy2,'#FFFFFF');
  const m = [
    ['GOLDBEES live price ₹/unit','=IFERROR(GOOGLEFINANCE("NSE:GOLDBEES"),"")','Google Finance, NSE (up to ~20 min delay)'],
    ['GOLDBEES grams of 24K gold per unit','','Set by 💰 Tracker ▸ Recalibrate (ETF price ÷ your reference rate in the planning block)'],
    ['SILVERBEES live price ₹/unit','=IFERROR(GOOGLEFINANCE("NSE:SILVERBEES"),"")','Google Finance, NSE'],
    ['SILVERBEES grams of 999 silver per unit','','Set by 💰 Tracker ▸ Recalibrate'],
    ['Manual override — gold 24K ₹/g (optional)','','Leave blank to stay automatic'],
    ['Manual override — silver 999 ₹/g (optional)','','Leave blank to stay automatic'],
    ['Gold 24K ₹/g USED','=IF(ISNUMBER(B24),B24,IF(AND(ISNUMBER(B20),N(B21)>0),B20/B21,B29))','Override → ETF price ÷ grams per unit → last good value'],
    ['Silver 999 ₹/g USED','=IF(ISNUMBER(B25),B25,IF(AND(ISNUMBER(B22),N(B23)>0),B22/B23,B30))','Override → ETF price ÷ grams per unit → last good value'],
    ['Gold 22K ₹/g (derived)','=B26*IFERROR(VLOOKUP("22K",$A$35:$C$39,3,FALSE),0.916/0.999)','24K rate × purity factor'],
    ['Last good gold 24K ₹/g (script)','','Saved hourly; used only if Google Finance is down'],
    ['Last good silver ₹/g (script)','','Saved hourly; used only if Google Finance is down'],
    ['Metal rates last saved','Not run yet','Written by the script every hour']
  ];
  sh.getRange(20,1,m.length,3).setValues(m);
  fmt(sh,'B20',INR2); fmt(sh,'B22',INR2); fmt(sh,'B21','0.000000'); fmt(sh,'B23','0.0000'); fmt(sh,'B24:B30',INR2);
  sh.getRange('B24:B25').setBackground(C.inBg); sh.getRange('B20:B23').setBackground(C.grey); sh.getRange('B26:B31').setBackground(C.grey);
  sh.getRange('A26:B28').setFontWeight('bold');

  section(sh,33,1,3,'PURITY TABLE',C.inHdr);
  headers(sh,34,1,['Purity','Fineness','Factor vs base rate'],C.navy2,'#FFFFFF');
  sh.getRange(35,1,5,2).setValues([['24K',0.999],['22K',0.916],['18K',0.75],['Silver 999',0.999],['Silver 925',0.925]]);
  for (let i=35;i<=39;i++) setF(sh,'C'+i,`=IF(A${i}="","",B${i}/0.999)`);
  fmt(sh,'B35:C39','0.000'); sh.getRange('A35:B39').setBackground(C.inBg);
  sh.getRange('C33').setValue('Base = 24K for gold, 999 for silver').setFontColor(C.muted).setFontSize(8);

  section(sh,41,1,3,'INCOME SCHEDULE — add a row whenever take-home or Pluxee changes (appraisal, new job, Pluxee start)',C.inHdr);
  headers(sh,42,1,['Effective from','Monthly take-home ₹ (bank)','Pluxee / meal card ₹ per month'],C.navy2,'#FFFFFF');
  fmt(sh,'A43:A58',DT); fmt(sh,'B43:C58',INR); sh.getRange('A43:C58').setBackground(C.inBg);

  section(sh,60,1,3,'TARGET ALLOCATION (edit %)',C.inHdr);
  headers(sh,61,1,['Asset Class','Target %','Actual % (live)'],C.navy2,'#FFFFFF');
  const tg = [0.45,0.15,0.10,0.05,0.10,0.10,0.05,0,0];
  sh.getRange(62,1,CLASSES.length,2).setValues(CLASSES.map((c,i)=>[c,tg[i]]));
  for (let i=0;i<CLASSES.length;i++) setF(sh,'C'+(62+i),`=IFERROR(${Q('DASH')}!I${27+i},"")`);
  sh.getRange('A71:C71').setValues([['Total (must be 100%)','=SUM(B62:B70)','=IF(ROUND(B71,4)=1,"✓ OK","⚠ Targets must sum to 100%")']]).setFontWeight('bold');
  fmt(sh,'B62:C71','0.0%'); sh.getRange('B62:B70').setBackground(C.inBg);

  section(sh,73,1,3,'LIVE TOTALS — automatic (feed dashboards & snapshots)',C.autoHdr);
  headers(sh,74,1,['Metric','Value','How it is calculated'],C.navy2,'#FFFFFF');
  const t = [
    ['Total assets','=NW_ASSETS','Sum of every holding at live prices'],
    ['Total liabilities',`=${Q('DEBT')}!O3`,'Outstanding on all active debts'],
    ['Net worth','=B75-B76',''],
    ['Net worth at last month-end snapshot',`=IFERROR(XLOOKUP(EOMONTH(TODAY(),-1)+1,${Q('SNAP')}!$A$5:$A,${Q('SNAP')}!$D$5:$D,"",-1),"")`,'From the Snapshots tab (the snapshot taken on the 1st closes the previous month)'],
    ['Change since last month','=IF(ISNUMBER(B78),B77-B78,"")',''],
    ['Original amount borrowed (active debts)',`=SUMIFS(${R('DEBT','E')},${R('DEBT','B')},"<>",${R('DEBT','D')},"<>Closed")`,''],
    ['Debt repaid %','=IFERROR(MAX(0,1-B76/B80),0)',''],
    ['Cash & savings',`=SUMIFS(${R('OTH','K')},${R('OTH','J')},"Cash")`,'Other Assets with class Cash (incl. meal card)'],
    ['Emergency fund (months)','=IFERROR(EF_LIQUID/(N(EXPENSES)+EMI_TOTAL),0)','Liquid savings ÷ (expenses + EMIs)'],
    ['Financial health score (0–100)',`=LET(da,IFERROR(B76/B75,9),er,IFERROR(EMI_TOTAL/TAKE_HOME,1),mo,N(B83),mx,MAX(${Q('DASH')}!$I$27:$I$35),pa,25*MAX(0,1-MIN(da,1)),pb,25*MAX(0,MIN(1,(0.5-er)/0.4)),pc,25*MIN(1,mo/6),pe,25*MAX(0,MIN(1,(1-mx)/0.6)),ROUND(pa+pb+pc+pe,0))`,'25 each: debt-to-asset, EMI-to-income, emergency fund, diversification'],
    ["Today's market move (stocks & ETFs)",`=SUM(${R('STK','AB')})`,'Google Finance day change × quantity'],
    ['Debt-free date',`=${Q('DEBT')}!U3`,''],
    ['Months to debt-free','=IF(ISNUMBER(B86),DATEDIF(EOMONTH(TODAY(),-1)+1,EOMONTH(B86,-1)+1,"M")+1,"")',''],
    ['Monthly free cash after EMIs (now)','=IFERROR(TAKE_HOME+PLUXEE-EMI_TOTAL,"")','Take-home + Pluxee − EMIs'],
    ['Monthly free cash after EMIs (next income)','=IFERROR(B9+PLUXEE_NEXT-EMI_TOTAL,"")','']
  ];
  sh.getRange(75,1,t.length,3).setValues(t);
  fmt(sh,'B75:B80',INR); fmt(sh,'B81','0.0%'); fmt(sh,'B82',INR); fmt(sh,'B83','0.0'); fmt(sh,'B84','0'); fmt(sh,'B85',INR); fmt(sh,'B86','mmm yyyy'); fmt(sh,'B87','0'); fmt(sh,'B88:B89',INR);
  sh.getRange('B75:B89').setBackground(C.grey);
  nr(ss,sh,{FX_USDINR:'B5',TAKE_HOME:'B7',NEXT_INC_DATE:'B8',NEXT_INC:'B9',EXP_MANUAL:'B10',NW_GOAL:'B11',NW_GOAL_DATE:'B12',FC_GST:'B13',DRIFT_TH:'B14',LAST_UPD:'B16',
    GOLD24:'B26',SILVER:'B27',GOLD22:'B28',METAL_UPD:'B31',PURITY:'A35:C39',TARGETS:'A62:B70',
    NW_LIAB:'B76',NW_NET:'B77',NW_PREV:'B78',NW_CHG:'B79',DEBT_PAID_PCT:'B81',CASH_BAL:'B82',EF_MONTHS:'B83',HEALTH:'B84',DAY_MOVE:'B85',DEBT_FREE:'B86',DEBT_FREE_M:'B87',FREE_CASH:'B88',FREE_CASH_NEXT:'B89'});

  const CFQ = Q('CF');
  let nxt = kvBlock(ss,sh,91,'PLANNING ASSUMPTIONS — Pluxee, emergency fund, FIRE, goals, calibration',[
    ['Pluxee / meal card per month NOW (auto)','=IFERROR(XLOOKUP(TODAY(),$A$43:$A$58,$C$43:$C$58,0,-1),0)','From the income schedule (column C)',INR,'PLUXEE','auto'],
    ['Pluxee from next salary change (auto)','=IF(ISNUMBER(NEXT_INC_DATE),IFERROR(XLOOKUP(NEXT_INC_DATE,$A$43:$A$58,$C$43:$C$58,0),0),PLUXEE)','',INR,'PLUXEE_NEXT','auto'],
    ['Monthly expenses USED (auto)',`=IFERROR(AVERAGE(FILTER(${CFQ}!$I$6:$I,ISNUMBER(${CFQ}!$I$6:$I),${CFQ}!$A$6:$A>=EOMONTH(TODAY(),-4)+1,${CFQ}!$A$6:$A<=EOMONTH(TODAY(),-1))),N(EXP_MANUAL))`,'Average "Spends" logged in Income & Tax over the last 3 full months; otherwise row 10',INR,'EXPENSES','auto'],
    ['Emergency fund target ₹','','Liquid savings + liquid mutual funds count towards it (meal card does not)',INR,'EF_TARGET','in'],
    ['Expected return — long-term investments (p.a.)',0.10,'Used for FIRE "years to go"','0.0%','RET_LT','in'],
    ['Expected return — goal savings (p.a.)',0.07,'Used for "monthly needed" on goals','0.0%','RET_GOAL','in'],
    ['Inflation (p.a.)',0.06,'FIRE maths is done in today\'s money','0.0%','INFL','in'],
    ['FIRE multiple (× annual expenses)',25,'25× ≈ 4% safe withdrawal; 30× is more cautious','0','FIRE_X','in'],
    ['Your current age (optional)','','Shows the age you could reach FIRE','0','AGE','in'],
    ['PF balance reminder after (days)',60,'Dashboard reminds you to update PF when the latest balance is older than this','0','PF_REMIND','in'],
    ['Gold calibration — reference 24K ₹/g','','A trusted 24K rate (Groww / IBJA) — used only by 💰 Tracker ▸ Recalibrate',INR2,'REF_GOLD','in'],
    ['Gold calibration — date & source','','','@','REF_GOLD_SRC','in'],
    ['Silver calibration — reference 999 ₹/g','','',INR2,'REF_SILVER','in'],
    ['Silver calibration — date & source','','','@','REF_SILVER_SRC','in']
  ]);
  nxt = kvBlock(ss,sh,nxt+1,'TAX RULES — FY 2026-27 (Income-tax Act 2025). Edit here when a Budget changes them',[
    ['Standard deduction — new regime',75000,'Salaried',INR,'SD_NEW','in'],
    ['Standard deduction — old regime',50000,'',INR,'SD_OLD','in'],
    ['Rebate 87A — new regime: income up to',1200000,'Zero tax up to ₹12 L (₹12.75 L salary). Marginal relief applied just above. Not available on special-rate capital gains',INR,'REB_NEW_LIM','in'],
    ['Rebate 87A — new regime: maximum',60000,'',INR,'REB_NEW_MAX','in'],
    ['Rebate 87A — old regime: income up to',500000,'',INR,'REB_OLD_LIM','in'],
    ['Rebate 87A — old regime: maximum',12500,'',INR,'REB_OLD_MAX','in'],
    ['Health & education cess',0.04,'On tax (surcharge applies only above ₹50 L income — ignored)','0%','CESS','in'],
    ['Listed equity STCG rate (held ≤ 12 months)',0.20,'Shares, equity & hybrid-equity funds','0.0%','STCG_EQ','in'],
    ['LTCG rate',0.125,'Equity > 12 m, gold/silver ETF > 12 m, foreign shares > 24 m','0.0%','LTCG_RATE','in'],
    ['Equity LTCG tax-free per year',125000,'',INR,'LTCG_EXEMPT','in'],
    ['Long-term after (months) — Indian listed',12,'','0','HP_EQ','in'],
    ['Long-term after (months) — foreign shares',24,'Short-term foreign gains are taxed at slab rate','0','HP_FOR','in'],
    ['Meal card (Pluxee) tax-free limit per year',105600,'₹200 per meal × 2 meals × 22 days × 12 (Income-tax Rules 2026, from 1-Apr-2026). Check with HR/payroll',INR,'MEAL_LIMIT','in'],
    ['Meal card exemption allowed in NEW regime?','Yes','Most sources say yes from FY 2026-27, a few disagree — set "No" to be conservative','','MEAL_NEW','in'],
    ['80C limit (old regime only)',150000,'EPF employee share + ELSS/PPF/LIC etc.',INR,'LIM_80C','in'],
    ['80D limit — self & family (old regime only)',25000,'Health insurance premium',INR,'LIM_80D','in']
  ]);
  dv(ss,sh,sh.getRange('B'+(nxt-3)).getA1Notation(),LST('Yes / No'),true);
  const s1 = nxt+1;
  section(sh,s1,1,3,'INCOME-TAX SLABS (edit if a Budget changes them)',C.inHdr);
  headers(sh,s1+1,1,['New regime — income above ₹','Rate','Notes'],C.navy2,'#FFFFFF');
  const sn = [[0,0],[400000,0.05],[800000,0.10],[1200000,0.15],[1600000,0.20],[2000000,0.25],[2400000,0.30]];
  sh.getRange(s1+2,1,sn.length,2).setValues(sn);
  sh.getRange(s1+2,3).setValue('Unchanged by Budget 2026 for FY 2026-27').setFontColor(C.muted).setFontSize(9);
  const s2 = s1+2+sn.length+2;
  headers(sh,s2,1,['Old regime — income above ₹','Rate','Notes'],C.navy2,'#FFFFFF');
  const so = [[0,0],[250000,0.05],[500000,0.20],[1000000,0.30]];
  sh.getRange(s2+1,1,so.length,2).setValues(so);
  sh.getRange(s2+1,3).setValue('Below 60 years').setFontColor(C.muted).setFontSize(9);
  fmt(sh,`A${s1+2}:A${s2+8}`,INR); fmt(sh,`B${s1+2}:B${s2+8}`,'0%');
  sh.getRange(`A${s1+2}:B${s1+2+sn.length}`).setBackground(C.inBg); sh.getRange(`A${s2+1}:B${s2+1+so.length}`).setBackground(C.inBg);
  nr(ss,sh,{SLAB_NEW:`A${s1+2}:B${s1+2+sn.length}`, SLAB_OLD:`A${s2+1}:B${s2+1+so.length}`});

  // Ticker master
  section(sh,3,5,8,'TICKER MASTER — stocks & ETFs (add new tickers here first)',C.inHdr);
  headers(sh,4,5,['Ticker','Market','Google code (optional, e.g. BOM:543xxx)','Name','Sector','Asset Class','Manual price (fallback)','Tax category (optional)'],C.navy2,'#FFFFFF');
  inputArea(sh,'E5:L300'); fmt(sh,'K5:K300','0.00');
  // MF master
  section(sh,3,14,11,'MUTUAL FUND MASTER — NAV auto-fetched daily from AMFI by ISIN; manual NAV is the fallback',C.inHdr);
  sh.getRange(4,24).setValue('Tax category (optional)').setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true);
  inputArea(sh,'X5:X300');
  headers(sh,4,14,['Fund (short name)','ISIN (growth)','Category','Asset Class','Manual NAV (fallback)','AMFI NAV (auto)','AMFI NAV date (auto)','AMFI scheme code (auto)','Current NAV (used)','NAV source'],C.navy2,'#FFFFFF');
  inputArea(sh,'N5:R300');
  setF(sh,'V4','=VSTACK("Current NAV (used)",MAP(FILTER($N$4:$N,ROW($N$4:$N)>4),FILTER($R$4:$R,ROW($R$4:$R)>4),FILTER($S$4:$S,ROW($S$4:$S)>4),LAMBDA(f,m,a,IF(f="","",IF(AND(ISNUMBER(a),a>0),a,IF(ISNUMBER(m),m,""))))))');
  setF(sh,'W4','=VSTACK("NAV source",MAP(FILTER($N$4:$N,ROW($N$4:$N)>4),FILTER($R$4:$R,ROW($R$4:$R)>4),FILTER($S$4:$S,ROW($S$4:$S)>4),FILTER($T$4:$T,ROW($T$4:$T)>4),LAMBDA(f,m,a,dt,IF(f="","",IF(AND(ISNUMBER(a),a>0),"AMFI "&IF(ISNUMBER(dt),TEXT(dt,"dd-mmm"),dt),IF(ISNUMBER(m),"Manual","⚠ Missing"))))))');
  fmt(sh,'R5:S300','0.0000'); fmt(sh,'T5:T300',DT); fmt(sh,'V5:V300','0.0000');
  sh.getRange('S5:W300').setBackground(C.grey);

  section(sh,3,25,LISTS.length,'DROPDOWN LISTS — add items at the bottom of any list',C.inHdr);
  LISTS.forEach((l,i)=>{
    const col = 25+i;
    sh.getRange(4,col).setValue(l[0]).setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true).setHorizontalAlignment('center');
    sh.getRange(5,col,l[1].length,1).setValues(l[1].map(v=>[v]));
  });
  inputArea(sh,`Y5:${colL(24+LISTS.length)}60`);
  widths(sh,[290,120,330,12,95,70,150,190,120,110,110,140,12,250,120,170,100,100,100,110,110,100,110,140],1);
  for (let c=25;c<25+LISTS.length;c++) sh.setColumnWidth(c,115);
  dv(ss,sh,'F5:F300',LST('Markets'),true); dv(ss,sh,'I5:I300',LST('Sectors'),false); dv(ss,sh,'J5:J300',LST('Asset Classes'),true); dv(ss,sh,'Q5:Q300',LST('Asset Classes'),true);
  dv(ss,sh,'L5:L300',LST('Tax categories'),true,'Leave blank (Auto) unless the tax treatment differs from the asset class — see How to use ▸ Tax.'); dv(ss,sh,'X5:X300',LST('Tax categories'),true,'Leave blank (Auto). International / gold FoF → Other unlisted / FoF. Hybrid with under 65% equity → see How to use ▸ Tax.');
  dvDate(sh,'A43:A58'); dvDate(sh,'B12');
  sh.setFrozenRows(4);
  protectWarn(sh,'V4:W300'); protectWarn(sh,'B75:B89');
}

function calibrateMetals(ss){
  const sh = sht(ss,'SET');
  const refG = Number(ss.getRangeByName('REF_GOLD').getValue()), refS = Number(ss.getRangeByName('REF_SILVER').getValue());
  const srcG = ss.getRangeByName('REF_GOLD_SRC').getValue(), srcS = ss.getRangeByName('REF_SILVER_SRC').getValue();
  let g = '', s = '';
  for (let i=0;i<4 && (typeof g!=='number' || typeof s!=='number');i++){ Utilities.sleep(2500); SpreadsheetApp.flush(); g = sh.getRange('B20').getValue(); s = sh.getRange('B22').getValue(); }
  const today = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'dd-MMM-yyyy');
  const msg = [];
  if (typeof g === 'number' && g > 0 && refG > 0) {
    sh.getRange('B21').setValue(Math.round(g/refG*1e6)/1e6);
    sh.getRange('C21').setValue('Calibrated '+today+': GOLDBEES ₹'+g.toFixed(2)+' ÷ ₹'+refG+'/g ('+srcG+'). Fund factsheet: about 0.01 g per unit at launch, reducing slowly with expenses.');
    msg.push('Gold OK');
  } else msg.push('Gold not calibrated — fill the reference 24K rate in Settings');
  if (typeof s === 'number' && s > 0 && refS > 0) {
    sh.getRange('B23').setValue(Math.round(s/refS*1e4)/1e4);
    sh.getRange('C23').setValue('Calibrated '+today+': SILVERBEES ₹'+s.toFixed(2)+' ÷ ₹'+refS+'/g ('+srcS+'). Fund factsheet: one unit ≈ 1 g of 99.9% silver.');
    msg.push('Silver OK');
  } else msg.push('Silver not calibrated — fill the reference silver rate in Settings');
  sh.getRange('C20:C31').setFontColor(C.muted).setFontSize(9).setWrap(true);
  return msg.join(' · ');
}
function recalibrateMetals(){ const m = calibrateMetals(SpreadsheetApp.getActive()); try { SpreadsheetApp.getActive().toast(m,'Gold & silver'); } catch (e) {} }

/* ---------------- STOCKS ---------------- */
function buildStocks(ss){
  const sh = sht(ss,'STK');
  ensureCols(sh,52); baseFont(sh);
  banner(sh,'📈  STOCKS & ETFs — India (NSE live) + US (USD → INR)','Type ONLY in the cream TRANSACTIONS area (A–J): Buy adds, Sell subtracts. Holdings (N–AC) and realised gains for tax (AE–AN) rebuild automatically with live prices. Cost is first-in-first-out (FIFO), like your broker\'s tax P&L. Wrong row? right-click the row number ▸ Delete row (never rows 1–5).',30);
  const code = `LET(g_,XLOOKUP(x,Settings!$E$4:$E,Settings!$G$4:$G,""),IF(LEN(g_)>0,g_,IF(m="US",x,"NSE:"&x)))`;
  kpiRow(sh,3,14,[
    ['Invested','=SUM(V5:V)',INR],['Current','=SUM(W5:W)',INR],['P&L','=Q3-O3',INR],
    ['P&L %','=IFERROR(S3/O3,0)',PCT],['XIRR',`=IFERROR(XIRR(VSTACK(FILTER(${d('K')},${d('C')}<>""),Q3),VSTACK(FILTER(${d('A')},${d('C')}<>""),TODAY())),"")`,PCT],
    ["Today's move",'=SUM(AB5:AB)',INR],['Holdings','=COUNTIF(N6:N,"?*")','0']]);
  section(sh,4,1,12,'✍  TRANSACTIONS — type here (one row per trade)',C.inHdr);
  section(sh,4,14,16,'⚙  HOLDINGS — auto-calculated, live prices',C.navy,'#FFFFFF');
  section(sh,4,31,10,'🧾  REALISED GAINS (sells) — feeds the tax estimate',C.navy,'#FFFFFF');
  headers(sh,5,1,['Date','Market','Ticker','Type (Buy / Sell)','Qty','Price (local ccy)','Charges (local)','USD/INR at trade (US only)','Broker','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:J1000');
  setF(sh,'K5',`=VSTACK("Cash flow ₹ (auto)",ARRAYFORMULA(IF(${d('C')}="","",IF(${d('B')}="US",IF(${d('H')}<>"",${d('H')},FX_USDINR),1)*IF(${d('D')}="Sell",${d('E')}*${d('F')}-IFERROR(1*(${d('G')}),0),-(${d('E')}*${d('F')}+IFERROR(1*(${d('G')}),0))))))`);
  setF(sh,'L5',`=VSTACK("Asset class (auto)",ARRAYFORMULA(IF(${d('C')}="","",IFERROR(VLOOKUP(TRIM(${d('C')}),Settings!$E$5:$J,6,FALSE),"Equity"))))`);
  autoHdr(sh,'K5:L5');
  const N_ = d('N');
  setF(sh,'N5',`=VSTACK("Ticker",IFERROR(LET(c,${d('C')},t,UNIQUE(FILTER(TRIM(c),c<>"")),q,CHOOSECOLS(FIFO_LOTS("open",$C$6:$C,$A$6:$A,$D$6:$D,$E$6:$E,ARRAYFORMULA(IFERROR($E$6:$E*$F$6:$F,0)+IFERROR(1*$G$6:$G,0)),$K$6:$K,"Sell",t),3),SORT(FILTER(t,q>0.000001))),""))`);
  setF(sh,'O5',`=VSTACK("Market",MAP(${N_},LAMBDA(x,IF(x="","",XLOOKUP(x,$C$5:$C,$B$5:$B,"India")))))`);
  setF(sh,'P5',`=VSTACK("Sector",MAP(${N_},LAMBDA(x,IF(x="","",XLOOKUP(x,Settings!$E$4:$E,Settings!$I$4:$I,"Unclassified")))))`);
  setF(sh,'Q5',`=VSTACK("Asset Class",MAP(${N_},LAMBDA(x,IF(x="","",XLOOKUP(x,Settings!$E$4:$E,Settings!$J$4:$J,"Equity")))))`);
  setF(sh,'R5',`=VSTACK("Qty",IFERROR(ARRAYFORMULA(IF(${N_}="","",CHOOSECOLS(FIFO_LOTS("open",$C$6:$C,$A$6:$A,$D$6:$D,$E$6:$E,ARRAYFORMULA(IFERROR($E$6:$E*$F$6:$F,0)+IFERROR(1*$G$6:$G,0)),$K$6:$K,"Sell",${N_}),3))),""))`);
  // cost of the units still held = the newest unsold buy lots (FIFO), so units already sold never blend into the average
  setF(sh,'S5',`=VSTACK("Avg Cost (local, FIFO)",IFERROR(CHOOSECOLS(FIFO_LOTS("open",$C$6:$C,$A$6:$A,$D$6:$D,$E$6:$E,ARRAYFORMULA(IFERROR($E$6:$E*$F$6:$F,0)+IFERROR(1*$G$6:$G,0)),$K$6:$K,"Sell",${N_}),1),""))`);
  setF(sh,'T5',`=VSTACK("LTP (local)",MAP(${N_},${d('O')},LAMBDA(x,m,IF(x="","",LET(p,IFERROR(GOOGLEFINANCE(${code},"price"),""),man,XLOOKUP(x,Settings!$E$4:$E,Settings!$K$4:$K,""),IF(ISNUMBER(p),p,IF(ISNUMBER(man),man,"")))))))`);
  setF(sh,'U5',`=VSTACK("Price Source",MAP(${N_},${d('O')},${d('T')},LAMBDA(x,m,p,IF(x="","",IF(NOT(ISNUMBER(p)),"⚠ No price",IF(ISNUMBER(IFERROR(GOOGLEFINANCE(${code},"price"),"")),"Live","Manual"))))))`);
  setF(sh,'V5',`=VSTACK("Invested ₹ (FIFO)",IFERROR(CHOOSECOLS(FIFO_LOTS("open",$C$6:$C,$A$6:$A,$D$6:$D,$E$6:$E,ARRAYFORMULA(IFERROR($E$6:$E*$F$6:$F,0)+IFERROR(1*$G$6:$G,0)),$K$6:$K,"Sell",${N_}),2),""))`);
  setF(sh,'W5',`=VSTACK("Current Value ₹",MAP(${N_},${d('O')},${d('R')},${d('T')},${d('V')},LAMBDA(x,m,q,p,inv,IF(x="","",IF(ISNUMBER(p),q*p*IF(m="US",FX_USDINR,1),inv)))))`);
  setF(sh,'X5',`=VSTACK("P&L ₹",MAP(${N_},${d('V')},${d('W')},LAMBDA(x,i,v,IF(x="","",v-i))))`);
  setF(sh,'Y5',`=VSTACK("P&L %",MAP(${N_},${d('V')},${d('X')},LAMBDA(x,i,pl,IF(x="","",IFERROR(pl/i,"")))))`);
  setF(sh,'Z5',`=VSTACK("XIRR",MAP(${N_},${d('W')},LAMBDA(x,v,IF(x="","",IFERROR(XIRR(VSTACK(FILTER(${d('K')},TRIM(${d('C')})=x),v),VSTACK(FILTER(${d('A')},TRIM(${d('C')})=x),TODAY())),"")))))`);
  setF(sh,'AA5',`=VSTACK("Weight %",MAP(${N_},${d('W')},LAMBDA(x,v,IF(x="","",IFERROR(v/SUM($W$5:$W),"")))))`);
  setF(sh,'AB5',`=VSTACK("Day change ₹",MAP(${N_},${d('O')},${d('R')},LAMBDA(x,m,q,IF(x="","",N(IFERROR(GOOGLEFINANCE(${code},"change"),0))*q*IF(m="US",FX_USDINR,1)))))`);
  setF(sh,'AC5',`=VSTACK("Day change %",MAP(${N_},${d('O')},LAMBDA(x,m,IF(x="","",IFERROR(GOOGLEFINANCE(${code},"changepct")/100,"")))))`);
  darkHdr(sh,'N5:AC5');
  // realised gains — FIFO: each sale is matched to the oldest unsold buys; a sale spanning several buys gets one row per lot,
  // so cost, holding period and tax type are right for every part of it. Tax type comes from the tax category (Settings ▸ Ticker master L).
  setF(sh,'AE5',`=VSTACK({"Date","Ticker","Qty sold","Sale value ₹","Cost ₹ (FIFO)","Gain ₹","Bought on (lot)","Held days","Tax type","FY"},IFERROR(ARRAYFORMULA(LET(r_,FIFO_LOTS("sales",$C$6:$C,$A$6:$A,$D$6:$D,$E$6:$E,ARRAYFORMULA(IFERROR($E$6:$E*$F$6:$F,0)+IFERROR(1*$G$6:$G,0)),$K$6:$K,"Sell",""),sd,CHOOSECOLS(r_,1),nm,CHOOSECOLS(r_,2),qn,CHOOSECOLS(r_,3),sv,CHOOSECOLS(r_,4),cst,CHOOSECOLS(r_,5),lot,CHOOSECOLS(r_,6),cat,MAP(nm,LAMBDA(x,IF(x="","",LET(c_,XLOOKUP(x,Settings!$E$4:$E,Settings!$L$4:$L,""),m_,XLOOKUP(x,$C$5:$C,$B$5:$B,"India"),a_,XLOOKUP(x,Settings!$E$4:$E,Settings!$J$4:$J,"Equity"),IF(AND(LEN(c_)>0,c_<>"Auto"),c_,IF(m_="US","Foreign shares",IF(OR(a_="Equity",a_="Hybrid",a_="Real Estate"),"Equity-oriented",IF(a_="Debt","Debt / specified MF","Other listed")))))))),tt,MAP(nm,sd,lot,cat,LAMBDA(x,dt,hd,ct,IF(x="","",IF(NOT(ISNUMBER(hd)),"⚠ Sold more than bought",IF(ct="Equity-oriented",IF(EDATE(hd,HP_EQ)<dt,"Equity LTCG","Equity STCG"),IF(ct="Debt / specified MF",IF(AND(hd<DATE(2023,4,1),EDATE(hd,HP_FOR)<dt),"Other LTCG","Slab rate"),IF(ct="Other listed",IF(EDATE(hd,HP_EQ)<dt,"Other LTCG","Slab rate"),IF(ct="Foreign shares",IF(EDATE(hd,HP_FOR)<dt,"Foreign LTCG","Slab rate"),IF(EDATE(hd,HP_FOR)<dt,"Other LTCG","Slab rate"))))))))),fy,MAP(sd,LAMBDA(x,IF(ISNUMBER(x),${FYT('x')},""))),HSTACK(sd,nm,qn,sv,cst,IF(nm="","",sv-cst),lot,IF(ISNUMBER(lot),sd-lot,""),tt,fy))),{"","","","","","","","","",""}))`);
  darkHdr(sh,'AE5:AN5');
  fmt(sh,'A6:A1000',DT); fmt(sh,'E6:E1000','0.###'); fmt(sh,'F6:H1000','0.00'); fmt(sh,'K6:K1000',INR2);
  fmt(sh,'R6:R1000','0.###'); fmt(sh,'S6:T1000','0.00'); fmt(sh,'V6:X1000',INR); fmt(sh,'Y6:AA1000',PCT); fmt(sh,'AB6:AB1000',INR); fmt(sh,'AC6:AC1000',PCT);
  fmt(sh,'AE6:AE1000',DT); fmt(sh,'AG6:AG1000','0.###'); fmt(sh,'AH6:AJ1000',INR); fmt(sh,'AK6:AK1000',DT); fmt(sh,'AL6:AL1000','0');
  posNeg(sh,['X6:Z1000','AB6:AC1000','AJ6:AJ1000','S3','U3','W3','Y3']);
  band(sh,'N6:AC300');
  dvDate(sh,'A6:A1000'); dv(ss,sh,'B6:B1000',LST('Markets'),true); dv(ss,sh,'C6:C1000','E5:E',false,'Pick a ticker. New ticker? Add it in Settings ▸ Ticker Master (col E) first.');
  dv(ss,sh,'D6:D1000',LST('Stock Txn Types'),true); dv(ss,sh,'I6:I1000',LST('Brokers / Platforms'),false);
  widths(sh,[95,70,100,80,60,90,70,90,85,170,105,100,14,105,65,115,100,60,85,80,80,105,110,100,75,75,75,95,85,14,95,95,70,100,100,95,105,70,105,85]);
  sh.setFrozenRows(5);
  protectWarn(sh,'K5:L1000'); protectWarn(sh,'N5:AC1000'); protectWarn(sh,'AE5:AN1000'); protectWarn(sh,'A5:J5');
  sh.insertChart(sh.newChart().asColumnChart().addRange(sh.getRange('N5:N60')).addRange(sh.getRange('X5:X60')).setNumHeaders(1)
    .setOption('title','P&L by holding (₹)').setOption('legend',{position:'none'}).setOption('colors',[C.indigo])
    .setOption('width',620).setOption('height',320).setPosition(5,42,10,0).build());
}

/* ---------------- MF ---------------- */
function buildMF(ss){
  const sh = sht(ss,'MF');
  ensureCols(sh,46); baseFont(sh);
  banner(sh,'🏦  MUTUAL FUNDS — SIP / lump sum / redeem log, AMFI NAV daily','Type ONLY in the cream area (A–H). Units auto = Amount ÷ NAV unless you type actual units from your statement. Redeem subtracts. New fund? add it to Settings ▸ MF master with its ISIN first. Redemptions appear in AA–AJ for tax, matched first-in-first-out (FIFO).',25);
  kpiRow(sh,3,13,[
    ['Invested','=SUM(R5:R)',INR],['Current','=SUM(U5:U)',INR],['P&L','=P3-N3',INR],
    ['P&L %','=IFERROR(R3/N3,0)',PCT],['XIRR',`=IFERROR(XIRR(VSTACK(FILTER(${d('J')},${d('B')}<>""),P3),VSTACK(FILTER(${d('A')},${d('B')}<>""),TODAY())),"")`,PCT],
    ['Funds','=COUNTIF(M6:M,"?*")','0']]);
  section(sh,4,1,11,'✍  TRANSACTIONS — type here',C.inHdr);
  section(sh,4,13,13,'⚙  HOLDINGS — auto-calculated',C.navy,'#FFFFFF');
  section(sh,4,27,10,'🧾  REDEMPTIONS — feeds the tax estimate',C.navy,'#FFFFFF');
  headers(sh,5,1,['Date','Fund','Mode','Amount ₹','NAV','Units (optional, from statement)','Platform','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:H1000');
  setF(sh,'I5',`=VSTACK("Units (auto)",ARRAYFORMULA(IF(${d('B')}="","",IF(${d('F')}<>"",ABS(${d('F')}),IFERROR(${d('D')}/${d('E')},0))*IF(${d('C')}="Redeem",-1,1))))`);
  setF(sh,'J5',`=VSTACK("Cash flow ₹ (auto)",ARRAYFORMULA(IF(${d('B')}="","",IF(${d('C')}="Redeem",${d('D')},-${d('D')}))))`);
  setF(sh,'K5',`=VSTACK("Asset class (auto)",ARRAYFORMULA(IF(${d('B')}="","",IFERROR(VLOOKUP(TRIM(${d('B')}),Settings!$N$5:$Q,4,FALSE),"Equity"))))`);
  autoHdr(sh,'I5:K5');
  const M_ = d('M');
  setF(sh,'M5',`=VSTACK("Fund",IFERROR(LET(fl,${d('B')},f,UNIQUE(FILTER(TRIM(fl),fl<>"")),u,CHOOSECOLS(FIFO_LOTS("open",$B$6:$B,$A$6:$A,$C$6:$C,$I$6:$I,$D$6:$D,$J$6:$J,"Redeem",f),3),SORT(FILTER(f,u>0.0001))),""))`);
  setF(sh,'N5',`=VSTACK("Category",MAP(${M_},LAMBDA(x,IF(x="","",XLOOKUP(x,Settings!$N$4:$N,Settings!$P$4:$P,"")))))`);
  setF(sh,'O5',`=VSTACK("Asset Class",MAP(${M_},LAMBDA(x,IF(x="","",XLOOKUP(x,Settings!$N$4:$N,Settings!$Q$4:$Q,"Equity")))))`);
  setF(sh,'P5',`=VSTACK("Units",IFERROR(ARRAYFORMULA(IF(${M_}="","",CHOOSECOLS(FIFO_LOTS("open",$B$6:$B,$A$6:$A,$C$6:$C,$I$6:$I,$D$6:$D,$J$6:$J,"Redeem",${M_}),3))),""))`);
  setF(sh,'Q5',`=VSTACK("Avg NAV (FIFO)",IFERROR(CHOOSECOLS(FIFO_LOTS("open",$B$6:$B,$A$6:$A,$C$6:$C,$I$6:$I,$D$6:$D,$J$6:$J,"Redeem",${M_}),1),""))`);
  setF(sh,'R5',`=VSTACK("Invested ₹ (FIFO)",IFERROR(CHOOSECOLS(FIFO_LOTS("open",$B$6:$B,$A$6:$A,$C$6:$C,$I$6:$I,$D$6:$D,$J$6:$J,"Redeem",${M_}),2),""))`);
  setF(sh,'S5',`=VSTACK("Current NAV",MAP(${M_},${d('Q')},LAMBDA(x,a,IF(x="","",LET(n,XLOOKUP(x,Settings!$N$4:$N,Settings!$V$4:$V,""),IF(ISNUMBER(n),n,a))))))`);
  setF(sh,'T5',`=VSTACK("NAV Source",MAP(${M_},LAMBDA(x,IF(x="","",XLOOKUP(x,Settings!$N$4:$N,Settings!$W$4:$W,"⚠ Not in MF master (using cost)")))))`);
  setF(sh,'U5',`=VSTACK("Current Value ₹",MAP(${M_},${d('P')},${d('S')},LAMBDA(x,u,n,IF(x="","",u*n))))`);
  setF(sh,'V5',`=VSTACK("P&L ₹",MAP(${M_},${d('R')},${d('U')},LAMBDA(x,i,v,IF(x="","",v-i))))`);
  setF(sh,'W5',`=VSTACK("P&L %",MAP(${M_},${d('R')},${d('V')},LAMBDA(x,i,p,IF(x="","",IFERROR(p/i,"")))))`);
  setF(sh,'X5',`=VSTACK("XIRR",MAP(${M_},${d('U')},LAMBDA(x,v,IF(x="","",IFERROR(XIRR(VSTACK(FILTER(${d('J')},TRIM(${d('B')})=x),v),VSTACK(FILTER(${d('A')},TRIM(${d('B')})=x),TODAY())),"")))))`);
  setF(sh,'Y5',`=VSTACK("Weight %",MAP(${M_},${d('U')},LAMBDA(x,v,IF(x="","",IFERROR(v/SUM($U$5:$U),"")))))`);
  darkHdr(sh,'M5:Y5');
  setF(sh,'AA5',`=VSTACK({"Date","Fund","Units redeemed","Redeemed ₹","Cost ₹ (FIFO)","Gain ₹","Bought on (lot)","Held days","Tax type","FY"},IFERROR(ARRAYFORMULA(LET(r_,FIFO_LOTS("sales",$B$6:$B,$A$6:$A,$C$6:$C,$I$6:$I,$D$6:$D,$J$6:$J,"Redeem",""),sd,CHOOSECOLS(r_,1),nm,CHOOSECOLS(r_,2),qn,CHOOSECOLS(r_,3),sv,CHOOSECOLS(r_,4),cst,CHOOSECOLS(r_,5),lot,CHOOSECOLS(r_,6),cat,MAP(nm,LAMBDA(x,IF(x="","",LET(c_,XLOOKUP(x,Settings!$N$4:$N,Settings!$X$4:$X,""),a_,XLOOKUP(x,Settings!$N$4:$N,Settings!$Q$4:$Q,"Equity"),IF(AND(LEN(c_)>0,c_<>"Auto"),c_,IF(OR(a_="Equity",a_="Hybrid"),"Equity-oriented",IF(a_="Debt","Debt / specified MF","Other unlisted / FoF"))))))),tt,MAP(nm,sd,lot,cat,LAMBDA(x,dt,hd,ct,IF(x="","",IF(NOT(ISNUMBER(hd)),"⚠ Sold more than bought",IF(ct="Equity-oriented",IF(EDATE(hd,HP_EQ)<dt,"Equity LTCG","Equity STCG"),IF(ct="Debt / specified MF",IF(AND(hd<DATE(2023,4,1),EDATE(hd,HP_FOR)<dt),"Other LTCG","Slab rate"),IF(ct="Other listed",IF(EDATE(hd,HP_EQ)<dt,"Other LTCG","Slab rate"),IF(ct="Foreign shares",IF(EDATE(hd,HP_FOR)<dt,"Foreign LTCG","Slab rate"),IF(EDATE(hd,HP_FOR)<dt,"Other LTCG","Slab rate"))))))))),fy,MAP(sd,LAMBDA(x,IF(ISNUMBER(x),${FYT('x')},""))),HSTACK(sd,nm,qn,sv,cst,IF(nm="","",sv-cst),lot,IF(ISNUMBER(lot),sd-lot,""),tt,fy))),{"","","","","","","","","",""}))`);
  darkHdr(sh,'AA5:AJ5');
  fmt(sh,'A6:A1000',DT); fmt(sh,'D6:D1000',INR2); fmt(sh,'E6:E1000','0.0000'); fmt(sh,'F6:F1000','0.000'); fmt(sh,'I6:I1000','0.000'); fmt(sh,'J6:J1000',INR2);
  fmt(sh,'P6:P1000','0.000'); fmt(sh,'Q6:Q1000','0.0000'); fmt(sh,'R6:R1000',INR); fmt(sh,'S6:S1000','0.0000'); fmt(sh,'U6:V1000',INR); fmt(sh,'W6:Y1000',PCT);
  fmt(sh,'AA6:AA1000',DT); fmt(sh,'AC6:AC1000','0.000'); fmt(sh,'AD6:AF1000',INR); fmt(sh,'AG6:AG1000',DT); fmt(sh,'AH6:AH1000','0');
  posNeg(sh,['V6:X1000','AF6:AF1000','R3','T3','V3']);
  band(sh,'M6:Y300');
  dvDate(sh,'A6:A1000'); dv(ss,sh,'B6:B1000','N5:N',false,'Pick a fund. New fund? Add it to Settings ▸ MF master (col N) with its ISIN.');
  dv(ss,sh,'C6:C1000',LST('MF Modes'),true); dv(ss,sh,'G6:G1000',LST('Brokers / Platforms'),false);
  widths(sh,[95,250,80,95,90,95,85,140,85,105,100,14,250,150,90,70,80,95,85,110,110,95,70,70,70,14,95,200,80,100,100,95,105,70,105,85]);
  sh.setFrozenRows(5);
  protectWarn(sh,'I5:K1000'); protectWarn(sh,'M5:Y1000'); protectWarn(sh,'AA5:AJ1000'); protectWarn(sh,'A5:H5');
  sh.insertChart(sh.newChart().asPieChart().addRange(sh.getRange('M5:M40')).addRange(sh.getRange('U5:U40')).setNumHeaders(1)
    .setOption('title','MF value by fund').setOption('pieHole',0.5).setOption('colors',PAL)
    .setOption('width',560).setOption('height',320).setPosition(5,38,10,0).build());
}

/* ---------------- BONDS, DEPOSITS & PF ---------------- */
function buildBonds(ss){
  const sh = sht(ss,'BND');
  ensureCols(sh,36); baseFont(sh);
  banner(sh,'🧾  BONDS, DEPOSITS & PF — G-Sec, corporate bonds, FD, RD + EPF / PPF / NPS balances','Register bonds & deposits in A–M. Every coupon / principal repaid that lands in your bank goes in Passive Income (Instrument = the name in column A). PF / PPF / NPS: whenever you check your balance, add a dated row in T–W — the latest date counts.',34);
  kpiRow(sh,3,1,[
    ['Bonds & deposits value','=SUM(N5:N)',INR],['Invested (active)','=SUMIFS(D5:D,A5:A,"<>",L5:L,"<>Closed")',INR],['Gain to date','=SUM(O5:O)',INR],
    ['Expected income / month',`=SUMPRODUCT(--(${d('A')}<>""),--(${d('L')}<>"Closed"),--(${d('H')}<>"Cumulative"),IFERROR(1*(${d('D')}),0),IFERROR(1*(${d('E')}),0))/12`,INR],
    ['Next payout',`=IFERROR(MIN(FILTER(${d('P')},ISNUMBER(${d('P')}))),"—")`,DT],
    ['PF / PPF / NPS balance','=SUM(Z5:Z)',INR]]);
  section(sh,4,1,13,'✍  INSTRUMENT REGISTER — type here',C.inHdr);
  section(sh,4,14,5,'⚙  AUTO',C.navy,'#FFFFFF');
  headers(sh,5,1,['Instrument','Type','Platform','Principal invested ₹','Rate / YTM %','Start date','Maturity date','Payout freq','Market price / unit (opt)','Units (opt)','Current value override ₹ (opt)','Status','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:M1000');
  const rep = `(SUMIFS(${R('INC','D')},${R('INC','C')},nm,${R('INC','B')},"Bond principal repaid")+SUMIFS(${R('INC','D')},${R('INC','C')},nm,${R('INC','B')},"Bond maturity"))`;
  setF(sh,'N5',`=VSTACK("Current value ₹",MAP(${d('A')},${d('D')},${d('E')},${d('F')},${d('G')},${d('H')},${d('I')},${d('J')},${d('K')},${d('L')},LAMBDA(nm,p,rt,s,m,fq,px,u,ov,st,IF(nm="","",IF(st="Closed",0,IF(ISNUMBER(ov),ov,IF(AND(ISNUMBER(px),ISNUMBER(u)),px*u,LET(b,MAX(0,N(p)-${rep}),IF(NOT(ISNUMBER(s)),b,LET(e,IF(ISNUMBER(m),MIN(TODAY(),m),TODAY()),t,YEARFRAC(s,e),IF(fq="Cumulative",b*(1+N(rt)/4)^(4*t),b+b*N(rt)*MOD(e-s,SWITCH(fq,"Monthly",1,"Quarterly",3,"Half-yearly",6,12)*30.4375)/365)))))))))))`);
  setF(sh,'O5',`=VSTACK("Gain to date ₹",MAP(${d('A')},${d('D')},${d('N')},LAMBDA(nm,p,v,IF(nm="","",v+SUMIFS(${R('INC','D')},${R('INC','C')},nm)-N(p)))))`);
  setF(sh,'P5',`=VSTACK("Next payout",MAP(${d('A')},${d('F')},${d('G')},${d('H')},${d('L')},LAMBDA(nm,s,m,fq,st,IF(OR(nm="",st="Closed"),"",IF(fq="Cumulative",IF(ISNUMBER(m),m,""),LET(mm,SWITCH(fq,"Monthly",1,"Quarterly",3,"Half-yearly",6,12),IF(ISNUMBER(m),IF(m<TODAY(),"Matured",EDATE(m,-INT(DATEDIF(TODAY(),m,"M")/mm)*mm)),IF(ISNUMBER(s),IF(s>TODAY(),EDATE(s,mm),EDATE(s,(INT(DATEDIF(s,TODAY(),"M")/mm)+1)*mm)),""))))))))`);
  setF(sh,'Q5',`=VSTACK("Days to maturity",MAP(${d('A')},${d('G')},${d('L')},LAMBDA(nm,m,st,IF(OR(nm="",st="Closed",NOT(ISNUMBER(m))),"",MAX(0,m-TODAY())))))`);
  setF(sh,'R5',`=VSTACK("XIRR",MAP(${d('A')},${d('D')},${d('F')},${d('N')},LAMBDA(nm,p,s,v,IF(OR(nm="",NOT(ISNUMBER(s))),"",IFERROR(XIRR(VSTACK(-p,IFERROR(FILTER(${D('INC','D')},${D('INC','C')}=nm),0),v),VSTACK(s,IFERROR(FILTER(${D('INC','A')},${D('INC','C')}=nm),s),TODAY())),"")))))`);
  // PF balance log
  section(sh,4,20,4,'✍  PF / PPF / NPS BALANCE CHECKS — add a row whenever you check',C.inHdr);
  headers(sh,5,20,['Date checked','Account','Balance ₹','Notes'],C.inHdr,C.navy);
  inputArea(sh,'T6:W1000');
  section(sh,4,25,4,'⚙  LATEST BALANCE',C.navy,'#FFFFFF');
  setF(sh,'Y5',`=VSTACK({"Account","Latest balance ₹","As of","Days since check"},IFERROR(LET(a,SORT(UNIQUE(FILTER(${d('U')},${d('U')}<>"",ISNUMBER(${d('V')})))),dt,MAP(a,LAMBDA(x,MAXIFS($T$5:$T,$U$5:$U,x))),bl,MAP(a,dt,LAMBDA(x,y,CHOOSEROWS(FILTER(${d('V')},${d('U')}=x,${d('T')}=y),-1))),HSTACK(a,bl,dt,TODAY()-dt)),{"➕ Add your PF balance in T–W","","",""}))`);
  darkHdr(sh,'Y5:AB5');
  section(sh,4,30,5,'⚙  SUMMARY BY TYPE',C.navy,'#FFFFFF');
  setF(sh,'AD5',`=VSTACK({"Type","Count (active)","Invested ₹","Current value ₹","Gain ₹"},IFERROR(LET(t,SORT(UNIQUE(FILTER(${d('B')},${d('A')}<>""))),HSTACK(t,MAP(t,LAMBDA(x,COUNTIFS($B$5:$B,x,$L$5:$L,"<>Closed"))),MAP(t,LAMBDA(x,SUMIFS($D$5:$D,$B$5:$B,x,$L$5:$L,"<>Closed"))),MAP(t,LAMBDA(x,SUMIFS($N$5:$N,$B$5:$B,x))),MAP(t,LAMBDA(x,SUMIFS($O$5:$O,$B$5:$B,x))))),{"","","","",""}))`);
  darkHdr(sh,'N5:R5'); darkHdr(sh,'AD5:AH5');
  fmt(sh,'D6:D1000',INR2); fmt(sh,'E6:E1000',PCT); fmt(sh,'F6:G1000',DT); fmt(sh,'I6:I1000','0.00'); fmt(sh,'K6:K1000',INR);
  fmt(sh,'N6:O1000',INR); fmt(sh,'P6:P1000',DT); fmt(sh,'Q6:Q1000','0'); fmt(sh,'R6:R1000',PCT);
  fmt(sh,'T6:T1000',DT); fmt(sh,'V6:V1000',INR2); fmt(sh,'Z6:Z50',INR); fmt(sh,'AA6:AA50',DT); fmt(sh,'AB6:AB50','0'); fmt(sh,'AF6:AH300',INR);
  posNeg(sh,['O6:O1000','R6:R1000','AH6:AH300','F3']);
  addRules(sh,[SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND(ISNUMBER($AB6),$AB6>INDIRECT("PF_REMIND"))').setFontColor(C.red).setBold(true).setRanges([sh.getRange('AB6:AB50')]).build()]);
  dv(ss,sh,'B6:B1000',LST('Bond / Deposit Types'),false); dv(ss,sh,'C6:C1000',LST('Brokers / Platforms'),false); dv(ss,sh,'H6:H1000',LST('Payout Freq'),true); dv(ss,sh,'L6:L1000',LST('Status'),true);
  dvDate(sh,'F6:G1000'); dvDate(sh,'T6:T1000'); dv(ss,sh,'U6:U1000',LST('PF / retirement accounts'),false);
  widths(sh,[190,110,105,100,75,90,95,90,90,60,105,70,280,105,100,95,80,70,14,95,90,105,200,14,110,110,95,85,14,120,80,100,105,95]);
  sh.setFrozenRows(5);
  protectWarn(sh,'N5:R1000'); protectWarn(sh,'Y5:AB50'); protectWarn(sh,'AD5:AH300');
  nr(ss,sh,{EXP_COUPON:'H3',NEXT_PAYOUT:'J3',PF_TOTAL:'L3'});
}

/* ---------------- GOLD & SILVER ---------------- */
function buildGold(ss){
  const sh = sht(ss,'GLD');
  ensureCols(sh,26); baseFont(sh);
  banner(sh,'🪙  GOLD & SILVER — physical holdings valued automatically at today\'s rate','One row per item. Rates update by themselves (NSE GOLDBEES / SILVERBEES ÷ grams per unit, see Settings rows 18–31). Gifted items: leave buy rate blank (value counts, no P&L). Sold or given away: delete the row. Gold ETFs live in the Stocks tab.',23);
  setF(sh,'A3','="Live rates →  Gold 24K ₹"&TEXT(GOLD24,"#,##0")&"/g   ·   22K ₹"&TEXT(GOLD22,"#,##0")&"/g   ·   Silver 999 ₹"&TEXT(SILVER,"#,##0.00")&"/g"');
  sh.getRange('A3:J3').merge().setFontWeight('bold').setFontColor(C.gold).setBackground('#FFFBEB');
  kpiRow(sh,3,17,[['Gold (g)','=SUMIFS(E5:E,B5:B,"Gold")','0.00'],['Silver (g)','=SUMIFS(E5:E,B5:B,"Silver")','0.00'],['Total value','=SUM(M5:M)',INR]]);
  section(sh,4,1,10,'✍  ITEMS — type here',C.inHdr);
  section(sh,4,11,5,'⚙  AUTO',C.navy,'#FFFFFF');
  section(sh,4,17,7,'⚙  SUMMARY BY METAL & PURITY',C.navy,'#FFFFFF');
  headers(sh,5,1,['Date','Metal','Item','Purity','Grams','Buy rate ₹/g','Making charges ₹','GST / other ₹','Source','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:J1000');
  setF(sh,'K5',`=VSTACK("Cost basis ₹",ARRAYFORMULA(IF(${d('B')}="","",IFERROR(1*(${d('E')}),0)*IFERROR(1*(${d('F')}),0)+IFERROR(1*(${d('G')}),0)+IFERROR(1*(${d('H')}),0))))`);
  setF(sh,'L5',`=VSTACK("Rate now ₹/g",MAP(${d('B')},${d('D')},LAMBDA(m,p,IF(m="","",IFERROR(VLOOKUP(p,PURITY,3,FALSE),1)*IF(m="Gold",GOLD24,SILVER)))))`);
  setF(sh,'M5',`=VSTACK("Current value ₹",ARRAYFORMULA(IF(${d('B')}="","",${d('E')}*${d('L')})))`);
  setF(sh,'N5',`=VSTACK("P&L ₹",ARRAYFORMULA(IF(${d('B')}="","",IF(IFERROR(1*(${d('F')}),0)>0,${d('M')}-${d('K')},""))))`);
  setF(sh,'O5',`=VSTACK("P&L %",ARRAYFORMULA(IF(${d('B')}="","",IF(IFERROR(1*(${d('F')}),0)>0,(${d('M')}-${d('K')})/${d('K')},""))))`);
  setF(sh,'Q5',`=VSTACK({"Metal","Purity"},IFERROR(SORT(UNIQUE(FILTER(HSTACK(${d('B')},${d('D')}),${d('B')}<>""))),{"",""}))`);
  setF(sh,'S5',`=VSTACK("Grams",MAP(${d('Q')},${d('R')},LAMBDA(m,p,IF(m="","",SUMIFS($E$5:$E,$B$5:$B,m,$D$5:$D,p)))))`);
  setF(sh,'T5',`=VSTACK("Cost ₹",MAP(${d('Q')},${d('R')},LAMBDA(m,p,IF(m="","",SUMIFS($K$5:$K,$B$5:$B,m,$D$5:$D,p)))))`);
  setF(sh,'U5',`=VSTACK("Value ₹",MAP(${d('Q')},${d('R')},LAMBDA(m,p,IF(m="","",SUMIFS($M$5:$M,$B$5:$B,m,$D$5:$D,p)))))`);
  setF(sh,'V5',`=VSTACK("P&L ₹",MAP(${d('Q')},${d('R')},LAMBDA(m,p,IF(m="","",SUMIFS($N$5:$N,$B$5:$B,m,$D$5:$D,p)))))`);
  setF(sh,'W5',`=VSTACK("Rate now ₹/g",MAP(${d('Q')},${d('S')},${d('U')},LAMBDA(m,g,v,IF(m="","",IFERROR(v/g,"")))))`);
  darkHdr(sh,'K5:O5'); darkHdr(sh,'Q5:W5');
  fmt(sh,'A6:A1000',DT); fmt(sh,'E6:E1000','0.00'); fmt(sh,'F6:H1000',INR); fmt(sh,'K6:N1000',INR); fmt(sh,'L6:L1000',INR2); fmt(sh,'O6:O1000',PCT);
  fmt(sh,'S6:S300','0.00'); fmt(sh,'T6:V300',INR); fmt(sh,'W6:W300',INR2);
  posNeg(sh,['N6:O1000','V6:V300']);
  dvDate(sh,'A6:A1000'); dv(ss,sh,'B6:B1000',LST('Metals'),true); dv(ss,sh,'D6:D1000','A35:A39',true); dv(ss,sh,'I6:I1000',LST('Item Source'),false);
  widths(sh,[95,70,210,85,65,90,100,90,80,280,100,95,110,95,70,14,75,90,70,95,105,95,95]);
  sh.setFrozenRows(5);
  protectWarn(sh,'K5:O1000'); protectWarn(sh,'Q5:W300'); protectWarn(sh,'A5:J5');
}

/* ---------------- DEBT ---------------- */
function buildDebt(ss){
  const sh = sht(ss,'DEBT');
  ensureCols(sh,40); baseFont(sh);
  const PY = k => R('PAY',k);
  banner(sh,'💳  DEBT — loans, card dues & EMIs (driven by the Payments log)','Register each loan once in A–L. Every month just add a row in the Payments tab — outstanding, EMIs left, next due and debt-free date update by themselves. Fully paid? set Status = Closed (history stays). Foreclosure analysis & schedule on the right (pick a loan in AB5).',38);
  kpiRow(sh,3,14,[['Total outstanding','=SUM(Q5:Q)',INR],['Monthly EMI',`=SUMIFS(N5:N,D5:D,"<>Closed",Q5:Q,">0",I5:I,">0")`,INR],['Interest remaining','=SUM(U5:U)',INR],['Debt-free by','=IFERROR(1/(1/MAX(W5:W)),"—")','mmm yyyy'],['Repaid',`=IFERROR(MAX(0,1-O3/SUMIFS(E5:E,B5:B,"<>",D5:D,"<>Closed")),0)`,'0%']]);
  section(sh,4,1,12,'✍  LOAN REGISTER — type here (once per loan)',C.inHdr);
  section(sh,4,14,12,'⚙  AUTO — from Payments log',C.navy,'#FFFFFF');
  headers(sh,5,1,['Lender','Loan name','Type','Status','Original principal / bill amount ₹','Rate % p.a.','EMI ₹','First EMI date / due date','Tenure (months)','Foreclosure charge %','Lock-in EMIs before foreclosure','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:L1000');
  const B_=d('B');
  setF(sh,'N5',`=VSTACK("EMI ₹",MAP(${B_},${d('E')},${d('F')},${d('G')},${d('I')},LAMBDA(nm,p,rt,g,tn,IF(nm="","",IF(ISNUMBER(g),g,IF(N(tn)>0,IF(N(rt)>0,PMT(rt/12,tn,-p),p/tn),0))))))`);
  setF(sh,'O5',`=VSTACK("EMIs paid (logged)",MAP(${B_},LAMBDA(nm,IF(nm="","",COUNTIFS(${PY('B')},nm,${PY('C')},"EMI")))))`);
  setF(sh,'P5',`=VSTACK("Total paid ₹",MAP(${B_},LAMBDA(nm,IF(nm="","",SUMIFS(${PY('D')},${PY('B')},nm,${PY('C')},"<>New charge / spend",${PY('C')},"<>Interest / fee")))))`);
  setF(sh,'Q5',`=VSTACK("Outstanding ₹",MAP(${B_},${d('D')},${d('E')},${d('F')},${d('I')},${d('N')},${d('O')},${d('P')},LAMBDA(nm,st,p,rt,tn,emi,pd,paid,IF(nm="","",IF(st="Closed",0,LET(pre,SUMIFS(${PY('D')},${PY('B')},nm,${PY('C')},"Prepayment")+SUMIFS(${PY('D')},${PY('B')},nm,${PY('C')},"Bill payment"),chg,SUMIFS(${PY('D')},${PY('B')},nm,${PY('C')},"New charge / spend")+SUMIFS(${PY('D')},${PY('B')},nm,${PY('C')},"Interest / fee"),IF(N(tn)>0,IF(N(rt)>0,MAX(0,-FV(rt/12,pd,-emi,p)-pre),MAX(0,p-emi*pd-pre)),MAX(0,N(p)+chg-paid))))))))`);
  setF(sh,'R5',`=VSTACK("EMIs left",MAP(${B_},${d('F')},${d('I')},${d('N')},${d('O')},${d('Q')},LAMBDA(nm,rt,tn,emi,pd,out,IF(nm="","",IF(out<=0,0,IF(N(tn)>0,IF(N(rt)>0,MIN(tn-pd,IFERROR(ROUNDUP(NPER(rt/12,-emi,out),0),tn-pd)),ROUNDUP(out/emi,0)),""))))))`);
  setF(sh,'S5',`=VSTACK("Next due",MAP(${B_},${d('H')},${d('I')},${d('O')},${d('Q')},LAMBDA(nm,h,tn,pd,out,IF(nm="","",IF(OR(out<=0,NOT(ISNUMBER(h))),"",IF(N(tn)>0,EDATE(h,pd),h))))))`);
  setF(sh,'T5',`=VSTACK("Status",MAP(${B_},${d('D')},${d('Q')},${d('S')},LAMBDA(nm,st,out,nd,IF(nm="","",IF(st="Closed","Closed",IF(out<=0,"✅ Paid off",IF(NOT(ISNUMBER(nd)),"—",IF(nd<TODAY(),"⚠ Overdue",IF(nd-TODAY()<=7,"⏰ Due in "&(nd-TODAY())&"d","✓ On track")))))))))`);
  setF(sh,'U5',`=VSTACK("Interest remaining ₹",MAP(${B_},${d('F')},${d('I')},${d('N')},${d('R')},${d('Q')},LAMBDA(nm,rt,tn,emi,rm,out,IF(nm="","",IF(AND(N(rt)>0,N(tn)>0,out>0),MAX(0,emi*rm-out),0)))))`);
  setF(sh,'V5',`=VSTACK("Payoff cost today ₹ (incl. foreclosure)",MAP(${B_},${d('J')},${d('Q')},LAMBDA(nm,fc,out,IF(nm="","",out*(1+N(fc)*(1+FC_GST))))))`);
  setF(sh,'W5',`=VSTACK("Debt-free date",MAP(${B_},${d('H')},${d('I')},${d('Q')},${d('R')},${d('S')},LAMBDA(nm,h,tn,out,rm,nd,IF(nm="","",IF(out<=0,"",IF(N(tn)>0,IF(ISNUMBER(nd),EDATE(nd,rm-1),EDATE(TODAY(),rm)),IF(ISNUMBER(h),h,"")))))))`);
  setF(sh,'X5',`=VSTACK("Repaid %",MAP(${B_},${d('E')},${d('Q')},LAMBDA(nm,p,out,IF(nm="","",IF(N(p)>0,MAX(0,MIN(1,1-out/p)),"")))))`);
  setF(sh,'Y5',`=VSTACK("Prepay priority",MAP(${B_},${d('D')},${d('F')},${d('Q')},LAMBDA(nm,st,rt,out,IF(nm="","",IF(OR(st="Closed",out<=0),"—",LET(rk,COUNTIFS($D$5:$D,"<>Closed",$Q$5:$Q,">0",$F$5:$F,">"&N(rt))+1,IF(rk=1,"🔥 #1 prepay first","#"&rk)))))))`);
  darkHdr(sh,'N5:Y5');
  // Foreclosure analysis
  section(sh,4,27,3,'🔍  FORECLOSURE ANALYSIS',C.navy,'#FFFFFF');
  const x = c => `XLOOKUP($AB$5,$B$5:$B,$${c}$5:$${c},"")`;
  const fa = [
    ['Select loan →','=IFERROR(INDEX(FILTER($B$6:$B,$B$6:$B<>"",$I$6:$I>0),1),"")','Pick any loan (defaults to the first loan with a tenure)'],
    ['Original principal',`=${x('E')}`,''],
    ['Rate p.a.',`=${x('F')}`,''],
    ['EMI',`=${x('N')}`,''],
    ['Tenure (months)',`=${x('I')}`,''],
    ['First EMI date',`=${x('H')}`,''],
    ['EMIs paid (from Payments log)',`=${x('O')}`,''],
    ['EMIs left',`=${x('R')}`,''],
    ['Outstanding principal today',`=${x('Q')}`,'After logged EMIs & prepayments'],
    ['Foreclosure charge %',`=${x('J')}`,'+ GST from Settings'],
    ['Lock-in (EMIs before foreclosure allowed)',`=LET(k,${x('K')},IF(ISNUMBER(k),k,0))`,'From register column K'],
    ['Foreclosure allowed from','=IFERROR(EDATE(AB10,MAX(AB15,1)-1),"")','Date of the lock-in EMI'],
    ['Eligible now?','=IF(N(AB11)>=AB15,"✅ Yes","⏳ From "&TEXT(AB16,"mmm yyyy"))',''],
    ['Payoff cost if closed TODAY','=AB13*(1+N(AB14)*(1+FC_GST))','Outstanding + charge + GST'],
    ['Interest remaining if continued','=MAX(0,N(AB8)*N(AB12)-AB13)',''],
    ['Net interest saved — close today','=AB19-AB13*N(AB14)*(1+FC_GST)',''],
    ['Outstanding at lock-in date','=IF(N(AB11)>=AB15,AB13,MAX(0,-FV(N(AB7)/12,AB15,-AB8,AB6)))',''],
    ['Payoff cost at lock-in date','=AB21*(1+N(AB14)*(1+FC_GST))',''],
    ['Interest remaining at lock-in','=MAX(0,N(AB8)*MAX(0,N(AB9)-MAX(AB15,N(AB11)))-AB21)',''],
    ['Net interest saved — close at lock-in','=AB23-AB21*N(AB14)*(1+FC_GST)',''],
    ['Months remaining at lock-in','=MAX(0,N(AB9)-MAX(AB15,N(AB11)))','']
  ];
  sh.getRange(5,27,fa.length,3).setValues(fa);
  sh.getRange('AA5:AA25').setFontWeight('bold'); sh.getRange('AC5:AC25').setFontColor(C.muted).setFontSize(9);
  sh.getRange('AB5').setBackground(C.fill).setFontWeight('bold');
  fmt(sh,'AB6',INR); fmt(sh,'AB7',PCT); fmt(sh,'AB8',INR); fmt(sh,'AB9','0'); fmt(sh,'AB10',DT); fmt(sh,'AB11:AB12','0'); fmt(sh,'AB13',INR); fmt(sh,'AB14','0.00%'); fmt(sh,'AB15','0'); fmt(sh,'AB16',DT);
  fmt(sh,'AB18:AB24',INR); fmt(sh,'AB25','0');
  sh.getRange('AA18:AB18').setBackground('#FEE2E2'); sh.getRange('AA20:AB20').setBackground('#DCFCE7'); sh.getRange('AA22:AB22').setBackground('#FEE2E2'); sh.getRange('AA24:AB24').setBackground('#DCFCE7');
  dv(ss,sh,'AB5',sh.getRange('B6:B1000'),true);
  nr(ss,sh,{FC_LOAN:'AB5',FC_OUT:'AB13',FC_REM:'AB12',FC_DATE:'AB16',FC_TODAY:'AB18',FC_SAVE_TODAY:'AB20',FC_LOCK:'AB22',FC_SAVE_LOCK:'AB24',EMI_TOTAL:'Q3'});
  section(sh,4,31,8,'📅  AMORTIZATION SCHEDULE — loan selected in AB5',C.navy,'#FFFFFF');
  setF(sh,'AE5','=IFNA(VSTACK({"#","Due date","Opening ₹","EMI ₹","Interest ₹","Principal ₹","Closing ₹","Status"},IF(OR(N(AB9)<=0,NOT(ISNUMBER(AB10))),"Pick a loan with tenure and first EMI date in AB5",ARRAYFORMULA(LET(P,AB6,ratem,N(AB7)/12,rr,MAX(ratem,0.000000001),e,AB8,k,SEQUENCE(AB9),go,(1+rr)^(k-1),gc,(1+rr)^k,op,P*go-e*(go-1)/rr,cl,P*gc-e*(gc-1)/rr,it,op*ratem,dt,DATE(YEAR(AB10),MONTH(AB10)+k-1,DAY(AB10)),HSTACK(k,dt,op,k*0+e,it,e-it,IF(cl<0.5,0,cl),IF(k<=N(AB11),"✓ Paid",IF(dt<TODAY(),"⚠ Not logged","Upcoming"))))))),"")');
  darkHdr(sh,'AE5:AL5');
  fmt(sh,'E6:E1000',INR); fmt(sh,'F6:F1000',PCT); fmt(sh,'G6:G1000',INR); fmt(sh,'H6:H1000',DT); fmt(sh,'J6:J1000','0.00%'); fmt(sh,'K6:K1000','0');
  fmt(sh,'N6:N1000',INR); fmt(sh,'O6:O1000','0'); fmt(sh,'P6:Q1000',INR); fmt(sh,'R6:R1000','0'); fmt(sh,'S6:S1000',DT); fmt(sh,'U6:V1000',INR); fmt(sh,'W6:W1000','mmm yyyy'); fmt(sh,'X6:X1000','0%');
  fmt(sh,'AF6:AF400',DT); fmt(sh,'AG6:AK400',INR);
  addRules(sh,[
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('🔥').setBackground('#FEE2E2').setFontColor(C.red).setBold(true).setRanges([sh.getRange('Y6:Y1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$D6="Closed"').setFontColor('#94A3B8').setRanges([sh.getRange('A6:Y1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('✓ Paid').setFontColor(C.green).setRanges([sh.getRange('AL6:AL400')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('Not logged').setFontColor(C.red).setRanges([sh.getRange('AL6:AL400')]).build()]);
  txtColor(sh,['T6:T1000'],[['Overdue',C.red,'#FEE2E2',true],['Due in','#B45309','#FEF3C7',true],['On track',C.green],['Paid off',C.green,'#DCFCE7',true]]);
  dv(ss,sh,'C6:C1000',LST('Debt Types'),false); dv(ss,sh,'D6:D1000',LST('Status'),true); dvDate(sh,'H6:H1000');
  widths(sh,[110,190,130,70,115,75,85,100,75,90,95,300,14,95,75,95,105,70,95,110,105,125,95,75,125,14,230,130,170,14,40,95,95,85,85,90,95,90]);
  sh.setFrozenRows(5);
  protectWarn(sh,'N5:Y1000'); protectWarn(sh,'AE5:AL400'); protectWarn(sh,'A5:L5');
}

/* ---------------- PAYMENTS (debt log) ---------------- */
function buildPayments(ss){
  const sh = sht(ss,'PAY');
  ensureCols(sh,12); baseFont(sh);
  banner(sh,'💸  PAYMENTS — log every EMI / bill payment here','One row per payment. Loan = pick from the list (names come from the Debt tab). Type: EMI (monthly instalment) · Bill payment (card bill / paying a balance) · Prepayment (extra principal) · New charge / spend (adds to a balance) · Interest / fee.',8);
  kpiRow(sh,3,1,[['Paid this month',`=SUMIFS(D5:D,A5:A,">="&(EOMONTH(TODAY(),-1)+1),A5:A,"<="&EOMONTH(TODAY(),0),C5:C,"<>New charge / spend",C5:C,"<>Interest / fee")`,INR],['Paid in total',`=SUMIFS(D5:D,C5:C,"<>New charge / spend",C5:C,"<>Interest / fee")`,INR],['EMIs logged','=COUNTIF(C5:C,"EMI")','0']]);
  headers(sh,5,1,['Date','Loan','Type','Amount ₹','Paid from','Notes'],C.inHdr,C.navy);
  setF(sh,'G5',`=VSTACK("Month (auto)",ARRAYFORMULA(IF(${d('A')}="","",TEXT(${d('A')},"mmm yyyy"))))`);
  autoHdr(sh,'G5');
  inputArea(sh,'A6:F2000');
  fmt(sh,'A6:A2000',DT); fmt(sh,'D6:D2000',INR2);
  dvDate(sh,'A6:A2000'); dv(ss,sh,'B6:B2000',sht(ss,'DEBT').getRange('B6:B300'),true,'Pick the loan (add new loans in the Debt tab first)');
  dv(ss,sh,'C6:C2000',LST('Payment Types'),true); dv(ss,sh,'E6:E2000',LST('Paid From / To'),false);
  widths(sh,[100,200,140,105,130,240,90]);
  sh.setFrozenRows(5);
  protectWarn(sh,'G5:G2000'); protectWarn(sh,'A5:F5');
  band(sh,'A6:G400');
}

/* ---------------- PASSIVE INCOME ---------------- */
function buildIncome(ss){
  const sh = sht(ss,'INC');
  ensureCols(sh,20); baseFont(sh);
  banner(sh,'💰  PASSIVE INCOME — bond interest, principal repaid, dividends credited to your bank','One row per credit. For bonds, Instrument must match the name in Bonds & EPF ▸ column A (pick from the list) so bond value & gain update. Interest and dividends here also feed the tax estimate in Income & Tax. Principal repaid and maturity amounts are your own money coming back, so they are not counted as income.',16);
  const NOTINC = `,B5:B,"<>Bond principal repaid",B5:B,"<>Bond maturity",B5:B,"<>Opening (mixed)"`;   // money returned is not income
  kpiRow(sh,3,10,[['Total income received',`=SUMIFS(D5:D${NOTINC})`,INR],['This month',`=SUMIFS(D5:D,A5:A,">="&(EOMONTH(TODAY(),-1)+1),A5:A,"<="&EOMONTH(TODAY(),0)${NOTINC})`,INR],['This FY',`=SUMIFS(D5:D,A5:A,">="&DATE(YEAR(TODAY())-IF(MONTH(TODAY())<4,1,0),4,1)${NOTINC})`,INR],['Avg / month (12m)',`=SUMIFS(D5:D,A5:A,">"&EDATE(TODAY(),-12)${NOTINC})/12`,INR]]);
  headers(sh,5,1,['Date','Type','Instrument / stock','Amount ₹','Credited to','Notes'],C.inHdr,C.navy);
  setF(sh,'G5',`=VSTACK("FY (auto)",ARRAYFORMULA(IF(${d('A')}="","",${FYT(d('A'))})))`);
  autoHdr(sh,'G5');
  inputArea(sh,'A6:F2000');
  section(sh,4,10,2,'LAST 12 MONTHS',C.navy,'#FFFFFF');
  setF(sh,'J5',`=VSTACK({"Month","Received ₹"},LET(m,MAP(SEQUENCE(12,1,-11),LAMBDA(k,EOMONTH(TODAY(),k))),HSTACK(m,MAP(m,LAMBDA(e,SUMIFS($D$5:$D,$A$5:$A,">"&EOMONTH(e,-1),$A$5:$A,"<="&e,$B$5:$B,"<>Bond principal repaid",$B$5:$B,"<>Bond maturity",$B$5:$B,"<>Opening (mixed)"))))))`);
  section(sh,4,13,2,'BY TYPE',C.navy,'#FFFFFF');
  setF(sh,'M5',`=VSTACK({"Type","Total ₹"},IFERROR(LET(t,UNIQUE(FILTER(${d('B')},${d('B')}<>"")),HSTACK(t,MAP(t,LAMBDA(x,SUMIFS($D$5:$D,$B$5:$B,x))))),{"",""}))`);
  darkHdr(sh,'J5:K5'); darkHdr(sh,'M5:N5');
  fmt(sh,'A6:A2000',DT); fmt(sh,'D6:D2000',INR2); fmt(sh,'J6:J17','mmm yyyy'); fmt(sh,'K6:K17',INR); fmt(sh,'N6:N40',INR);
  dvDate(sh,'A6:A2000'); dv(ss,sh,'B6:B2000',LST('Income Types'),true); dv(ss,sh,'C6:C2000',sht(ss,'BND').getRange('A6:A300'),false,'Bonds: pick the bond. Dividends: type the stock name.'); dv(ss,sh,'E6:E2000',LST('Paid From / To'),false);
  widths(sh,[100,150,220,105,130,260,90,14,14,100,105,110,150,105,110,100,110]);
  sh.setFrozenRows(5);
  protectWarn(sh,'G5:G2000'); protectWarn(sh,'J5:N40'); protectWarn(sh,'A5:F5');
  nr(ss,sh,{PI_TOTAL:'K3',PI_MONTH:'M3',PI_FY:'O3',PI_AVG:'Q3'});
  sh.insertChart(sh.newChart().asColumnChart().addRange(sh.getRange('J5:K17')).setNumHeaders(1)
    .setOption('title','Passive income — last 12 months').setOption('legend',{position:'none'}).setOption('colors',[C.teal])
    .setOption('width',520).setOption('height',300).setPosition(20,10,0,0).build());
}

/* ---------------- OTHER ASSETS ---------------- */
function buildOther(ss){
  const sh = sht(ss,'OTH');
  ensureCols(sh,14); baseFont(sh);
  banner(sh,'🏠  OTHER ASSETS — cash, savings, meal card (Pluxee), crypto, land, property','Add a NEW dated row whenever a balance changes (keeps history). Holdings use the LATEST dated value per name. Value in USD? set Currency = USD. Crypto: one Name per coin or exchange (e.g. Crypto – BTC), Type = Crypto, value in ₹ or USD.',13);
  kpiRow(sh,3,8,[['Total','=SUM(K5:K)',INR]]);
  section(sh,4,1,6,'✍  VALUE LOG — type here',C.inHdr);
  section(sh,4,8,6,'⚙  CURRENT HOLDINGS — latest value per name',C.navy,'#FFFFFF');
  headers(sh,5,1,['Date','Type','Name','Value','Currency','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:F1000');
  setF(sh,'H5',`=VSTACK("Name",IFERROR(SORT(UNIQUE(FILTER(${d('C')},${d('C')}<>""))),""))`);
  setF(sh,'I5',`=VSTACK("Type",MAP(${d('H')},LAMBDA(n,IF(n="","",XLOOKUP(n,$C$5:$C,$B$5:$B,"",0,-1)))))`);
  setF(sh,'J5',`=VSTACK("Asset Class",MAP(${d('I')},LAMBDA(t,IF(t="","",IFERROR(VLOOKUP(t,Settings!$${LCOL['Other Asset Types']}$5:$${LCOL['Other Asset Class']},2,FALSE),"Other")))))`);
  setF(sh,'L5',`=VSTACK("As of",MAP(${d('H')},LAMBDA(n,IF(n="","",MAXIFS($A$5:$A,$C$5:$C,n)))))`);
  setF(sh,'M5',`=VSTACK("Currency",MAP(${d('H')},LAMBDA(n,IF(n="","",IF(XLOOKUP(n,$C$5:$C,$E$5:$E,"INR",0,-1)="USD","USD","INR")))))`);
  setF(sh,'K5',`=VSTACK("Value ₹",MAP(${d('H')},${d('L')},${d('M')},LAMBDA(tn,dd,cur,IF(tn="","",LET(v,N(CHOOSEROWS(FILTER(${d('D')},${d('C')}=tn,${d('A')}=dd),-1)),IF(cur="USD",v*FX_USDINR,v))))))`);
  darkHdr(sh,'H5:M5');
  fmt(sh,'A6:A1000',DT); fmt(sh,'D6:D1000','#,##0.00'); fmt(sh,'K6:K1000',INR2); fmt(sh,'L6:L1000',DT);
  dvDate(sh,'A6:A1000'); dv(ss,sh,'B6:B1000',LST('Other Asset Types'),true); dv(ss,sh,'E6:E1000',LST('Currencies'),true);
  widths(sh,[95,140,250,110,75,200,14,250,140,110,115,95,80]);
  sh.setFrozenRows(5);
  protectWarn(sh,'H5:M1000'); protectWarn(sh,'A5:F5');
}

/* ---------------- SNAPSHOTS ---------------- */
function buildSnapshots(ss){
  const sh = sht(ss,'SNAP');
  baseFont(sh);
  const lastC = colL(6+CLASSES.length), chgC = colL(5+CLASSES.length);   // … classes, Change vs prev, Note
  banner(sh,'📸  SNAPSHOTS — monthly net-worth log','Auto-logged on the 1st of every month (and via 💰 Tracker ▸ Take snapshot). Same-month snapshots overwrite that month\'s row. Do not type here.',6+CLASSES.length);
  section(sh,3,1,6+CLASSES.length,'History',C.grey);
  headers(sh,4,1,['Date','Total assets ₹','Liabilities ₹','Net worth ₹'].concat(CLASSES).concat(['Change vs prev ₹','Note']),C.navy2,'#FFFFFF');
  fmt(sh,'A5:A1000',DT); fmt(sh,`B5:${chgC}1000`,INR);
  posNeg(sh,['D5:D1000',`${chgC}5:${chgC}1000`]);
  widths(sh,[100,120,115,120].concat(CLASSES.map(()=>100)).concat([120,180]));
  sh.setFrozenRows(4);
}

/* ---------------- INCOME & TAX (salary log, monthly cash flow, tax estimate) ---------------- */
function buildCashTax(ss){
  const sh = sht(ss,'CF');
  ensureCols(sh,26); baseFont(sh);
  banner(sh,'🧾  INCOME & TAX — monthly salary log, cash flow and income-tax estimate','Once a month, after salary day: add ONE row in A–J from your payslip (gross, PF, professional tax, TDS, net credited, Pluxee). "Spends" is optional — leave blank to use your Settings estimate. Interest & dividends come from Passive Income; capital gains from Stocks / MF sells. The tax block (S–V) compares both regimes.',22);
  const FYNOW = FYT('TODAY()');
  kpiRow(sh,3,1,[
    ['Saved last logged month',`=IFERROR(CHOOSEROWS(FILTER(O6:O,ISNUMBER(O6:O)),-1),"")`,INR],
    ['Avg savings rate (last 3 logged)',`=IFERROR(LET(p,FILTER(P6:P,ISNUMBER(P6:P)),AVERAGE(CHOOSEROWS(p,SEQUENCE(MIN(3,ROWS(p)),1,-1,-1)))),"")`,'0%'],
    ['Gross salary this FY',`=SUMIFS(B5:B,K5:K,${FYNOW})`,INR],
    ['TDS this FY',`=SUMIFS(E5:E,K5:K,${FYNOW})`,INR]]);
  nr(ss,sh,{SAV_RATE:'D3'});
  section(sh,4,1,10,'✍  MONTHLY SALARY LOG — one row per month (type here)',C.inHdr);
  section(sh,4,11,7,'⚙  CASH FLOW — automatic',C.navy,'#FFFFFF');
  headers(sh,5,1,['Month','Gross salary ₹ (payslip, excl. Pluxee)','Employee PF ₹','Professional tax ₹','TDS ₹','Other deductions ₹','Net salary credited ₹','Pluxee credited ₹','Spends this month ₹ (optional)','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:J1000');
  const INCm = (m) => `SUMIFS(${R('INC','D')},${R('INC','A')},">="&(EOMONTH(${m},-1)+1),${R('INC','A')},"<="&EOMONTH(${m},0),${R('INC','B')},"<>Bond principal repaid",${R('INC','B')},"<>Bond maturity",${R('INC','B')},"<>Opening (mixed)")`;
  const PAYm = (m) => `SUMIFS(${R('PAY','D')},${R('PAY','A')},">="&(EOMONTH(${m},-1)+1),${R('PAY','A')},"<="&EOMONTH(${m},0),${R('PAY','C')},"<>New charge / spend",${R('PAY','C')},"<>Interest / fee")`;
  setF(sh,'K5',`=VSTACK("FY (auto)",ARRAYFORMULA(IF(${d('A')}="","",${FYT(d('A'))})))`);
  setF(sh,'L5',`=VSTACK("Interest & dividends ₹",MAP(${d('A')},LAMBDA(m,IF(m="","",${INCm('m')}))))`);
  setF(sh,'M5',`=VSTACK("EMIs & card bills paid ₹",MAP(${d('A')},LAMBDA(m,IF(m="","",${PAYm('m')}))))`);
  setF(sh,'N5',`=VSTACK("Spends used ₹",MAP(${d('A')},${d('I')},LAMBDA(m,s,IF(m="","",IF(ISNUMBER(s),s,N(EXPENSES))))))`);
  setF(sh,'O5',`=VSTACK("Saved ₹",MAP(${d('A')},${d('G')},${d('H')},${d('L')},${d('M')},${d('N')},LAMBDA(m,g,h,l,p,s,IF(m="","",N(g)+N(h)+N(l)-N(p)-N(s)))))`);
  setF(sh,'P5',`=VSTACK("Savings rate",MAP(${d('A')},${d('G')},${d('H')},${d('L')},${d('O')},LAMBDA(m,g,h,l,o,IF(m="","",IFERROR(o/(N(g)+N(h)+N(l)),"")))))`);
  setF(sh,'Q5',`=VSTACK("Net worth change ₹ (snapshots)",MAP(${d('A')},LAMBDA(m,IF(m="","",IFERROR(LET(a,XLOOKUP(EOMONTH(m,0)+1,${Q('SNAP')}!$A$5:$A,${Q('SNAP')}!$D$5:$D,"",-1),b,XLOOKUP(EOMONTH(m,-1)+1,${Q('SNAP')}!$A$5:$A,${Q('SNAP')}!$D$5:$D,"",-1),IF(AND(ISNUMBER(a),ISNUMBER(b)),a-b,"")),"")))))`);
  darkHdr(sh,'K5:Q5');

  // ---- tax estimate ----
  section(sh,4,19,4,'🧾  INCOME-TAX ESTIMATE — new vs old regime (rules in Settings ▸ Tax rules)',C.navy,'#FFFFFF');
  headers(sh,5,19,['Item','New regime','Old regime','How it is worked out'],C.navy2,'#FFFFFF');
  const cfS = c => `SUMIFS($${c}$5:$${c},$K$5:$K,{fy:T})`;
  const proj = e => `IF(AND({proj:T}="Yes",{mo:T}>0,{mo:T}<12),${e}/{mo:T}*12,${e})`;
  const sched = c => `LET(y_,VALUE(MID({fy:T},4,4)),SUM(MAP(SEQUENCE(12,1,0),LAMBDA(k_,IFERROR(XLOOKUP(DATE(y_,4+k_,1),Settings!$A$43:$A$58,Settings!$${c}$43:$${c}$58,0,-1),0)))))`;
  const gains = b => `(SUMIFS(${R('STK','AJ')},${R('STK','AM')},"${b}",${R('STK','AN')},{fy:T})+SUMIFS(${R('MF','AF')},${R('MF','AI')},"${b}",${R('MF','AJ')},{fy:T}))`;
  // [key, label, new formula, old formula ('same' = same formula in the old column, null = copy new value), note, format, 'in' for inputs]
  const TX = [
    ['fy','Financial year',`=${FYNOW}`,null,'Pick another year from the list to see it','@','in'],
    ['proj','Project the full year from months logged?','Yes',null,'Yes = logged months scaled to 12 (good mid-year). No = only what is logged','@','in'],
    ['mo','Salary months logged in this FY',`=COUNTIFS($K$5:$K,{fy:T},$B$5:$B,">0")`,null,'From the salary log (rows with gross salary)','0'],
    ['basis','Salary figure used',`=IF({mo:T}=0,"Estimated from your take-home schedule — log payslips for accuracy",IF(AND({proj:T}="Yes",{mo:T}<12),"Payslips logged, scaled to 12 months","Payslips logged"))`,null,'','@'],
    ['gross','Gross salary for the year ₹',`=IF({mo:T}=0,${sched('B')},${proj(cfS('B'))})`,null,'Uses your take-home schedule until you log payslips. Take-home is lower than gross, so tax may be UNDER-estimated — log payslips for a true figure',INR],
    ['plux','Pluxee / meal card for the year ₹',`=IF({mo:T}=0,${sched('C')},${proj(cfS('H'))})`,null,'',INR],
    ['exempt','Meal card tax-free part ₹',`=IF(MEAL_NEW="Yes",MIN({plux},MEAL_LIMIT),0)`,`=MIN({plux},MEAL_LIMIT)`,'Settings ▸ Meal card limit / new-regime switch',INR],
    ['sd','Standard deduction ₹','=SD_NEW','=SD_OLD','',INR],
    ['pt','Professional tax ₹',`=0`,`=IF({mo:T}=0,0,${proj(cfS('D'))})`,'Deductible only in the old regime',INR],
    ['sal','Taxable salary ₹',`=MAX(0,{gross}+{plux}-{exempt}-{sd}-{pt})`,'same','',INR],
    ['int','Interest (bonds, FD, savings) ₹',`=SUMPRODUCT(SUMIFS(${R('INC','D')},${R('INC','G')},{fy:T},${R('INC','B')},{"Bond interest","FD / RD interest","Savings interest","REIT / InvIT distribution","Other income"}))`,null,'From Passive Income (principal repaid & "Opening (mixed)" are not income)',INR],
    ['div','Dividends ₹',`=SUMIFS(${R('INC','D')},${R('INC','G')},{fy:T},${R('INC','B')},"Dividend")`,null,'Taxed at your slab rate',INR],
    ['oth','Other income ₹ (rent after 30% deduction, freelance…) — type here','',null,'Your input',INR,'in'],
    ['cgs','Capital gains taxed at slab rate ₹',`=MAX(0,${gains('Slab rate')})`,null,'Short-term gains outside equity, plus debt funds & debt ETFs at any age (bought from Apr-2023)',INR],
    ['e80c','Extra 80C this FY ₹ (ELSS, PPF, LIC…) — type here','',null,'Old regime only. EPF from your salary log is added automatically',INR,'in'],
    ['d80c','80C deduction ₹',`=0`,`=MIN(LIM_80C,IF({mo:T}=0,0,${proj(cfS('C'))})+N({e80c:T}))`,'Not allowed in the new regime',INR],
    ['d80d','80D health insurance ₹',`=0`,`=MIN(LIM_80D,INS_80D)`,'Personal health premiums from the Insurance tab',INR],
    ['ni','Normal taxable income ₹',`=MAX(0,{sal}+{int}+{div}+{oth}+{cgs}-{d80c}-{d80d})`,'same','',INR],
    ['slab','Tax on slabs ₹',`=${slabTax('{ni}','SLAB_NEW')}`,`=${slabTax('{ni}','SLAB_OLD')}`,'Slab tables in Settings',INR],
    ['stcg','Equity STCG ₹ (taxed 20%)',`=MAX(0,${gains('Equity STCG')})`,null,'Equity-oriented, held 12 months or less (Stocks AE–AN, MF AA–AJ, FIFO lots)',INR],
    ['ltcg','Equity LTCG ₹ (12.5% above ₹1.25 L)',`=MAX(0,${gains('Equity LTCG')})`,null,'Equity-oriented, held more than 12 months',INR],
    ['oltcg','Other LTCG ₹ (12.5%)',`=MAX(0,${gains('Foreign LTCG')}+${gains('Other LTCG')})`,null,'Long-term gains on gold/silver, foreign, unlisted & fund-of-fund units, and debt funds bought before Apr-2023',INR],
    ['tot','Total income ₹',`={ni}+{stcg}+MAX(0,{ltcg}-LTCG_EXEMPT)+{oltcg}`,'same','',INR],
    ['reb','Rebate 87A ₹ (with marginal relief)',`=IF({tot}<=REB_NEW_LIM,MIN({slab},REB_NEW_MAX),MAX(0,{slab}-MAX(0,{tot}-REB_NEW_LIM)))`,`=IF({tot}<=REB_OLD_LIM,MIN({slab},REB_OLD_MAX),0)`,'New regime: no tax up to ₹12 L; just above it you never pay more than the income above ₹12 L',INR],
    ['spec','Tax on capital gains ₹ (special rates)',`={stcg}*STCG_EQ+MAX(0,{ltcg}-LTCG_EXEMPT)*LTCG_RATE+{oltcg}*LTCG_RATE`,'same','The 87A rebate does not apply to these',INR],
    ['bc','Tax before cess ₹',`=MAX(0,{slab}-{reb})+{spec}`,'same','',INR],
    ['cess','Health & education cess ₹',`={bc}*CESS`,'same','4%',INR],
    ['total','🧾 Estimated tax for the year ₹',`=ROUND({bc}+{cess},-1)`,'same','Surcharge (income above ₹50 L) not included',INR],
    ['tds','TDS deducted so far ₹',`=${cfS('E')}`,null,'From the salary log',INR],
    ['tdsp','TDS for the full year (current pace) ₹',`=${proj(cfS('E'))}`,null,'',INR],
    ['bal','Balance to pay (+) / refund (−) ₹',`={total}-{tdsp}`,'same','',INR],
    ['bestamt','Tax under the better regime ₹',`=MIN({total:T},{total:U})`,null,'',INR],
    ['best','👉 Better for you',`=IF(AND({total:T}=0,{total:U}=0),"No tax at this estimate in either regime",IF({total:T}<={total:U},"✅ New regime — saves "&${inrT('{total:U}-{total:T}')},"✅ Old regime — saves "&${inrT('{total:T}-{total:U}')}))`,null,'Tell your employer your choice at the start of the year (for TDS)','@'],
    ['adv','Advance tax',`=IF(IF({total:T}<={total:U},{bal:T},{bal:U})>10000,"⚠ More than ₹10,000 still due — pay advance tax by 15-Jun / 15-Sep / 15-Dec / 15-Mar, or ask HR to deduct more TDS","✓ No advance tax needed at this estimate")`,null,'','@']
  ];
  const r0 = 6, rowOf = {};
  TX.forEach((x,i)=>rowOf[x[0]] = r0+i);
  const sub = (f,col) => f.replace(/\{(\w+)(?::([TU]))?\}/g,(m0,k,c)=>(c||col)+rowOf[k]);
  TX.forEach((x,i)=>{
    const rr = r0+i;
    sh.getRange(rr,19).setValue(x[1]);
    const t = sh.getRange(rr,20), u = sh.getRange(rr,21);
    if (typeof x[2] === 'string' && x[2].charAt(0) === '=') t.setFormula(sub(x[2],'T')); else t.setValue(x[2]);
    if (x[3] === null) u.setFormula(`=T${rr}`).setFontColor('#94A3B8');
    else if (x[3] === 'same') u.setFormula(sub(x[2],'U'));
    else u.setFormula(sub(x[3],'U'));
    sh.getRange(rr,22).setValue(x[4]||'');
    if (x[5]) sh.getRange(rr,20,1,2).setNumberFormat(x[5]);
    t.setBackground(x[6]==='in' ? C.fill : C.grey); u.setBackground(C.grey);
  });
  ['basis','best','adv'].forEach(k=>{ sh.getRange(rowOf[k],20,1,2).merge().setWrap(true).setFontWeight('bold'); });
  sh.getRange(rowOf.total,19,1,3).setFontWeight('bold').setBackground('#EEF2FF');
  sh.getRange(rowOf.best,19,1,3).setBackground('#DCFCE7');
  sh.setRowHeight(rowOf.basis,34); sh.setRowHeight(rowOf.adv,44);
  sh.getRange(r0,22,TX.length,1).setFontColor(C.muted).setFontSize(9).setWrap(true);
  const nEnd = r0+TX.length+1;
  sh.getRange(nEnd,19,1,4).merge().setValue('This is an estimate to plan with — your Form 16 / AIS and a tax filer have the final word. Capital gains are matched first-in-first-out (FIFO) for both cost and holding period, as Indian tax rules require for shares and MF units; the tax type follows each holding\'s tax category (Settings). Your broker\'s tax P&L statement is the final word.').setFontColor(C.muted).setFontSize(9).setWrap(true);
  sh.setRowHeight(nEnd,44);
  setF(sh,'X5',`=VSTACK("FY list",SORT(UNIQUE(VSTACK(${FYNOW},${FYT('EDATE(TODAY(),-12)')},IFERROR(FILTER(${d('K')},${d('K')}<>""),${FYNOW}),IFERROR(FILTER(${D('INC','G')},${D('INC','G')}<>""),${FYNOW}))),1,FALSE))`);
  darkHdr(sh,'X5');
  dv(ss,sh,'T'+rowOf.fy,sh.getRange('X6:X40'),false);
  dv(ss,sh,'T'+rowOf.proj,LST('Yes / No'),true);
  nr(ss,sh,{TAX_FY:'T'+rowOf.fy,TAX_PROJ:'T'+rowOf.proj,TAX_OTH:'T'+rowOf.oth,TAX_80C:'T'+rowOf.e80c,TAX_NEW:'T'+rowOf.total,TAX_OLD:'U'+rowOf.total,TAX_BEST:'T'+rowOf.bestamt,TAX_BEST_TXT:'T'+rowOf.best});
  fmt(sh,'A6:A1000','mmm-yyyy'); fmt(sh,'B6:I1000',INR); fmt(sh,'L6:O1000',INR); fmt(sh,'P6:P1000','0%'); fmt(sh,'Q6:Q1000',INR);
  posNeg(sh,['O6:O1000','Q6:Q1000','T'+rowOf.bal+':U'+rowOf.bal]);
  dvDate(sh,'A6:A1000');
  widths(sh,[90,110,85,85,85,90,105,90,100,160,85,100,105,95,100,75,110,14,300,125,125,280,14,90]);
  sh.setFrozenRows(5);
  protectWarn(sh,'K5:Q1000'); protectWarn(sh,'A5:J5'); protectWarn(sh,'X5:X40');
}

/* ---------------- GOALS & PLANS ---------------- */
function buildGoals(ss){
  const sh = sht(ss,'GOAL');
  ensureCols(sh,14); baseFont(sh);
  banner(sh,'🎯  GOALS & PLANS — goals, emergency fund, FIRE and what-if scenarios','Type your goals in A–G (one row each, up to 15). "Funded from": Manual = type what you have saved for it; Liquid savings / Net worth / Total assets = filled automatically. Change the yellow cells in the what-if blocks to try scenarios — nothing else changes.',13);
  const G = c => `$${c}$6:$${c}$20`;
  kpiRow(sh,3,1,[['Goals with a target',`=COUNTIF(${G('B')},">0")`,'0'],['Total target',`=SUM(${G('B')})`,INR],['Saved towards them',`=SUMPRODUCT(--(${G('B')}>0),IFERROR(1*${G('H')},0))`,INR],['Overall',`=IFERROR(F3/D3,"")`,'0%']]);
  section(sh,4,1,7,'✍  YOUR GOALS — type here',C.inHdr);
  section(sh,4,8,6,'⚙  PROGRESS — automatic',C.navy,'#FFFFFF');
  headers(sh,5,1,['Goal','Target ₹','Target date','Funded from','Saved so far ₹ (Manual only)','Monthly set-aside ₹','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:G20');
  setF(sh,'H5',`=VSTACK("Saved ₹ (used)",MAP(${G('A')},${G('D')},${G('E')},LAMBDA(g,f,s,IF(g="","",SWITCH(f,"Liquid savings",EF_LIQUID,"Net worth",MAX(0,NW_NET),"Total assets",NW_ASSETS,N(s))))))`);
  setF(sh,'I5',`=VSTACK("% done",MAP(${G('A')},${G('B')},${G('H')},LAMBDA(g,t,s,IF(g="","",IF(N(t)>0,MIN(1,s/t),"")))))`);
  setF(sh,'J5',`=VSTACK("Months left",MAP(${G('A')},${G('C')},LAMBDA(g,dt,IF(OR(g="",NOT(ISNUMBER(dt))),"",IF(dt<=TODAY(),0,DATEDIF(TODAY(),dt,"M"))))))`);
  setF(sh,'K5',`=VSTACK("Monthly needed ₹",MAP(${G('A')},${G('B')},${G('H')},${G('J')},LAMBDA(g,t,s,mo,IF(OR(g="",N(t)<=0),"",IF(s>=t,0,IF(N(mo)<=0,"",MAX(0,-PMT(RET_GOAL/12,mo,-s,t))))))))`);
  setF(sh,'L5',`=VSTACK("Status",MAP(${G('A')},${G('B')},${G('C')},${G('H')},${G('F')},${G('K')},LAMBDA(g,t,dt,s,a,k,IF(g="","",IF(N(t)<=0,"✏️ Set a target",IF(s>=t,"✅ Done",IF(NOT(ISNUMBER(dt)),"📅 Set a date",IF(dt<=TODAY(),"⚠ Date passed",IF(N(a)>=N(k),"✓ On track","⚠ Short "&${inrT('N(k)-N(a)')}&"/mo")))))))))`);
  setF(sh,'M5',`=VSTACK("Progress",MAP(${G('A')},${G('I')},LAMBDA(g,p,IF(OR(g="",NOT(ISNUMBER(p))),"",REPT("█",ROUND(p*10,0))&REPT("░",10-ROUND(p*10,0))))))`);
  darkHdr(sh,'H5:M5');
  fmt(sh,'B6:B20',INR); fmt(sh,'C6:C20',DT); fmt(sh,'E6:F20',INR); fmt(sh,'H6:H20',INR); fmt(sh,'I6:I20','0%'); fmt(sh,'J6:J20','0'); fmt(sh,'K6:K20',INR);
  sh.getRange('M6:M20').setFontColor(C.indigo).setFontFamily('Roboto Mono');
  txtColor(sh,['L6:L20'],[['Done',C.green,'#DCFCE7',true],['On track',C.green],['Short','#B45309','#FEF3C7'],['passed',C.red],['Set a',C.muted]]);
  dvDate(sh,'C6:C20'); dv(ss,sh,'D6:D20',LST('Goal funded from'),true);

  // Emergency fund
  section(sh,22,1,6,'🛟  EMERGENCY FUND',C.navy,'#FFFFFF');
  const ef = [
    ['Liquid savings now',`=ARRAYFORMULA(SUMIFS(${R('OTH','K')},${R('OTH','J')},"Cash")-SUMIFS(${R('OTH','K')},${R('OTH','I')},"Meal card (Pluxee)")+SUMPRODUCT(ISNUMBER(SEARCH("Liquid",${R('MF','N')}))*IFERROR(1*${R('MF','U')},0)))`,INR,'Savings & cash + liquid funds (meal card not counted)'],
    ['Target','=IF(N(EF_TARGET)>0,EF_TARGET,"Set in Settings ▸ Planning")',INR,'From Settings ▸ Planning'],
    ['Funded','=IFERROR(MIN(1,B23/EF_TARGET),0)','0%',''],
    ['Monthly essentials (expenses + EMIs)','=N(EXPENSES)+EMI_TOTAL',INR,''],
    ['Months covered','=EF_MONTHS','0.0" months"','Aim for 6'],
    ['Still to build','=MAX(0,N(EF_TARGET)-B23)',INR,'']
  ];
  ef.forEach((x,i)=>{ const rr=23+i; sh.getRange(rr,1).setValue(x[0]).setFontColor('#334155'); sh.getRange(rr,2).setFormula(x[1]).setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right'); sh.getRange(rr,3,1,4).merge().setValue(x[3]).setFontColor(C.muted).setFontSize(9); });
  sh.getRange('C25:F25').merge().setFormula('='+spark('B25',1,'"#0D9488"'));
  sh.getRange('A29:F29').merge().setFormula(`=IF(N(EF_TARGET)=0,"✏️ Type your emergency-fund target in Settings ▸ Planning assumptions",IF(B23>=EF_TARGET,"✅ Emergency fund complete — well done","Keep going: "&${inrT('B28')}&" more to reach your target"))&IF(N(EXPENSES)=0,"  ·  add monthly expenses in Settings row 10","")`).setFontWeight('bold').setFontColor('#0F766E').setBackground('#CCFBF1').setWrap(true);
  sh.setRowHeight(29,34); zebra(sh,'A23:F28');
  nr(ss,sh,{EF_LIQUID:'B23',EF_PCT:'B25'});

  // FIRE
  section(sh,22,8,6,'🔥  FIRE — financial independence',C.navy,'#FFFFFF');
  const fr = [
    ['Annual expenses (today)','=N(EXPENSES)*12',INR],
    ['FIRE number (expenses × multiple)','=K23*FIRE_X',INR],
    ['Net worth now','=NW_NET',INR],
    ['Progress','=IFERROR(MAX(0,K25)/K24,0)','0.0%'],
    ['Monthly investable surplus','=TAKE_HOME+PLUXEE-EMI_TOTAL-N(EXPENSES)',INR],
    ['Years to FIRE',`=IF(N(K24)<=0,"—",IFERROR(NPER(((1+RET_LT)/(1+INFL)-1)/12,-K27,-K25,K24)/12,"—"))`,'0.0" yrs"']
  ];
  fr.forEach((x,i)=>{ const rr=23+i; sh.getRange(rr,8,1,3).merge().setValue(x[0]).setFontColor('#334155'); sh.getRange(rr,11).setFormula(x[1]).setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right'); });
  sh.getRange('L26:M26').merge().setFormula('='+spark('K26',1,'"#F97316"'));
  sh.getRange('H29:M29').merge().setFormula(`=IF(N(EXPENSES)=0,"✏️ Add your monthly living expenses in Settings (row 10) to see your FIRE number",IF(ISNUMBER(K28),"🔥 About "&TEXT(K28,"0.0")&" years to FIRE"&IF(N(AGE)>0," — around age "&ROUND(AGE+K28,0),"")&" (today's money; your surplus jumps once loans end)","Grow the monthly surplus to get on the FIRE path"))`).setFontWeight('bold').setFontColor('#9A3412').setBackground('#FFEDD5').setWrap(true);
  zebra(sh,'H23:M28');
  nr(ss,sh,{FIRE_NUMBER:'K24',FIRE_PCT:'K26',FIRE_SURPLUS:'K27',FIRE_YEARS:'K28'});

  // What-if: prepay
  section(sh,31,1,6,'⚡  WHAT IF I PREPAY A LOAN?  (change the yellow cells)',C.navy,'#FFFFFF');
  const X = c => `XLOOKUP($B$32,${R('DEBT','B')},${R('DEBT',c)},"")`;
  const pp = [
    ['Loan','=IFERROR(INDEX(FILTER(${DB},${DI}>0),1),"")','@'],
    ['Prepay amount ₹','',INR],
    ['Outstanding now',`=${X('Q')}`,INR],
    ['Interest rate',`=${X('F')}`,PCT],
    ['EMI',`=${X('N')}`,INR],
    ['EMIs left now',`=${X('R')}`,'0'],
    ['EMIs left after prepaying',`=IFERROR(IF(N(B33)<=0,B37,LET(o,MAX(0,B34-B33),IF(o<=0,0,IF(N(B35)>0,ROUNDUP(NPER(B35/12,-B36,o),0),ROUNDUP(o/B36,0))))),"")`,'0'],
    ['Months saved','=IFERROR(B37-B38,"")','0'],
    ['Interest saved',`=IFERROR(N(${X('U')})-IF(N(B35)>0,MAX(0,B36*B38-MAX(0,B34-B33)),0),"")`,INR],
    ['Prepayment charge (loan\'s foreclosure % + GST)',`=N(B33)*N(${X('J')})*(1+FC_GST)`,INR],
    ['Net benefit','=IFERROR(B40-B41,"")',INR],
    ['New finish date for this loan',`=IFERROR(IF(B38=0,"Paid off 🎉",EDATE(${X('S')},B38-1)),"")`,'mmm yyyy']
  ];
  pp.forEach((x,i)=>{ const rr=32+i; sh.getRange(rr,1).setValue(x[0]).setFontColor('#334155'); const c=sh.getRange(rr,2);
    const f = x[1].replace('${DB}',`${D('DEBT','B')}`).replace('${DI}',`IFERROR(1*${D('DEBT','I')},0)`);
    if (f.charAt(0)==='=') c.setFormula(f); else c.setValue(f); c.setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right'); });
  sh.getRange('B32:B33').setBackground(C.fill);
  sh.getRange('C32:F32').merge().setValue('← pick any loan').setFontColor(C.muted).setFontSize(9);
  sh.getRange('C33:F33').merge().setValue('← try ₹25,000, ₹50,000…').setFontColor(C.muted).setFontSize(9);
  sh.getRange('A44:F44').merge().setValue('Prepayment charges differ by lender — check your loan terms. For card bills (no tenure) this simply shows the payoff.').setFontColor(C.muted).setFontSize(9).setWrap(true);
  sh.getRange('A42:B42').setBackground('#DCFCE7');
  dv(ss,sh,'B32',sht(ss,'DEBT').getRange('B6:B300'),true);
  nr(ss,sh,{SCN_LOAN:'B32',SCN_AMT:'B33'});

  // What-if: market fall & salary change
  section(sh,31,8,6,'📉  WHAT IF MARKETS FALL?  ·  💼  WHAT IF MY SALARY CHANGES?',C.navy,'#FFFFFF');
  const DS = Q('DASH');
  const mk = [
    ['Equity & hybrid fall %',0.2,'0%'],
    ['Gold & silver fall %',0,'0%'],
    ['Equity + hybrid value now',`=${DS}!D27+${DS}!D30`,INR],
    ['Gold & silver value now',`=${DS}!D29`,INR],
    ['Change in net worth','=-(K34*K32+K35*K33)',INR],
    ['Net worth after the fall','=NW_NET+K36',INR],
    ['FIRE progress after','=IFERROR(MAX(0,K37)/FIRE_NUMBER,0)','0.0%'],
    ['',null,''],
    ['Salary change %',0.1,'0%'],
    ['New monthly take-home','=TAKE_HOME*(1+K40)',INR],
    ['New monthly surplus','=K41+PLUXEE-EMI_TOTAL-N(EXPENSES)',INR],
    ['Years to FIRE then',`=IFERROR(NPER(((1+RET_LT)/(1+INFL)-1)/12,-K42,-NW_NET,FIRE_NUMBER)/12,"—")`,'0.0" yrs"']
  ];
  mk.forEach((x,i)=>{ const rr=32+i; if (!x[0]) return; sh.getRange(rr,8,1,3).merge().setValue(x[0]).setFontColor('#334155'); const c=sh.getRange(rr,11);
    if (typeof x[1]==='string' && x[1].charAt(0)==='=') c.setFormula(x[1]); else c.setValue(x[1]); c.setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right'); });
  sh.getRange('K32:K33').setBackground(C.fill); sh.getRange('K40').setBackground(C.fill);
  sh.getRange('H44:M44').merge().setValue('Got an appraisal? Add a dated row in Settings ▸ Income schedule — take-home, surplus, FIRE and tax switch on that date.').setFontColor(C.muted).setFontSize(9).setWrap(true);
  posNeg(sh,['K36','B42']);
  nr(ss,sh,{SCN_EQDROP:'K32',SCN_GDROP:'K33',SCN_SAL:'K40'});
  widths(sh,[230,115,95,165,110,105,200,110,70,80,110,150,120,14]);
  sh.setFrozenRows(5);
  protectWarn(sh,'H5:M20'); protectWarn(sh,'A5:G5');
}

/* ---------------- INSURANCE ---------------- */
function buildInsurance(ss){
  const sh = sht(ss,'INS');
  ensureCols(sh,18); baseFont(sh);
  banner(sh,'🛡  INSURANCE — term life, health & other policies','One row per policy (include employer group cover with Bought via = Employer). Renewals show up in the dashboard\'s upcoming payments; personal health premiums feed 80D in the tax estimate.',17);
  section(sh,4,1,11,'✍  POLICIES — type here',C.inHdr);
  section(sh,4,12,2,'⚙  AUTO',C.navy,'#FFFFFF');
  headers(sh,5,1,['Type','Insurer','Policy name / no.','Covers (who)','Sum assured ₹','Annual premium ₹','Next renewal / due','Bought via','Status','Nominee','Notes'],C.inHdr,C.navy);
  inputArea(sh,'A6:K200');
  setF(sh,'L5',`=VSTACK("Days to renewal",MAP(${d('A')},${d('G')},${d('I')},LAMBDA(t,g,s,IF(t="","",IF(OR(s="Lapsed",NOT(ISNUMBER(g))),"",g-TODAY())))))`);
  setF(sh,'M5',`=VSTACK("Alert",MAP(${d('A')},${d('I')},${d('L')},LAMBDA(t,s,n,IF(t="","",IF(s="Lapsed","⚠ Lapsed",IF(n="","—",IF(n<0,"⚠ Overdue",IF(n<=30,"⏰ Renew in "&n&"d","✓ Active"))))))))`);
  darkHdr(sh,'L5:M5');
  section(sh,4,15,3,'🛡  PROTECTION CHECK',C.navy,'#FFFFFF');
  headers(sh,5,15,['Check','Value','Notes'],C.navy2,'#FFFFFF');
  const S = (a,b) => `SUMIFS($${a}$5:$${a},$A$5:$A,"${b}",$H$5:$H,"Personal",$I$5:$I,"<>Lapsed")`;
  const pc = [
    ['Term life cover (personal)',`=${S('E','Term life')}`,'Cover you own — stays even if you change jobs'],
    ['Suggested term cover',`=ROUND((N(TAKE_HOME)+N(PLUXEE))*12*10+NW_LIAB,-5)`,'Rule of thumb: 10× annual income + all loans (10–15×)'],
    ['Term cover gap','=MAX(0,P7-P6)',''],
    ['Health cover (personal + top-up)',`=${S('E','Health')}+${S('E','Super top-up')}`,'₹5–10 L family floater + a super top-up is a common setup'],
    ['Health cover via employer',`=SUMIFS($E$5:$E,$A$5:$A,"Health",$H$5:$H,"Employer",$I$5:$I,"<>Lapsed")`,'Ends when you leave the job'],
    ['Health premiums (80D, old regime)',`=${S('F','Health')}+${S('F','Super top-up')}`,'Feeds the tax estimate'],
    ['Total annual premiums',`=SUMIFS($F$5:$F,$I$5:$I,"<>Lapsed")`,''],
    ['Next renewal',`=IFERROR(MIN(FILTER($G$6:$G,ISNUMBER($G$6:$G),$I$6:$I<>"Lapsed")),"—")`,'']
  ];
  pc.forEach((x,i)=>{ const rr=6+i; sh.getRange(rr,15).setValue(x[0]); sh.getRange(rr,16).setFormula(x[1]).setFontWeight('bold').setHorizontalAlignment('right'); sh.getRange(rr,17).setValue(x[2]).setFontColor(C.muted).setFontSize(9).setWrap(true); });
  fmt(sh,'P6:P12',INR); fmt(sh,'P13',DT);
  sh.getRange('O15:Q15').merge().setFormula('=IF(P6=0,"⚠ No personal term life cover logged.  ","✓ Term cover logged.  ")&IF(P9=0,"⚠ No personal health cover logged (employer cover stops when you leave).","✓ Personal health cover logged.")').setFontWeight('bold').setWrap(true).setBackground('#FEF3C7').setFontColor('#92400E');
  sh.getRange('O16:Q16').merge().setValue('Tip: buy term and health in your own name, keep nominees up to date, and log employer cover too so you can see the full picture.').setFontColor(C.muted).setFontSize(9).setWrap(true);
  sh.setRowHeight(15,48); sh.setRowHeight(16,34);
  nr(ss,sh,{INS_TERM:'P6',INS_HEALTH:'P9',INS_80D:'P11',INS_FLAG:'O15'});
  fmt(sh,'E6:F200',INR); fmt(sh,'G6:G200',DT); fmt(sh,'L6:L200','0');
  txtColor(sh,['M6:M200'],[['Overdue',C.red,'#FEE2E2',true],['Lapsed',C.red],['Renew in','#B45309','#FEF3C7',true],['Active',C.green]]);
  dv(ss,sh,'A6:A200',LST('Insurance types'),false); dvDate(sh,'G6:G200'); dv(ss,sh,'H6:H200',LST('Bought via'),true); dv(ss,sh,'I6:I200',LST('Policy status'),true);
  widths(sh,[120,130,170,120,110,105,105,90,80,120,200,90,120,14,240,120,280]);
  sh.setFrozenRows(5);
  protectWarn(sh,'L5:M200'); protectWarn(sh,'O5:Q16'); protectWarn(sh,'A5:K5');
}

/* ---------------- shared dashboard expressions ---------------- */
function debtListExpr(){
  const B = c => D('DEBT',c);
  return `SORT(FILTER(HSTACK(${B('B')},${B('Q')},${B('X')},${B('S')},${B('T')}),${B('D')}<>"Closed",${B('B')}<>"",IFERROR(1*(${B('Q')}),0)>0),2,FALSE)`;
}
function upcomingExpr(days){
  const B = c => D('DEBT',c), I = c => D('INS',c), z = '{"","","",""}';
  return `LET(u_,VSTACK(`+
    `IFERROR(FILTER(HSTACK(${B('S')},${B('B')},IF(IFERROR(1*(${B('I')}),0)>0,${B('N')},${B('Q')}),${B('T')}),${B('D')}<>"Closed",${B('B')}<>"",IFERROR(1*(${B('Q')}),0)>0,ISNUMBER(${B('S')}),IFERROR(1*(${B('S')}),0)<=TODAY()+${days}),${z}),`+
    `IFERROR(FILTER(HSTACK(${I('G')},"🛡 "&${I('A')}&" renewal",${I('F')},${I('M')}),${I('A')}<>"",${I('I')}<>"Lapsed",ISNUMBER(${I('G')}),IFERROR(1*(${I('G')}),0)<=TODAY()+${days}),${z}),`+
    `IFERROR(FILTER(HSTACK(TODAY(),"🏦 Update your PF balance","","Reminder"),AND(COUNT(${Q('BND')}!$Z$6:$Z)>0,MAX(${Q('BND')}!$AB$6:$AB)>PF_REMIND)),${z})),`+
    `SORT(FILTER(u_,CHOOSECOLS(u_,2)<>""),1,TRUE))`;
}
function holdingsExpr(focus){
  const S=c=>D('STK',c), M=c=>D('MF',c), G=c=>D('GLD',c), B=c=>D('BND',c), O=c=>D('OTH',c);
  const e = x => `IF(${x}<>"","","")`;
  return `LET(z,HSTACK("","","","","","","","","","",""),`+
    `st,IFERROR(FILTER(HSTACK(${S('N')},${S('Q')},IF(${S('N')}<>"","Stock / ETF",""),${S('R')},${S('S')},${S('T')},${S('AC')},${S('V')},${S('W')},${S('X')},${S('Y')}),${S('N')}<>""),z),`+
    `mf,IFERROR(FILTER(HSTACK(${M('M')},${M('O')},IF(${M('M')}<>"","Mutual fund",""),${M('P')},${M('Q')},${M('S')},${e(M('M'))},${M('R')},${M('U')},${M('V')},${M('W')}),${M('M')}<>""),z),`+
    `gd,IFERROR(FILTER(HSTACK(${G('C')},IF(${G('B')}<>"","Gold & Silver",""),${G('B')}&" · "&${G('D')},${G('E')},${G('F')},${G('L')},${e(G('B'))},${G('K')},${G('M')},${G('N')},${G('O')}),${G('B')}<>""),z),`+
    `bd,IFERROR(FILTER(HSTACK(${B('A')},IF(${B('A')}<>"",IF(${B('B')}="SGB","Gold & Silver","Debt"),""),${B('B')},${B('J')},${e(B('A'))},${B('I')},${e(B('A'))},${B('D')},${B('N')},${B('O')},IFERROR(${B('O')}/${B('D')},"")),${B('A')}<>"",${B('L')}<>"Closed"),z),`+
    `pf,IFERROR(FILTER(HSTACK(${B('Y')},IF(${B('Y')}<>"","Retirement",""),IF(${B('Y')}<>"","Retirement account",""),${e(B('Y'))},${e(B('Y'))},${e(B('Y'))},${e(B('Y'))},${B('Z')},${B('Z')},IF(${B('Y')}<>"",0,""),${e(B('Y'))}),ISNUMBER(${B('Z')})),z),`+
    `ot,IFERROR(FILTER(HSTACK(${O('H')},${O('J')},${O('I')},${e(O('H'))},${e(O('H'))},${e(O('H'))},${e(O('H'))},${O('K')},${O('K')},IF(${O('H')}<>"",0,""),${e(O('H'))}),${O('H')}<>""),z),`+
    `a,VSTACK(st,mf,gd,bd,pf,ot),v,CHOOSECOLS(a,9),f,FILTER(a,ISNUMBER(v),IFERROR(1*v,0)>0,(${focus}="All")+(CHOOSECOLS(a,2)=${focus})),s,SORT(f,9,FALSE),HSTACK(s,CHOOSECOLS(s,9)/NW_ASSETS))`;
}
function chgText(e){ return `LET(c_,${e},IF(ISNUMBER(c_),IF(c_>=0,"▲ ","▼ ")&TEXT(ABS(c_),"0.00%")&" today",""))`; }
const MKT = [
  ['NIFTY 50','IFERROR(GOOGLEFINANCE("INDEXNSE:NIFTY_50"),"—")','IFERROR(GOOGLEFINANCE("INDEXNSE:NIFTY_50","changepct")/100,"")','#,##0.00'],
  ['SENSEX','IFERROR(GOOGLEFINANCE("INDEXBOM:SENSEX"),"—")','IFERROR(GOOGLEFINANCE("INDEXBOM:SENSEX","changepct")/100,"")','#,##0.00'],
  ['USD / INR','FX_USDINR','IFERROR(GOOGLEFINANCE("CURRENCY:USDINR","changepct")/100,"")','"₹"0.00'],
  ['GOLD 24K / g','GOLD24','IFERROR(GOOGLEFINANCE("NSE:GOLDBEES","changepct")/100,"")','"₹"#,##0'],
  ['GOLD 22K / g','GOLD22','IFERROR(GOOGLEFINANCE("NSE:GOLDBEES","changepct")/100,"")','"₹"#,##0'],
  ['SILVER 999 / g','SILVER','IFERROR(GOOGLEFINANCE("NSE:SILVERBEES","changepct")/100,"")','"₹"#,##0.00']
];
const GREET = `=LET(h,HOUR(NOW()),g,IF(h<12,"🌅 Good morning",IF(h<17,"☀️ Good afternoon","🌙 Good evening")),nw,NW_NET,c,NW_CHG,pd,DEBT_PAID_PCT,g&"!  "&IF(ISNUMBER(c),IF(c>=0,"📈 Net worth grew "&${inrT('c')}&" since last month. ","📉 Net worth dipped "&${inrT('-c')}&" since last month. "),"")&"You've repaid "&TEXT(pd,"0%")&" of what you borrowed"&IF(nw<0," — every EMI moves you closer to a positive net worth 💪"," — keep compounding 🚀"))`;
const MKT_STATUS = '=LET(n,NOW(),w,WEEKDAY(n,2),t,MOD(n,1),IF(AND(w<=5,t>=TIME(9,15,0),t<=TIME(15,30,0)),"🟢 NSE open · prices live","⚪ NSE closed · last prices"))';

/* ---------------- DASHBOARD (laptop) ---------------- */
function buildDashboard(ss){
  const sh = sht(ss,'DASH');
  ensureCols(sh,14); baseFont(sh);
  sh.setHiddenGridlines(true);
  widths(sh,[14,190,91,91,91,91,91,91,91,91,91,91,91,14]);
  sh.getRange('A1:N300').setBackground(C.page);
  sh.getRange('A1:N1').setBackground(C.navy);
  sh.getRange('B1:H1').merge().setValue('💰  NET WORTH DASHBOARD').setFontColor('#FFFFFF').setFontSize(18).setFontWeight('bold');
  sh.getRange('I1:M1').merge().setFormula('="Updated "&TEXT(NOW(),"dd mmm yyyy, h:mm AM/PM")').setFontColor('#CBD5E1').setFontSize(9).setHorizontalAlignment('right');
  sh.setRowHeight(1,50);
  sh.getRange('A2:N2').setBackground(C.soft);
  sh.getRange('B2:M2').merge().setFormula(GREET).setFontColor('#3730A3').setFontSize(11).setFontWeight('bold').setWrap(true);
  sh.setRowHeight(2,34);
  sh.getRange('B3').setValue('🔒 Hide amounts').setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('right');
  sh.getRange('C3').insertCheckboxes().setValue(false).setHorizontalAlignment('left');
  sh.getRange('D3:E3').merge().setValue('🔎 Holdings filter').setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('right');
  sh.getRange('F3:G3').merge().setValue('All').setBackground(C.fill).setFontWeight('bold').setHorizontalAlignment('center');
  dv(ss,sh,'F3',LST('Holdings filter'),true);
  sh.getRange('K3:M3').merge().setFormula(MKT_STATUS).setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('right');
  sh.setRowHeight(3,28);
  nr(ss,sh,{PRIV_D:'C3',FOCUS_D:'F3'});
  const P = e => hide('PRIV_D',e);

  const cards = [
    ['B','C','NET WORTH',`=${P('NW_NET')}`,INR,`=IF(ISNUMBER(NW_CHG),IF(NW_CHG>=0,"▲ ","▼ ")&${inrT('ABS(NW_CHG)')}&" vs last month","Month-on-month change appears after next snapshot")`,C.indigo],
    ['D','E','TOTAL ASSETS',`=${P('NW_ASSETS')}`,INR,'="Returns "&TEXT(IFERROR($G$36,0),"+0.0%;-0.0%")&" on invested"',C.teal],
    ['F','G','TOTAL DEBT',`=${P('NW_LIAB')}`,INR,'=TEXT(DEBT_PAID_PCT,"0%")&" repaid · free by "&IFERROR(TEXT(DEBT_FREE,"mmm yy"),"—")',C.red],
    ['H','I',"TODAY'S MARKET MOVE",`=${P('DAY_MOVE')}`,INR,`="Stocks & ETFs · "&TEXT(IFERROR(DAY_MOVE/(${Q('STK')}!$Q$3-DAY_MOVE),0),"+0.00%;-0.00%")`,C.violet],
    ['J','K','FREE CASH / MONTH',`=${P('FREE_CASH')}`,INR,`="EMIs "&TEXT(IFERROR(EMI_TOTAL/TAKE_HOME,0),"0%")&" of pay"&IF(AND(ISNUMBER(NEXT_INC_DATE),NOT(PRIV_D))," · "&${inrT('FREE_CASH_NEXT')}&" from "&TEXT(NEXT_INC_DATE,"mmm yy"),"")`,C.amber],
    ['L','M','PASSIVE INCOME',`=${P('PI_TOTAL')}`,INR,`="This month "&${inrT('PI_MONTH')}&" · ~"&${inrT('EXP_COUPON')}&"/mo"`,C.green]
  ];
  cards.forEach(cd=>{
    const a=cd[0], b=cd[1];
    sh.getRange(`${a}4:${b}4`).merge().setValue(cd[2]).setFontSize(8).setFontWeight('bold').setFontColor(C.muted);
    sh.getRange(`${a}5:${b}6`).merge().setFormula(cd[3]).setNumberFormat(cd[4]).setFontSize(20).setFontWeight('bold').setFontColor(C.ink);
    sh.getRange(`${a}7:${b}7`).merge().setFormula(cd[5]).setFontSize(8).setFontColor(C.muted).setWrap(true);
    const box = sh.getRange(`${a}4:${b}7`);
    box.setBackground(C.card).setHorizontalAlignment('center');
    box.setBorder(true,true,true,true,false,false,C.line,SpreadsheetApp.BorderStyle.SOLID);
    sh.getRange(`${a}4:${b}4`).setBorder(true,null,null,null,null,null,cd[6],SpreadsheetApp.BorderStyle.SOLID_THICK);
  });
  sh.getRange('F5').setFontColor(C.red);
  sh.setRowHeight(4,24); sh.setRowHeight(5,24); sh.setRowHeight(6,24); sh.setRowHeight(7,30); sh.setRowHeight(8,10);

  section(sh,9,2,12,'📡  MARKET PULSE — live (Google Finance, ~20 min delay)',C.navy,'#FFFFFF');
  MKT.forEach((m,i)=>{
    const a = String.fromCharCode(66+i*2), b = String.fromCharCode(67+i*2);
    sh.getRange(`${a}10:${b}10`).merge().setValue(m[0]).setFontSize(8).setFontWeight('bold').setFontColor(C.muted);
    sh.getRange(`${a}11:${b}11`).merge().setFormula('='+m[1]).setNumberFormat(m[3]).setFontSize(14).setFontWeight('bold');
    sh.getRange(`${a}12:${b}12`).merge().setFormula('='+chgText(m[2])).setFontSize(9);
    sh.getRange(`${a}10:${b}12`).setBackground(C.card).setHorizontalAlignment('center').setBorder(true,true,true,true,false,false,C.line,SpreadsheetApp.BorderStyle.SOLID);
  });
  sh.setRowHeight(11,28); sh.setRowHeight(13,10);
  txtColor(sh,['B12:M12'],[['▲',C.green],['▼',C.red]]);

  // Goals & health (left)
  section(sh,14,2,6,'🎯  GOALS & FINANCIAL HEALTH',C.navy,'#FFFFFF');
  const g = [
    ['="Financial health  "&IF(HEALTH>=75,"💚 Strong",IF(HEALTH>=50,"💛 Building","🧡 Needs work"))','=HEALTH','0"/100"','='+spark('HEALTH',100,'IF(HEALTH>=75,"#16A34A",IF(HEALTH>=50,"#F59E0B","#DC2626"))')],
    [`=IF(N(NW_GOAL)>0,"🎯 Goal "&${inrT('NW_GOAL')}&IF(ISNUMBER(NW_GOAL_DATE)," by "&TEXT(NW_GOAL_DATE,"mmm yyyy"),""),"🎯 Net-worth goal — set it in Settings")`,'=IFERROR(MAX(0,NW_NET)/NW_GOAL,0)','0%','='+spark('IFERROR(MAX(0,NW_NET)/NW_GOAL,0)',1,'"#4F46E5"')],
    ['="🛟 Emergency fund"&IF(N(EF_TARGET)>0,"  ·  "&TEXT(EF_PCT,"0%")&" of target","  (set target in Settings)")','=EF_MONTHS','0.0" mo"','='+spark('EF_MONTHS',6,'"#0D9488"')],
    ['="🔥 FIRE progress"&IF(ISNUMBER(FIRE_YEARS),"  ·  ~"&TEXT(FIRE_YEARS,"0")&" yrs to go",IF(N(EXPENSES)=0,"  (add expenses in Settings)",""))','=FIRE_PCT','0.0%','='+spark('FIRE_PCT',1,'"#F97316"')],
    ['="🏁 Loans repaid"','=DEBT_PAID_PCT','0%','='+spark('DEBT_PAID_PCT',1,'"#16A34A"')],
    ['="💳 EMI ÷ take-home (now)"','=IFERROR(EMI_TOTAL/TAKE_HOME,0)','0%','='+spark('IFERROR(EMI_TOTAL/TAKE_HOME,0)',1,'IF(IFERROR(EMI_TOTAL/TAKE_HOME,0)>0.4,"#DC2626",IF(IFERROR(EMI_TOTAL/TAKE_HOME,0)>0.25,"#F59E0B","#16A34A"))')],
    ['=IF(ISNUMBER(SAV_RATE),"💸 Savings rate (last 3 logged months)","💸 Savings rate — log salary in Income & Tax")','=IFERROR(1*SAV_RATE,0)','0%','='+spark('IFERROR(1*SAV_RATE,0)',0.6,'"#22C55E"')],
    ['="🧾 Income tax "&TAX_FY&" (est.)"',`=${P('TAX_BEST')}`,INR,'=TAX_BEST_TXT']
  ];
  g.forEach((x,i)=>{
    const rr = 15+i;
    sh.getRange(rr,2,1,2).merge().setFormula(x[0]).setFontColor('#334155').setWrap(true);
    sh.getRange(rr,4).setFormula(x[1]).setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right');
    sh.getRange(rr,5,1,3).merge().setFormula(x[3]);
  });
  sh.getRange('E22').setFontSize(8).setFontColor(C.green).setWrap(true);
  zebra(sh,'B15:G22'); sh.getRange('B15:G22').setBorder(true,true,true,true,null,null,C.line,SpreadsheetApp.BorderStyle.SOLID);

  // Debt freedom (right)
  section(sh,14,8,6,'🏁  DEBT FREEDOM TRACKER',C.navy,'#FFFFFF');
  sh.getRange('H15:I15').merge(); sh.getRange('H15:M15').setValues([['Loan','','Outstanding','Repaid','Next due','Status']]).setFontWeight('bold').setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('center').setBackground('#F1F5F9');
  const DL = debtListExpr();
  for (let i=1;i<=6;i++){
    const rr = 15+i;
    sh.getRange(rr,8,1,2).merge().setFormula(`=IFERROR(INDEX(${DL},${i},1),"")`).setFontWeight('bold');
    sh.getRange(rr,10).setFormula(`=IFERROR(${P(`INDEX(${DL},${i},2)`)},"")`).setNumberFormat(INR).setHorizontalAlignment('right');
    sh.getRange(rr,11).setFormula(`=IFERROR(SPARKLINE(INDEX(${DL},${i},3),{"charttype","bar";"max",1;"color1","#16A34A";"color2","#E2E8F0"}),"")`);
    sh.getRange(rr,12).setFormula(`=IFERROR(INDEX(${DL},${i},4),"")`).setNumberFormat('dd mmm').setHorizontalAlignment('center');
    sh.getRange(rr,13).setFormula(`=IFERROR(INDEX(${DL},${i},5),"")`).setFontSize(9).setHorizontalAlignment('center');
  }
  sh.getRange('H22:M22').merge().setFormula(`=IFERROR("🏁 Debt-free by "&TEXT(DEBT_FREE,"mmm yyyy")&"  ·  "&DEBT_FREE_M&" months to go  ·  🔥 Prepay first: "&IFERROR(INDEX(FILTER(${D('DEBT','B')},ISNUMBER(SEARCH("#1",${D('DEBT','Y')}))),1),"—"),"🎉 Debt-free!")`).setFontWeight('bold').setFontColor('#166534').setBackground('#DCFCE7').setHorizontalAlignment('center').setWrap(true);
  zebra(sh,'H16:M21'); sh.getRange('H15:M22').setBorder(true,true,true,true,null,null,C.line,SpreadsheetApp.BorderStyle.SOLID);
  txtColor(sh,['M16:M21'],[['Overdue',C.red,'#FEE2E2',true],['Due in','#B45309','#FEF3C7',true],['On track',C.green]]);
  sh.setRowHeight(22,30);
  // protection alert line
  sh.getRange('B23:M23').merge().setFormula('="🛡 "&INS_FLAG').setFontColor('#92400E').setBackground('#FEF3C7').setFontSize(9).setFontWeight('bold').setWrap(true);
  sh.setRowHeight(23,26); sh.setRowHeight(24,8);

  // Allocation table (rows 25–34)
  section(sh,25,2,12,'📊  ASSET ALLOCATION & RETURNS BY CLASS',C.navy,'#FFFFFF');
  const hd = ['Asset Class','','Current Value','Invested','P&L','P&L %','XIRR','Actual %','Target %','Drift','Status','Actual vs target'];
  sh.getRange(26,2,1,12).setValues([hd]).setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setWrap(true);
  sh.getRange('B26:C26').merge(); sh.setRowHeight(26,32);
  const ST=Q('STK'), MF=Q('MF'), BD=Q('BND'), GD=Q('GLD'), OT=Q('OTH');
  const bondFlows = (cond) => `pv,IFERROR(FILTER(${D('INC','D')},ISNUMBER(${D('INC','A')})*ISNUMBER(MATCH(${D('INC','C')},${D('BND','A')},0))${cond}),0),pd,IFERROR(FILTER(${D('INC','A')},ISNUMBER(${D('INC','A')})*ISNUMBER(MATCH(${D('INC','C')},${D('BND','A')},0))${cond}),TODAY()),`;
  for (let i=0;i<CLASSES.length;i++){
    const rr = 27+i;
    sh.getRange(rr,2).setValue(CLASSES[i]); sh.getRange(rr,2,1,2).merge().setFontWeight('bold');
    setF(sh,'D'+rr,`=LET(c,$B${rr},SUMIFS(${ST}!$W$5:$W,${ST}!$Q$5:$Q,c)+SUMIFS(${MF}!$U$5:$U,${MF}!$O$5:$O,c)+IF(c="Debt",SUMIFS(${BD}!$N$5:$N,${BD}!$B$5:$B,"<>SGB"),0)+IF(c="Gold & Silver",SUM(${GD}!$M$5:$M)+SUMIFS(${BD}!$N$5:$N,${BD}!$B$5:$B,"SGB"),0)+IF(c="Retirement",N(PF_TOTAL),0)+SUMIFS(${OT}!$K$5:$K,${OT}!$J$5:$J,c))`);
    setF(sh,'E'+rr,`=LET(c,$B${rr},SUMIFS(${ST}!$V$5:$V,${ST}!$Q$5:$Q,c)+SUMIFS(${MF}!$R$5:$R,${MF}!$O$5:$O,c)+IF(c="Debt",SUMIFS(${BD}!$D$5:$D,${BD}!$L$5:$L,"<>Closed",${BD}!$B$5:$B,"<>SGB"),0)+IF(c="Gold & Silver",SUM(${GD}!$K$5:$K)+SUMIFS(${BD}!$D$5:$D,${BD}!$L$5:$L,"<>Closed",${BD}!$B$5:$B,"SGB"),0)+IF(c="Retirement",N(PF_TOTAL),0)+SUMIFS(${OT}!$K$5:$K,${OT}!$J$5:$J,c))`);
    setF(sh,'F'+rr,`=LET(c,$B${rr},SUMIFS(${ST}!$X$5:$X,${ST}!$Q$5:$Q,c)+SUMIFS(${MF}!$V$5:$V,${MF}!$O$5:$O,c)+IF(c="Debt",SUMIFS(${BD}!$O$5:$O,${BD}!$L$5:$L,"<>Closed",${BD}!$B$5:$B,"<>SGB"),0)+IF(c="Gold & Silver",SUM(${GD}!$N$5:$N)+SUMIFS(${BD}!$O$5:$O,${BD}!$L$5:$L,"<>Closed",${BD}!$B$5:$B,"SGB"),0))`);
    setF(sh,'G'+rr,`=IFERROR(F${rr}/E${rr},"")`);
    setF(sh,'H'+rr,`=ARRAYFORMULA(LET(c,$B${rr},isD,N(c="Debt"),isG,N(c="Gold & Silver"),`+
      `sv,IFERROR(FILTER(${D('STK','K')},${D('STK','L')}=c),0),sd,IFERROR(FILTER(${D('STK','A')},${D('STK','L')}=c),TODAY()),`+
      `mv,IFERROR(FILTER(${D('MF','J')},${D('MF','K')}=c),0),md,IFERROR(FILTER(${D('MF','A')},${D('MF','K')}=c),TODAY()),`+
      `bv,IFERROR(FILTER(-${D('BND','D')},ISNUMBER(${D('BND','F')})*(${D('BND','L')}<>"Closed")*(${D('BND','B')}<>"SGB")*isD),0),bd,IFERROR(FILTER(${D('BND','F')},ISNUMBER(${D('BND','F')})*(${D('BND','L')}<>"Closed")*(${D('BND','B')}<>"SGB")*isD),TODAY()),`+
      bondFlows('*isD')+
      `gv,IFERROR(FILTER(-${D('GLD','K')},ISNUMBER(${D('GLD','K')})*(IFERROR(1*(${D('GLD','F')}),0)>0)*isG),0),gd,IFERROR(FILTER(${D('GLD','A')},ISNUMBER(${D('GLD','K')})*(IFERROR(1*(${D('GLD','F')}),0)>0)*isG),TODAY()),`+
      `tv,SUMIFS(${ST}!$W$5:$W,${ST}!$Q$5:$Q,c)+SUMIFS(${MF}!$U$5:$U,${MF}!$O$5:$O,c)+isD*SUMIFS(${BD}!$N$6:$N,${BD}!$F$6:$F,"<>",${BD}!$B$6:$B,"<>SGB")+isG*SUMIFS(${GD}!$M$6:$M,${GD}!$F$6:$F,">0"),`+
      `IF(OR(c="Cash",c="Real Estate",c="Other",c="Retirement",c="Crypto"),"—",IFERROR(XIRR(VSTACK(sv,mv,bv,pv,gv,tv),VSTACK(sd,md,bd,pd,gd,TODAY())),"—"))))`);
    setF(sh,'I'+rr,`=IFERROR(D${rr}/NW_ASSETS,0)`);
    setF(sh,'J'+rr,`=IFERROR(VLOOKUP($B${rr},TARGETS,2,FALSE),0)`);
    setF(sh,'K'+rr,`=I${rr}-J${rr}`);
    setF(sh,'L'+rr,`=IF(ABS(K${rr})>DRIFT_TH,IF(K${rr}>0,"▲ Overweight","▼ Underweight"),"✓ On target")`);
    setF(sh,'M'+rr,`=SPARKLINE(I${rr},{"charttype","bar";"max",MAX(0.01,MAX($I$27:$J$35));"color1","#4F46E5";"color2","#E2E8F0"})`);
  }
  sh.getRange('B36').setValue('TOTAL'); sh.getRange('B36:C36').merge();
  setF(sh,'D36','=SUM(D27:D35)'); setF(sh,'E36','=SUM(E27:E35)'); setF(sh,'F36','=SUM(F27:F35)'); setF(sh,'G36','=IFERROR(F36/E36,"")');
  setF(sh,'H36',`=ARRAYFORMULA(LET(`+
    `sv,IFERROR(FILTER(${D('STK','K')},${D('STK','C')}<>""),0),sd,IFERROR(FILTER(${D('STK','A')},${D('STK','C')}<>""),TODAY()),`+
    `mv,IFERROR(FILTER(${D('MF','J')},${D('MF','B')}<>""),0),md,IFERROR(FILTER(${D('MF','A')},${D('MF','B')}<>""),TODAY()),`+
    `bv,IFERROR(FILTER(-${D('BND','D')},ISNUMBER(${D('BND','F')})*(${D('BND','L')}<>"Closed")),0),bd,IFERROR(FILTER(${D('BND','F')},ISNUMBER(${D('BND','F')})*(${D('BND','L')}<>"Closed")),TODAY()),`+
    bondFlows('')+
    `gv,IFERROR(FILTER(-${D('GLD','K')},ISNUMBER(${D('GLD','K')})*(IFERROR(1*(${D('GLD','F')}),0)>0)),0),gd,IFERROR(FILTER(${D('GLD','A')},ISNUMBER(${D('GLD','K')})*(IFERROR(1*(${D('GLD','F')}),0)>0)),TODAY()),`+
    `tv,SUM(${ST}!$W$5:$W)+SUM(${MF}!$U$5:$U)+SUMIFS(${BD}!$N$6:$N,${BD}!$F$6:$F,"<>")+SUMIFS(${GD}!$M$6:$M,${GD}!$F$6:$F,">0"),`+
    `IFERROR(XIRR(VSTACK(sv,mv,bv,pv,gv,tv),VSTACK(sd,md,bd,pd,gd,TODAY())),"—")))`);
  setF(sh,'I36','=SUM(I27:I35)'); setF(sh,'J36','=SUM(J27:J35)');
  sh.getRange('B36:M36').setFontWeight('bold').setBackground(C.grey).setBorder(true,null,null,null,null,null,C.navy,SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  fmt(sh,'D27:F36',INR); fmt(sh,'G27:H36',PCT); fmt(sh,'I27:K36','0.0%');
  zebra(sh,'B27:M35');
  sh.getRange('D27:M36').setHorizontalAlignment('center');
  ss.setNamedRange('NW_ASSETS', sh.getRange('D36'));
  ss.setNamedRange('ALLOC_VALUES', sh.getRange('D27:D35'));
  sh.setRowHeight(37,10);
  addRules(sh,[SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$C$3=TRUE').setFontColor('#CBD5E1').setRanges([sh.getRange('D27:F36')]).build()]);
  posNeg(sh,['B5','H5','F27:H36','K27:K35','D16']);
  addRules(sh,[
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('Overweight').setBackground('#FEE2E2').setFontColor(C.red).setBold(true).setRanges([sh.getRange('L27:L35')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('Underweight').setBackground('#FEF3C7').setFontColor('#B45309').setBold(true).setRanges([sh.getRange('L27:L35')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextContains('On target').setBackground('#DCFCE7').setFontColor(C.green).setRanges([sh.getRange('L27:L35')]).build()]);

  section(sh,38,2,12,'🧩  WHERE YOUR MONEY IS  ·  ACTUAL vs TARGET',C.navy,'#FFFFFF');
  sh.setRowHeight(56,10);
  section(sh,57,2,6,'💰  PASSIVE INCOME (credited to bank)',C.navy,'#FFFFFF');
  section(sh,57,8,6,'📅  UPCOMING — payments, renewals, reminders (45 days)',C.navy,'#FFFFFF');
  const pi = [
    ['Total received so far',`=${P('PI_TOTAL')}`,INR],
    ['Received this month',`=${P('PI_MONTH')}`,INR],
    ['Received this financial year',`=${P('PI_FY')}`,INR],
    ['Average per month (last 12 months)',`=${P('PI_AVG')}`,INR],
    ['Expected bond income per month',`=${P('EXP_COUPON')}`,INR],
    ['Next bond payout','=NEXT_PAYOUT','dd mmm yyyy'],
    ['Savings & cash balance',`=${P('CASH_BAL')}`,INR2]
  ];
  pi.forEach((x,i)=>{
    const rr=58+i;
    sh.getRange(rr,2,1,3).merge().setValue(x[0]).setFontColor('#334155');
    sh.getRange(rr,5,1,3).merge().setFormula(x[1]).setNumberFormat(x[2]).setFontWeight('bold').setHorizontalAlignment('right').setFontColor('#047857');
  });
  zebra(sh,'B58:G64'); sh.getRange('B58:G64').setBorder(true,true,true,true,null,null,C.line,SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('I58:K58').merge(); sh.getRange('H58:M58').setValues([['Due date','Item','','','Amount','Status']]).setFontWeight('bold').setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('center').setBackground('#F1F5F9');
  const UP = upcomingExpr(45);
  for (let i=1;i<=6;i++){
    const rr=58+i;
    sh.getRange(rr,8).setFormula(i===1?`=IFERROR(INDEX(${UP},1,1),"🎉 None")`:`=IFERROR(INDEX(${UP},${i},1),"")`).setNumberFormat('dd mmm').setHorizontalAlignment('center');
    sh.getRange(rr,9,1,3).merge().setFormula(`=IFERROR(INDEX(${UP},${i},2),"")`).setFontWeight('bold');
    sh.getRange(rr,12).setFormula(`=IFERROR(${P(`INDEX(${UP},${i},3)`)},"")`).setNumberFormat(INR).setHorizontalAlignment('right');
    sh.getRange(rr,13).setFormula(`=IFERROR(INDEX(${UP},${i},4),"")`).setFontSize(9).setHorizontalAlignment('center');
  }
  zebra(sh,'H59:M64'); sh.getRange('H58:M64').setBorder(true,true,true,true,null,null,C.line,SpreadsheetApp.BorderStyle.SOLID);
  txtColor(sh,['M59:M64'],[['Overdue',C.red,'#FEE2E2',true],['Due in','#B45309','#FEF3C7',true],['Renew in','#B45309','#FEF3C7',true],['Reminder','#1D4ED8','#DBEAFE'],['On track',C.green],['Active',C.green]]);
  sh.setRowHeight(65,10);
  section(sh,66,2,12,'📈  NET WORTH TREND (monthly snapshots)  ·  PASSIVE INCOME BY MONTH',C.navy,'#FFFFFF');
  sh.setRowHeight(84,10);
  section(sh,85,2,12,'📋  ALL HOLDINGS — live prices  (use the 🔎 filter in row 3)',C.navy,'#FFFFFF');
  sh.getRange(86,2,1,12).setValues([['Holding','Class','Type','Qty / grams','Avg cost','Price / rate','Day %','Invested ₹','Value ₹','P&L ₹','P&L %','% of assets']]).setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setWrap(true);
  sh.setRowHeight(86,32);
  setF(sh,'B87',`=IFERROR(ARRAYFORMULA(LET(o,${holdingsExpr('FOCUS_D')},IF((SEQUENCE(1,12)>=8)*(SEQUENCE(1,12)<=10)*PRIV_D,"••••",o))),"No holdings for this filter")`);
  fmt(sh,'E87:E400','#,##0.###'); fmt(sh,'F87:G400','#,##0.00'); fmt(sh,'H87:H400','+0.00%;-0.00%'); fmt(sh,'I87:K400',INR); fmt(sh,'L87:L400','+0.0%;-0.0%'); fmt(sh,'M87:M400','0.0%');
  sh.getRange('C87:M400').setHorizontalAlignment('center'); sh.getRange('B87:B400').setFontWeight('bold');
  posNeg(sh,['H87:H400','K87:L400']);
  band(sh,'B87:M300');

  const snap = sht(ss,'SNAP'), inc = sht(ss,'INC');
  sh.insertChart(sh.newChart().asPieChart().addRange(sh.getRange('B27:B35')).addRange(sh.getRange('D27:D35'))
    .setOption('title','Current allocation').setOption('pieHole',0.55).setOption('colors',PAL).setOption('legend',{position:'right'})
    .setOption('pieSliceText','percentage').setOption('backgroundColor',C.page).setOption('width',630).setOption('height',350).setPosition(39,2,6,2).build());
  sh.insertChart(sh.newChart().asColumnChart().addRange(sh.getRange('B26:B35')).addRange(sh.getRange('I26:J35')).setNumHeaders(1)
    .setOption('title','Actual vs target allocation').setOption('colors',[C.indigo,'#CBD5E1']).setOption('legend',{position:'top'})
    .setOption('vAxis',{format:'percent'}).setOption('backgroundColor',C.page).setOption('width',540).setOption('height',350).setPosition(39,8,4,2).build());
  sh.insertChart(sh.newChart().asLineChart().addRange(snap.getRange('A4:D400')).setNumHeaders(1)
    .setOption('title','Net worth over time').setOption('colors',[C.teal,C.red,C.indigo]).setOption('legend',{position:'top'})
    .setOption('pointSize',6).setOption('lineWidth',3).setOption('backgroundColor',C.page).setOption('width',630).setOption('height',350).setPosition(67,2,6,2).build());
  sh.insertChart(sh.newChart().asColumnChart().addRange(inc.getRange('J5:K17')).setNumHeaders(1)
    .setOption('title','Passive income — last 12 months (₹)').setOption('legend',{position:'none'}).setOption('colors',[C.teal])
    .setOption('backgroundColor',C.page).setOption('width',540).setOption('height',350).setPosition(67,8,4,2).build());
  sh.setFrozenRows(3);
}

/* ---------------- MOBILE (phone-width, no floating charts) ---------------- */
function buildMobile(ss){
  const sh = sht(ss,'MOB');
  baseFont(sh);
  if (sh.getMaxColumns() > 4) sh.deleteColumns(5, sh.getMaxColumns()-4);
  sh.setHiddenGridlines(true);
  widths(sh,[8,168,168,8]);
  sh.getRange('A1:D400').setBackground(C.page);
  const P = e => hide('PRIV_M',e);
  const DSH = "'Net Worth Dashboard'";
  const card = (r1,col,label,valF,fmtS,subF,accent) => {
    sh.getRange(r1,col).setValue(label).setFontSize(8).setFontWeight('bold').setFontColor(C.muted);
    sh.getRange(r1+1,col).setFormula(valF).setNumberFormat(fmtS).setFontSize(16).setFontWeight('bold');
    sh.getRange(r1+2,col).setFormula(subF).setFontSize(8).setFontColor(C.muted).setWrap(true);
    const box = sh.getRange(r1,col,3,1);
    box.setBackground(C.card).setHorizontalAlignment('center').setBorder(true,true,true,true,false,false,C.line,SpreadsheetApp.BorderStyle.SOLID);
    sh.getRange(r1,col).setBorder(true,null,null,null,null,null,accent,SpreadsheetApp.BorderStyle.SOLID_THICK);
  };
  sh.getRange('A1:D1').setBackground(C.navy);
  sh.getRange('B1:C1').merge().setValue('💰 My Wealth').setFontColor('#FFFFFF').setFontSize(16).setFontWeight('bold');
  sh.setRowHeight(1,44);
  sh.getRange('B2:C2').merge().setFormula(GREET).setFontColor('#3730A3').setFontWeight('bold').setWrap(true).setBackground(C.soft);
  sh.setRowHeight(2,62);
  sh.getRange('B3').setValue('🔒 Hide amounts').setFontColor(C.muted).setFontSize(9).setHorizontalAlignment('right');
  sh.getRange('C3').insertCheckboxes().setValue(false);
  sh.getRange('B4:C4').merge().setFormula('="Updated "&TEXT(NOW(),"dd mmm, h:mm AM/PM")&"  ·  "&IF(AND(WEEKDAY(NOW(),2)<=5,MOD(NOW(),1)>=TIME(9,15,0),MOD(NOW(),1)<=TIME(15,30,0)),"🟢 market open","⚪ market closed")').setFontColor(C.muted).setFontSize(8).setHorizontalAlignment('center');
  nr(ss,sh,{PRIV_M:'C3'});
  sh.getRange('B5:C5').merge().setValue('NET WORTH').setFontSize(9).setFontWeight('bold').setFontColor(C.muted);
  sh.getRange('B6:C6').merge().setFormula(`=${P('NW_NET')}`).setNumberFormat(INR).setFontSize(26).setFontWeight('bold');
  sh.getRange('B7:C7').merge().setFormula(`=IF(ISNUMBER(NW_CHG),IF(NW_CHG>=0,"▲ ","▼ ")&${inrT('ABS(NW_CHG)')}&" vs last month","Month-on-month change appears after next snapshot")`).setFontSize(9).setFontColor(C.muted);
  sh.getRange('B5:C7').setBackground(C.card).setHorizontalAlignment('center').setBorder(true,true,true,true,false,false,C.line,SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange('B5:C5').setBorder(true,null,null,null,null,null,C.indigo,SpreadsheetApp.BorderStyle.SOLID_THICK);
  sh.setRowHeight(6,48);
  [8,12,16,20].forEach(rw=>sh.setRowHeight(rw,8));
  card(9,2,'TOTAL ASSETS',`=${P('NW_ASSETS')}`,INR,`="Returns "&TEXT(IFERROR(${DSH}!$G$36,0),"+0.0%;-0.0%")`,C.teal);
  card(9,3,'TOTAL DEBT',`=${P('NW_LIAB')}`,INR,'=TEXT(DEBT_PAID_PCT,"0%")&" repaid · free "&IFERROR(TEXT(DEBT_FREE,"mmm yy"),"—")',C.red);
  card(13,2,"TODAY'S MOVE",`=${P('DAY_MOVE')}`,INR,'="Stocks & ETFs"',C.violet);
  card(13,3,'FREE CASH / MONTH',`=${P('FREE_CASH')}`,INR,`="EMIs "&TEXT(IFERROR(EMI_TOTAL/TAKE_HOME,0),"0%")&" of pay"`,C.amber);
  card(17,2,'PASSIVE INCOME',`=${P('PI_TOTAL')}`,INR,`="This month "&${inrT('PI_MONTH')}`,C.green);
  card(17,3,'HEALTH SCORE','=HEALTH','0"/100"','=IF(HEALTH>=75,"💚 Strong",IF(HEALTH>=50,"💛 Building","🧡 Needs work"))',C.indigo);
  sh.getRange('C10').setFontColor(C.red);
  posNeg(sh,['B6','B14']);
  section(sh,21,2,2,'📡 MARKET PULSE',C.navy,'#FFFFFF');
  MKT.forEach((m,i)=>{
    const rr=22+i;
    sh.getRange(rr,2).setValue(m[0]).setFontColor('#334155');
    sh.getRange(rr,3).setFormula(`=IFERROR(TEXT(${m[1]},"${m[3].replace(/"/g,'""')}")&"   "&${chgText(m[2])},"—")`).setFontWeight('bold').setHorizontalAlignment('right');
  });
  zebra(sh,'B22:C27'); txtColor(sh,['C22:C27'],[['▲',C.green],['▼',C.red]]);
  section(sh,28,2,2,'🏁 DEBT FREEDOM',C.navy,'#FFFFFF');
  const DL = debtListExpr();
  for (let i=1;i<=5;i++){
    const rr=28+i;
    sh.getRange(rr,2).setFormula(`=IFERROR(INDEX(${DL},${i},1)&CHAR(10)&IF(PRIV_M,"₹ ••••",${inrT(`INDEX(${DL},${i},2)`)}&" left"),"")`).setWrap(true).setFontSize(9);
    sh.getRange(rr,3).setFormula(`=IFERROR(SPARKLINE(INDEX(${DL},${i},3),{"charttype","bar";"max",1;"color1","#16A34A";"color2","#E2E8F0"}),"")`);
    sh.setRowHeight(rr,36);
  }
  sh.getRange('B34:C34').merge().setFormula('=IFERROR("🏁 Debt-free by "&TEXT(DEBT_FREE,"mmm yyyy")&" · "&DEBT_FREE_M&" months to go","🎉 Debt-free!")').setFontWeight('bold').setFontColor('#166534').setBackground('#DCFCE7').setHorizontalAlignment('center');
  zebra(sh,'B29:C33');
  section(sh,35,2,2,'📅 UPCOMING (45 days)',C.navy,'#FFFFFF');
  const UP = upcomingExpr(45);
  for (let i=1;i<=4;i++){
    const rr=35+i;
    sh.getRange(rr,2).setFormula(i===1?`=IFERROR(TEXT(INDEX(${UP},1,1),"dd mmm")&" · "&INDEX(${UP},1,2),"🎉 Nothing due")`:`=IFERROR(TEXT(INDEX(${UP},${i},1),"dd mmm")&" · "&INDEX(${UP},${i},2),"")`).setWrap(true).setFontSize(9);
    sh.getRange(rr,3).setFormula(`=IFERROR(IF(PRIV_M,"₹ ••••",${inrT(`INDEX(${UP},${i},3)`)})&"  "&INDEX(${UP},${i},4),"")`).setHorizontalAlignment('right').setFontSize(9);
  }
  zebra(sh,'B36:C39'); txtColor(sh,['C36:C39'],[['Overdue',C.red],['Due in','#B45309'],['Renew in','#B45309']]);
  section(sh,40,2,2,'🧩 ALLOCATION',C.navy,'#FFFFFF');
  for (let i=0;i<CLASSES.length;i++){
    const rr=41+i, dr=27+i;
    sh.getRange(rr,2).setFormula(`=${DSH}!B${dr}&" · "&TEXT(${DSH}!I${dr},"0%")&CHAR(10)&IF(PRIV_M,"₹ ••••",${inrT(`${DSH}!D${dr}`)})`).setWrap(true).setFontSize(9);
    sh.getRange(rr,3).setFormula(`=SPARKLINE(${DSH}!I${dr},{"charttype","bar";"max",1;"color1","${PAL[i]}";"color2","#E2E8F0"})`);
    sh.setRowHeight(rr,34);
  }
  zebra(sh,'B41:C49');
  section(sh,50,2,2,'📈 NET WORTH TREND',C.navy,'#FFFFFF');
  sh.getRange('B51:C51').merge().setFormula(`=IF(COUNT(${Q('SNAP')}!$D$5:$D)<2,"📈 Trend line appears after 2 monthly snapshots",SPARKLINE(FILTER(${Q('SNAP')}!$D$5:$D,ISNUMBER(${Q('SNAP')}!$D$5:$D)),{"charttype","line";"linewidth",3;"color","#4F46E5"}))`).setHorizontalAlignment('center').setFontColor(C.muted).setFontSize(9);
  sh.setRowHeight(51,70);
  section(sh,52,2,2,'🎯 GOALS & TAX',C.navy,'#FFFFFF');
  sh.getRange('B53').setFormula('="🛟 Emergency fund · "&TEXT(EF_MONTHS,"0.0")&" mo"&CHAR(10)&IF(N(EF_TARGET)>0,TEXT(EF_PCT,"0%")&" of target","set target in Settings")');
  sh.getRange('C53').setFormula('='+spark('EF_PCT',1,'"#0D9488"'));
  sh.getRange('B54').setFormula('="🔥 FIRE · "&TEXT(FIRE_PCT,"0.0%")&CHAR(10)&IF(ISNUMBER(FIRE_YEARS),"~"&TEXT(FIRE_YEARS,"0")&" yrs to go","add expenses in Settings")');
  sh.getRange('C54').setFormula('='+spark('FIRE_PCT',1,'"#F97316"'));
  sh.getRange('B55').setFormula('="🧾 Income tax "&TAX_FY&" (est.)"');
  sh.getRange('C55').setFormula(`=IF(PRIV_M,"₹ ••••",${inrT('TAX_BEST')})`).setFontWeight('bold').setHorizontalAlignment('right');
  sh.getRange('B56').setValue('💸 Savings rate (last 3 months)');
  sh.getRange('C56').setFormula('=IF(ISNUMBER(SAV_RATE),TEXT(SAV_RATE,"0%"),"log salary")').setFontWeight('bold').setHorizontalAlignment('right');
  sh.getRange('B53:B56').setWrap(true).setFontSize(9);
  [53,54].forEach(rw=>sh.setRowHeight(rw,36));
  zebra(sh,'B53:C56');
  section(sh,57,2,2,'📋 HOLDINGS',C.navy,'#FFFFFF');
  sh.getRange('B58').setValue('🔎 Show').setHorizontalAlignment('right').setFontColor(C.muted);
  sh.getRange('C58').setValue('All').setBackground(C.fill).setFontWeight('bold').setHorizontalAlignment('center');
  dv(ss,sh,'C58',LST('Holdings filter'),true);
  nr(ss,sh,{FOCUS_M:'C58'});
  setF(sh,'B59',`=IFERROR(ARRAYFORMULA(LET(h,${holdingsExpr('FOCUS_M')},v,CHOOSECOLS(h,9),p,CHOOSECOLS(h,11),HSTACK(CHOOSECOLS(h,1)&CHAR(10)&CHOOSECOLS(h,2),IF(PRIV_M,"₹ ••••",IF(v>=100000,TEXT(v,"₹##\\,##\\,##0"),TEXT(v,"₹#,##0")))&IF(ISNUMBER(p),"  "&TEXT(p,"+0.0%;-0.0%"),"")))),"No holdings for this filter")`);
  sh.getRange('B59:B300').setWrap(true).setFontSize(9); sh.getRange('C59:C300').setHorizontalAlignment('right').setFontWeight('bold').setFontSize(9);
  txtColor(sh,['C59:C300'],[['-',C.red],['+',C.green]]);
  band(sh,'B59:C200');
  sh.setFrozenRows(1);
  if (sh.getMaxRows() > 300) sh.deleteRows(301, sh.getMaxRows()-300);
}

/* ---------------- HOW TO USE ---------------- */
function buildHelp(ss){
  const sh = sht(ss,'HELP');
  baseFont(sh);
  if (sh.getMaxColumns() > 3) sh.deleteColumns(4, sh.getMaxColumns()-3);
  widths(sh,[250,620,10]);
  sh.getRange('A1:B1').merge().setValue('❓ HOW TO USE — everything you ever need to type, change or delete').setBackground(C.navy).setFontColor('#FFFFFF').setFontSize(14).setFontWeight('bold');
  sh.setRowHeight(1,40);
  sh.getRange('A2:B2').merge().setValue('Golden rules: type only in CREAM / YELLOW cells. Grey or dark-headed columns are automatic — never type there. Every tab has rows 1–5 as titles & headers; your data starts on row 6. You can insert, edit or delete any row from 6 down and nothing breaks.').setWrap(true).setFontColor('#92400E').setBackground('#FEF3C7').setFontWeight('bold');
  sh.setRowHeight(2,48);
  const S = t => [t,''];
  const rows = [
    S('⚡ WHAT HAPPENS BY ITSELF'),
    ['Prices & rates','Stocks/ETFs, mutual-fund NAVs (AMFI, nightly), gold, silver and USD/INR update automatically. The sheet refreshes every hour even when it is closed.'],
    ['First-time setup (new copy)','Open the 💰 Tracker menu ▸ Re-install auto triggers once and click Allow — that switches on hourly prices, nightly mutual-fund NAVs and monthly snapshots. Then fill Settings (income schedule from row 43, living expenses in row 10) and start adding rows.'],
    ['Snapshots','Your net worth is saved on the 1st of every month (Snapshots tab) — that builds the trend chart and "vs last month".'],
    ['Debt maths','Outstanding, EMIs left, next due date, interest left and debt-free date all come from the Payments log.'],
    S('🗂 WHERE DOES EACH ASSET GO?  (9 asset classes on the dashboard)'),
    ['📈 Equity','Indian & US shares and equity ETFs → Stocks tab. Equity / index / ELSS funds → MF tab. Unlisted shares, ESOPs, startup stakes → Other Assets (type "Unlisted shares / ESOP").'],
    ['🧾 Debt (fixed income)','Bonds, G-Secs, T-Bills, SDLs, FDs, RDs, post-office schemes (NSC, KVP, SCSS, MIS), P2P lending → Bonds & EPF tab (A–M). Debt / liquid funds → MF tab. Debt ETFs → Stocks tab.'],
    ['🪙 Gold & Silver','Jewellery, coins, bars → Gold & Silver tab. Gold / silver ETFs → Stocks tab (asset class Gold & Silver). Sovereign Gold Bonds → Bonds & EPF tab with Type = SGB (counted as gold automatically).'],
    ['⚖️ Hybrid','Balanced / multi-asset / arbitrage funds → MF tab (set Asset Class = Hybrid in Settings ▸ MF master).'],
    ['🏦 Retirement','EPF, VPF, PPF, NPS, Sukanya Samriddhi → Bonds & EPF tab, balance log in T–W. Add a dated row with the balance whenever you check.'],
    ['💵 Cash','Savings accounts, cash at home, wallets, meal card → Other Assets (types Cash / Savings Account / Wallet / Meal card).'],
    ['🏠 Real Estate','Land, flats, houses → Other Assets (types Land / Property). Listed REITs / InvITs → Stocks tab with asset class Real Estate.'],
    ['🪙 Crypto','Coins held on an exchange or wallet → Other Assets (type Crypto). Crypto ETFs → Stocks tab with asset class Crypto.'],
    ['📦 Other','Vehicles, money you lent, insurance cash value (ULIP / endowment), collectibles / art → Other Assets.'],
    ['Loans & card dues','Everything you owe goes in the Debt tab; each payment goes in Payments. Insurance policies (term, health) go in Insurance — they protect, they are not assets.'],
    S('➕ ADD'),
    ['📈 Bought a stock / ETF','Stocks ▸ next empty row: Date · Market · Ticker · Type = Buy · Qty · Price · Charges · Broker. A NEW ticker? Add it first in Settings ▸ Ticker Master (column E: ticker, market, sector, asset class). Silver ETF = asset class "Gold & Silver".'],
    ['📉 Sold a stock','Stocks ▸ new row with Type = Sell, quantity sold and sell price. Holdings reduce, and the gain appears in Stocks AE–AN (for tax). Sales are matched first-in-first-out (FIFO) — the oldest units you still hold are treated as sold first, exactly like your broker\'s tax P&L. A sale that spans several buys shows one row per buy, each with its own cost, holding period and tax type. "⚠ Sold more than bought" means a missing buy row or a typo.'],
    ['🏦 SIP / lump sum / redeem','MF ▸ new row: Date · Fund · Mode (SIP / Lumpsum / Redeem) · Amount · NAV (or actual units). New fund? Add it to Settings ▸ MF master with its ISIN first (NAV then updates daily).'],
    ['🧾 New bond / FD / RD','Bonds & EPF ▸ new row in A–M: Instrument name · Type · Platform · Principal · Rate · Start date · Maturity date · Payout freq · Status = Active.'],
    ['💰 Bond interest / dividend credited','Passive Income ▸ new row: Date · Type (Bond interest / Bond principal repaid / Dividend …) · Instrument (pick the bond; for dividends type the stock) · Amount. Bond value, gain, the dashboard and the tax estimate update.'],
    ['🪙 New gold / silver','Gold & Silver ▸ new row: Date · Metal · Item · Purity · Grams · Buy rate ₹/g (leave blank if gifted) · Making charges · Source. Valued at today\'s rate automatically.'],
    ['🪙 Crypto','Other Assets ▸ new dated row: Type = Crypto · Name (e.g. Crypto – BTC, or the exchange name) · today\'s total value · Currency (INR or USD). Update it whenever you check, by adding another dated row with the same Name. It has its own Crypto class on the dashboard. Crypto ETFs go in Stocks with asset class = Crypto.'],
    ['🏠 Cash, savings, property','Other Assets ▸ new dated row with the Name and value. To update a balance, add ANOTHER row with the same Name and today\'s date — the latest date wins and history stays.'],
    ['➕ New loan / card EMI','Debt ▸ new row: Lender · Loan name · Type · Status = Active · Principal · Rate · EMI · First EMI date · Tenure (blank for a card bill). Then log its payments in Payments.'],
    ['🛡 New insurance policy','Insurance ▸ new row: Type · Insurer · Policy · Covers · Sum assured · Annual premium · Next renewal · Bought via (Personal / Employer) · Status · Nominee.'],
    ['🎯 New goal','Goals & Plans ▸ new row in A–G: Goal · Target ₹ · Target date · Funded from · Saved so far (if Manual) · Monthly set-aside. Monthly needed and status are worked out for you.'],
    S('💳 EVERY MONTH (5 minutes)'),
    ['1 · Paid an EMI','Payments ▸ new row: Date · Loan (pick) · Type = EMI · Amount. Do this for each EMI.'],
    ['2 · Paid the credit-card bill','Payments ▸ Type = Bill payment, Loan = that card row. Card bill fully cleared? set its Status = Closed in Debt. New statement next month? add it as a new row in Debt (Type = Credit Card Bill).'],
    ['3 · Salary credited','Income & Tax ▸ one new row: Month · Gross salary · Employee PF · Professional tax · TDS · Other deductions · Net credited · Pluxee credited · (optional) Spends. This drives savings rate and the tax estimate.'],
    ['4 · Bank credits','Passive Income ▸ one row per bond interest / dividend that landed in your bank.'],
    ['5 · Savings balance','Other Assets ▸ add a dated row with the new savings balance (same Name) if it changed.'],
    S('✏️ EDIT / ❌ DELETE / ↩ UNDO'),
    ['Fix a typo','Click the cell and type over it. Everything recalculates instantly.'],
    ['Delete a wrong entry','Right-click the row number (6 or below) ▸ Delete row. Safe on every tab. Never delete rows 1–5.'],
    ['Loan finished / policy ended','Don\'t delete it — set Status = Closed (Debt) or Lapsed (Insurance). It drops out of totals but keeps history. A blank Status counts as active.'],
    ['Sold or gave away gold','Delete that row in Gold & Silver.'],
    ['Undo','Ctrl + Z (or Edit ▸ Undo). File ▸ Version history shows every earlier version of the sheet.'],
    S('💼 SALARY, APPRAISAL & PLUXEE'),
    ['Appraisal / salary change','Settings ▸ INCOME SCHEDULE (row 43+): add a row with the date it starts, the new monthly take-home and Pluxee. Everything (free cash, FIRE, tax estimate) switches on that date. Keep old rows — they are history.'],
    ['Pluxee (Sodexo) card','When it starts: (1) add a row in the income schedule from that month with your new take-home (salary minus Pluxee) and the Pluxee amount; (2) Other Assets ▸ "Pluxee meal card" ▸ add a dated row with the card balance when you want; (3) log "Pluxee credited" in Income & Tax each month. It counts as cash, but not as emergency fund.'],
    ['Living expenses','Settings ▸ row 10: your monthly spend excluding EMIs. Needed for emergency-fund months and FIRE. If you log "Spends" in Income & Tax, the last 3 months\' average is used instead.'],
    S('🏦 PF / PPF / NPS'),
    ['Update PF balance','Whenever you check (every 1–2 months is fine): Bonds & EPF ▸ T–W ▸ new row: Date checked · Account (EPF / PPF / NPS) · Balance ₹. The latest row counts in your net worth. The dashboard reminds you after 60 days (change in Settings ▸ PF reminder).'],
    S('🧾 TAX'),
    ['Tax category (optional)','Settings ▸ Ticker Master column L and MF master column X. Leave it blank (Auto) for most holdings: Indian shares, equity funds, equity ETFs and listed REITs/InvITs are taxed as equity; US shares as foreign; debt funds/ETFs at slab rate (units bought before Apr-2023 get 12.5% after 24 months); gold & silver ETFs 12.5% after 12 months. Change it when the asset class does not tell the whole story: international or gold/silver fund-of-funds → "Other unlisted / FoF"; a hybrid fund with under 65% equity → "Debt / specified MF" if it holds more than 65% debt, otherwise "Other unlisted / FoF".'],
    ['How the estimate works','Income & Tax ▸ S–V: salary from your monthly log (or your take-home schedule until you log payslips) + interest & dividends from Passive Income + gains from Stocks/MF sells. Both regimes are worked out and the cheaper one is shown on the dashboard.'],
    ['Change year or inputs','Pick the year in the yellow "Financial year" cell. Type other income or extra 80C in the yellow cells there.'],
    ['When the Budget changes','Settings ▸ TAX RULES and INCOME-TAX SLABS: edit the numbers — no code change needed.'],
    S('🎯 GOALS, FIRE & WHAT-IFS'),
    ['Emergency fund','Target lives in Settings ▸ Planning assumptions. Liquid savings + liquid mutual funds count.'],
    ['FIRE','FIRE number = annual expenses × 25 (Settings). Years to go uses your current monthly surplus and expected return after inflation.'],
    ['What-if','Goals & Plans ▸ yellow cells: prepay amount for any loan, a market fall %, or a salary change % — results appear next to them. Nothing else in the sheet changes.'],
    S('👀 SHARE WITH FAMILY (read-only)'),
    ['How','Top-right Share ▸ type their Google email ▸ choose Viewer ▸ Send. They can see everything (all tabs) but cannot change anything. To stop sharing: Share ▸ their name ▸ Remove access.'],
    ['Good to know','"Hide amounts" is only a screen-privacy switch — a viewer can open other tabs and see the numbers. Share only if you are happy for them to see all of it.'],
    S('📱 PHONE'),
    ['Mobile view','In the Google Sheets app open the 📱 Mobile tab — everything stacked in one narrow column (net worth, debts, upcoming, goals, tax, holdings). Tick "Hide amounts" before showing your screen to anyone.'],
    S('🤖 USING GEMINI (the ✦ button in Sheets)'),
    ['What it is good at','Asking questions in plain English: "What is my net worth?", "Which loan should I prepay first?", "How much tax will I pay this year?", "Summarise my passive income by month". The tab names, column headers and named cells (Settings) are written so it can find things.'],
    ['Asking it to add a record','Say the tab, then every column in order, e.g. "In the Payments tab add a row on the next empty line from row 6: Date 05-Jan-2027, Loan <loan name>, Type EMI, Amount 5000, Paid from Salary account". Whether Gemini can type into cells depends on your Google plan — if it only suggests, copy the values into the cream cells yourself.'],
    ['Rules to give it','Only write in rows 6 and below, only in the cream input columns (never the grey / dark-headed automatic columns), use the dropdown values exactly, dates as DD-MMM-YYYY. Always glance at the row afterwards.'],
    S('🛟 SAFETY & TROUBLESHOOTING'),
    ['Your data is in the sheet','The script holds no personal data. If the layout is ever rebuilt, your rows are copied across by column name and checked (row counts and totals) before anything old is removed. Gaps between your rows are fine — nothing after a gap is skipped.'],
    ['Updating to a newer version','Copies do not update themselves. To upgrade: open the GitHub page below ▸ src/Code.gs ▸ copy it. In your sheet: Extensions ▸ Apps Script ▸ select all ▸ paste ▸ Save. Back in the sheet: 💰 Tracker ▸ Rebuild layout. It takes a few minutes, continues by itself, and keeps all your rows.'],
    ['Permissions','The script can open only THIS spreadsheet (not your other files), download AMFI\'s public NAV file, and run hourly / monthly on its own. It never sends your data anywhere.'],
    ['A price shows "Manual" or ⚠','Google Finance didn\'t return a price: add a fallback price in Settings ▸ Ticker Master (col K) or MF master (col R).'],
    ['Something looks stale','Menu 💰 Tracker ▸ Refresh everything now. Gold/silver drifting from jeweller rates? type a fresh reference rate in Settings ▸ Planning and run 💰 Tracker ▸ Recalibrate.'],
    S('ℹ️ ABOUT THIS TEMPLATE'),
    ['Made by','Free Net Worth Tracker template (India, ₹) · version ' + VERSION + '. GitHub: https://github.com/siddarthkrishnamoorthi-hue  ·  LinkedIn: https://www.linkedin.com/in/siddarth-krishnamoorthi/'],
    ['Your copy','File ▸ Make a copy gives you your own private sheet. Nothing you type is sent anywhere — your data stays in your Google Drive.']
  ];
  sh.getRange(4,1,rows.length,2).setValues(rows);
  rows.forEach((x,i)=>{
    const rr = 4+i;
    if (x[1] === '') sh.getRange(rr,1,1,2).merge().setBackground(C.navy2).setFontColor('#FFFFFF').setFontWeight('bold');
    else { sh.getRange(rr,1).setFontWeight('bold').setFontColor(C.navy).setVerticalAlignment('top'); sh.getRange(rr,2).setWrap(true).setVerticalAlignment('top'); sh.getRange(rr,1,1,2).setBackground(i%2?'#F8FAFC':'#FFFFFF'); }
  });
  sh.setFrozenRows(2);
}

/* ---------------- FIFO lots (cost and holding period, Indian tax practice) ---------------- */
/**
 * Matches every sell / redemption against the oldest unsold buy lots first (FIFO),
 * which is how Indian tax rules work out cost and holding period for shares and MF units.
 * mode "sales": one row per lot used by a sale → sale date, name, qty, sale value ₹, cost ₹, lot buy date.
 * mode "open":  for each name in `list` → [average cost (local) of units still held, cost ₹ of units still held].
 * @param {string} mode "sales" or "open"
 * @param {Array} keys ticker / fund for each transaction
 * @param {Array} dates transaction dates
 * @param {Array} types transaction types (a sale is the row whose type equals sellWord)
 * @param {Array} qty quantity or units (sign ignored)
 * @param {Array} localCost buy amount in the trade currency, charges included
 * @param {Array} inrFlow cash flow in ₹ (negative for a buy, positive for a sale, net of charges)
 * @param {string} sellWord "Sell" or "Redeem"
 * @param {Array} list names to report in mode "open" (returns avg local cost, ₹ cost, units held)
 * @customfunction
 */
function FIFO_LOTS(mode, keys, dates, types, qty, localCost, inrFlow, sellWord, list) {
  const col = a => Array.isArray(a) ? a.map(r => Array.isArray(r) ? r[0] : r) : [a];
  const num = x => { const n = Number(x); return isFinite(n) ? n : 0; };
  const K = col(keys), Dt = col(dates), T = col(types), Qy = col(qty), L = col(localCost), F = col(inrFlow);
  const word = String(sellWord || 'Sell').trim().toLowerCase();
  const tx = [];
  for (let i = 0; i < K.length; i++) {
    const k = String(K[i] === null || K[i] === undefined ? '' : K[i]).trim();
    const q = Math.abs(num(Qy[i]));
    if (!k || !(q > 0)) continue;
    const d = Dt[i];
    const t = (d instanceof Date) ? d.getTime() : (typeof d === 'number' && d > 0 ? (d - 25569) * 86400000 : Infinity);
    tx.push({ i, k, t, d: (d instanceof Date || typeof d === 'number') ? d : '', q,
      sell: String(T[i] === null || T[i] === undefined ? '' : T[i]).trim().toLowerCase() === word, local: num(L[i]), inr: num(F[i]) });
  }
  tx.sort((a, b) => (a.t - b.t) || (a.i - b.i));     // date order; same day keeps row order
  const lots = {}, sales = [], EPS = 1e-9;
  tx.forEach(x => {
    const q = lots[x.k] || (lots[x.k] = []);
    if (!x.sell) { q.push({ t: x.t, d: x.d, q: x.q, local: x.local, inr: -x.inr }); return; }
    let rem = x.q;
    const perUnit = x.inr / x.q;
    while (rem > EPS && q.length) {
      const lot = q[0], take = Math.min(lot.q, rem), f = take / lot.q;
      const cost = lot.inr * f;
      sales.push([x.d, x.k, take, perUnit * take, cost, lot.d]);
      lot.q -= take; lot.inr -= cost; lot.local -= lot.local * f; rem -= take;
      if (lot.q <= EPS) q.shift();
    }
    if (rem > EPS) sales.push([x.d, x.k, rem, perUnit * rem, 0, '']);   // sold more than bought: flagged in the sheet
  });
  if (String(mode).toLowerCase() === 'open') {
    return col(list).map(k => {
      k = String(k === null || k === undefined ? '' : k).trim();
      const q = lots[k]; if (!k || !q) return ['', '', 0];
      let u = 0, lc = 0, ic = 0; q.forEach(l => { u += l.q; lc += l.local; ic += l.inr; });
      return u > EPS ? [lc / u, ic, u] : ['', '', 0];
    });
  }
  return sales.length ? sales : [['', '', '', '', '', '']];
}

/* ---------------- automation ---------------- */
// Triggers pass an event object; tests pass a spreadsheet. Anything else means "this spreadsheet".
const ssOf_ = x => (x && typeof x.getSheetByName === 'function') ? x : SpreadsheetApp.getActive();
function refreshAll(target){
  if (rebuildRunning_()) return;
  const ss = ssOf_(target); SpreadsheetApp.flush();
  const sh = ss.getSheetByName(NAMES.SET), tz = ss.getSpreadsheetTimeZone();
  const stamp = Utilities.formatDate(new Date(), tz, 'dd-MMM-yyyy HH:mm');
  const g = sh.getRange('B20').getValue(), gu = sh.getRange('B21').getValue(), s = sh.getRange('B22').getValue(), su = sh.getRange('B23').getValue();
  let ok = 0;
  if (typeof g === 'number' && g > 0 && typeof gu === 'number' && gu > 0) { sh.getRange('B29').setValue(g/gu); ok++; }
  if (typeof s === 'number' && s > 0 && typeof su === 'number' && su > 0) { sh.getRange('B30').setValue(s/su); ok++; }
  sh.getRange('B31').setValue(ok === 2 ? 'Live · ' + stamp : 'Partly from last good value · ' + stamp);
  sh.getRange('B16').setValue(stamp);
}

function refreshEverything(){ try { refreshNAV(); } catch (e) {} refreshAll(); }

function takeSnapshot(target){
  if (rebuildRunning_()) return;
  const ss = ssOf_(target); SpreadsheetApp.flush();
  const tz = ss.getSpreadsheetTimeZone();
  const g = n => ss.getRangeByName(n).getValue();
  const vals = ss.getRangeByName('ALLOC_VALUES').getValues().map(r=>r[0]);
  const sh = ss.getSheetByName(NAMES.SNAP);
  const today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  const a = g('NW_ASSETS'), l = g('NW_LIAB'), n = g('NW_NET');
  const last = sh.getLastRow();
  let row = last + 1, prev = null;
  if (last >= 5) {
    const ld = sh.getRange(last,1).getValue();
    const ym = (ld instanceof Date) ? Utilities.formatDate(ld, tz, 'yyyy-MM') : String(ld).substring(0,7);
    if (ym === today.substring(0,7)) { row = last; prev = last > 5 ? sh.getRange(last-1,4).getValue() : null; }
    else prev = sh.getRange(last,4).getValue();
  }
  if (row < 5) row = 5;
  const chg = (prev === null || prev === '' || typeof prev !== 'number' || typeof n !== 'number') ? '' : n - prev;
  const rowv = [today,a,l,n].concat(vals).concat([chg]);
  sh.getRange(row,1,1,rowv.length).setValues([rowv]);
  sh.getRange(row,1).setNumberFormat(DT); sh.getRange(row,2,1,rowv.length-1).setNumberFormat(INR);
}

/* The ONLY outside call this script makes: a plain download of AMFI's public NAV file. Nothing about you is sent. */
const ALLOWED_URLS = ['https://portal.amfiindia.com/spages/NAVAll.txt'];
function fetchPublic_(url){
  if (ALLOWED_URLS.indexOf(url) < 0) throw new Error('Blocked: ' + url + ' is not on the allow-list');
  return UrlFetchApp.fetch(url, {muteHttpExceptions:true, followRedirects:true});
}
function refreshNAV(target){
  if (rebuildRunning_()) return;
  const ss = ssOf_(target), sh = ss.getSheetByName(NAMES.SET);
  const last = Math.max(sh.getLastRow(), 5);
  const data = sh.getRange(5,14,last-4,8).getValues(); // N..U
  try {
    const res = fetchPublic_(ALLOWED_URLS[0]);
    if (res.getResponseCode() !== 200) throw new Error('HTTP ' + res.getResponseCode());
    const map = {};
    res.getContentText().split(/\r?\n/).forEach(line => {
      const p = line.split(';'); if (p.length < 6) return;
      const nav = parseFloat(p[p.length-2]); if (isNaN(nav)) return;
      const dt = p[p.length-1].trim();
      [p[1],p[2]].forEach(i => { i = (i||'').trim(); if (i.length === 12) map[i] = {nav:nav, date:dt, code:p[0].trim()}; });
    });
    let hit = 0;
    const out = data.map(r => { const m = map[String(r[1]).trim()]; if (m && r[0] !== '') { hit++; return [m.nav, m.date, m.code]; } return [r[5], r[6], r[7]]; });
    sh.getRange(5,19,out.length,3).setValues(out);
    sh.getRange('B15').setValue('OK · ' + hit + ' funds · ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'dd-MMM-yyyy HH:mm'));
  } catch (e) {
    sh.getRange('B15').setValue('FAILED (' + e.message + ') — manual NAV used');
  }
}

function installTriggers(){
  ScriptApp.getProjectTriggers().forEach(t => { if (['takeSnapshot','refreshNAV','refreshAll'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('takeSnapshot').timeBased().onMonthDay(1).atHour(9).create();
  ScriptApp.newTrigger('refreshNAV').timeBased().everyDays(1).atHour(23).create();
  ScriptApp.newTrigger('refreshAll').timeBased().everyHours(1).create();
}
