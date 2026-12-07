/* =====================================================================
   节目数据 —— 改这里就行（大屏 index.html 和导播台 console.html 都读这一份）
   kind 可选：
     cover   封面/入场      moment 环节        video  视频播放
     speech  致辞           toast  举杯开场     award  颁奖
     guest   嘉宾表演       inhouse 社内节目    lottery 抽奖
     game    互动游戏       free   自由时光     end    谢幕
   封面和 art:true 的页面（全员大合照）显示完整背景图；
   其他页面：背景图中间的“同心聚力 向未来而行”换成本页的 title，“年度盛典 · 年会”换成 sub（没写 sub 就显示类型名）。
   可选字段：
     title 节目名（大字） · sub 副标题 · chips 小标签数组（接在副标题后面）
     art:true  这一页用完整背景图，不换字
     ktv:true  这一页可以点歌（卡拉OK）：导播台上搜歌名就能在大屏放 MV + 歌词。
               MV 放进 media/点歌 文件夹（云盘上建「点歌」文件夹再双击「同步云盘素材」也行），
               同名的 .lrc / .srt 歌词文件放在旁边就会显示歌词；MV 自带字幕的不用歌词文件
     lottery 专用：round 第几轮 · prize 奖项 · count 人数 · presenter 抽奖嘉宾
     video：本页的视频（开场视频、节目 MV、伴舞视频…），文件放进 media 文件夹，写成 'media/文件名.mp4'
            翻到这一页不会自动播放（和 PPT 一样）：导播台点「播放视频」或按 P 才在大屏上全屏播放，播完自动回到背景
            视频默认用原声（MV 自带的声音）；开始播放视频时，如果伴奏还在放，会自动淡出暂停
     videoMute:true  视频静音、只放画面（一般不用；只有想用伴奏代替视频声音时才加）
     audio：伴奏文件路径（放在 media 文件夹里），进入该页先准备好，导播台点「播放伴奏」或按 M 才开始播放
     time / host / note 只在导播台上显示，不上大屏（note = 给操作人员的备注，例如“主持人说完‘有请’再放伴奏”）
   ===================================================================== */
