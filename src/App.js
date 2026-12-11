import React, { useState, useEffect, useMemo, useRef } from 'react';
import { auth, db } from './firebase'; 
import { signInWithPopup, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { 
  Plus, Check, Trash2, FolderPlus, PlayCircle, Save, Edit3, X, List, Folder, Clock, Trophy, ExternalLink, Dice5, Pencil, AlertTriangle, Search, ListChecks, LogOut, FilePlus 
} from 'lucide-react';

// --- 常數設定 ---
const COLLECTION_NAME = "anime_tracker_data";
const LOCAL_STORAGE_KEY = "anime_tracker_local_backup";

const Icons = { Plus, Check, Trash2, FolderPlus, PlayCircle, Save, Edit3, X, List, Folder, Clock, Trophy, ExternalLink, Dice5, Pencil, AlertTriangle, Search, ListChecks, LogOut, FilePlus };

// --- 評分資料來源 (保留您的完整清單) ---
const RATED_SOURCE = [
  {r:6, items:[
    "Lycoris Recoil 莉可麗絲 Friends are thieves of time",
    "藥師少女的獨語 第二季",
    "青春豬頭少年不會夢到聖誕服女郎",
    "薰香花朵凛然綻放",
    "Silent Witch 沉默魔女的秘密"
  ]},
  {r:5, items:[
    "青春之箱",
    "結緣甘神神社",
    "紫雲寺家的兄弟姊妹",
    "戀上換裝娃娃 第2季",
    "我們不可能成為戀人！絕對不行。（※似乎可行？）"
  ]},
  {r:4, items:[
    "黑岩目高不把我的可愛放在眼裡",
    "妻子變成小學生",
    "Love Live! Superstar!!",
    "只想告訴你",
    "群花綻放、彷如修羅",
    "我和班上最討厭的女生結婚了",
    "GATE 奇幻自衛隊",
    "天久鷹央的推理病歷表",
    "SAKAMOTO DAYS 坂本日常 第2季度"
  ]},
  {r:3, items:[
    "七大罪 啟示錄四騎士 第二季",
    "聽說你們要結婚",
    "轉生為第七王子",
    "版本日常學園",
    "默示錄",
    "我的幸福婚約 第二季",
    "炎炎消防隊 參之章 上半",
    "小市民系列 第二季",
    "男女之間存在純友情嗎？（不，不存在！）",
    "章魚嗶的原罪",
    "mono女孩",
    "隨興旅-That's Journey-",
    "盾之勇者成名錄 Season 4"
  ]},
  {r:2, items:[
    "最近的偵探這沒用",
    "忍者與殺手的兩人生活",
    "僕愛君愛",
    "未來日記",
    "雖然是公會的櫃檯小姐，但因為不想加班所以打算獨自討伐迷宮頭目",
    "歡迎光臨流放者食堂！"
  ]},
  {r:1, items:[
    "公爵千金的家庭教師",
    "精靈幻想記 第二季",
    "魔法光源股份有限公司",
    "時光沙漏MOMENTARY LILY",
    "剎那之花",
    "這個美術社大有問題"
  ]}
];

// --- 季節資料來源 (保留您的完整清單) ---
const SEASONAL_SOURCE = [
  {name:"2025 10月", items:[
    "SPY×FAMILY 間諜家家酒 第三季",
    "擁有超常技能的異世界流浪美食家 第二季",
    "一拳超人 第三季",
    "彈珠汽水瓶裡的千歲同學",
    "對我垂涎欲滴的非人少女",
    "我的英雄學院 FINAL SEASON",
    "朋友的妹妹只纏著我",
    "女騎士成為蠻族新娘",
    "這裡是充滿笑容的職場。",
    "機械女僕‧瑪麗",
    "不動聲色的柏田與喜形於色的太田",
    "野原廣志 午餐的流派",
    "跨越種族與你相戀",
    "永久的黃昏",
    "不擅吸血的吸血鬼",
    "不中用的前輩",
    "賽馬娘 灰髮灰姑娘 第二季度",
    "最後可以再拜託您一件事嗎"
  ]},
  {name:"2025 7月", items:[
    "章魚嗶的原罪",
    "戀上換裝娃娃 第2季",
    "Silent Witch 沉默魔女的秘密",
    "薰香花朵凛然綻放",
    "SAKAMOTO DAYS 坂本日常 第2季度",
    "青春豬頭少年不會夢到聖誕服女郎",
    "盾之勇者成名錄 Season 4",
    "轉生為第七王子，隨心所欲的魔法學習之路 第二季",
    "怪獸8號 第2季",
    "住在拔作島上的我該如何是好？",
    "我們不可能成為戀人！絕對不行。（※似乎可行？）",
    "渡同學的××瀕臨崩壞",
    "9-nine- Ruler's Crown",
    "BadGirl",
    "出租女友 第4季",
    "歡迎光臨流放者食堂！",
    "Dr.STONE 新石紀 SCIENCE FUTURE 第2季度",
    "和雨·和你",
    "膽大黨 第二季",
    "遊樂場少女的異文化交流",
    "公爵千金的家庭教師",
    "歌聲是法式千層酥",
    "最近的偵探這沒用"
  ]},
  {name:"2025 4月", items:[
    "持續狩獵史萊姆三百年，不知不覺就練到LV MAX 第二季",
    "WITCH WATCH 魔女守護者",
    "賽馬娘 シンデレラグレイ",
    "男女之間存在純友情嗎？（不，不存在！）",
    "小市民系列 第二季",
    "直至魔女消逝",
    "隨興旅-That's Journey-",
    "炎炎消防隊 參之章",
    "mono女孩",
    "九龍大眾浪漫",
    "因為太完美而不可愛而被解除婚約的聖女被賣到了鄰國",
    "記憶縫線YOUR FORMA",
    "Summer Pockets*",
    "紫雲寺家的兄弟姊妹",
    "忍者與殺手的兩人生活",
    "推理要在晚餐後",
    "在棒球場抓住我！",
    "愛有點沉重的暗黑精靈從異世界緊追不放",
    "前橋魔女",
    "這是妳與我的最後戰場，或是開創世界的聖戰 第二季",
    "快藏好！瑪奇娜同學！！",
    "拜託請穿上 鷹峰同學",
    "ツインズひなひま",
    "Lycoris Recoil 莉可麗絲 Friends are thieves of time"
  ]},
  {name:"2025 1月", items:[
    "我獨自升級 第二季",
    "藥師少女的獨語 第二季",
    "我的幸福婚約 第二季",
    "超超超超超喜歡你的100個女朋友 第2季",
    "新石紀 第四季",
    "異修羅 第2季",
    "天久鷹央的推理病歷表",
    "灰色：幻影扳機",
    "Bang Dream!Ave Mujica",
    "MOMENTARY LILY 剎那之花",
    "我和班上最討厭的女生結婚了",
    "一桿青空",
    "雖然是公會的櫃檯小姐，但因為不想加班所以打算獨自討伐迷宮頭目",
    "群花綻放、彷如修羅",
    "青春特調蜂蜜檸檬蘇打",
    "Unnamed Memory 無名記憶 Act.2",
    "在沖繩喜歡上的女孩子方言講太多太棘手了",
    "黑岩目高不把我的可愛放在眼裡",
    "歡迎來到日本，妖精小姐",
    "我與尼特女忍者的莫名同居生活",
    "這公司有我喜歡的人",
    "終究、還是會戀愛",
    "全修",
    "版本日常"
  ]},
  {name:"2024 10月", items:[
    "從零開始的異世界生活 第三季",
    "平凡職業造就世界最強 第三季（跨）",
    "地下城尋求邂逅",
    "香格里拉 第二季",
    "成為名留歷史的壞女人吧",
    "當不成魔法師的女孩",
    "結緣甘神神社（跨）",
    "精靈幻想記 第二季",
    "七大罪 啟示錄四騎士 第二季",
    "魔法光源股份有限公司",
    "常軌脫離",
    "Love Live! Superstar!! 第3季",
    "村井之戀",
    "聽說你們要結婚",
    "GOD.app第二季（神明選拔）",
    "青春之箱（跨）",
    "妻子變成小學生",
    "膽大黨"
  ]},
  {name:"2024 7月", items:[
    "我推的孩子",
    "不時輕聲地以俄語遮羞的鄰座艾莉同學",
    "敗北女角太多了",
    "小市民系列",
    "化成菜葉化成花",
    "義妹生活",
    "2.5次元的誘惑",
    "身為VTuber的我因為忘記關台而成了傳說",
    "模擬後宮體驗",
    "雙生戀情密不可分",
    "曾經、魔法少女和邪惡相互為敵。",
    "女神咖啡廳 第2季",
    "異世界失格",
    "地下城中的人",
    "少女如草花般綻放",
    "深夜中的一拳",
    "杖與劍的魔劍譚",
    "鹿乃子乃子乃子虎式單單"
  ]},
  {name:"2024 4月", items:[
    "轉生史萊姆第三季",
    "鬼滅之刃柱訓練",
    "魔法科高校的劣等生第三季",
    "為美好世界獻上祝福第三季",
    "無職轉生第二季下半",
    "蔚藍檔案",
    "神明渴求著遊戲",
    "聲優廣播的幕前幕後",
    "搖曳露營第三季",
    "我的英雄學院第七季",
    "魔王學院的不適任著第二季下半",
    "身為魔王的我娶了奴隸精靈為妻",
    "夜晚的水母不會游泳",
    "老夫老妻重返未來",
    "恰如細雨般的戀歌",
    "花野井同學與戀愛病",
    "單人房、日照一般、附天使",
    "怪獸8號"
  ]},
  {name:"2024 1月", items:[
    "歡迎來到實力至上主義教室第三季",
    "肌肉魔法使第二季",
    "我內心的糟糕念頭第二季",
    "公主殿下，拷問的時間到了",
    "異修羅",
    "愚蠢天使與惡魔共舞",
    "反派千金等級99",
    "輪迴第七次的惡役令孃",
    "弱角友棋同學第二季",
    "夢想成為魔法少女",
    "指尖相處 戀戀不捨",
    "北海道辣妹金古錐",
    "治癒魔法的錯誤使用法",
    "秒殺外掛太強了",
    "婚戒物語",
    "魔都精兵的奴隸",
    "迷宮飯（跨）",
    "月光下的異世界之旅（跨）",
    "我獨自升級",
    "異世界溫泉"
  ]},
  {name:"2023 10月", items:[
    "進擊的巨人 完結後篇",
    "賽馬娘 第三季",
    "我想成為影之強者 第二季",
    "盾之勇者 第三季",
    "新石季 第二季",
    "屍體如山的死亡遊戲 第二季",
    "七大罪 啟示錄",
    "轉生史萊姆 外傳",
    "間諜家家酒 第二季",
    "藥師少女的獨語",
    "葬送的芙莉蓮",
    "位於戀愛光譜極端的我們",
    "超超超超超喜歡你的100個女朋友",
    "家裡蹲吸血姬的鬱悶",
    "凹凸魔女的親子日常",
    "聖劍學院的魔劍使",
    "16bit 的感動 ANOTHER LAYER"
  ]},
  {name:"2023 7月", items:[
    "無職轉生第二季",
    "咒術第二季",
    "堀與宮村",
    "政宗君的復仇第二季",
    "我喜歡的女孩忘記帶眼鏡",
    "七魔劍支配天下",
    "其實我乃最強",
    "謊言遊戲",
    "出租女友第三季",
    "死神少爺與黑女僕第二季",
    "夢懷美夢的少年是現實主義者",
    "公司的小小前輩",
    "成為悲劇元兇的最強異端，最後頭目女王為了人民犧牲奉獻",
    "黑暗集會",
    "間諜教室 第二季",
    "妙廟美少女",
    "五等分的花架",
    "殭屍100",
    "Fate",
    "我的幸福婚約"
  ]},
  {name:"2023 4月", items:[
    "鬼滅之刃",
    "新石紀",
    "熊熊勇闖異世界",
    "賽馬娘",
    "總之就是很可愛",
    "為這個世界獻上爆炎",
    "肌肉魔法使",
    "我推的孩子",
    "勇者死了",
    "第二次被異世界召喚",
    "在異世界得到超強能力的我，到現實這樣無敵",
    "轉生貴族的異世界冒險錄",
    "我內心的可怕念頭",
    "和山田君談場LV999的戀愛",
    "女神咖啡廳",
    "鄰人似銀河",
    "百合是我的工作"
  ]},
  {name:"2023 1月", items:[
    "怕痛的我把防禦力點滿",
    "不要欺負我 長靜同學",
    "魔王學員的不適認者",
    "地錯",
    "總神眷顧",
    "虛構推理",
    "間諜教室",
    "擁有超常技能的異世界流浪美食家",
    "久保同學不放過我",
    "不當歐尼講",
    "冰屬性男子與無表情女王",
    "傲嬌反派千金立傑洛特",
    "為了養老金去異世界存八萬金",
    "關於我在無意間被隔壁的天使變成廢材這件事",
    "最強陰陽師異世界轉生記"
  ]}
];

const RATING_TIERS = [
  {label:'⭐️⭐️⭐️⭐️⭐️⭐️ (神作)',value:6},
  {label:'⭐️⭐️⭐️⭐️⭐️ (必看)',value:5},
  {label:'⭐️⭐️⭐️⭐️ (推薦)',value:4},
  {label:'⭐️⭐️⭐️ (普通)',value:3},
  {label:'⭐️⭐️ (微妙)',value:2},
  {label:'⭐️ (雷作)',value:1},
  {label:'其他 (未評價)',value:-1}, 
  {label:'放棄 (棄番)',value:0}
];

const normalize = (str) => str.replace(/[\s\u3000]/g, '').replace(/[（(].*?[)）]/g, '').replace(/[*^_^]/g, '').toLowerCase();

// --- 初始資料產生器 (含自動分類邏輯) ---
const generateInitialData = () => {
  const history = [], seasonal = [], toWatch = [];
  const historyMap = new Set();

  // 1. 處理評分紀錄
  RATED_SOURCE.forEach(tier => tier.items.forEach(name => { 
    const cleanName = name.replace(/\(.*\)|（.*）|\*|^_^/g, '').trim();
    const normName = normalize(cleanName);
    
    if (!historyMap.has(normName)) {
      history.push({
          id:`h-${Math.random().toString(36).substr(2,9)}`,
          name: cleanName,
          rating: tier.r,
          note: name.includes('需補') ? '需補前作' : '',
          date: new Date().toISOString().split('T')[0],
          isCrossSeason: false
      });
      historyMap.add(normName);
    }
  }));

  // 2. 處理季節列表
  SEASONAL_SOURCE.forEach((s, i) => {
    const items = s.items.map((n, j) => {
      const isCross = n.includes('（跨）') || n.includes('(跨)');
      const clean = n.replace(/\(.*\)|（.*）|\*|^_^/g, '').trim();
      return {
          id:`s-${i}-${j}-${Math.random().toString(36).substr(2,5)}`,
          name:clean,
          note: n !== clean ? n.replace(clean, '').replace(/[()（）]/g,'').trim() : '',
          isCrossSeason: isCross
      };
    });
    seasonal.push({id:`folder-${i}`,name:s.name,items});

    if (s.name === "2025 10月") {
       items.forEach(item => {
         toWatch.push({
            id: `tw-${Math.random().toString(36).substr(2,9)}`,
            name: item.name,
            note: item.note,
            isCrossSeason: item.isCrossSeason
         });
       });
    } else {
       items.forEach(item => {
          const normName = normalize(item.name);
          if (!historyMap.has(normName)) {
             history.push({
                id:`h-auto-${Math.random().toString(36).substr(2,9)}`,
                name: item.name,
                rating: -1, // 未評價
                note: item.note,
                date: new Date().toISOString().split('T')[0],
                isCrossSeason: item.isCrossSeason
             });
             historyMap.add(normName);
          }
       });
    }
  });

  return {toWatch, seasonal, history, highlightId: null, lastUpdated: Date.now()};
};

// Accept native JSON and the Firestore REST document backup.
function decodeBackupValue(v) {
  if ('nullValue' in v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decodeBackupValue);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k,x])=>[k,decodeBackupValue(x)]));
  throw new Error('不支援的備份欄位格式');
}
function validateBackup(raw) {
  const d = raw.fields ? Object.fromEntries(Object.entries(raw.fields).map(([k,v])=>[k,decodeBackupValue(v)])) : raw.data || raw;
  const item = i => i && typeof i.id === 'string' && typeof i.name === 'string' && (i.note == null || typeof i.note === 'string');
  if (!Array.isArray(d.toWatch) || !d.toWatch.every(item) || !Array.isArray(d.history) || !d.history.every(i=>item(i)&&RATING_TIERS.some(t=>t.value===i.rating)) || !Array.isArray(d.seasonal) || !d.seasonal.every(f=>item(f)&&Array.isArray(f.items)&&f.items.every(item))) throw new Error('備份資料格式不正確');
  return {toWatch:d.toWatch, history:d.history, seasonal:d.seasonal, highlightId:d.highlightId || null, lastUpdated:Number(d.lastUpdated)||0};
}
const sameData = (a,b) => {
  const canonical = x => Array.isArray(x) ? x.map(canonical) : x && typeof x==='object' ? Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])) : x;
  return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
};
export default function App() {
  const [activeTab, setActiveTab] = useState('towatch');
  const [dark, setDark] = useState(() => localStorage.getItem('anime_theme') === 'dark');
  const [showTop, setShowTop] = useState(false);
  useEffect(() => { localStorage.setItem('anime_theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
  // --- 安全讀取資料 ---
  const [data, setDataState] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed.toWatch) || !Array.isArray(parsed.seasonal) || !Array.isArray(parsed.history)) {
          console.warn("本地資料結構損壞，重置為預設值");
          return generateInitialData();
        }
        return parsed;
      }
    } catch (e) {
      console.error("資料讀取失敗，重置為預設值", e);
    }
    return generateInitialData();
  });
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Modals
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [rateModal, setRateModal] = useState({ isOpen: false, item: null, source: null });
  const [resetConfirm, setResetConfirm] = useState(false);

  const [settings, setSettings] = useState(false);
  const [sync, setSync] = useState('本地模式');
  const [lastSync, setLastSync] = useState(null);
  const [syncError, setSyncError] = useState('');
  const [restore, setRestore] = useState(null);
  const [resetText, setResetText] = useState('');
  const [busy, setBusy] = useState(false);
  const baseline = useRef(null);
  const ready = useRef(false);
  const saving = useRef(false);
  const current = useRef(data);
  const account = useRef(null);
  const [conflict, setConflict] = useState(null);

  // Cloud is authoritative. Never automatically upload guest or legacy local data.
  useEffect(() => {
    let unsubscribeData = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, u => {
      unsubscribeData();
      account.current = u?.uid || null;
      ready.current = false;
      baseline.current = null;
      setUser(u);
      setLoading(false);
      setLastSync(null);
      setSyncError('');
      setConflict(null);
      setRestore(null);
      setEditingItem(null);
      setDeletingItem(null);
      setRateModal({isOpen:false,item:null});
      setResetConfirm(false);
      if (!u) {
        let guest;
        try { guest = validateBackup(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || 'null') || generateInitialData()); }
        catch { guest = generateInitialData(); }
        current.current = guest; setDataState(guest); setSync('本地模式');
        return;
      }
      const uid = u.uid;
      setSync('讀取雲端中');
      setLoading(true);
      unsubscribeData = onSnapshot(doc(db,'users',uid,COLLECTION_NAME,'main'), {includeMetadataChanges:true}, snap => {
        if (account.current !== uid || snap.metadata.hasPendingWrites) return;
        if (snap.metadata.fromCache) {
          if (!ready.current) setSync('等待雲端確認');
          return;
        }
        try {
          if (!snap.exists()) {
            ready.current = false; setSync('雲端尚無資料'); setLoading(false);
            setSyncError('此帳號沒有雲端紀錄。為避免誤寫，不會自動建立；請確認登入帳號。');
            return;
          }
          const raw = snap.data();
          const cloud = validateBackup(raw);
          baseline.current = raw;
          ready.current = true;
          current.current = cloud; setDataState(cloud);
          setLastSync(Date.now()); setSync('已同步'); setSyncError('');
          setLoading(false);
        } catch(e) {
          ready.current = false; setLoading(false); setSync('同步失敗'); setSyncError(e.message);
        }
      }, e => { ready.current=false; setLoading(false); setSync('同步失敗'); setSyncError(e.message); });
    });
    getRedirectResult(auth).catch(e=>setAuthError(e.code || e.message));
    return () => { unsubscribeData(); unsubscribeAuth(); };
  }, []);

  const updateData = async (updater) => {
    if (saving.current) { window.alert('正在儲存，請稍後再操作'); return false; }
    if (user && (!ready.current || !baseline.current || account.current !== user.uid)) {
      window.alert('尚未確認雲端資料，禁止寫入以保護紀錄'); return false;
    }
    let next;
    try {
      const copy = JSON.parse(JSON.stringify(current.current));
      next = validateBackup(typeof updater === 'function' ? updater(copy) : updater);
      next.lastUpdated = Date.now();
    } catch(e) { window.alert(e.message); return false; }
    if (!user) {
      current.current=next; setDataState(next);
      try { localStorage.setItem(LOCAL_STORAGE_KEY,JSON.stringify(next)); }
      catch(e) { setSyncError('本地儲存失敗：'+e.message); }
      return true;
    }
    const uid=user.uid, expected=baseline.current;
    saving.current=true; setBusy(true); setSync('儲存中');
    try {
      await runTransaction(db, async tx => {
        const ref=doc(db,'users',uid,COLLECTION_NAME,'main');
        const snap=await tx.get(ref);
        if (account.current!==uid || !snap.exists() || !sameData(snap.data(),expected)) throw new Error('SYNC_CONFLICT');
        tx.set(ref,{...expected,...next});
      });
      if (account.current===uid) {
        setLastSync(Date.now()); setSync('已同步'); setSyncError('');
      }
      return true;
    } catch(e) {
      if(account.current===uid) {
        setConflict(next); setSync('未儲存'); setSyncError(e.message==='SYNC_CONFLICT'?'雲端資料已變更，已阻止覆蓋。可下載未儲存版本，再重新操作。':'儲存失敗：'+e.message);
      }
      return false;
    } finally { saving.current=false; setBusy(false); }
  };

  const downloadBackup = (value=current.current) => {
    const blob=new Blob([JSON.stringify(value,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='anime_backup_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  const readBackup = async e => {
    const file=e.target.files?.[0]; e.target.value='';
    if (!file) return;
    try { setRestore(validateBackup(JSON.parse(await file.text()))); }
    catch(err) { window.alert('無法讀取備份：'+err.message); }
  };

  // --- Auth Actions ---
  const login = async () => {
    const provider = new GoogleAuthProvider();
    setAuthError(null);
    setIsProcessing(true);
    try {
      await signInWithPopup(auth, provider);
      setIsProcessing(false);
    } catch (error) {
      if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
        try { await signInWithRedirect(auth, provider); } catch(e) { setAuthError(e.code || e.message); setIsProcessing(false); }
      } else {
        setAuthError(error.code || error.message);
        setIsProcessing(false);
      }
    }
  };
  


  // --- Data Actions ---

  
  const requestDelete = (type, id, name, folderId) => setDeletingItem({ type, id, name, folderId });
  
  const confirmDelete = () => {
    if (!deletingItem || !data) return;
    const { type, id, folderId } = deletingItem;
    updateData(prev => {
        const newData = { ...prev };
        if (type === 'towatch') newData.toWatch = newData.toWatch.filter(i => i.id !== id);
        else if (type === 'history') newData.history = newData.history.filter(i => i.id !== id);
        else if (type === 'seasonal') {
          const fIdx = newData.seasonal.findIndex(f => f.id === folderId);
          if (fIdx > -1) newData.seasonal[fIdx].items = newData.seasonal[fIdx].items.filter(i => i.id !== id);
        }
        else if (type === 'folder') {
          newData.seasonal = newData.seasonal.filter(f => f.id !== id);
        }
        return newData;
    });
    setDeletingItem(null);
  };

  const saveEdit = (item) => {
    const { type, listId, folderId } = editingItem;
    updateData(prev => {
        const newData = { ...prev };
        if (type === 'towatch') newData.toWatch = newData.toWatch.map(i => i.id === listId ? { ...i, ...item } : i);
        else if (type === 'history') newData.history = newData.history.map(i => i.id === listId ? { ...i, ...item } : i);
        else if (type === 'seasonal') {
          const fIdx = newData.seasonal.findIndex(f => f.id === folderId);
          if (fIdx > -1) newData.seasonal[fIdx].items = newData.seasonal[fIdx].items.map(i => i.id === listId ? { ...i, ...item } : i);
        }
        else if (type === 'folder') {
          newData.seasonal = newData.seasonal.map(f => f.id === listId ? { ...f, name: item.name } : f);
        }
        return newData;
    });
    setEditingItem(null);
  };

  const confirmRate = (rating, note) => {
    const { item, source } = rateModal;
    const normName = normalize(item.name);
    
    updateData(prev => {
        const newData = { ...prev };
        newData.history = [{...item, id:`h-${Date.now()}`, rating, note, date:new Date().toISOString().split('T')[0]}, ...newData.history];
        if (source === 'towatch') newData.toWatch = newData.toWatch.filter(i => i.id !== item.id);
        else if (source === 'seasonal') newData.toWatch = newData.toWatch.filter(i => normalize(i.name) !== normName);
        return newData;
    });
    
    setRateModal({ isOpen: false, item: null });
  };

  const performReset = async () => {
    if(resetText==='重置' && await updateData(generateInitialData())) {setResetConfirm(false);setResetText('');}
  };

  // --- Render ---
  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">載入中...</div>;
  if (!user && !data) return (
    <LoginScreen login={login} error={authError} processing={isProcessing} />
  );

  return (
    <div className={`anime-app min-h-screen bg-[#f9fafb] text-gray-800 w-full ${dark ? 'anime-dark' : ''}`} style={{paddingBottom:'calc(6rem + env(safe-area-inset-bottom))'}}>
      <style>{`
        .anime-dark {color-scheme:dark; background:#111827; color:#e5e7eb;}
        .anime-dark nav {background:#312e81;}
        .anime-dark [class*="bg-white"], .anime-dark [class*="bg-gray-50"], .anime-dark [class*="bg-gray-100"], .anime-dark [class*="bg-indigo-50"], .anime-dark [class*="bg-blue-50"], .anime-dark [class*="bg-red-50"] {background-color:#1f2937;}
        .anime-dark [class*="bg-yellow-"] {background-color:#493b16;}
        .anime-dark [class*="text-gray-"], .anime-dark [class*="text-indigo-"], .anime-dark [class*="text-blue-"] {color:#d1d5db;}
        .anime-dark [class*="border-gray-"], .anime-dark [class*="border-indigo-100"], .anime-dark .border {border-color:#475569;}
        .anime-dark input, .anime-dark textarea, .anime-dark select {background-color:#1f2937;color:#f3f4f6;}
        .anime-dark .anime-watched {background-color:#173b32; border-color:#39745b; color:#e2f5eb;}
        .anime-dark .anime-watched [class*="text-gray-"], .anime-dark .anime-watched a {color:#d1e7dc;}
        .anime-dark .anime-watched .text-green-600 {color:#4ade80;}
        .anime-dark .anime-watched [class*="text-red-"] {color:#fca5a5;}
        .anime-dark nav button[aria-current="page"] {background:#111827;color:#c7d2fe;}
        .anime-app main .sticky {top:calc(96px + env(safe-area-inset-top));}
      `}</style>
      <nav className="bg-indigo-600 text-white shadow-md sticky top-0 z-50 pt-[env(safe-area-inset-top)]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex justify-between items-center h-14">
            <h1 className="font-bold flex items-center gap-2"><Icons.PlayCircle className="w-5 h-5"/> 動漫追番</h1>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={dark?'切換淺色模式':'切換深色模式'} aria-pressed={dark} onClick={()=>setDark(v=>!v)} className="p-1 rounded bg-white/10">{dark?'☀️':'🌙'}</button>
              {user ? (
                 <>
                  {user.photoURL && <img src={user.photoURL} alt="User" className="w-7 h-7 rounded-full border border-white/30" />}
                  <button onClick={()=>signOut(auth)} className="text-xs bg-white/10 hover:bg-white/20 px-2 py-1 rounded">登出</button>
                 </>
              ) : (
                <button onClick={login} disabled={isProcessing} className="text-xs bg-white text-indigo-600 font-bold px-3 py-1 rounded">{isProcessing?'登入中…':'登入同步'}</button>
              )}
              <button onClick={()=>setSettings(true)} aria-label="設定" className="text-lg bg-indigo-800 px-2 py-1 rounded">⚙</button>
            </div>
          </div>
          <div className="flex space-x-1 pb-0 overflow-x-auto hide-scrollbar">
            {[{id:'towatch', label:'待看清單', icon:Icons.List}, {id:'seasonal', label:'各季新番', icon:Icons.Folder}, {id:'history', label:'觀看紀錄', icon:Icons.Clock}, {id:'news', label:'新番資訊', icon:Icons.PlayCircle}].map(tab => (
              <button key={tab.id} aria-current={activeTab===tab.id ? "page" : undefined} onClick={()=>{setActiveTab(tab.id);window.scrollTo(0,0)}} className={`flex-1 flex items-center justify-center gap-1 py-2.5 rounded-t-lg text-xs font-medium transition-colors ${activeTab===tab.id ? 'bg-[#f9fafb] text-indigo-600' : 'text-indigo-100 hover:bg-white/10'}`}>
                <tab.icon className="w-4 h-4"/> {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-3">
        {authError && <div role="alert" className="bg-red-50 text-red-600 p-3 rounded mb-2 break-words">登入失敗：{authError}{authError.includes('unauthorized-domain')?'（請在 Firebase Authentication 授權此網站網域）':''}<button onClick={()=>setAuthError(null)} className="ml-2 underline">關閉</button></div>}
        {syncError && <div role="alert" className="bg-red-50 text-red-600 p-3 rounded mb-2 break-words">{syncError}</div>}
        {conflict && <div className="p-3 bg-yellow-100 rounded mb-2">有未儲存的修改。<button className="underline ml-2" onClick={()=>downloadBackup(conflict)}>下載未儲存版本</button><button className="underline ml-2" onClick={()=>setConflict(null)}>關閉</button></div>}
        {activeTab === 'towatch' && <ToWatchView list={data?.toWatch || []} highlightId={data?.highlightId} onUpdate={updateData} onDelete={(id, name)=>requestDelete('towatch', id, name)} onEdit={(item)=>setEditingItem({type:'towatch', listId:item.id, item})} onRate={(item)=>setRateModal({isOpen:true, item, source:'towatch'})} />}
        
        {activeTab === 'seasonal' && <SeasonalView data={data?.seasonal || []} history={data?.history || []} onUpdate={updateData} onImport={(items)=>updateData(prev=>({...prev, toWatch:[...prev.toWatch, ...items]}))} 
            onDelete={(id, name, fid) => requestDelete(fid ? 'seasonal' : 'folder', id, name, fid)} 
            onEdit={(item, fid) => setEditingItem({ type: fid ? 'seasonal' : 'folder', listId: item.id, item, folderId: fid })} 
            onRate={(item)=>setRateModal({isOpen:true, item, source:'seasonal'})} />}
        
        {activeTab === 'news' && <NewAnimeView data={data} onUpdate={updateData} dark={dark} busy={busy}/>}
        {activeTab === 'history' && <HistoryView list={data?.history || []} onUpdate={updateData} onDelete={(id, name)=>requestDelete('history', id, name)} onEdit={(item)=>setEditingItem({type:'history', listId:item.id, item})} />}
      </main>

      <div className="fixed bottom-2 left-0 right-0 text-center pointer-events-none pb-[env(safe-area-inset-bottom)]">
        {/* Version 3.1 */}
        <span className="text-[10px] text-gray-400 bg-white/80 px-2 py-0.5 rounded-full shadow-sm backdrop-blur">v3.2 ● {sync}</span>
      </div>

      {showTop && <button type="button" aria-label="回到頂端" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="fixed right-4 z-40 bg-indigo-600 text-white rounded-full shadow-lg w-12 h-12 text-2xl" style={{bottom:'calc(2rem + env(safe-area-inset-bottom))'}}>↑</button>}
      {settings && !restore && !resetConfirm && <Modal title="設定" onClose={()=>setSettings(false)}>
        <div className="space-y-3">
          <div className="text-sm">狀態：{sync}<br/>最後確認同步：{lastSync ? new Date(lastSync).toLocaleString('zh-TW') : '尚未確認'}</div>
          <button className="w-full border rounded p-3" onClick={()=>setDark(v=>!v)}>{dark?'切換淺色模式':'切換深色模式'}</button>
          <button className="w-full bg-indigo-600 text-white rounded p-3" disabled={busy || (user && !ready.current)} onClick={()=>downloadBackup()}>匯出 JSON 備份</button>
          <label className="block border rounded p-3 text-center">匯入 JSON 備份<input type="file" accept=".json,application/json" className="block w-full mt-2 text-sm" disabled={busy || (user && !ready.current)} onChange={readBackup}/></label>
          <p className="text-xs text-gray-500">還原會取代整份清單，請先下載目前備份。預覽版登入後使用同一雲端資料，請勿用正式帳號測試寫入。</p>
          <button className="w-full border text-red-600 rounded p-3" disabled={busy || (user && !ready.current)} onClick={()=>{setResetText('');setResetConfirm(true)}}>重置資料</button>
        </div>
      </Modal>}
      {restore && <Modal title="確認還原備份" onClose={()=>setRestore(null)}>
        <div className="space-y-3"><p>將取代目前全部資料：待看 {restore.toWatch.length} 部、季度 {restore.seasonal.length} 個、觀看紀錄 {restore.history.length} 部。</p>
        <button className="w-full border rounded p-2" onClick={()=>downloadBackup()}>先下載目前資料</button>
        <button className="w-full bg-red-600 text-white rounded p-2" disabled={busy} onClick={async()=>{if(window.confirm('確定取代全部紀錄？') && await updateData(restore)) setRestore(null)}}>確認還原</button></div>
      </Modal>}
      {editingItem && <Modal title="編輯" onClose={()=>setEditingItem(null)}>
          <EditForm initialData={editingItem.item} onSave={saveEdit} onClose={()=>setEditingItem(null)} isFolder={editingItem.type === 'folder'} isHistory={editingItem.type === 'history'} />
      </Modal>}
      
      {deletingItem && <Modal title="刪除確認" onClose={()=>setDeletingItem(null)}><div className="text-center p-4"><p className="mb-4">確定刪除「{deletingItem.name}」？</p><div className="flex gap-2"><button onClick={()=>setDeletingItem(null)} className="flex-1 py-2 bg-gray-100 rounded">取消</button><button onClick={confirmDelete} className="flex-1 py-2 bg-red-600 text-white rounded">刪除</button></div></div></Modal>}
      {rateModal.isOpen && <Modal title={`完食評分：${rateModal.item.name}`} onClose={()=>setRateModal({isOpen:false})}><RateForm item={rateModal.item} onConfirm={confirmRate} onCancel={()=>setRateModal({isOpen:false})} /></Modal>}
      {resetConfirm && <Modal title="重置確認" onClose={()=>setResetConfirm(false)}><div className="text-center p-4"><p className="mb-4 text-red-600 font-bold">警告：這會刪除目前紀錄，並還原成您剛剛提供的完整清單。</p><input className="border rounded p-2 w-full mb-3" placeholder="輸入重置以確認" value={resetText} onChange={e=>setResetText(e.target.value)}/><div className="flex gap-2"><button onClick={()=>setResetConfirm(false)} className="flex-1 py-2 bg-gray-100 rounded">取消</button><button disabled={resetText!=='重置' || busy} onClick={performReset} className="flex-1 py-2 bg-red-600 text-white rounded disabled:opacity-40">確認還原</button></div></div></Modal>}
    </div>
  );
}

// --- Login Screen ---
function LoginScreen({ login, error, processing }) {
  return (
    <div className="flex flex-col h-screen items-center justify-center p-6 bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
      <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-lg border border-white/20 text-center w-full max-w-sm shadow-xl">
        <Icons.PlayCircle className="w-16 h-16 mx-auto mb-4 text-white/80" />
        <h1 className="text-2xl font-bold mb-2">追番君 Sync</h1>
        <p className="text-white/60 mb-8 text-sm">登入以同步您的追番進度</p>
        {error && <div className="bg-red-500/20 p-3 rounded text-xs text-red-100 mb-4 text-left break-words">{error}</div>}
        <button onClick={login} disabled={processing} className="w-full bg-white text-indigo-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
          {processing ? '處理中...' : '使用 Google 登入'}
        </button>
      </div>
    </div>
  );
}

// --- Views & Components ---

function ToWatchView({ list, highlightId, onUpdate, onDelete, onEdit, onRate }) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [isCross, setIsCross] = useState(false);
  const [gachaResult, setGachaResult] = useState(null);
  
  const add = (e) => {
    e.preventDefault();
    if(!name.trim()) return;
    onUpdate(p => ({...p, toWatch:[{id:Date.now().toString(), name, note, isCrossSeason:isCross}, ...p.toWatch]}));
    setName(''); setNote(''); setIsCross(false);
  };
  
  const gacha = () => { 
      if(!list.length) return alert("清單是空的！"); 
      const winner = list[Math.floor(Math.random()*list.length)];
      setGachaResult(winner); 
      onUpdate(prev => ({ ...prev, highlightId: winner.id }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl shadow-sm border space-y-3">
        <h3 className="font-bold text-indigo-600 flex items-center gap-2"><Icons.Plus className="w-5 h-5"/> 新增待看</h3>
        <input className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-100" placeholder="動漫名稱" value={name} onChange={e=>setName(e.target.value)} />
        <div className="flex gap-2">
          <input className="flex-1 border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-100" placeholder="備註 (選填)" value={note} onChange={e=>setNote(e.target.value)} />
          <label className="flex items-center gap-1 bg-gray-50 px-3 rounded-lg border cursor-pointer select-none">
            <input type="checkbox" checked={isCross} onChange={e=>setIsCross(e.target.checked)} className="w-4 h-4 text-indigo-600" />
            <span className="text-sm text-gray-600">跨季</span>
          </label>
        </div>
        <button onClick={add} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-md transition-all active:scale-95">加入清單</button>
      </div>

      <div className="flex justify-end">
         <button onClick={gacha} className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white px-5 py-2 rounded-full shadow-lg flex items-center gap-2 font-bold transform transition active:scale-95">
           <Icons.Dice5 className="w-5 h-5"/> 隨機抽選
         </button>
      </div>

      <div className="space-y-3">
        {list.length === 0 && <div className="text-center text-gray-400 py-10">目前沒有待看項目</div>}
        {list.map(i => (
        <div 
            key={i.id} 
            className={`${highlightId === i.id ? 'bg-yellow-100 ring-2 ring-yellow-400' : 'bg-white'} p-4 rounded-xl border shadow-sm flex gap-4 items-start group transition-colors duration-300`}
        >
          <div className="pt-1"><button onClick={()=>onRate(i)} className="w-6 h-6 border-2 border-gray-300 rounded hover:border-green-500 hover:bg-green-50 transition-colors"></button></div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              {/* 修改：使用 <a> 標籤解決白屏問題 */}
              <a 
                href={`https://www.google.com/search?q=${encodeURIComponent(i.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-bold text-gray-800 cursor-pointer hover:text-indigo-600 leading-tight break-words whitespace-normal block flex-1 no-underline"
              >
                {i.name}
              </a>
              <div className="flex gap-3 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <Icons.Edit3 className="w-5 h-5 text-gray-400 hover:text-indigo-500 cursor-pointer" onClick={()=>onEdit(i)} />
                <Icons.Trash2 className="w-5 h-5 text-gray-400 hover:text-red-500 cursor-pointer" onClick={()=>onDelete(i.id, i.name)} />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              {i.isCrossSeason && <span className="bg-purple-100 text-purple-700 text-[10px] px-1.5 py-0.5 rounded font-bold">跨季</span>}
              <span className="text-sm text-gray-500">{i.note || "無備註"}</span>
            </div>
          </div>
        </div>
      ))}</div>

      {gachaResult && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-[bounce_0.5s_ease-out]">
            <div className="bg-gradient-to-r from-pink-500 to-orange-500 p-6 text-center">
               <div className="mx-auto w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-2 backdrop-blur-md">
                 <Icons.Trophy className="w-7 h-7 text-white" />
               </div>
               <h3 className="text-xl font-bold text-white tracking-wider">抽選優勝</h3>
            </div>
            <div className="p-8 text-center">
              <div className="text-3xl font-bold text-gray-800 mb-8 break-words leading-tight">{gachaResult.name}</div>
              <button onClick={()=>setGachaResult(null)} className="w-full bg-[#1e293b] text-white py-3.5 rounded-xl font-bold text-lg hover:bg-black transition-colors shadow-lg">
                決定就是你了！
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SeasonalView({ data, history, onUpdate, onImport, onDelete, onEdit, onRate }) {
  const [term, setTerm] = useState('');
  const [exp, setExp] = useState({});
  const [batch, setBatch] = useState(false);
  const [sel, setSel] = useState(new Set());
  const [newFolderName, setNewFolderName] = useState('');

  const filtered = useMemo(() => {
    if(!term) return data;
    const t = term.toLowerCase();
    return data.map(f => ({...f, items: f.items.filter(i => i.name.toLowerCase().includes(t))})).filter(f => f.items.length > 0);
  }, [data, term]);

  const groupedData = useMemo(() => {
    const groups = {};
    filtered.forEach(f => {
        const year = f.name.match(/^(\d{4})/) ? f.name.match(/^(\d{4})/)[1] + "年" : "其他";
        if (!groups[year]) groups[year] = [];
        groups[year].push(f);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);
  
  const isWatched = (n) => history.some(h => h.name.replace(/\s/g,'') === n.replace(/\s/g,''));
  const toggleSel = (id) => { const s = new Set(sel); if(s.has(id)) s.delete(id); else s.add(id); setSel(s); };
  
  const toggleSelectAll = () => {
    const visibleIds = filtered.flatMap(f => f.items.map(i => i.id));
    if (visibleIds.every(id => sel.has(id))) setSel(new Set());
    else setSel(new Set(visibleIds));
  };

  const delSel = () => { if(window.confirm(`刪除 ${sel.size} 項?`)) { onUpdate(prev => ({...prev, seasonal: (prev.seasonal||[]).map(f => ({...f, items: f.items.filter(i => !sel.has(i.id))}))})); setSel(new Set()); setBatch(false); } };
  const add = (fid, name, note, isCross) => onUpdate(prev => ({...prev, seasonal: (prev.seasonal||[]).map(f => f.id===fid ? {...f, items:[{id:Date.now().toString(), name, note, isCrossSeason:isCross}, ...f.items]} : f)}));
  
  const createFolder = () => { if(!newFolderName.trim()) return; onUpdate(prev => ({...prev, seasonal: [{id:`folder-${Date.now()}`, name:newFolderName, items:[]} ,...(prev.seasonal||[])]})); setNewFolderName(''); };

  return (
    <div className="space-y-4">
      <div className="bg-white p-2 rounded-lg border flex gap-2 items-center sticky top-14 z-10 shadow-sm">
        {batch ? (
          <div className="flex justify-between w-full items-center px-1">
             <div className="flex items-center gap-2">
                <button onClick={toggleSelectAll} className="text-xs bg-gray-100 px-2 py-1 rounded border hover:bg-gray-200">
                    {filtered.flatMap(f => f.items).length > 0 && filtered.flatMap(f => f.items).every(i => sel.has(i.id)) ? '取消全選' : '全選'}
                </button>
                <span className="text-sm text-gray-500">已選 {sel.size}</span>
             </div>
             <div className="flex gap-2">
               <button onClick={delSel} className="text-red-500 text-sm font-bold bg-red-50 px-3 py-1 rounded" disabled={!sel.size}>刪除</button>
               <button onClick={()=>{setBatch(false);setSel(new Set())}} className="text-gray-500 text-sm px-2">取消</button>
             </div>
          </div>
        ) : (
          <><Icons.Search className="text-gray-400 w-4 h-4"/><input placeholder="搜尋..." className="flex-1 outline-none text-sm" value={term} onChange={e=>setTerm(e.target.value)} /><button onClick={()=>setBatch(true)} className="p-1.5 bg-gray-100 rounded hover:bg-gray-200 text-gray-600"><Icons.ListChecks className="w-4 h-4"/></button></>
        )}
      </div>

      {!batch && !term && (
        <div className="bg-white p-3 rounded-lg border flex gap-2 shadow-sm">
          <div className="flex items-center text-indigo-500 pl-1"><Icons.FolderPlus className="w-5 h-5"/></div>
          <input className="flex-1 border-none outline-none text-sm" placeholder="新增季節資料夾" value={newFolderName} onChange={e=>setNewFolderName(e.target.value)} />
          <button onClick={createFolder} className="bg-indigo-600 text-white text-sm px-4 py-1.5 rounded font-bold">新增</button>
        </div>
      )}

      <div className="space-y-8 pb-10">
        {groupedData.map(([year, folders]) => (
            <div key={year}>
                <h3 className="font-bold text-indigo-800 border-b-2 border-indigo-100 mb-4 pb-2 text-xl mt-4">
                    {year}
                </h3>
                <div className="space-y-3">
                    {folders.map(f => {
                        const open = term || batch || exp[f.id];
                        const watched = f.items.filter(i=>isWatched(i.name)).length;
                        const sorted = [...f.items].sort((a,b) => (isWatched(a.name)===isWatched(b.name)?0:isWatched(a.name)?1:-1));
                        return (
                        <div key={f.id} className="bg-white rounded-lg border overflow-hidden shadow-sm transition-all">
                            <div onClick={()=>!term&&!batch&&setExp(p=>({...p,[f.id]:!p[f.id]}))} className="flex justify-between p-4 bg-white border-b border-gray-100 text-sm font-bold cursor-pointer hover:bg-gray-50 items-center">
                            <div className="flex items-center gap-3">
                                <span className={`text-gray-400 transition-transform ${open?'rotate-180':''}`}><Icons.Folder className={`w-5 h-5 ${open?'text-indigo-500':''}`}/></span>
                                <span className="text-lg text-gray-700">{f.name}</span>
                                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-xs">{watched}/{f.items.length}</span>
                            </div>
                            {!term && !batch && (
                                <div className="flex items-center gap-2">
                                    <div className="flex gap-1 mr-2 opacity-50 hover:opacity-100 transition-opacity">
                                        <button onClick={(e)=>{e.stopPropagation();onEdit(f, null)}} className="p-1.5 hover:bg-gray-200 rounded text-gray-500"><Icons.Edit3 className="w-4 h-4"/></button>
                                        <button onClick={(e)=>{e.stopPropagation();onDelete(f.id, f.name, null)}} className="p-1.5 hover:bg-red-100 rounded text-red-400"><Icons.Trash2 className="w-4 h-4"/></button>
                                    </div>
                                    <button onClick={(e)=>{e.stopPropagation();onImport(f.items)}} className="flex items-center gap-1 text-blue-600 bg-blue-50 px-3 py-1.5 rounded text-xs hover:bg-blue-100"><Icons.Save className="w-3 h-3"/> 匯入待看</button>
                                </div>
                            )}
                            </div>
                            
                            {open && <div className="p-4 bg-gray-50/50">
                            {!batch && !term && <AddSeasonalItemForm onAdd={(n, note, c)=>add(f.id,n,note,c)} />}
                            
                            <div className="space-y-2 mt-3">{sorted.map(i => (
                                <div key={i.id} className={`flex gap-3 p-3 rounded-lg border text-sm items-center transition-all ${isWatched(i.name)?'anime-watched bg-green-50/80 border-green-200':'bg-white hover:border-indigo-300'}`}>
                                <div>{batch ? <div onClick={()=>toggleSel(i.id)} className={`w-5 h-5 border rounded flex items-center justify-center cursor-pointer ${sel.has(i.id)?'bg-red-500 border-red-500 text-white':''}`}>{sel.has(i.id)&&<Icons.Check className="w-3 h-3"/>}</div> : (isWatched(i.name)?<Icons.Check className="w-5 h-5 text-green-600"/>:<button onClick={()=>onRate(i)} className="w-5 h-5 border-2 rounded hover:border-green-500 transition-colors"></button>)}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center">
                                        {/* 修改：使用 <a> 標籤，並處理 batch 模式 */}
                                        {batch ? (
                                            <span className={`font-medium cursor-pointer break-words whitespace-normal ${isWatched(i.name)?'text-gray-500 line-through':''}`}>{i.name}</span>
                                        ) : (
                                            <a 
                                                href={`https://www.google.com/search?q=${encodeURIComponent(i.name)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`font-medium cursor-pointer break-words whitespace-normal block flex-1 no-underline ${isWatched(i.name)?'text-gray-500 line-through':'text-gray-800 hover:text-indigo-600'}`}
                                                onClick={(e)=>e.stopPropagation()}
                                            >
                                                {i.name}
                                            </a>
                                        )}
                                        
                                        {!batch&&<div className="flex gap-2 text-gray-400 opacity-60 hover:opacity-100"><Icons.Edit3 className="w-4 h-4 cursor-pointer" onClick={()=>onEdit(i,f.id)} /><Icons.Trash2 className="w-4 h-4 cursor-pointer text-red-300 hover:text-red-500" onClick={()=>onDelete(i.id,i.name,f.id)} /></div>}
                                    </div>
                                    <div className="flex gap-2 mt-0.5 text-xs text-gray-400">
                                        {i.isCrossSeason && <span className="text-purple-600 bg-purple-100 px-1 rounded">跨</span>}
                                        <span className="truncate">{i.note}</span>
                                    </div>
                                </div>
                                </div>
                            ))}</div>
                            </div>}
                        </div>
                        )
                    })}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}

function AddSeasonalItemForm({ onAdd }) {
    const [name, setName] = useState('');
    const [note, setNote] = useState('');
    const [isCross, setIsCross] = useState(false);
    return (
        <form onSubmit={e=>{e.preventDefault();if(name.trim()){onAdd(name,note,isCross);setName('');setNote('');setIsCross(false);}}} className="border-2 border-dashed border-gray-300 rounded-lg p-2 flex flex-col sm:flex-row gap-2 items-center bg-gray-50">
            <input className="flex-1 bg-transparent outline-none border-b sm:border-none p-1 text-sm w-full" placeholder="新番名稱" value={name} onChange={e=>setName(e.target.value)} />
            <input className="flex-1 bg-transparent outline-none border-b sm:border-none p-1 text-sm w-full" placeholder="備註" value={note} onChange={e=>setNote(e.target.value)} />
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer"><input type="checkbox" checked={isCross} onChange={e=>setIsCross(e.target.checked)} /> 跨季</label>
                <button className="bg-[#1e293b] text-white text-xs px-3 py-1.5 rounded font-bold">新增</button>
            </div>
        </form>
    );
}

function HistoryView({ list, onUpdate, onDelete, onEdit }) {
  const [collapsed, setCollapsed] = useState({});
  const [term, setTerm] = useState('');
  const [batch, setBatch] = useState(false);
  const [sel, setSel] = useState(new Set());
  
  const filtered = useMemo(() => term ? list.filter(i => i.name.toLowerCase().includes(term.toLowerCase())) : list, [list, term]);
  const groups = useMemo(() => { const g={}; RATING_TIERS.forEach(t=>g[t.value]=[]); filtered.forEach(i=>{ const r=i.rating??0; if(g[r]) g[r].push(i); }); return g; }, [filtered]);
  
  const toggleSel = (id) => { const s = new Set(sel); if(s.has(id)) s.delete(id); else s.add(id); setSel(s); };
  const toggleSelectAll = () => {
    const visibleIds = filtered.map(i => i.id);
    if (visibleIds.every(id => sel.has(id))) setSel(new Set());
    else setSel(new Set(visibleIds));
  };
  const delSel = () => { if(window.confirm(`刪除 ${sel.size} 項?`)) { onUpdate(prev => ({...prev, history: (prev.history||[]).filter(i => !sel.has(i.id))})); setSel(new Set()); setBatch(false); } };

  return (
    <div className="space-y-4">
       <div className="bg-white p-2 rounded-lg border flex gap-2 items-center sticky top-14 z-10 shadow-sm">
        {batch ? (
          <div className="flex justify-between w-full items-center px-1">
             <div className="flex items-center gap-2">
                <button onClick={toggleSelectAll} className="text-xs bg-gray-100 px-2 py-1 rounded border hover:bg-gray-200">
                    {filtered.length > 0 && filtered.every(i => sel.has(i.id)) ? '取消' : '全選'}
                </button>
                <span className="text-sm text-gray-500">已選 {sel.size}</span>
             </div>
             <div className="flex gap-2">
               <button onClick={delSel} className="text-red-500 text-sm font-bold bg-red-50 px-3 py-1 rounded" disabled={!sel.size}>刪除</button>
               <button onClick={()=>{setBatch(false);setSel(new Set())}} className="text-gray-500 text-sm px-2">取消</button>
             </div>
          </div>
        ) : (
          <><Icons.Search className="text-gray-400 w-4 h-4"/><input placeholder="搜尋紀錄..." className="flex-1 outline-none text-sm" value={term} onChange={e=>setTerm(e.target.value)} /><button onClick={()=>setBatch(true)} className="p-1.5 bg-gray-100 rounded hover:bg-gray-200 text-gray-600"><Icons.ListChecks className="w-4 h-4"/></button></>
        )}
      </div>

      <div className="space-y-6 pb-10">{RATING_TIERS.map(t => {
        const items = groups[t.value]||[]; if(!items.length) return null;
        return (
          <div key={t.value}>
            <h3 className="font-bold text-indigo-800 border-b-2 border-indigo-100 mb-4 pb-2 mt-8"><button type="button" aria-expanded={batch || !!term || !collapsed[t.value]} onClick={()=>setCollapsed(p=>({...p,[t.value]:!p[t.value]}))} className="w-full flex justify-between items-end text-left">
              <span className="text-xl">{t.label}</span>
              <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{items.length} {collapsed[t.value] && !batch && !term ? "▸" : "▾"}</span>
            </button></h3>
            <div className="grid gap-2" hidden={!!collapsed[t.value] && !batch && !term} style={{display:collapsed[t.value] && !batch && !term ? "none" : undefined}}>{items.map(i => (
              <div key={i.id} className="bg-white p-3 rounded-lg border-l-4 border-indigo-500 shadow-sm flex gap-3 hover:shadow-md transition-shadow">
                {batch && <div onClick={()=>toggleSel(i.id)} className={`w-5 h-5 border rounded flex items-center justify-center self-center cursor-pointer ${sel.has(i.id)?'bg-red-500 border-red-500 text-white':''}`}>{sel.has(i.id)&&<Icons.Check className="w-3 h-3"/>}</div>}
                
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        {/* 修改：使用 <a> 標籤，並處理 batch 模式 */}
                        {batch ? (
                            <span className="font-medium cursor-pointer text-gray-800 hover:text-indigo-600 break-words whitespace-normal flex-1 block pr-2">{i.name}</span>
                        ) : (
                            <a 
                                href={`https://www.google.com/search?q=${encodeURIComponent(i.name)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium cursor-pointer text-gray-800 hover:text-indigo-600 break-words whitespace-normal flex-1 block pr-2 no-underline"
                            >
                                {i.name}
                            </a>
                        )}
                        
                        {!batch&& (
                          <div className="flex gap-2 text-gray-400 flex-shrink-0">
                            <Icons.Edit3 className="w-4 h-4 cursor-pointer hover:text-indigo-500" onClick={()=>onEdit(i)} />
                            <Icons.Trash2 className="w-4 h-4 cursor-pointer text-red-300 hover:text-red-500" onClick={()=>onDelete(i.id,i.name)} />
                          </div>
                        )}
                    </div>
                    <div className="text-xs text-gray-400 mt-1 flex gap-2">
                        <span>{i.date}</span>
                        {i.note && <span className="bg-gray-100 px-1 rounded truncate max-w-[150px]">{i.note}</span>}
                    </div>
                </div>
              </div>
            ))}</div>
          </div>
        )
      })}</div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 backdrop-blur-sm"><div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto"><div className="flex justify-between mb-4 border-b pb-2"><h3 className="text-xl font-bold text-gray-800">{title}</h3><button onClick={onClose} className="text-gray-400 hover:text-gray-600"><Icons.X /></button></div>{children}</div></div>;
}

// 修改: EditForm 新增 isFolder prop
function EditForm({ initialData, onSave, onClose, isFolder, isHistory }) {
  const [d, setD] = useState(initialData);
  return <form onSubmit={e=>{e.preventDefault();onSave(d)}} className="space-y-4">
      <div>
          <label className="text-sm block text-gray-600 mb-1">{isFolder ? '資料夾名稱' : '名稱'}</label>
          <input className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-100 outline-none" value={d.name} onChange={e=>setD({...d,name:e.target.value})} />
      </div>
      
      {isHistory && <label className="block text-sm text-gray-600">評價等級<select className="w-full border rounded p-2 mt-1" value={d.rating ?? 0} onChange={e=>setD({...d,rating:Number(e.target.value)})}>{RATING_TIERS.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}</select></label>}
      {!isFolder && (
        <>
          <div>
              <label className="text-sm block text-gray-600 mb-1">備註</label>
              <textarea className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-100 outline-none" value={d.note} onChange={e=>setD({...d,note:e.target.value})} />
          </div>
          <label className="flex gap-2 text-sm text-gray-700 items-center">
              <input type="checkbox" className="w-4 h-4 text-indigo-600" checked={d.isCrossSeason} onChange={e=>setD({...d,isCrossSeason:e.target.checked})} /> 跨季追番
          </label>
        </>
      )}
      
      <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-bold shadow transition-colors">儲存變更</button>
  </form>;
}

function RateForm({ item, onConfirm, onCancel }) {
  const [r, setR] = useState(5); const [n, setN] = useState(item.note||'');
  return <div className="space-y-4"><div className="bg-indigo-50 p-3 rounded mb-2"><h4 className="font-bold text-indigo-900">{item.name}</h4></div><div><label className="block text-sm text-gray-600 mb-1">評價等級</label><select value={r} onChange={e=>setR(Number(e.target.value))} className="w-full border rounded p-2 outline-none">{RATING_TIERS.filter(t=>t.value!==-1).map(t=><option key={t.value} value={t.value}>{t.label}</option>)}</select></div><div><label className="block text-sm text-gray-600 mb-1">完食心得/備註</label><textarea value={n} onChange={e=>setN(e.target.value)} className="w-full border rounded p-2 h-24 resize-none outline-none focus:ring-2 focus:ring-indigo-100" placeholder="寫點什麼..." /></div><div className="flex gap-2 pt-2"><button onClick={onCancel} className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded font-bold hover:bg-gray-200">取消</button><button onClick={()=>onConfirm(r,n)} className="flex-1 py-2.5 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700 shadow">確認提交</button></div></div>;
}

const BGM = 'https://api.bgm.tv';
const seasonNames = ['冬季','春季','夏季','秋季'];
const weekdays = ['日','一','二','三','四','五','六'];
const taipeiDate = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dateKey = (y,m) => y+'-'+String(m).padStart(2,'0')+'-01';
const cacheRead = key => {try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const cacheWrite = (key,value) => {try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
async function bgmRequest(path, options={}) {
  const res=await fetch(BGM+path,options);
  if(!res.ok) throw new Error('Bangumi HTTP '+res.status);
  return res.json();
}
function NewAnimeView({data,onUpdate,dark,busy}) {
  const now=new Date();
  const [season,setSeason]=useState(now.getFullYear()+'-'+Math.floor(now.getMonth()/3));
  const [year,quarter]=season.split('-').map(Number);
  const [rows,setRows]=useState([]);
  const [details,setDetails]=useState({});
  const [sort,setSort]=useState('popular');
  const [day,setDay]=useState('all');
  const [query,setQuery]=useState('');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [stamp,setStamp]=useState(null);
  const [refresh,setRefresh]=useState(0);
  const [message,setMessage]=useState('');
  const seasonKey=year+'-'+quarter;
  const month=quarter*3+1;
  const start=dateKey(year,month);
  const end=quarter===3?dateKey(year+1,1):dateKey(year,month+3);
  useEffect(()=>{
    let alive=true;
    const controller=new AbortController();
    const key='anime_bgm_season_v1_'+seasonKey;
    const cached=cacheRead(key);
    setRows(cached?.rows||[]);setStamp(cached?.stamp||null);setDetails({});setMessage('');setError('');
    if(cached && Date.now()-cached.stamp<21600000 && !refresh){setLoading(false);return ()=>controller.abort()}
    setLoading(true);
    (async()=>{
      const result=[];
      for(let offset=0;offset<1000;offset+=50){
        const page=await bgmRequest('/v0/search/subjects?limit=50&offset='+offset,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({keyword:'',sort:'heat',filter:{type:[2],air_date:['>='+start,'<'+end],nsfw:false}}),signal:controller.signal});
        if(!Array.isArray(page.data))throw new Error('新番資料格式異常');
        result.push(...page.data);
        if(page.data.length<50 || result.length>=page.total)break;
      }
      let calendar=[];
      try{calendar=await bgmRequest('/calendar',{signal:controller.signal})}catch(e){if(alive)setError('每週播出日曆暫時無法取得：'+e.message)}
      const map=new Map(result.map(a=>[a.id,{...a,cross:false}]));
      if(Array.isArray(calendar))calendar.forEach(group=>(group.items||[]).forEach(a=>{
        const date=a.air_date||a.date||'';
        const old=map.get(a.id);
        if(old)map.set(a.id,{...a,...old,weekday:group.weekday?.id});
        else if(date && date<start && start<=taipeiDate() && taipeiDate()<end)map.set(a.id,{...a,cross:true,weekday:group.weekday?.id});
      }));
      const items=[...map.values()];
      if(alive){setRows(items);setStamp(Date.now());cacheWrite(key,{rows:items,stamp:Date.now()});}
    })().catch(e=>{if(alive)setError(e.message+'；若有快取將保留舊資料')}).finally(()=>{if(alive)setLoading(false)});
    return ()=>{alive=false;controller.abort()};
  },[seasonKey,start,end,refresh]);
  const nameOf=a=>a.name_cn||a.name||'未命名';
  const matches=(i,a)=>i.bangumiId===a.id||[a.name,a.name_cn].filter(Boolean).some(n=>normalize(i.name)===normalize(n));
  const score=a=>Number(a.rating?.score)||0;
  const popularity=a=>Number(a.rating?.total)||0;
  const visible=rows.filter(a=>(day==='all'||Number(day)===Number(a.weekday))&&(!query||[a.name,a.name_cn].some(n=>n&&n.toLowerCase().includes(query.toLowerCase())))).sort((a,b)=>sort==='score'?score(b)-score(a):sort==='date'?String(a.date||a.air_date||'9999').localeCompare(String(b.date||b.air_date||'9999')):popularity(b)-popularity(a));
  // Fetch episode metadata progressively, with a small concurrency limit.
  useEffect(()=>{
    if(!rows.length)return;
    let alive=true;
    const controller=new AbortController();
    const queue=[...rows];
    const worker=async()=>{
      while(alive&&queue.length){
        const a=queue.shift();
        const key='anime_bgm_ep_v2_'+a.id;
        const cached=cacheRead(key);
        if(cached && Date.now()-cached.stamp<3600000 && !refresh){
          if(alive)setDetails(p=>({...p,[a.id]:cached.value}));
          continue;
        }
        try{
          const subject=await bgmRequest('/v0/subjects/'+a.id,{signal:controller.signal});
          const episodes=[];
          for(let offset=0;offset<1000;offset+=100){
            const page=await bgmRequest('/v0/episodes?subject_id='+a.id+'&type=0&limit=100&offset='+offset,{signal:controller.signal});
            if(!Array.isArray(page.data))throw new Error('集數格式異常');
            episodes.push(...page.data);
            if(page.data.length<100||episodes.length>=page.total)break;
          }
          const today=taipeiDate();
          const dated=episodes.filter(e=>/^\d{4}-\d{2}-\d{2}$/.test(e.airdate||''));
          const aired=dated.filter(e=>e.airdate<today);
          const next=dated.filter(e=>e.airdate>=today).sort((x,y)=>x.airdate.localeCompare(y.airdate))[0];
          const debut=subject.date||a.date||a.air_date;
          const value={aired:debut&&debut>today?0:dated.length?aired.length:null,total:subject.eps||subject.total_episodes||null,next:next?.airdate||null};
          if(alive){cacheWrite(key,{stamp:Date.now(),value});setDetails(p=>({...p,[a.id]:value}));}
        }catch(e){if(alive)setDetails(p=>({...p,[a.id]:cached?.value||{error:e.message}}))}
        if(alive)await new Promise(resolve=>setTimeout(resolve,350));
      }
    };
    Promise.all([worker(),worker()]).catch(()=>{});
    return ()=>{alive=false;controller.abort()};
  },[rows,refresh]);
  const toItem=a=>({id:'bgm-'+a.id,name:nameOf(a),bangumiId:a.id,note:'',isCrossSeason:!!a.cross});
  const addWatch=async a=>{
    if(await onUpdate(prev=>({...prev,toWatch:prev.toWatch.some(i=>matches(i,a))?prev.toWatch:[toItem(a),...prev.toWatch]})))setMessage('已加入待看清單');
  };
  const folderName=year+' '+seasonNames[quarter].slice(0,1);
  const folderMatches=f=>{
    const n=f.name.replace(/[\s/年季季度番動畫动漫_-]/g,'');
    return [year+seasonNames[quarter].slice(0,1),year+month+'月'].includes(n);
  };
  const importOne=async a=>{
    if(await onUpdate(prev=>{
      const existing=prev.seasonal.find(f=>f.name===folderName)||prev.seasonal.find(folderMatches);
      if(existing?.items.some(i=>matches(i,a)))return prev;
      const item=toItem(a);
      return {...prev,seasonal:existing?prev.seasonal.map(f=>f.id===existing.id?{...f,items:[...f.items,item]}:f):[{id:'bgm-season-'+seasonKey,name:folderName,items:[item]},...prev.seasonal]};
    }))setMessage('已匯入 '+folderName+'：'+nameOf(a));
  };
  return <section className="space-y-3 pb-10">
    <div className="bg-white rounded-lg border p-3 space-y-3">
      <div className="flex gap-2 items-center">
        <select aria-label="年份及季度" className="border rounded p-2 flex-1 min-w-0" value={season} onChange={e=>{setRows([]);setDetails({});setSeason(e.target.value)}}>{Array.from({length:16},(_,i)=>now.getFullYear()+3-i).flatMap(y=>[3,2,1,0].map(q=><option key={y+'-'+q} value={y+'-'+q}>{y}/{seasonNames[q]}</option>))}</select>
        <button disabled={loading} onClick={()=>setRefresh(v=>v+1)} className="ml-auto bg-indigo-600 text-white rounded p-2 text-sm">重新整理</button>
      </div>
      <input className="w-full border rounded p-2" placeholder="搜尋作品" value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="flex gap-2"><select className="border rounded p-2 flex-1" value={sort} onChange={e=>setSort(e.target.value)}><option value="popular">評分人數排序</option><option value="score">平均評分排序</option><option value="date">開播日期排序</option></select><select className="border rounded p-2" value={day} onChange={e=>setDay(e.target.value)}><option value="all">全部星期</option>{[1,2,3,4,5,6,7].map(d=><option value={d} key={d}>星期{weekdays[d%7]}</option>)}</select></div>
      <p className="text-xs text-gray-500">來源：Bangumi；中文名稱依來源提供，可能為簡體或非台灣譯名。每週日曆僅涵蓋目前播出作品。集數依已公布日期推算，不代表平台實際上架。</p>
      <div className="text-xs text-gray-500">{loading?'更新中…':rows.length+' 部作品'} {stamp?'｜更新 '+new Date(stamp).toLocaleString('zh-TW'):''}</div>
      {error&&<p role="alert" className="text-red-500 text-sm">{error}</p>}
      {message&&<p role="status" className="text-sm">{message}</p>}
    </div>
    {visible.map(a=>{
      const watched=(data.history||[]).some(i=>matches(i,a));
      const added=(data.toWatch||[]).some(i=>matches(i,a));
      const seasonal=(data.seasonal||[]).some(f=>folderMatches(f)&&f.items.some(i=>matches(i,a)));
      const d=details[a.id];
      const image=a.images?.large||a.images?.common||a.images?.medium;
      return <article key={a.id} className={'rounded-lg border p-3 space-y-2 '+(dark?'bg-gray-100':'bg-white')}>
        <div className="flex gap-3">
          {image&&<img src={image} alt="" loading="lazy" className="w-20 h-28 object-cover rounded"/>}
          <div className="flex-1 min-w-0">
            <a className="font-bold break-words" href={'https://bgm.tv/subject/'+a.id} target="_blank" rel="noreferrer">{nameOf(a)}</a>
            {a.name_cn&&a.name!==a.name_cn&&<p className="text-xs text-gray-500 break-words">{a.name}</p>}
            <p className="text-sm">★ {score(a)?score(a).toFixed(1)+' / 10':'尚無評分'} · {popularity(a)} 人評分</p>
            <p className="text-xs">{a.date||a.air_date||'開播日期未公布'} {a.weekday?'｜星期'+weekdays[a.weekday%7]:''}</p>
            <p className="text-xs">{a.cross?'跨季連載　':''}{watched?'已觀看　':''}{added?'已加入待看　':''}{seasonal?'已加入季度':''}</p>
            <p className="text-sm font-medium">已播出 {d?d.aired??'未知':'查詢中'} / {d?d.total??'未公布':'查詢中'} 集</p>
            <p className="text-xs text-gray-500">下一集：{d?d.next||'未公布':'查詢中…'}</p>
            {d?.error&&<p className="text-xs text-red-500">集數查詢失敗，請重新整理</p>}
          </div>
        </div>
        <div className="flex items-center gap-2"><button disabled={busy||added} className="flex-1 bg-indigo-600 text-white rounded p-2 text-sm disabled:opacity-40" onClick={()=>addWatch(a)}>{added?'已加入待看':'＋待看清單'}</button><button disabled={busy||seasonal} className="flex-1 border border-indigo-500 rounded p-2 text-sm disabled:opacity-40" onClick={()=>importOne(a)}>{seasonal?'已匯入本季':'匯入各季新番'}</button></div>
      </article>;
    })}
    {!loading&&!visible.length&&<p className="text-center text-gray-500">目前沒有符合條件的作品</p>}
  </section>;
}
