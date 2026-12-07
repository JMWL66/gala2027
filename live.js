/* =====================================================================
   现场调整节目单（导播台上的「调整流程」）—— 不用改
   导播台里加、删、改、调顺序后，新的节目单存在这台电脑的 Chrome 里，优先于 program.js，
   大屏、导播台、重开浏览器都用它；导播台上点「恢复原版」就回到 program.js。
   ===================================================================== */
const LIVE_KEY = 'gala2027.program';
// 每个节目一个固定编号：调整顺序后，大屏还能认出“现在放的是哪个节目”
PROGRAM.forEach((p, i) => { if(!p.id) p.id = 'p' + (i + 1); });
const BASE_PROGRAM = JSON.parse(JSON.stringify(PROGRAM));
const programHash = list => { const s = JSON.stringify(list); let h = 0; for(let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); };
const LIVE = { overridden: false, baseChanged: false };
try{
  const saved = JSON.parse(localStorage.getItem(LIVE_KEY) || 'null');
  if(saved && Array.isArray(saved.list) && saved.list.length){
    PROGRAM.splice(0, PROGRAM.length, ...saved.list);
    LIVE.overridden = true;
    LIVE.baseChanged = saved.base !== programHash(BASE_PROGRAM);   // 存了现场版以后，program.js 又被改过
  }
}catch(_){}
function saveLiveProgram(){
  try{ localStorage.setItem(LIVE_KEY, JSON.stringify({ base: programHash(BASE_PROGRAM), at: Date.now(), list: PROGRAM })); }catch(_){}
  LIVE.overridden = true; LIVE.baseChanged = false;
}
function clearLiveProgram(){
  try{ localStorage.removeItem(LIVE_KEY); }catch(_){}
  PROGRAM.splice(0, PROGRAM.length, ...JSON.parse(JSON.stringify(BASE_PROGRAM)));
  LIVE.overridden = false; LIVE.baseChanged = false;
}