const PROGRAM = [
  { kind:'cover',   time:'18:00–18:15', host:'全体' },
  { kind:'moment',  time:'18:15–18:20', host:'许愿', title:'全员大合照', sub:'集体合影', art:true },
  { kind:'video',   time:'18:20–18:25', host:'许愿', title:'开场视频', video:'' },
  { kind:'video',   time:'18:25–18:34', host:'许愿', title:'产品介绍', sub:'ETZ 技术部 · AI 部门 · 运营部', video:'' },
  { kind:'moment',  time:'18:34',       host:'许愿', title:'年度总结大会', sub:'正式开始' },

  // TODO：把“大老板”换成正式称呼，例如“董事长 ×× 致辞”
  { kind:'speech',  time:'18:34–18:49', host:'蔓蔓', title:'年度总结', sub:'<em>大老板</em> 致辞' },
  { kind:'speech',  time:'18:49–18:55', host:'蔓蔓', title:'崔总', sub:'日本股东代表 致辞' },
  { kind:'speech',  time:'18:55–19:01', host:'蔓蔓', title:'杨总', sub:'致辞' },
  { kind:'speech',  time:'19:01–19:07', host:'蔓蔓', title:'付总', sub:'致辞' },

  { kind:'toast',   time:'19:07–19:10', host:'全体', title:'企业联欢晚会', sub:'共同举杯 · 晚会开始' },

  { kind:'guest',   time:'19:10–19:15', host:'—',     title:'国风舞蹈', chips:['4 人'] },
  { kind:'award',   time:'19:15–19:18', host:'ZEN',   title:'优秀员工', sub:'颁奖嘉宾 <em>杨总</em>', chips:['各部门代表','约 10 位'] },
  { kind:'inhouse', time:'19:18–19:23', host:'YOSHI', title:'《安和桥》', sub:'演唱 <em>阳成</em>', chips:['2F'],
    audio:'media/2F阳成-安和桥 伴奏.mp3' },
  { kind:'lottery', time:'19:23–19:28', host:'许愿 蔓蔓', round:'第一轮抽奖', prize:'幸运奖', count:10, presenter:'发财总' },
  { kind:'guest',   time:'19:28–19:33', host:'ZEN',   title:'K-POP 舞蹈', chips:['3 人'] },
  // TODO：4F 节目名称待定
  { kind:'inhouse', time:'19:33–19:38', host:'YOSHI', title:'精彩节目', sub:'表演 <em>4F 同事</em>', chips:['4F'] },
  { kind:'lottery', time:'19:38–19:42', host:'许愿 蔓蔓', round:'第二轮抽奖', prize:'三等奖', count:5, presenter:'金融总' },
  { kind:'guest',   time:'19:42–19:48', host:'ZEN',   title:'国风舞蹈', chips:['2 人'] },
  // TODO：歌名待定，可把 title 改成《歌名》
  { kind:'inhouse', time:'19:48–19:53', host:'YOSHI', title:'歌曲演唱', sub:'演唱 <em>冯科领</em>', chips:['7F'] },
  { kind:'lottery', time:'19:53–19:57', host:'许愿 蔓蔓', round:'第三轮抽奖', prize:'二等奖', count:5, presenter:'付总' },
  { kind:'guest',   time:'19:57–20:01', host:'ZEN',   title:'爵士舞', sub:'JAZZ', chips:['5 人'] },
  // TODO：演唱者与歌名待定
  { kind:'inhouse', time:'20:01–20:06', host:'YOSHI', title:'歌曲演唱', sub:'演唱 <em>3F 同事</em>', chips:['3F'] },

  { kind:'game',    time:'20:06–20:21', host:'YOSHI ZEN YOMI Charles', title:'拆盲盒', sub:'看词 · 拼酒 · 猜盲盒', chips:['5 个盲盒奖品'] },

  { kind:'guest',   time:'20:21–20:25', host:'YOMI',    title:'Solo 舞蹈', chips:['1 人'] },
  { kind:'inhouse', time:'20:25–20:30', host:'Charles', title:'歌曲演唱', sub:'演唱 <em>付总</em>' },
  { kind:'lottery', time:'20:30–20:33', host:'许愿 蔓蔓', round:'第四轮抽奖', prize:'一等奖', count:3, presenter:'杨总' },
  // TODO：新增节目待定
  { kind:'guest',   time:'20:33–20:38', host:'YOMI',    title:'惊喜节目', sub:'敬请期待' },
  { kind:'inhouse', time:'20:38–20:43', host:'Charles', title:'歌曲演唱', sub:'演唱 <em>金子</em>', chips:['5F'] },
  { kind:'lottery', time:'20:43–20:46', host:'许愿 蔓蔓', round:'第五轮抽奖', prize:'特等奖', count:1, presenter:'大老板' },

  { kind:'guest',   time:'20:46–20:51', host:'YOMI',    title:'嘉宾演唱' },
  { kind:'guest',   time:'20:51–20:56', host:'Charles', title:'嘉宾演唱' },
  { kind:'guest',   time:'20:56–21:01', host:'YOMI',    title:'嘉宾演唱' },

  { kind:'free',    time:'21:01–21:31', host:'Charles YOMI', title:'敬酒 · 点歌', sub:'自由活动时间', ktv:true },
  { kind:'end',     time:'21:31–21:35', host:'全体', title:'联欢会圆满结束', sub:'感谢每一位的付出与陪伴' },
  { kind:'end',     time:'21:35–',      host:'—',    title:'感谢光临', sub:'2028 · 我们再相聚' },
];

/* 大屏显示设置 */
const EVENT = {
  clock: 'left',            // 实时时钟位置：'left' 左上角 · 'center' 顶部居中
  youtubeKey: '',   // 公开预览版不放 Key
};

/* 公司员工名单（可选，但强烈建议填）：
   填了以后，语音识别只认名单里的名字，同音错字、主持人的串词都不会误上屏。
   例：const ROSTER = ['阳成','冯科领','金子', ...]; */
const ROSTER = [];

const KINDS = {
  cover:   { label:'欢迎',     en:'WELCOME',           accent:'#ecc46f' },
  moment:  { label:'环节',     en:'HIGHLIGHT',         accent:'#ecc46f' },
  video:   { label:'视频',     en:'VIDEO',             accent:'#9cc2ff' },
  speech:  { label:'致辞',     en:'SPEECH',            accent:'#ecc46f' },
  toast:   { label:'举杯',     en:'CHEERS',            accent:'#ffb46b', confetti:true },
  award:   { label:'颁奖',     en:'AWARD',             accent:'#ffd36b', confetti:true },
  guest:   { label:'嘉宾表演', en:'GUEST PERFORMANCE', accent:'#cda6ff' },
  inhouse: { label:'社内节目', en:'STAFF PERFORMANCE', accent:'#ff9d7e' },
  lottery: { label:'抽奖',     en:'LUCKY DRAW',        accent:'#ff5268', confetti:true },
  game:    { label:'互动游戏', en:'GAME TIME',         accent:'#5fe0c8' },
  free:    { label:'自由时光', en:'FREE TIME',         accent:'#8fd0ff' },
  end:     { label:'谢幕',     en:'THANK YOU',         accent:'#ecc46f', confetti:true },
};
