/* =====================================================================
   抽奖语音监听（用 Chrome 自带的语音识别，需要能联网）—— 不用改
   大屏 index.html 和导播台 console.html 共用这一份。
   主持人念名字时只在后台记下，不逐个上屏；以下任一情况发生时，整轮名单一起翻出来：
     1. 记满本轮名额（如幸运奖 10 人）
     2. 主持人说「恭喜以上…」「以上就是…」「就是这些」
     3. 已记下名字后，10 秒没有再听到新名字
     4. 操作人员再按一次 L
   填了 program.js 里的 ROSTER（员工名单）后，只认名单里的名字，最准。
   ===================================================================== */
function createVoice(h){
  // h.lot()             当前抽奖页的数据（不在抽奖页时返回 null）
  // h.count()           本轮已经记下几个人
  // h.add(name)         记下一个名字（先不上屏），记下了返回 true
  // h.finish()          整轮名单一起公布
  // h.status(html, on)  显示 / 隐藏监听状态
  // h.toast(html, ms)   提示
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const DONE_WORDS = /以上|就是这些|这些就是|全部.*(名单|中奖)|名单.*(公布|揭晓)|念完/;
  const SILENCE_MS = 10000;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const roster = () => (typeof ROSTER !== 'undefined' && Array.isArray(ROSTER)) ? ROSTER : [];

  /* 从一句话里找名字 */
  function cleanSpeech(t){
    return t.replace(/[，,。.、！!？?；;：:"“”‘’'\s]+/g, ' ')
      .replace(/(以上就是|以上|就是这些|这些|全部|名单|公布|揭晓|念完|各位|朋友们|恭喜|祝贺|获得者?|获奖者?|中奖者?|得主|请上台|上台领奖|上台|领奖|幸运奖|特等奖|[一二三]等奖|第?[一二三四五六七八九十两\d]+[位个名号]|下一位|最后一位|还有|以及|同事|先生|女士|小姐|的是|是|嗯|啊|呀|哦|吧|呢|了)/g, ' ');
  }
  function matchRoster(t, R){
    const s = t.replace(/[^一-龥A-Za-z]/g, '');
    const exact = [];
    for(const name of R){ const i = s.indexOf(name); if(i >= 0) exact.push([i, name]); }
    if(exact.length) return exact.sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // 容错：3 字以上的名字允许错 1 个字（同音字识别错），有歧义就不认
    const fuzzy = new Map();
    for(const name of R){
      if(name.length < 3) continue;
      for(let i = 0; i + name.length <= s.length; i++){
        let same = 0; for(let j = 0; j < name.length; j++) if(s[i + j] === name[j]) same++;
        if(same >= name.length - 1){ (fuzzy.get(i) || fuzzy.set(i, []).get(i)).push(name); break; }
      }
    }
    return [...fuzzy.entries()].filter(([, v]) => v.length === 1).sort((a, b) => a[0] - b[0]).map(([, v]) => v[0]);
  }
  function extractNames(t){
    const R = roster();
    if(R.length) return matchRoster(t, R);
    return cleanSpeech(t).split(/\s+/).filter(s => /^[一-龥]{2,4}$/.test(s) || /^[A-Za-z][A-Za-z.'-]{1,19}$/.test(s));
  }

  let rec = null, listening = false, silenceTimer = null, micState = '', lastHeard = '';
  function status(){
    const p = h.lot(); if(!p) return;
    h.status(`<span class="mic"></span>正在听 · 已记下 ${h.count()} / ${p.count}` +
             (micState ? ` · ${micState}` : '') + (lastHeard ? ` · ${lastHeard}` : ''), true);
  }
  function fail(msg){ stop(); h.status(`<span style="color:#ff8a8a">✕ ${msg}</span>`, true); }
  function finish(){ stop(); h.finish(); }
  function start(){
    if(!h.lot()){ h.toast('请先翻到抽奖页'); return; }
    if(!SR){ h.toast('这个浏览器不支持语音识别，请用 Chrome；也可以手动输入名字', 6000); return; }
    if(listening) return;
    listening = true; micState = '麦克风启动中…'; lastHeard = '';
    rec = new SR(); rec.lang = 'zh-CN'; rec.continuous = true; rec.interimResults = true;
    const r0 = rec;
    // 实时显示状态，方便排查：麦克风有没有开、有没有收到声音、识别出了什么
    r0.onaudiostart = () => { micState = '麦克风已开'; status(); };
    r0.onsoundstart = () => { micState = '🎤 收到声音'; status(); };
    r0.onsoundend   = () => { micState = '麦克风已开'; status(); };
    setTimeout(() => { if(listening && rec === r0 && micState === '麦克风启动中…')
      fail('麦克风 5 秒都没启动：检查 Mac 系统设置 → 隐私与安全性 → 麦克风 → 打开 Google Chrome'); }, 5000);
    rec.onresult = e => {
      for(let i = e.resultIndex; i < e.results.length; i++){
        const r = e.results[i];
        if(!r.isFinal){ micState = '🎤 识别中…'; status(); continue; }
        const t = r[0].transcript, p = h.lot();
        if(!p){ stop(); return; }
        const names = extractNames(t);
        const added = names.filter(n => h.add(n));
        const n = h.count();
        if(n >= p.count || (n && DONE_WORDS.test(t))){ finish(); return; }
        // 记下名字时只显示数量（不剧透）；没找到名字时把原话显示出来，方便判断是哪里不对
        lastHeard = added.length ? `刚记下 ${added.length} 个` : names.length ? '重复的名字' : `听到「${esc(t)}」但没找到名字`;
        micState = '麦克风已开';
        status();
        if(added.length && n){ clearTimeout(silenceTimer); silenceTimer = setTimeout(finish, SILENCE_MS); }
      }
    };
    rec.onerror = e => {
      if(e.error === 'not-allowed' || e.error === 'service-not-allowed')
        fail('麦克风被拒绝：点 Chrome 地址栏左侧图标允许麦克风；并检查 Mac 系统设置 → 隐私与安全性 → 麦克风 → Google Chrome');
      else if(e.error === 'network')
        fail('语音识别连不上网络（Chrome 识别要用 Google 服务，需要能访问 Google 的网络）· 可以手动输入名字');
      else if(e.error === 'audio-capture')
        fail('没有找到可用的麦克风');
      else if(e.error === 'language-not-supported')
        fail('这个 Chrome 不支持中文语音识别');
      // no-speech / aborted：忽略，下面 onend 会自动重新开始听
    };
    rec.onend = () => { if(listening && rec){ try{ rec.start(); }catch(_){} } };
    try{ rec.start(); }catch(_){}
    status();
  }
  function stop(){
    listening = false; clearTimeout(silenceTimer);
    if(rec){ rec.onend = null; try{ rec.stop(); }catch(_){} rec = null; }
    h.status('', false);
  }
  return {
    start, stop, finish,
    toggle(){ listening ? finish() : start(); },
    refresh(){ if(listening) status(); },
    get on(){ return listening; },
  };
}
