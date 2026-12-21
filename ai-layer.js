(() => {
  'use strict';

  const VOICE_KEY = 'ds-ai-voice-mode'; // 'classic' | 'gemini'
  const VOICE_RATE_KEY = 'ds-ai-voice-rate'; // '0.85' | '1' | '1.15' | '1.25'
  const LANG_KEY = 'ds-ai-lang'; // 'en' | 'vi' | 'zh'
  const COACH_CACHE_KEY = 'ds-ai-coach-cache-v1';
  const TEST_STORAGE_KEY = 'california-visual-driving-v2';
  const BOOKMARKS_KEY = 'ds-study-bookmarks-v1';
  const EXAM46_STATE_KEY = 'ds-dmv-exam46-state-v1';
  const EXAM46_HISTORY_KEY = 'ds-dmv-exam46-history-v1';
  const CHAT_HISTORY_KEY = 'ds-ai-chat-history-v1';
  const CHAT_ROLE_KEY = 'ds-ai-chat-role-v1';

  const LANG_META = {
    en: {label: 'English', short: 'EN'},
    vi: {label: 'Tiếng Việt', short: 'VI'},
    zh: {label: '中文', short: '中文'},
  };

  const UI_COPY = {
    en: {
      askBtn: 'Ask Instructor',
      panelTitle: 'Ask the Instructor',
      placeholder: 'Ask about this rule or scene…',
      holdMic: '🎤 Tap to talk',
      listening: '■ Stop',
      transcribing: 'Listening done — transcribing…',
      micHint: 'Tip: Type a question or tap the mic button once to speak, then tap Stop.',
      send: 'Send',
      clear: 'Clear',
      whyBtn: 'Why? Explain it to me',
      whyLoading: 'Asking instructor…',
      whyRuleLabel: 'The California rule',
      whyMissedLabel: 'What you missed in the picture',
      whySpottedLabel: 'What you spotted right',
      whyTipLabel: 'Remember',
      hear: '🔊 Hear',
      stopAudio: '■ Stop',
      askFollowUp: 'Ask a follow-up',
      dmvLink: 'DMV Handbook ↗',
      coachKicker: 'AI Study Coach',
      coachTitle: 'Your personalized 3-day review plan',
      coachPattern: 'Pattern to watch',
      coachWeakest: 'Your 3 weakest topics',
      coachPlan: '3-day review plan',
      coachRefresh: 'Refresh plan',
      coachLoading: 'Reviewing your saved test results…',
      coachPerfect: 'Great job — you did not miss any scenes in this session. Review Test day tips before your DMV appointment.',
      unsureNote: 'Instructor note: Not 100% certain — verify in the DMV Handbook link below.',
      offlineNote: 'You appear to be offline. Classic voice and all scenes still work normally.',
      starters: ['Explain this rule simply', 'What should I watch for first?', 'Any exceptions in California?'],
      newsBtn: 'DMV News & Updates',
      newsTitle: 'California DMV News & Law Updates',
      newsSubtitle: 'Official CA DMV Newsroom feed · Free AI summary',
      newsTabAll: 'All DMV updates',
      newsTabLaws: 'New CA laws',
      newsTabPermits: 'Permits & tests',
      newsRefresh: 'Refresh',
      newsLoading: 'Fetching official California DMV news releases…',
      newsSources: 'Official CA DMV press releases',
      newsReadRelease: 'Read official DMV release ↗',
      newsOfficialLink: 'Open Official CA DMV Newsroom ↗',
      newsOffline: 'DMV news requires an internet connection. Your Study Book and Visual Test still work offline.',
      settingsBtn: 'AI Tools',
      settingsTitle: 'Study & AI Settings',
      settingsVoice: 'Narration voice',
      settingsSpeed: 'Voice speed',
      settingsLang: 'Explanation language',
      settingsTools: 'Study tools',
      examRailBtn: '46-Q Timed Exam',
      examPopBtn: '46-Question Timed DMV Exam',
      bmBtn: 'Saved',
      bmRailBtn: 'Saved bookmarks',
      bmModalTitle: 'Saved Bookmarks',
      bmModalSubtitle: 'Saved offline in this browser for quick review',
      bmListTab: 'List',
      bmFlashTab: 'Flashcards',
      bmFilterAll: 'All',
      bmFilterSigns: 'Road signs',
      bmFilterRules: 'Rules & distances',
      bmFilterScenes: 'Scenes',
      bmSaveScene: 'Save scene',
      bmSavedScene: 'Saved',
      bmSaveTitle: 'Bookmark for quick review',
      bmRemoveTitle: 'Remove bookmark',
      bmEmptyTitle: 'No saved signs or rules yet',
      bmEmptyBody: 'Tap the ☆ star on any road sign, rule, distance limit, key takeaway, or scene in the Study Book to save it here for quick review.',
      bmEmptyFilter: 'No bookmarks in this category yet.',
      bmShowAll: 'Show all saved',
      bmOpenInBook: 'Open in book →',
      bmAddNote: 'Add note',
      bmEditNote: 'Edit note',
      bmNotePlaceholder: 'Add a quick memory tip for yourself…',
      bmSaveNote: 'Save',
      bmCancel: 'Cancel',
      bmRemove: 'Remove',
      bmClearAll: 'Clear all',
      bmConfirmClear: 'Confirm clear?',
      bmReveal: 'Reveal rule',
      bmHide: 'Hide rule',
      bmSignPrompt: 'What does this California road sign mean?',
      bmMastered: 'Got it (remove)',
      bmPrev: '← Previous',
      bmNext: 'Next →',
      bmKindSign: 'Road sign',
      bmKindRule: 'Rule',
      bmKindDistance: 'Distance',
      bmKindScene: 'Scene',
      bmKindChapter: 'Chapter',
      bmFilterChapters: 'Chapters',
      bmChapterBtn: 'Bookmark chapter',
      bmChapterSaved: 'Chapter saved',
      bmRailAll: 'All',
      bmRailSaved: '★ Saved',
      bmRailEmpty: 'No chapters bookmarked yet. Click ☆ next to any chapter to save difficult topics here.',
      decisionBtn: 'Readiness Check',
      threeBtn: '3D Scene',
      threePopBtn: '3D Driving Scenarios',
      bmToastSaved: 'Saved to bookmarks for quick review.',
      bmToastRemoved: 'Removed from bookmarks.',
    },
    vi: {
      askBtn: 'Hỏi giáo viên',
      panelTitle: 'Hỏi giáo viên lái xe',
      placeholder: 'Hỏi về luật hoặc tình huống này…',
      holdMic: '🎤 Nhấn nói',
      listening: '■ Dừng',
      transcribing: 'Đang nhận dạng giọng nói…',
      micHint: 'Mẹo: Nhấn nút micro một lần để bắt đầu nói, sau đó nhấn Dừng để gửi (giữ thuật ngữ tiếng Anh trong [ngoặc]).',
      send: 'Gửi',
      clear: 'Xóa',
      whyBtn: 'Tại sao? Giải thích giúp tôi',
      whyLoading: 'Đang hỏi giáo viên…',
      whyRuleLabel: 'Luật California DMV',
      whyMissedLabel: 'Điểm bạn bỏ sót trong hình',
      whySpottedLabel: 'Điểm bạn quan sát đúng',
      whyTipLabel: 'Mẹo ghi nhớ',
      hear: '🔊 Nghe',
      stopAudio: '■ Dừng',
      askFollowUp: 'Hỏi thêm',
      dmvLink: 'Sổ tay DMV ↗',
      coachKicker: 'Huấn luyện viên AI',
      coachTitle: 'Kế hoạch ôn tập 3 ngày dành cho bạn',
      coachPattern: 'Lỗi thường gặp cần chú ý',
      coachWeakest: '3 chủ đề yếu nhất của bạn',
      coachPlan: 'Kế hoạch ôn tập 3 ngày',
      coachRefresh: 'Tạo lại kế hoạch',
      coachLoading: 'Đang phân tích các câu bạn làm sai…',
      coachPerfect: 'Xuất sắc — bạn không sai câu nào trong phiên này! Hãy xem mục Test day trước ngày thi DMV.',
      unsureNote: 'Lưu ý: Giáo viên chưa chắc chắn 100% — hãy kiểm tra mục Sổ tay DMV bên dưới.',
      offlineNote: 'Bạn đang ngoại tuyến. Giọng Classic và tất cả bài học vẫn hoạt động bình thường.',
      starters: ['Giải thích luật này dễ hiểu hơn', 'Tôi cần nhìn gì trước tiên?', 'Có ngoại lệ nào ở California không?'],
      newsBtn: 'Tin tức & Luật DMV',
      newsTitle: 'Tin tức & Luật mới California DMV',
      newsSubtitle: 'Nguồn tin chính thức CA DMV · Tóm tắt AI miễn phí',
      newsTabAll: 'Tất cả tin DMV',
      newsTabLaws: 'Luật giao thông mới',
      newsTabPermits: 'Bằng lái & thi sát hạch',
      newsRefresh: 'Làm mới',
      newsLoading: 'Đang tải thông báo chính thức từ California DMV…',
      newsSources: 'Thông cáo chính thức CA DMV',
      newsReadRelease: 'Xem thông cáo chính thức ↗',
      newsOfficialLink: 'Mở trang Tin tức chính thức CA DMV ↗',
      newsOffline: 'Tin tức DMV cần kết nối mạng. Sách học và Bài thi hình ảnh vẫn hoạt động ngoại tuyến.',
      settingsBtn: 'Công cụ AI',
      settingsTitle: 'Cài đặt giọng đọc & AI',
      settingsVoice: 'Giọng đọc',
      settingsSpeed: 'Tốc độ giọng đọc',
      settingsLang: 'Ngôn ngữ giải thích',
      settingsTools: 'Công cụ ôn thi',
      examRailBtn: 'Thi thử 46 câu',
      examPopBtn: 'Thi thử 46 câu chuẩn DMV (có hẹn giờ)',
      bmBtn: 'Đã lưu',
      bmRailBtn: 'Mục đã lưu',
      bmModalTitle: 'Biển báo & Luật đã lưu',
      bmModalSubtitle: 'Lưu ngoại tuyến trên trình duyệt để ôn nhanh',
      bmListTab: 'Danh sách',
      bmFlashTab: 'Thẻ ghi nhớ',
      bmFilterAll: 'Tất cả',
      bmFilterSigns: 'Biển báo',
      bmFilterRules: 'Luật & khoảng cách',
      bmFilterScenes: 'Tình huống',
      bmSaveScene: 'Lưu tình huống',
      bmSavedScene: 'Đã lưu',
      bmSaveTitle: 'Lưu để ôn tập nhanh',
      bmRemoveTitle: 'Bỏ lưu mục này',
      bmEmptyTitle: 'Chưa có biển báo hay luật nào được lưu',
      bmEmptyBody: 'Nhấn biểu tượng ☆ trên bất kỳ biển báo, quy tắc, khoảng cách, ý chính hoặc tình huống nào trong Sách học để lưu lại ôn tập nhanh.',
      bmEmptyFilter: 'Chưa có mục nào trong nhóm này.',
      bmShowAll: 'Xem tất cả',
      bmOpenInBook: 'Mở trong sách →',
      bmAddNote: 'Thêm ghi chú',
      bmEditNote: 'Sửa ghi chú',
      bmNotePlaceholder: 'Thêm mẹo ghi nhớ ngắn cho riêng bạn…',
      bmSaveNote: 'Lưu',
      bmCancel: 'Hủy',
      bmRemove: 'Xóa',
      bmClearAll: 'Xóa tất cả',
      bmConfirmClear: 'Xác nhận xóa?',
      bmReveal: 'Hiện quy tắc',
      bmHide: 'Ẩn quy tắc',
      bmSignPrompt: 'Biển báo giao thông California này có ý nghĩa gì?',
      bmMastered: 'Đã thuộc (xóa)',
      bmPrev: '← Trước',
      bmNext: 'Tiếp →',
      bmKindSign: 'Biển báo',
      bmKindRule: 'Quy tắc',
      bmKindDistance: 'Khoảng cách',
      bmKindScene: 'Tình huống',
      bmKindChapter: 'Chương học',
      bmFilterChapters: 'Chương học',
      bmChapterBtn: 'Lưu chương này',
      bmChapterSaved: 'Đã lưu chương',
      bmRailAll: 'Tất cả',
      bmRailSaved: '★ Đã lưu',
      bmRailEmpty: 'Chưa lưu chương nào. Nhấn ☆ cạnh tên chương để đánh dấu chương khó ôn lại sau.',
      decisionBtn: 'Kiểm tra sẵn sàng',
      threeBtn: 'Cảnh 3D',
      threePopBtn: 'Tình huống lái xe 3D',
      bmToastSaved: 'Đã lưu vào mục ôn tập nhanh.',
      bmToastRemoved: 'Đã bỏ lưu mục này.',
    },
    zh: {
      askBtn: '问教练',
      panelTitle: '问驾照教练',
      placeholder: '输入关于交规或场景的问题…',
      holdMic: '🎤 点击说话',
      listening: '■ 停止',
      transcribing: '正在识别语音…',
      micHint: '提示：点一下麦克风开始说话，说完再点“停止”发送（官方英文交规术语将保留在[括号]中）。',
      send: '发送',
      clear: '清空',
      whyBtn: '为什么？给我讲讲',
      whyLoading: '教练正在讲解…',
      whyRuleLabel: '加州 DMV 规则',
      whyMissedLabel: '你在画面中漏看的细节',
      whySpottedLabel: '你观察到的关键点',
      whyTipLabel: '记忆要点',
      hear: '🔊 朗读',
      stopAudio: '■ 停止',
      askFollowUp: '继续追问',
      dmvLink: 'DMV 手册 ↗',
      coachKicker: 'AI 学习教练',
      coachTitle: '你的 3 天专属复习计划',
      coachPattern: '需要注意的错题规律',
      coachWeakest: '你最薄弱的 3 个主题',
      coachPlan: '3 天复习计划',
      coachRefresh: '重新生成',
      coachLoading: '正在分析你保存的错题…',
      coachPerfect: '太棒了 — 这次测试全部答对！考试前可以再看看 Test day 提示。',
      unsureNote: '提示：教练不完全确定该细节，请核对下方官方 DMV 手册章节。',
      offlineNote: '当前处于离线状态。Classic 语音和所有驾驶场景仍可正常使用。',
      starters: ['用简单的话解释这条规则', '画面里应该先看哪里？', '加州有什么例外情况？'],
      newsBtn: 'DMV 官方动态',
      newsTitle: '加州 DMV 最新动态与新交规',
      newsSubtitle: '加州 DMV 官方新闻源 · 免费 AI 摘要',
      newsTabAll: '全部 DMV 动态',
      newsTabLaws: '加州新交规',
      newsTabPermits: '笔试与驾照更新',
      newsRefresh: '刷新',
      newsLoading: '正在获取加州 DMV 官方公告…',
      newsSources: '加州 DMV 官方新闻链接',
      newsReadRelease: '查看官方公告全文 ↗',
      newsOfficialLink: '打开加州 DMV 官方新闻页 ↗',
      newsOffline: '查看 DMV 动态需要网络连接。学习手册与视觉模拟测试仍可离线使用。',
      settingsBtn: 'AI 工具',
      settingsTitle: '语音与 AI 设置',
      settingsVoice: '朗读语音',
      settingsSpeed: '语速控制',
      settingsLang: '讲解语言',
      settingsTools: '学习工具',
      examRailBtn: '46题计时模拟考',
      examPopBtn: '46 题加州 DMV 计时模拟考试',
      bmBtn: '已收藏',
      bmRailBtn: '我的收藏',
      bmModalTitle: '收藏的路标与交规',
      bmModalSubtitle: '离线保存在本浏览器中，随时快速复习',
      bmListTab: '列表',
      bmFlashTab: '闪卡复习',
      bmFilterAll: '全部',
      bmFilterSigns: '交通标志',
      bmFilterRules: '规则与距离',
      bmFilterScenes: '动画场景',
      bmSaveScene: '收藏场景',
      bmSavedScene: '已收藏',
      bmSaveTitle: '收藏以便快速复习',
      bmRemoveTitle: '取消收藏',
      bmEmptyTitle: '还没有收藏任何路标或规则',
      bmEmptyBody: '点击学习手册中任意路标、交规要点、距离数字或动画场景旁的 ☆ 即可收藏，方便随时复习或用闪卡自测。',
      bmEmptyFilter: '该分类下暂无收藏。',
      bmShowAll: '查看全部收藏',
      bmOpenInBook: '在手册中查看 →',
      bmAddNote: '添加笔记',
      bmEditNote: '编辑笔记',
      bmNotePlaceholder: '写一句你自己的记忆口诀…',
      bmSaveNote: '保存',
      bmCancel: '取消',
      bmRemove: '移除',
      bmClearAll: '清空全部',
      bmConfirmClear: '确认清空？',
      bmReveal: '显示答案',
      bmHide: '隐藏答案',
      bmSignPrompt: '这个加州交通标志表示什么意思？',
      bmMastered: '已掌握（移除）',
      bmPrev: '← 上一张',
      bmNext: '下一张 →',
      bmKindSign: '交通标志',
      bmKindRule: '规则',
      bmKindDistance: '距离规定',
      bmKindScene: '动画场景',
      bmKindChapter: '章节',
      bmFilterChapters: '章节',
      bmChapterBtn: '收藏本章',
      bmChapterSaved: '已收藏本章',
      bmRailAll: '全部',
      bmRailSaved: '★ 已收藏',
      bmRailEmpty: '尚未收藏任何章节。点击目录章节旁的 ☆ 即可快速收藏难点章节。',
      decisionBtn: '考前自测评分',
      threeBtn: '3D 场景',
      threePopBtn: '3D 驾驶路口场景',
      bmToastSaved: '已加入快速复习收藏夹。',
      bmToastRemoved: '已从收藏夹移除。',
    },
  };

  const VOICE_RATES = [0.85, 1, 1.15, 1.25];

  function getVoiceMode() {
    try {
      return localStorage.getItem(VOICE_KEY) === 'gemini' ? 'gemini' : 'classic';
    } catch {
      return 'classic';
    }
  }

  function setVoiceMode(mode) {
    const clean = mode === 'gemini' ? 'gemini' : 'classic';
    try {
      localStorage.setItem(VOICE_KEY, clean);
    } catch {}
    syncVoiceSwitches();
    syncSettingsTriggerChip();
  }

  function getVoiceRate() {
    try {
      const raw = Number(localStorage.getItem(VOICE_RATE_KEY));
      return VOICE_RATES.includes(raw) ? raw : 1;
    } catch {
      return 1;
    }
  }

  function setVoiceRate(rate) {
    const clean = VOICE_RATES.includes(Number(rate)) ? Number(rate) : 1;
    try {
      localStorage.setItem(VOICE_RATE_KEY, String(clean));
    } catch {}
    syncSpeedControls();
    syncSettingsTriggerChip();
  }

  function getLang() {
    try {
      const val = localStorage.getItem(LANG_KEY);
      return val === 'vi' || val === 'zh' ? val : 'en';
    } catch {
      return 'en';
    }
  }

  function setLang(lang) {
    const clean = lang === 'vi' || lang === 'zh' ? lang : 'en';
    try {
      localStorage.setItem(LANG_KEY, clean);
    } catch {}
    syncLangSelectors();
    syncSettingsTriggerChip();
    refreshLocalizedViews();
  }

  function t() {
    return UI_COPY[getLang()] || UI_COPY.en;
  }

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null && text !== '') node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function isSafeDmvUrl(url) {
    if (typeof url !== 'string') return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' && parsed.hostname === 'www.dmv.ca.gov';
    } catch {
      return false;
    }
  }

  function isSafeHttpUrl(url) {
    if (typeof url !== 'string') return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function dmvLinkNode(title, url) {
    const safeUrl = isSafeDmvUrl(url)
      ? url
      : 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/';
    const a = el('a', title || t().dmvLink);
    a.href = safeUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  let toastTimer = 0;
  function showToast(msg) {
    let node = document.getElementById('ds-ai-toast');
    if (!node) {
      node = el('div', '', 'ds-ai-toast');
      node.id = 'ds-ai-toast';
      node.setAttribute('role', 'status');
      document.body.appendChild(node);
    }
    node.textContent = msg;
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      node.hidden = true;
    }, 3600);
  }

  // =========================================================================
  // 1. GEMINI VOICE ENGINE (Unlocked Web Audio + IndexedDB Cache + Fallback)
  // =========================================================================
  const memoryAudioCache = new Map(); // cacheKey -> ArrayBuffer
  const inflightTts = new Map(); // cacheKey -> Promise<ArrayBuffer | null>
  let dbPromise = null;

  // Shared gesture-unlocked AudioContext so playback never fails autoplay policy
  // after an async 2-3s /api/ai/tts round-trip (especially inside iframes/Safari)
  let sharedAudioCtx = null;
  let sharedAudioEl = null;
  let audioUnlocked = false;
  let activePlayToken = 0;
  let activeAudioCleanup = null;

  function unlockAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!sharedAudioCtx) {
          sharedAudioCtx = new AudioCtx();
        }
        if (sharedAudioCtx.state === 'suspended') {
          sharedAudioCtx.resume().catch(() => {});
        }
        if (!audioUnlocked && sharedAudioCtx.state !== 'closed') {
          // Play a 1-sample silent buffer synchronously to unlock Safari/iOS/iframe Web Audio
          const silent = sharedAudioCtx.createBuffer(1, 1, 22050);
          const src = sharedAudioCtx.createBufferSource();
          src.buffer = silent;
          src.connect(sharedAudioCtx.destination);
          src.start(0);
          audioUnlocked = true;
        }
      }
    } catch {}

    if (!sharedAudioEl) {
      try {
        sharedAudioEl = new Audio();
        sharedAudioEl.preload = 'auto';
        sharedAudioEl.playsInline = true;
      } catch {}
    }
  }

  // Unlock audio automatically on any user gesture across the page
  for (const evt of ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown']) {
    document.addEventListener(evt, unlockAudio, {capture: true, passive: true});
  }

  function openAudioDb() {
    if (dbPromise) return dbPromise;
    if (!('indexedDB' in window)) return Promise.resolve(null);
    dbPromise = new Promise((resolve) => {
      try {
        // v2 clears any legacy WAVs that contained trailing C2PA chunks
        const req = indexedDB.open('ds-gemini-tts-v1', 2);
        req.onupgradeneeded = (event) => {
          const db = req.result;
          if (!db.objectStoreNames.contains('clips')) {
            db.createObjectStore('clips');
          } else if (event.oldVersion < 2) {
            try {
              req.transaction.objectStore('clips').clear();
            } catch {}
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function idbGet(key) {
    const db = await openAudioDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction('clips', 'readonly');
        const req = tx.objectStore('clips').get(key);
        req.onsuccess = () => resolve(req.result instanceof ArrayBuffer ? req.result : null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function idbPut(key, buffer) {
    const db = await openAudioDb();
    if (!db) return;
    try {
      const tx = db.transaction('clips', 'readwrite');
      tx.objectStore('clips').put(buffer, key);
    } catch {}
  }

  let fallbackNoticeShown = false;

  async function fetchGeminiAudioBuffer(text, lang = 'en') {
    const cleanText = String(text || '').trim();
    if (!cleanText) return null;
    const key = `${lang}|${cleanText}`;

    if (memoryAudioCache.has(key)) {
      return memoryAudioCache.get(key);
    }

    const fromDb = await idbGet(key);
    if (fromDb) {
      memoryAudioCache.set(key, fromDb);
      return fromDb;
    }

    if (!navigator.onLine) {
      return null;
    }

    if (inflightTts.has(key)) {
      return inflightTts.get(key);
    }

    const promise = (async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 16000);
      try {
        const res = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({text: cleanText, lang}),
          signal: controller.signal,
        });
        if (!res.ok) return null;
        const buf = await res.arrayBuffer();
        if (!buf || buf.byteLength < 64) return null;
        memoryAudioCache.set(key, buf);
        idbPut(key, buf);
        fallbackNoticeShown = false;
        return buf;
      } catch {
        return null;
      } finally {
        clearTimeout(timeoutId);
        inflightTts.delete(key);
      }
    })();

    inflightTts.set(key, promise);
    return promise;
  }

  function stopAudio() {
    activePlayToken++;
    if (activeAudioCleanup) {
      const fn = activeAudioCleanup;
      activeAudioCleanup = null;
      fn(false);
    }
    if ('speechSynthesis' in window) {
      try {
        speechSynthesis.cancel();
      } catch {}
    }
  }

  async function playViaWebAudio(buf, token, onDuration, onRegisterStop) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        await sharedAudioCtx.resume().catch(() => {});
      }
      if (sharedAudioCtx.state !== 'running') {
        return null; // Fall through to HTMLAudioElement attempt
      }

      // Pass a copy (.slice(0)) so cached ArrayBuffer is never detached by decodeAudioData
      const decoded = await sharedAudioCtx.decodeAudioData(buf.slice(0));
      if (token !== activePlayToken) return false;

      const rate = getVoiceRate();
      if (typeof onDuration === 'function' && Number.isFinite(decoded.duration)) {
        onDuration(decoded.duration / rate);
      }

      return await new Promise((resolve) => {
        let settled = false;
        const source = sharedAudioCtx.createBufferSource();
        const gain = sharedAudioCtx.createGain();
        gain.gain.value = 1.0;
        source.buffer = decoded;
        source.playbackRate.value = rate;
        source.connect(gain);
        gain.connect(sharedAudioCtx.destination);

        const finish = (played) => {
          if (settled) return;
          settled = true;
          source.onended = null;
          try {
            source.stop();
          } catch {}
          try {
            source.disconnect();
            gain.disconnect();
          } catch {}
          if (activeAudioCleanup === finish) activeAudioCleanup = null;
          resolve(played);
        };

        activeAudioCleanup = finish;
        onRegisterStop(finish);
        source.onended = () => finish(true);
        source.start(0);
      });
    } catch {
      return null;
    }
  }

  function playViaAudioElement(buf, token, onDuration, onRegisterStop) {
    if (token !== activePlayToken) return Promise.resolve(false);

    const rate = getVoiceRate();
    const blobUrl = URL.createObjectURL(new Blob([buf], {type: 'audio/wav'}));
    const audio = sharedAudioEl || new Audio();
    sharedAudioEl = audio;
    audio.volume = 1.0;
    audio.muted = false;
    audio.playbackRate = rate;

    return new Promise((resolve) => {
      let settled = false;
      const finish = (played) => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        audio.onloadedmetadata = null;
        try {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        } catch {}
        URL.revokeObjectURL(blobUrl);
        if (activeAudioCleanup === finish) activeAudioCleanup = null;
        resolve(played);
      };

      activeAudioCleanup = finish;
      onRegisterStop(finish);

      audio.onloadedmetadata = () => {
        audio.playbackRate = rate;
        if (typeof onDuration === 'function' && Number.isFinite(audio.duration) && audio.duration > 0) {
          onDuration(audio.duration / rate);
        }
      };
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      audio.src = blobUrl;
      audio.play().catch(() => finish(false));
    });
  }

  async function playGeminiClip(text, lang = 'en', onRegisterRelease = null, prefetchTexts = [], onDuration = null) {
    unlockAudio();
    const token = ++activePlayToken;
    let cancelled = false;
    let innerStop = null;

    const cancelClip = () => {
      cancelled = true;
      if (token === activePlayToken) activePlayToken++;
      if (innerStop) {
        const fn = innerStop;
        innerStop = null;
        fn(false);
      }
    };

    // Register release hook IMMEDIATELY so Stop / Next cancels during fetch too
    activeAudioCleanup = cancelClip;
    if (typeof onRegisterRelease === 'function') {
      onRegisterRelease(cancelClip);
    }

    // Kick off prefetch for the next clip in background so transitions feel seamless
    if (Array.isArray(prefetchTexts)) {
      for (const nextText of prefetchTexts) {
        if (nextText) fetchGeminiAudioBuffer(nextText, lang).catch(() => {});
      }
    }

    const buf = await fetchGeminiAudioBuffer(text, lang);
    if (cancelled || token !== activePlayToken) {
      return false;
    }
    if (!buf) {
      if (!fallbackNoticeShown) {
        fallbackNoticeShown = true;
        showToast('Gemini voice unavailable — switched to Classic voice automatically.');
      }
      return false;
    }

    const registerStop = (fn) => {
      innerStop = fn;
      if (typeof onRegisterRelease === 'function') {
        onRegisterRelease(cancelClip);
      }
    };

    // 1. Primary: gesture-unlocked Web Audio API (immune to async fetch autoplay blocking)
    const webAudioResult = await playViaWebAudio(buf, token, onDuration, registerStop);
    if (webAudioResult !== null) {
      return webAudioResult;
    }
    if (cancelled || token !== activePlayToken) {
      return false;
    }

    // 2. Fallback: reusable HTMLAudioElement
    return playViaAudioElement(buf, token, onDuration, registerStop);
  }

  // Speak helper for AI panel / Why? / DMV News answers (uses Gemini voice if selected or available, falls back to device speech)
  async function speakTextOutLoud(text, lang, buttonEl) {
    unlockAudio();
    if (buttonEl && buttonEl.dataset.speaking === 'true') {
      stopAudio();
      buttonEl.dataset.speaking = 'false';
      buttonEl.textContent = t().hear;
      return;
    }
    stopAudio();
    document.querySelectorAll('.ds-ai-hear-btn[data-speaking="true"]').forEach((b) => {
      b.dataset.speaking = 'false';
      b.textContent = t().hear;
    });

    if (buttonEl) {
      buttonEl.dataset.speaking = 'true';
      buttonEl.textContent = t().stopAudio;
    }

    const resetBtn = () => {
      if (buttonEl) {
        buttonEl.dataset.speaking = 'false';
        buttonEl.textContent = t().hear;
      }
    };

    // Prefer Gemini voice when Gemini mode is on OR when speaking non-English explanations online
    let played = false;
    if (navigator.onLine && (getVoiceMode() === 'gemini' || lang !== 'en')) {
      played = await playGeminiClip(text, lang);
    }

    if (!played && 'speechSynthesis' in window) {
      await new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
        u.rate = getVoiceRate();
        u.onend = u.onerror = () => resolve(true);
        activeAudioCleanup = () => {
          speechSynthesis.cancel();
          resolve(false);
        };
        speechSynthesis.speak(u);
      });
    }
    resetBtn();
  }

  // Study Book step speaker (pauses animation timeline while audio fetches & plays exact duration)
  function speakBookStep(text, isStillCurrent, setSpeechUntil, fallbackClassic) {
    unlockAudio();
    stopAudio();
    // Hold animation boundary while fetching Gemini clip, then extend to exact audio duration
    setSpeechUntil(performance.now() + 20000);
    playGeminiClip(text, 'en', null, [], (durationSec) => {
      if (isStillCurrent() && durationSec > 0) {
        setSpeechUntil(performance.now() + Math.ceil(durationSec * 1000) + 450);
      }
    }).then((played) => {
      if (!isStillCurrent()) return;
      if (played) {
        setSpeechUntil(0);
      } else {
        // Automatic fallback to Classic voice
        setSpeechUntil(0);
        if (typeof fallbackClassic === 'function') fallbackClassic();
      }
    });
    return true;
  }

  // Expose minimal global hooks used by index.html & test.html
  window.dsAI = {
    useGeminiVoice: () => getVoiceMode() === 'gemini',
    speakGemini: (text, lang, registerRelease, prefetchTexts) =>
      playGeminiClip(text, lang || 'en', registerRelease, prefetchTexts),
    speakBookStep,
    stopAudio,
    getLang,
  };

  // =========================================================================
  // HEADER CONTROLS: Voice Switch + Language Help Selector
  // =========================================================================
  const voiceSwitchGroups = [];
  const langSelectNodes = [];
  let newsTriggerBtn = null;

  function speakCurrentOrGreetingOnGeminiEnable() {
    if (!navigator.onLine) {
      showToast('Offline — Gemini voice will automatically fall back to Classic voice.');
      return;
    }

    if (isBookPage) {
      // Automatically turn on Read aloud in Study Book so the user immediately gets narration
      const bookVoiceBtn = document.getElementById('voice');
      if (bookVoiceBtn) {
        bookVoiceBtn.hidden = false;
        if (bookVoiceBtn.getAttribute('aria-pressed') !== 'true') {
          bookVoiceBtn.click();
        }
      }
      // If animation is currently paused on a step, speak the current step right away
      const playBtn = document.getElementById('play');
      const isPlaying = playBtn && playBtn.getAttribute('aria-label') === 'Pause animation';
      if (!isPlaying && typeof window.__dsBookContext === 'function') {
        const ctx = window.__dsBookContext();
        const activeStepNode = document.querySelector('#steps [aria-current="step"]');
        const stepText =
          activeStepNode?.textContent?.trim() ||
          ctx?.scene?.s?.[0]?.[1] ||
          'Gemini voice is on. Press Play on any scene to hear narration.';
        playGeminiClip(stepText, 'en');
      }
      return;
    }

    if (isTestPage) {
      if (window.drivingGuide && !window.drivingGuide.enabled) {
        window.drivingGuide.set(true);
      }
      const ctx = typeof window.__dsTestContext === 'function' ? window.__dsTestContext() : null;
      const sampleText =
        ctx?.inScene && ctx.question?.prompt
          ? ctx.question.prompt
          : 'Gemini voice is on. Ready for your California driving test.';
      playGeminiClip(sampleText, 'en');
    }
  }

  function buildVoiceSwitch(className) {
    const wrap = el('div', '', className);
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Narration voice');

    const classicBtn = el('button', 'Classic voice');
    classicBtn.type = 'button';
    classicBtn.dataset.voice = 'classic';
    classicBtn.onclick = () => {
      setVoiceMode('classic');
      stopAudio();
    };

    const geminiBtn = el('button', 'Gemini voice');
    geminiBtn.type = 'button';
    geminiBtn.dataset.voice = 'gemini';
    geminiBtn.onclick = () => {
      unlockAudio();
      setVoiceMode('gemini');
      stopAudio();
      speakCurrentOrGreetingOnGeminiEnable();
    };

    wrap.append(classicBtn, geminiBtn);
    voiceSwitchGroups.push(wrap);
    return wrap;
  }

  function syncVoiceSwitches() {
    const mode = getVoiceMode();
    for (const group of voiceSwitchGroups) {
      group.querySelectorAll('button[data-voice]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.voice === mode));
      });
    }
  }

  function buildLangSelect() {
    const select = el('select', '', 'ds-ai-lang-select');
    select.setAttribute('aria-label', 'Explanation language');
    for (const [code, info] of Object.entries(LANG_META)) {
      select.append(new Option(info.label, code));
    }
    select.value = getLang();
    select.onchange = (e) => setLang(e.target.value);
    langSelectNodes.push(select);
    return select;
  }

  const speedControlGroups = [];
  let settingsTriggerBtn = null;
  let settingsTriggerLabelEl = null;
  let settingsChipEl = null;
  let settingsPopoverEl = null;
  let settingsOpen = false;
  let settingsTitleEl = null;
  let settingsVoiceLabelEl = null;
  let settingsSpeedLabelEl = null;
  let settingsLangLabelEl = null;
  let settingsToolsLabelEl = null;
  let examPopBtn = null;
  let threePopBtn = null;
  let examRailBtn = null;
  let examRailLabelEl = null;

  function buildSpeedControl() {
    const wrap = el('div', '', 'ds-ai-speed-group');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Voice playback speed');
    for (const rate of VOICE_RATES) {
      const btn = el('button', `${rate}×`);
      btn.type = 'button';
      btn.dataset.rate = String(rate);
      btn.onclick = () => {
        unlockAudio();
        setVoiceRate(rate);
      };
      wrap.appendChild(btn);
    }
    speedControlGroups.push(wrap);
    return wrap;
  }

  function syncSpeedControls() {
    const current = getVoiceRate();
    for (const group of speedControlGroups) {
      group.querySelectorAll('button[data-rate]').forEach((btn) => {
        btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === current));
      });
    }
  }

  function syncSettingsTriggerChip() {
    if (!settingsChipEl) return;
    const modeTag = getVoiceMode() === 'gemini' ? 'Gemini' : 'Classic';
    const rate = getVoiceRate();
    const langTag = LANG_META[getLang()]?.short || 'EN';
    settingsChipEl.textContent = rate === 1 ? `${modeTag} · ${langTag}` : `${modeTag} ${rate}× · ${langTag}`;
  }

  function setSettingsOpen(open) {
    if (!settingsPopoverEl || !settingsTriggerBtn) return;
    settingsOpen = open;
    settingsPopoverEl.hidden = !open;
    settingsTriggerBtn.setAttribute('aria-expanded', String(open));
  }

  function renderSettingsCopy() {
    const copy = t();
    if (settingsTriggerLabelEl) settingsTriggerLabelEl.textContent = `⚙ ${copy.settingsBtn}`;
    if (settingsTitleEl) settingsTitleEl.textContent = copy.settingsTitle;
    if (settingsVoiceLabelEl) settingsVoiceLabelEl.textContent = copy.settingsVoice;
    if (settingsSpeedLabelEl) settingsSpeedLabelEl.textContent = copy.settingsSpeed;
    if (settingsLangLabelEl) settingsLangLabelEl.textContent = copy.settingsLang;
    if (settingsToolsLabelEl) settingsToolsLabelEl.textContent = copy.settingsTools;
    if (examPopBtn) examPopBtn.firstChild.textContent = `⏱ ${copy.examPopBtn}`;
    if (threePopBtn) threePopBtn.firstChild.textContent = `🧊 ${copy.threePopBtn}`;
    if (examRailLabelEl) examRailLabelEl.textContent = `⏱ ${copy.examRailBtn}`;
    syncSettingsTriggerChip();
  }

  function syncLangSelectors() {
    const current = getLang();
    for (const sel of langSelectNodes) {
      sel.value = current;
    }
  }

  function mountHeaderControls() {
    const nav = document.querySelector('.ds-header .ds-navigation');
    if (nav && !nav.querySelector('.ds-ai-header-controls')) {
      const box = el('div', '', 'ds-ai-header-controls');
      if (isBookPage) {
        bmTriggerBtn = el('button', '', 'ds-bm-trigger');
        bmTriggerBtn.type = 'button';
        bmTriggerBtn.setAttribute('aria-expanded', 'false');
        bmTriggerLabelEl = el('span', `★ ${t().bmBtn}`);
        bmTriggerBadgeEl = el('span', '0', 'ds-bm-count-badge');
        bmTriggerBadgeEl.dataset.zero = 'true';
        bmTriggerBtn.append(bmTriggerLabelEl, bmTriggerBadgeEl);
        bmTriggerBtn.onclick = () => {
          setSettingsOpen(false);
          setBookmarksOpen(!bmOpen);
        };
        box.append(bmTriggerBtn);
      }

      // Grouped AI Tools & Settings popover
      const settingsWrap = el('div', '', 'ds-ai-settings-wrap');
      settingsTriggerBtn = el('button', '', 'ds-ai-settings-trigger');
      settingsTriggerBtn.type = 'button';
      settingsTriggerBtn.setAttribute('aria-haspopup', 'dialog');
      settingsTriggerBtn.setAttribute('aria-expanded', 'false');
      settingsTriggerLabelEl = el('span', `⚙ ${t().settingsBtn}`);
      settingsChipEl = el('span', '', 'ds-ai-settings-chip');
      settingsTriggerBtn.append(settingsTriggerLabelEl, settingsChipEl);
      settingsTriggerBtn.onclick = (e) => {
        e.stopPropagation();
        setSettingsOpen(!settingsOpen);
      };

      settingsPopoverEl = el('div', '', 'ds-ai-settings-popover');
      settingsPopoverEl.hidden = true;
      settingsPopoverEl.setAttribute('role', 'dialog');
      settingsPopoverEl.setAttribute('aria-label', 'Study and AI Settings');
      settingsPopoverEl.addEventListener('click', (e) => e.stopPropagation());
      settingsPopoverEl.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          setSettingsOpen(false);
          settingsTriggerBtn?.focus();
        }
        e.stopPropagation();
      });

      const popHead = el('div', '', 'ds-ai-pop-head');
      settingsTitleEl = el('div', t().settingsTitle, 'ds-ai-pop-title');
      const popClose = el('button', '×', 'ds-ai-icon-btn');
      popClose.type = 'button';
      popClose.setAttribute('aria-label', 'Close AI tools menu');
      popClose.onclick = () => setSettingsOpen(false);
      popHead.append(settingsTitleEl, popClose);

      const voiceSec = el('div', '', 'ds-ai-pop-section');
      settingsVoiceLabelEl = el('div', t().settingsVoice, 'ds-ai-pop-label');
      voiceSec.append(settingsVoiceLabelEl, buildVoiceSwitch('ds-ai-voice-switch'));

      const speedSec = el('div', '', 'ds-ai-pop-section');
      settingsSpeedLabelEl = el('div', t().settingsSpeed, 'ds-ai-pop-label');
      speedSec.append(settingsSpeedLabelEl, buildSpeedControl());

      const langSec = el('div', '', 'ds-ai-pop-section');
      settingsLangLabelEl = el('div', t().settingsLang, 'ds-ai-pop-label');
      langSec.append(settingsLangLabelEl, buildLangSelect());

      const toolsSec = el('div', '', 'ds-ai-pop-actions');
      settingsToolsLabelEl = el('div', t().settingsTools, 'ds-ai-pop-label');

      examPopBtn = el('button', '', 'ds-ai-pop-action-btn ds-exam-accent');
      examPopBtn.type = 'button';
      examPopBtn.append(el('span', `⏱ ${t().examPopBtn}`), el('span', '46Q'));
      examPopBtn.onclick = () => {
        setSettingsOpen(false);
        if (isBookPage) {
          setExamOpen(true);
        } else {
          window.location.href = 'index.html#timed-exam-46';
        }
      };

      threePopBtn = el('button', '', 'ds-ai-pop-action-btn');
      threePopBtn.type = 'button';
      threePopBtn.append(el('span', `🧊 ${t().threePopBtn}`), el('span', '3D'));
      threePopBtn.onclick = () => {
        setSettingsOpen(false);
        openThreeExplorerForChapter();
      };

      newsTriggerBtn = el('button', '', 'ds-ai-pop-action-btn');
      newsTriggerBtn.type = 'button';
      newsTriggerBtn.setAttribute('aria-expanded', 'false');
      newsTriggerBtn.append(el('span', `📰 ${t().newsBtn}`), el('span', '↗'));
      newsTriggerBtn.onclick = () => {
        setSettingsOpen(false);
        setNewsOpen(true);
      };

      toolsSec.append(settingsToolsLabelEl, examPopBtn, threePopBtn, newsTriggerBtn);
      settingsPopoverEl.append(popHead, voiceSec, speedSec, langSec, toolsSec);
      settingsWrap.append(settingsTriggerBtn, settingsPopoverEl);
      box.append(settingsWrap);
      nav.appendChild(box);

      document.addEventListener('click', (e) => {
        if (settingsOpen && !settingsWrap.contains(e.target)) {
          setSettingsOpen(false);
        }
      });
    }

    // Study Book: sidebar quick-access buttons (Bookmarks + 46-Q Timed Exam) above DMV handbook links
    if (isBookPage) {
      const rail = document.querySelector('.rail');
      const railRef = rail?.querySelector('.rail-ref') || null;
      if (rail && !rail.querySelector('.ds-bm-rail-btn')) {
        bmRailBtn = el('button', '', 'ds-bm-rail-btn');
        bmRailBtn.type = 'button';
        bmRailLabelEl = el('span', `★ ${t().bmRailBtn}`);
        bmRailCountEl = el('span', '0', 'ds-bm-rail-count');
        bmRailBtn.append(bmRailLabelEl, bmRailCountEl);
        bmRailBtn.onclick = () => setBookmarksOpen(true);
        if (railRef) rail.insertBefore(bmRailBtn, railRef);
        else rail.appendChild(bmRailBtn);
      }
      if (rail && !rail.querySelector('.ds-exam-rail-btn')) {
        examRailBtn = el('button', '', 'ds-exam-rail-btn');
        examRailBtn.type = 'button';
        examRailLabelEl = el('span', `⏱ ${t().examRailBtn}`);
        const tag = el('span', '38/46', 'ds-exam-rail-tag');
        examRailBtn.append(examRailLabelEl, tag);
        examRailBtn.onclick = () => setExamOpen(true);
        if (railRef) rail.insertBefore(examRailBtn, railRef);
        else rail.appendChild(examRailBtn);
      }
    }

    // Study Book: also place bookmark scene toggle & compact voice switch beside Read aloud in scene tools
    const sceneTools = document.querySelector('.scene-tools');
    if (sceneTools && !sceneTools.querySelector('.ds-ai-book-voice-inline')) {
      const voiceBtn = document.getElementById('voice');
      if (isBookPage && !sceneTools.querySelector('.ds-bm-scene-btn')) {
        bmSceneBtn = el('button', `☆ ${t().bmSaveScene}`, 'ds-bm-scene-btn');
        bmSceneBtn.type = 'button';
        bmSceneBtn.setAttribute('aria-pressed', 'false');
        bmSceneBtn.onclick = () => toggleCurrentSceneBookmark();
        if (voiceBtn) {
          sceneTools.insertBefore(bmSceneBtn, voiceBtn);
        } else {
          sceneTools.appendChild(bmSceneBtn);
        }
      }
      if (voiceBtn) {
        voiceBtn.hidden = false;
        // When user toggles Read aloud ON while paused in Gemini mode, read the active step immediately
        voiceBtn.addEventListener('click', () => {
          unlockAudio();
          setTimeout(() => {
            if (getVoiceMode() !== 'gemini') return;
            if (voiceBtn.getAttribute('aria-pressed') !== 'true') return;
            const playBtn = document.getElementById('play');
            const isPlaying = playBtn && playBtn.getAttribute('aria-label') === 'Pause animation';
            if (isPlaying) return;
            const activeStepNode = document.querySelector('#steps [aria-current="step"]');
            const ctx = typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
            const stepText = activeStepNode?.textContent?.trim() || ctx?.scene?.s?.[0]?.[1];
            if (stepText) playGeminiClip(stepText, 'en');
          }, 0);
        });
      }
      sceneTools.appendChild(buildVoiceSwitch('ds-ai-book-voice-inline'));
    }

    syncVoiceSwitches();
    syncSpeedControls();
    syncLangSelectors();
    renderSettingsCopy();
  }

  // =========================================================================
  // PAGE CONTEXT READERS (Reads existing page data without modifying it)
  // =========================================================================
  const isTestPage = Boolean(document.getElementById('pilot-questions'));
  const isBookPage = Boolean(document.getElementById('book-data'));

  let cachedBookData = null;
  function getBookData() {
    if (cachedBookData) return cachedBookData;
    const node = document.getElementById('book-data');
    if (!node) return null;
    try {
      cachedBookData = JSON.parse(node.textContent);
    } catch {
      cachedBookData = null;
    }
    return cachedBookData;
  }

  let cachedTestData = null;
  function getTestData() {
    if (cachedTestData) return cachedTestData;
    const node = document.getElementById('pilot-questions');
    if (!node) return null;
    try {
      cachedTestData = JSON.parse(node.textContent);
    } catch {
      cachedTestData = null;
    }
    return cachedTestData;
  }

  const FALLBACK_CHAPTERS = [
    {id: 'speed', title: 'Speed limits'},
    {id: 'signals', title: 'Traffic signals'},
    {id: 'signs', title: 'Signs and warnings'},
    {id: 'way', title: 'Right-of-way'},
    {id: 'lanes', title: 'Lane markings'},
    {id: 'turns', title: 'Passing and turns'},
    {id: 'parking', title: 'Parking'},
    {id: 'distance', title: 'Following distance'},
    {id: 'sharing', title: 'Sharing the road'},
    {id: 'alcohol', title: 'Alcohol and drugs'},
    {id: 'safety', title: 'Safety rules'},
    {id: 'test-day', title: 'Test day'},
  ];

  function stripHtml(html) {
    try {
      const doc = new DOMParser().parseFromString(html || '', 'text/html');
      return (doc.body?.textContent || '').replace(/\s+/g, ' ').trim();
    } catch {
      return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  function getCurrentContext() {
    if (isTestPage && typeof window.__dsTestContext === 'function') {
      const ctx = window.__dsTestContext();
      const q = ctx.question;
      const refs = [];
      if (q?.source && isSafeDmvUrl(q.source)) {
        refs.push({title: `California DMV Handbook — ${q.title}`, url: q.source});
      }
      refs.push({
        title: 'California Driver’s Handbook (Full Index)',
        url: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/',
      });
      refs.push({
        title: 'DMV Official Sample Tests',
        url: 'https://www.dmv.ca.gov/portal/educational-materials/sample-driver-license-dl-knowledge-tests/',
      });

      if (!ctx.inScene || !q) {
        return {
          page: 'visual-test',
          label: ctx.phase === 'results' ? 'Test Results' : 'Visual Driving Test',
          title: ctx.phase === 'results' ? 'Visual Driving Test Results' : 'California Visual Driving Test',
          summary: 'The student is on the California Visual Driving Test home or results screen.',
          refs,
        };
      }

      const hideAnswer = ctx.phase === 'watch' || ctx.phase === 'look' || ctx.phase === 'choose';
      const summaryParts = [
        `Scene: ${q.title} (${q.setting})`,
        `What is happening in the scene: ${(q.description || []).join(' ')}`,
        `Question: ${q.prompt}`,
        `Choices: ${(q.choices || []).map((c, i) => `${i + 1}) ${c}`).join(' | ')}`,
      ];
      if (!hideAnswer) {
        summaryParts.push(`Correct answer: ${q.choices?.[q.answer] || ''}`);
        summaryParts.push(`Official explanation: ${q.why}`);
        if (q.action) summaryParts.push(`Safe action: ${q.action}`);
      } else {
        summaryParts.push(
          `Official California rule background (do NOT simply blurt out the letter if the student wants a hint, or explain the underlying rule clearly): ${q.why}`,
        );
      }

      return {
        page: 'visual-test',
        label: `Scene: ${q.title}`,
        title: q.title,
        summary: summaryParts.join('\n'),
        refs,
      };
    }

    if (isBookPage && typeof window.__dsBookContext === 'function') {
      const ctx = window.__dsBookContext();
      const ch = ctx.chapter;
      const refs = [];
      if (ch?.refs) {
        for (const [title, url] of ch.refs) {
          if (isSafeDmvUrl(url)) refs.push({title, url});
        }
      }
      refs.push({
        title: 'California Driver’s Handbook',
        url: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/',
      });

      if (!ch) {
        return {
          page: 'study-book',
          label: ctx.view === 'quiz' ? 'Text Quiz' : 'Study Book',
          title: 'California Permit Test Study Book',
          summary: 'The student is browsing the California Permit Test Study Book.',
          refs,
        };
      }

      const parts = [
        `Chapter: ${ch.title}`,
        ch.lead ? `Overview: ${ch.lead}` : '',
        ch.key ? `Key takeaway: ${ch.key}` : '',
      ];
      if (ctx.scene) {
        parts.push(`Current animation scene: ${ctx.scene.n} — ${ctx.scene.rule}`);
        if (Array.isArray(ctx.scene.s)) {
          parts.push(`Animation steps: ${ctx.scene.s.map((s) => s[1]).join(' ')}`);
        }
      }
      if (ch.body) {
        parts.push(`Study notes: ${stripHtml(ch.body).slice(0, 2600)}`);
      }

      return {
        page: 'study-book',
        label: `Chapter: ${ch.title}`,
        title: ch.title,
        summary: parts.filter(Boolean).join('\n'),
        refs,
      };
    }

    return {
      page: 'app',
      label: 'California Permit Prep',
      title: 'Driver’s Seat',
      summary: 'California DMV permit test practice.',
      refs: [
        {
          title: 'California Driver’s Handbook',
          url: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/',
        },
      ],
    };
  }

  // =========================================================================
  // 2. "ASK THE INSTRUCTOR" FLOATING PANEL (Multi-turn Roles + Tap-to-Talk Mic)
  // =========================================================================
  const CHAT_ROLES = [
    {id: 'fast', label: '⚡ Fast', hint: 'Quick 2-sentence rule lookup'},
    {id: 'general', label: '🚗 Coach', hint: 'Balanced California permit tutor'},
    {id: 'deep', label: '⚖️ CA Law', hint: 'Deep Vehicle Code & edge cases'},
    {id: 'interactive', label: '🎯 Drill', hint: 'Interactive road scenario check'},
  ];

  function readChatRole() {
    try {
      const saved = localStorage.getItem(CHAT_ROLE_KEY);
      return CHAT_ROLES.some((r) => r.id === saved) ? saved : 'general';
    } catch {
      return 'general';
    }
  }

  function writeChatRole(role) {
    try {
      localStorage.setItem(CHAT_ROLE_KEY, role);
    } catch {}
  }

  function readPersistedChat() {
    try {
      const raw = JSON.parse(localStorage.getItem(CHAT_HISTORY_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((m) => m && (m.role === 'user' || m.role === 'instructor') && typeof m.text === 'string')
        .slice(-24);
    } catch {
      return [];
    }
  }

  function writePersistedChat(list) {
    try {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(list.slice(-24)));
    } catch {}
  }

  const chatHistory = readPersistedChat();
  let activeChatRole = readChatRole();
  let chatRoleButtons = [];
  let panelOpen = false;
  let chatBusy = false;

  let fabBtn, panelEl, panelTitleEl, panelCtxEl, messagesEl, startersEl, inputEl, micBtn, sendBtn, micHintEl, clearBtn;

  function syncChatRoleButtons() {
    for (const btn of chatRoleButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.role === activeChatRole));
    }
  }

  function renderPanelCopy() {
    const copy = t();
    if (fabBtn) fabBtn.lastElementChild.textContent = copy.askBtn;
    if (panelTitleEl) panelTitleEl.textContent = copy.panelTitle;
    if (inputEl) inputEl.placeholder = copy.placeholder;
    if (micBtn && !micBtn.classList.contains('is-recording')) micBtn.textContent = copy.holdMic;
    if (sendBtn) sendBtn.textContent = copy.send;
    if (clearBtn) clearBtn.textContent = copy.clear;
    if (micHintEl) micHintEl.textContent = copy.micHint;
    syncChatRoleButtons();
    updatePanelContextLabel();
    renderStarters();
  }

  function updatePanelContextLabel() {
    if (!panelCtxEl) return;
    const ctx = getCurrentContext();
    panelCtxEl.textContent = ctx.label || 'California DMV Prep';
  }

  function renderStarters() {
    if (!startersEl) return;
    startersEl.replaceChildren();
    if (chatHistory.length > 0) {
      startersEl.hidden = true;
      return;
    }
    startersEl.hidden = false;
    for (const qText of t().starters) {
      const b = el('button', qText, 'ds-ai-starter-btn');
      b.type = 'button';
      b.onclick = () => sendInstructorQuestion(qText, false);
      startersEl.appendChild(b);
    }
  }

  function appendMessage(role, text, extra = {}) {
    const cls =
      role === 'user'
        ? 'ds-ai-msg ds-ai-msg--user'
        : role === 'error'
          ? 'ds-ai-msg ds-ai-msg--error'
          : 'ds-ai-msg ds-ai-msg--bot';
    const box = el('div', '', cls);

    if (extra.unsure) {
      box.appendChild(el('span', t().unsureNote, 'ds-ai-unsure-note'));
    }
    box.appendChild(el('div', text));

    if (role === 'instructor') {
      const meta = el('div', '', 'ds-ai-msg-meta');
      const hearBtn = el('button', t().hear, 'ds-ai-hear-btn');
      hearBtn.type = 'button';
      const speakLang = extra.lang || getLang();
      hearBtn.onclick = () => speakTextOutLoud(text, speakLang, hearBtn);
      meta.appendChild(hearBtn);

      if (extra.dmvRef?.url) {
        meta.appendChild(dmvLinkNode(`${extra.dmvRef.title} ↗`, extra.dmvRef.url));
      }
      box.appendChild(meta);
    }

    messagesEl.appendChild(box);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return box;
  }

  async function sendInstructorQuestion(questionText, spokenInput = false) {
    const clean = String(questionText || '').trim();
    if (!clean || chatBusy) return;

    if (!navigator.onLine) {
      appendMessage('error', t().offlineNote);
      return;
    }

    chatBusy = true;
    inputEl.value = '';
    sendBtn.disabled = true;
    micBtn.disabled = true;

    appendMessage('user', clean);
    chatHistory.push({role: 'user', text: clean});
    writePersistedChat(chatHistory);
    renderStarters();

    const loadingNode = appendMessage('instructor', '…');
    const lang = getLang();
    const ctx = getCurrentContext();

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question: clean,
          lang,
          role: activeChatRole,
          context: {
            page: ctx.page,
            title: ctx.title,
            summary: ctx.summary,
            refs: ctx.refs,
          },
          history: chatHistory.slice(-12),
        }),
      });

      const data = await res.json().catch(() => ({}));
      loadingNode.remove();

      if (!res.ok) {
        appendMessage('error', data.error || 'Could not reach the instructor right now.');
      } else {
        const answer = data.answer || '';
        chatHistory.push({
          role: 'instructor',
          text: answer,
          unsure: Boolean(data.unsure),
          dmvRef: data.dmvRef || null,
          lang,
        });
        writePersistedChat(chatHistory);
        const msgBox = appendMessage('instructor', answer, {
          unsure: data.unsure,
          dmvRef: data.dmvRef,
          lang,
        });
        if (spokenInput && answer) {
          const hearBtn = msgBox.querySelector('.ds-ai-hear-btn');
          speakTextOutLoud(answer, lang, hearBtn);
        }
      }
    } catch {
      loadingNode.remove();
      appendMessage('error', t().offlineNote);
    } finally {
      chatBusy = false;
      sendBtn.disabled = false;
      micBtn.disabled = false;
      inputEl.focus();
    }
  }

  // Hold-to-talk microphone capture -> /api/ai/transcribe -> /api/ai/ask
  let mediaRecorder = null;
  let mediaStream = null;
  let recordedChunks = [];
  let recordStartedAt = 0;
  let isHoldingMic = false;

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = String(reader.result || '');
        const comma = result.indexOf(',');
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.onerror = () => reject(new Error('Read failed'));
      reader.readAsDataURL(blob);
    });
  }

  let micTimerInterval = null;
  let micMaxTimeout = null;

  function clearMicTimers() {
    if (micTimerInterval) {
      clearInterval(micTimerInterval);
      micTimerInterval = null;
    }
    if (micMaxTimeout) {
      clearTimeout(micMaxTimeout);
      micMaxTimeout = null;
    }
  }

  function cleanupMicStream() {
    clearMicTimers();
    if (mediaStream) {
      mediaStream.getTracks().forEach((tr) => tr.stop());
      mediaStream = null;
    }
    mediaRecorder = null;
    isHoldingMic = false;
    micBtn.classList.remove('is-recording');
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.textContent = t().holdMic;
  }

  async function toggleMicRecording() {
    if (isHoldingMic) {
      stopHoldMic();
      return;
    }
    if (chatBusy) return;
    if (!navigator.onLine) {
      appendMessage('error', t().offlineNote);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      appendMessage('error', 'Microphone recording is not supported in this browser. You can type your question instead.');
      return;
    }

    stopAudio();
    if (window.drivingGuide?.stop) window.drivingGuide.stop();

    isHoldingMic = true;
    recordStartedAt = performance.now();
    micBtn.classList.add('is-recording');
    micBtn.setAttribute('aria-pressed', 'true');
    micBtn.textContent = `${t().listening} 0:00`;

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({audio: true});
      if (!isHoldingMic) {
        cleanupMicStream();
        return;
      }

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenType = preferredTypes.find((type) => MediaRecorder.isTypeSupported?.(type)) || '';
      recordedChunks = [];
      mediaRecorder = chosenType
        ? new MediaRecorder(mediaStream, {mimeType: chosenType})
        : new MediaRecorder(mediaStream);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const duration = performance.now() - recordStartedAt;
        const mimeType = mediaRecorder?.mimeType || chosenType || 'audio/webm';
        const chunks = recordedChunks.slice();
        cleanupMicStream();

        if (duration < 320 || !chunks.length) {
          micHintEl.textContent = t().micHint;
          return;
        }

        const blob = new Blob(chunks, {type: mimeType});
        if (blob.size < 400) {
          micHintEl.textContent = 'No speech detected. Tap the mic, speak clearly, then tap Stop.';
          return;
        }

        micHintEl.textContent = t().transcribing;
        chatBusy = true;
        sendBtn.disabled = true;
        micBtn.disabled = true;

        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              audioBase64,
              mimeType,
              lang: getLang(),
            }),
          });
          const data = await res.json().catch(() => ({}));
          chatBusy = false;
          sendBtn.disabled = false;
          micBtn.disabled = false;
          micHintEl.textContent = t().micHint;

          if (!res.ok) {
            appendMessage('error', data.error || 'Could not transcribe audio.');
            return;
          }
          const transcript = String(data.transcript || '').trim();
          if (!transcript) {
            micHintEl.textContent = 'Could not hear words clearly. Tap the mic and try again.';
            return;
          }
          sendInstructorQuestion(transcript, true);
        } catch {
          chatBusy = false;
          sendBtn.disabled = false;
          micBtn.disabled = false;
          micHintEl.textContent = t().micHint;
          appendMessage('error', t().offlineNote);
        }
      };

      mediaRecorder.start();
      micTimerInterval = setInterval(() => {
        if (!isHoldingMic) return;
        const sec = Math.floor((performance.now() - recordStartedAt) / 1000);
        const mm = Math.floor(sec / 60);
        const ss = String(sec % 60).padStart(2, '0');
        micBtn.textContent = `${t().listening} ${mm}:${ss}`;
      }, 250);
      // Auto-stop safely at 30 seconds to stay well under audio payload limits
      micMaxTimeout = setTimeout(() => {
        if (isHoldingMic) stopHoldMic();
      }, 30000);
    } catch {
      cleanupMicStream();
      appendMessage('error', 'Microphone access was blocked. Allow microphone permission or type your question.');
    }
  }

  function stopHoldMic() {
    if (!isHoldingMic) return;
    isHoldingMic = false;
    clearMicTimers();
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try {
        mediaRecorder.stop();
      } catch {
        cleanupMicStream();
      }
    } else {
      cleanupMicStream();
    }
  }

  function setPanelOpen(open) {
    panelOpen = open;
    panelEl.hidden = !open;
    fabBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      setSettingsOpen(false);
      if (bmOpen) setBookmarksOpen(false);
      if (examOpen) setExamOpen(false);
      updatePanelContextLabel();
      renderStarters();
      inputEl.focus();
    } else if (isHoldingMic) {
      cleanupMicStream();
    }
  }

  function mountInstructorPanel() {
    if (document.getElementById('ds-ai-fab')) return;

    fabBtn = el('button', '', 'ds-ai-fab');
    fabBtn.id = 'ds-ai-fab';
    fabBtn.type = 'button';
    fabBtn.setAttribute('aria-expanded', 'false');
    fabBtn.setAttribute('aria-controls', 'ds-ai-panel');

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '2');
    icon.setAttribute('aria-hidden', 'true');
    const p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p1.setAttribute('d', 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z');
    icon.appendChild(p1);
    fabBtn.append(icon, el('span', t().askBtn));
    fabBtn.onclick = () => setPanelOpen(!panelOpen);

    panelEl = el('aside', '', 'ds-ai-panel');
    panelEl.id = 'ds-ai-panel';
    panelEl.hidden = true;
    panelEl.setAttribute('aria-label', 'Ask the Instructor');

    // Stop test.html global keyboard shortcuts from firing while interacting with the panel
    panelEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setPanelOpen(false);
        fabBtn.focus();
      }
      e.stopPropagation();
    });

    const head = el('div', '', 'ds-ai-panel-head');
    const titleGroup = el('div', '', 'ds-ai-panel-title-group');
    panelTitleEl = el('div', t().panelTitle, 'ds-ai-panel-title');
    panelCtxEl = el('div', '', 'ds-ai-panel-context');
    titleGroup.append(panelTitleEl, panelCtxEl);

    const headActions = el('div', '', 'ds-ai-panel-head-actions');
    const panelLang = buildLangSelect();
    clearBtn = el('button', t().clear, 'ds-ai-icon-btn');
    clearBtn.type = 'button';
    clearBtn.onclick = () => {
      chatHistory.length = 0;
      writePersistedChat([]);
      messagesEl.replaceChildren();
      renderStarters();
    };
    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close instructor panel');
    closeBtn.onclick = () => setPanelOpen(false);
    headActions.append(panelLang, clearBtn, closeBtn);
    head.append(titleGroup, headActions);

    const roleBar = el('div', '', 'ds-ai-role-bar');
    roleBar.setAttribute('role', 'group');
    roleBar.setAttribute('aria-label', 'Instructor mode');
    chatRoleButtons = CHAT_ROLES.map((r) => {
      const b = el('button', r.label, 'ds-ai-role-btn');
      b.type = 'button';
      b.dataset.role = r.id;
      b.title = r.hint;
      b.setAttribute('aria-pressed', String(r.id === activeChatRole));
      b.onclick = () => {
        activeChatRole = r.id;
        writeChatRole(r.id);
        syncChatRoleButtons();
      };
      roleBar.appendChild(b);
      return b;
    });

    messagesEl = el('div', '', 'ds-ai-messages');
    startersEl = el('div', '', 'ds-ai-starters');

    // Hydrate persisted multi-turn conversation history
    for (const savedMsg of chatHistory) {
      appendMessage(savedMsg.role, savedMsg.text, {
        unsure: savedMsg.unsure,
        dmvRef: savedMsg.dmvRef,
        lang: savedMsg.lang,
      });
    }

    const composer = el('form', '', 'ds-ai-composer');
    inputEl = el('input');
    inputEl.type = 'text';
    inputEl.autocomplete = 'off';
    inputEl.placeholder = t().placeholder;
    inputEl.setAttribute('aria-label', 'Ask the driving instructor');

    micBtn = el('button', t().holdMic, 'ds-ai-mic-btn');
    micBtn.type = 'button';
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.setAttribute('aria-label', 'Tap to start or stop speaking a question');
    micBtn.addEventListener('click', toggleMicRecording);

    sendBtn = el('button', t().send, 'ds-ai-send-btn');
    sendBtn.type = 'submit';

    composer.onsubmit = (e) => {
      e.preventDefault();
      sendInstructorQuestion(inputEl.value, false);
    };
    composer.append(inputEl, micBtn, sendBtn);

    micHintEl = el('div', t().micHint, 'ds-ai-mic-hint');

    panelEl.append(head, roleBar, messagesEl, startersEl, composer, micHintEl);
    document.body.append(fabBtn, panelEl);
    renderPanelCopy();
  }

  // =========================================================================
  // 3. "WHY? EXPLAIN IT TO ME" IN VISUAL TEST
  // =========================================================================
  const whyCache = new Map(); // `${key}|${selected}|${lang}` -> data
  let activeWhyContainer = null;

  function renderWhyCardContent(card, data, scene, lang) {
    const copy = t();
    card.replaceChildren();

    const s1 = el('div', '', 'ds-ai-why-section');
    s1.append(el('strong', copy.whyRuleLabel), el('p', data.ruleExplanation));

    const s2 = el('div', '', 'ds-ai-why-section');
    s2.append(
      el('strong', data.isCorrect ? copy.whySpottedLabel : copy.whyMissedLabel),
      el('p', data.visualCue),
    );

    card.append(s1, s2);

    if (data.quickTip) {
      const tip = el('div', `${copy.whyTipLabel}: ${data.quickTip}`, 'ds-ai-why-tip');
      card.appendChild(tip);
    }

    const footer = el('div', '', 'ds-ai-why-footer');
    const hearBtn = el('button', copy.hear, 'ds-ai-hear-btn');
    hearBtn.type = 'button';
    const spokenSummary = [data.ruleExplanation, data.visualCue, data.quickTip].filter(Boolean).join(' ');
    hearBtn.onclick = () => speakTextOutLoud(spokenSummary, lang, hearBtn);

    const followBtn = el('button', copy.askFollowUp, 'ds-ai-hear-btn');
    followBtn.type = 'button';
    followBtn.onclick = () => {
      setPanelOpen(true);
      inputEl.focus();
    };

    footer.append(hearBtn, followBtn, dmvLinkNode(copy.dmvLink, scene.source));
    card.appendChild(footer);
  }

  async function loadWhyExplanation(wrap, btnEl, scene, selectedIndex) {
    const lang = getLang();
    const cacheKey = `${scene.key}|${selectedIndex}|${lang}`;

    let card = wrap.querySelector('.ds-ai-why-card');
    if (!card) {
      card = el('div', '', 'ds-ai-why-card');
      wrap.appendChild(card);
    }
    card.dataset.sceneKey = scene.key;
    card.dataset.selectedIndex = String(selectedIndex);

    if (whyCache.has(cacheKey)) {
      renderWhyCardContent(card, whyCache.get(cacheKey), scene, lang);
      return;
    }

    if (!navigator.onLine) {
      card.replaceChildren(el('p', t().offlineNote));
      return;
    }

    btnEl.disabled = true;
    card.replaceChildren(el('p', t().whyLoading));

    try {
      const res = await fetch('/api/ai/why', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          lang,
          scene: {
            key: scene.key,
            title: scene.title,
            setting: scene.setting,
            prompt: scene.prompt,
            choices: scene.choices,
            answerIndex: scene.answer,
            selectedIndex,
            why: scene.why,
            action: scene.action,
            description: scene.description,
            source: scene.source,
            topic: scene.topic,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        card.replaceChildren(el('p', data.error || 'Could not load explanation right now.'));
      } else {
        whyCache.set(cacheKey, data);
        renderWhyCardContent(card, data, scene, lang);
      }
    } catch {
      card.replaceChildren(el('p', t().offlineNote));
    } finally {
      btnEl.disabled = false;
    }
  }

  function injectWhyButtonIfNeeded() {
    if (!isTestPage || typeof window.__dsTestContext !== 'function') return;
    const ctx = window.__dsTestContext();
    const area = document.getElementById('decision');
    if (!area) return;

    const existing = area.querySelector('.ds-ai-why-wrap');
    if (existing) existing.remove();
    activeWhyContainer = null;

    if ((ctx.phase !== 'answer' && ctx.phase !== 'review') || !ctx.question) return;

    const wrap = el('div', '', 'ds-ai-why-wrap');
    const btnEl = el('button', t().whyBtn, 'ds-ai-why-btn');
    btnEl.type = 'button';
    btnEl.onclick = () => loadWhyExplanation(wrap, btnEl, ctx.question, ctx.selected);
    wrap.appendChild(btnEl);

    const feedbackEl = area.querySelector('.feedback');
    if (feedbackEl) {
      feedbackEl.insertAdjacentElement('afterend', wrap);
    } else {
      area.appendChild(wrap);
    }
    activeWhyContainer = {wrap, btnEl, scene: ctx.question, selectedIndex: ctx.selected};
  }

  // =========================================================================
  // 4. AI STUDY COACH (Reads Saved Wrong Answers from localStorage)
  // =========================================================================
  function readSavedTestResultForCoach() {
    // 1. Live finished session on test.html
    if (isTestPage && typeof window.__dsTestContext === 'function') {
      const ctx = window.__dsTestContext();
      if (ctx.session && ctx.phase === 'results') {
        const questions = getTestData()?.questions || [];
        return buildCoachPayloadFromSession(ctx.session, questions);
      }
    }

    // 2. Fallback: saved session in localStorage (used on index.html #study-plan)
    try {
      const raw = localStorage.getItem(TEST_STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !Array.isArray(session.keys) || !Array.isArray(session.answers)) return null;
      const bookData = getBookData();
      const visualQuestions = bookData?.visualQuestions || [];
      if (!visualQuestions.length) return null;
      return buildCoachPayloadFromSession(session, visualQuestions);
    } catch {
      return null;
    }
  }

  function buildCoachPayloadFromSession(session, questionBank) {
    const byKey = Object.fromEntries(questionBank.map((q) => [q.key, q]));
    const missedItems = [];
    let totalAnswered = 0;
    let totalCorrect = 0;

    session.keys.forEach((key, idx) => {
      const ans = session.answers[idx];
      const item = byKey[key];
      if (!item || ans === null || ans === undefined) return;
      totalAnswered++;
      if (ans === item.answer) {
        totalCorrect++;
      } else {
        missedItems.push({
          key: item.key,
          title: item.title,
          topic: item.topic,
          userChoice: item.choices?.[ans] || `Option ${ans + 1}`,
          correctChoice: item.choices?.[item.answer] || '',
          why: item.why || '',
        });
      }
    });

    if (!totalAnswered) return null;
    return {totalAnswered, totalCorrect, missedItems};
  }

  function getChaptersCatalog() {
    const book = getBookData();
    if (book?.chapters?.length) {
      return book.chapters.map((c) => ({id: c.id, title: c.title}));
    }
    return FALLBACK_CHAPTERS;
  }

  function readCoachCache() {
    try {
      return JSON.parse(localStorage.getItem(COACH_CACHE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeCoachCache(cacheObj) {
    try {
      localStorage.setItem(COACH_CACHE_KEY, JSON.stringify(cacheObj));
    } catch {}
  }

  function chapterHref(chapterId, missedKeys) {
    const reviewParam = missedKeys.length ? `?review=${encodeURIComponent(missedKeys.join(','))}` : '';
    return `index.html${reviewParam}#${encodeURIComponent(chapterId)}`;
  }

  function retestHref(missedKeys) {
    return `test.html?retest=${encodeURIComponent(missedKeys.join(','))}`;
  }

  function renderCoachPlanContent(bodyEl, plan, missedKeys, chapters) {
    const copy = t();
    const titleById = Object.fromEntries(chapters.map((c) => [c.id, c.title]));
    bodyEl.replaceChildren();

    if (plan.reasonPattern) {
      const pattern = el('div', '', 'ds-ai-coach-pattern');
      pattern.append(el('strong', copy.coachPattern), el('span', plan.reasonPattern));
      bodyEl.appendChild(pattern);
    }

    if (Array.isArray(plan.weakestTopics) && plan.weakestTopics.length) {
      bodyEl.appendChild(el('div', copy.coachWeakest, 'ds-ai-coach-subhead'));
      const grid = el('div', '', 'ds-ai-coach-grid');
      for (const topic of plan.weakestTopics.slice(0, 3)) {
        const card = el('div', '', 'ds-ai-coach-topic');
        const top = el('div', '', 'ds-ai-coach-topic-top');
        top.append(
          el('strong', titleById[topic.topicId] || topic.topicTitle),
          el('span', `${topic.missCount || 1} missed`, 'ds-ai-coach-count'),
        );
        card.append(top);
        if (topic.focusTip) card.appendChild(el('p', topic.focusTip));
        const links = el('div', '', 'ds-ai-coach-links');
        const link = el('a', `Study ${titleById[topic.topicId] || topic.topicTitle} →`);
        link.href = chapterHref(topic.topicId, missedKeys);
        links.appendChild(link);
        card.appendChild(links);
        grid.appendChild(card);
      }
      bodyEl.appendChild(grid);
    }

    if (Array.isArray(plan.reviewPlan) && plan.reviewPlan.length) {
      bodyEl.appendChild(el('div', copy.coachPlan, 'ds-ai-coach-subhead'));
      const grid = el('div', '', 'ds-ai-coach-grid');
      for (const day of plan.reviewPlan.slice(0, 3)) {
        const card = el('div', '', 'ds-ai-coach-day');
        card.append(
          el('strong', `Day ${day.day}: ${day.headline}`),
          el('p', day.action),
        );
        const links = el('div', '', 'ds-ai-coach-links');
        for (const chId of day.chapterIds || []) {
          const chLink = el('a', `${titleById[chId] || chId} →`);
          chLink.href = chapterHref(chId, missedKeys);
          links.appendChild(chLink);
        }
        if (day.includeRetest && missedKeys.length) {
          const rt = el('a', `Retest ${missedKeys.length} scenes →`, 'ds-ai-retest-cta');
          rt.href = retestHref(missedKeys);
          links.appendChild(rt);
        }
        card.appendChild(links);
        grid.appendChild(card);
      }
      bodyEl.appendChild(grid);
    }
  }

  async function populateCoachCard(card, payload, forceRefresh = false) {
    const copy = t();
    const lang = getLang();
    const chapters = getChaptersCatalog();
    const bodyEl = card.querySelector('.ds-ai-coach-body');
    const refreshBtn = card.querySelector('.ds-ai-coach-refresh');

    if (!payload.missedItems.length) {
      bodyEl.replaceChildren(el('p', copy.coachPerfect));
      const links = el('div', '', 'ds-ai-coach-links');
      const testDayLink = el('a', 'Test day checklist →');
      testDayLink.href = 'index.html#test-day';
      links.appendChild(testDayLink);
      bodyEl.appendChild(links);
      if (refreshBtn) refreshBtn.hidden = true;
      return;
    }

    const missedKeys = payload.missedItems.map((m) => m.key);
    const sig = `${lang}|${payload.missedItems.map((m) => `${m.key}:${m.userChoice}`).join(',')}`;
    const cache = readCoachCache();

    if (!forceRefresh && cache[sig]) {
      renderCoachPlanContent(bodyEl, cache[sig], missedKeys, chapters);
      return;
    }

    if (!navigator.onLine) {
      bodyEl.replaceChildren(el('p', copy.offlineNote));
      return;
    }

    if (refreshBtn) refreshBtn.disabled = true;
    bodyEl.replaceChildren(el('p', copy.coachLoading));

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          lang,
          totalAnswered: payload.totalAnswered,
          totalCorrect: payload.totalCorrect,
          missedItems: payload.missedItems,
          chapters,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        bodyEl.replaceChildren(el('p', data.error || 'Could not generate study coach plan right now.'));
      } else {
        cache[sig] = data;
        // Keep cache small
        const keys = Object.keys(cache);
        if (keys.length > 6) delete cache[keys[0]];
        writeCoachCache(cache);
        renderCoachPlanContent(bodyEl, data, missedKeys, chapters);
      }
    } catch {
      bodyEl.replaceChildren(el('p', copy.offlineNote));
    } finally {
      if (refreshBtn) refreshBtn.disabled = false;
    }
  }

  function mountStudyCoachIfNeeded() {
    const payload = readSavedTestResultForCoach();

    // Target 1: test.html Results screen
    if (isTestPage) {
      const area = document.getElementById('decision');
      if (!area) return;
      const old = area.querySelector('.ds-ai-coach-card');
      if (old) old.remove();
      if (!payload) return;

      const card = buildCoachCardShell(payload);
      const resultList = area.querySelector('.result-list');
      if (resultList) resultList.insertAdjacentElement('beforebegin', card);
      else area.appendChild(card);
      populateCoachCard(card, payload, false);
      return;
    }

    // Target 2: index.html #study-plan view (when saved visual test results exist)
    if (isBookPage) {
      const planSection = document.getElementById('study-plan');
      if (!planSection || planSection.hidden) return;
      const old = planSection.querySelector('.ds-ai-coach-card');
      if (old) old.remove();
      if (!payload || !payload.missedItems.length) return;

      const card = buildCoachCardShell(payload);
      const topicsNode = document.getElementById('study-topics');
      if (topicsNode) topicsNode.insertAdjacentElement('beforebegin', card);
      else planSection.appendChild(card);
      populateCoachCard(card, payload, false);
    }
  }

  function buildCoachCardShell(payload) {
    const copy = t();
    const card = el('section', '', 'ds-ai-coach-card');
    card.setAttribute('aria-label', copy.coachKicker);

    const head = el('div', '', 'ds-ai-coach-head');
    const left = el('div');
    left.append(el('div', copy.coachKicker, 'ds-ai-coach-kicker'), el('h3', copy.coachTitle));

    const actions = el('div', '', 'ds-ai-coach-actions');
    const refreshBtn = el('button', copy.coachRefresh, 'ds-ai-secondary-btn ds-ai-coach-refresh');
    refreshBtn.type = 'button';
    refreshBtn.onclick = () => populateCoachCard(card, payload, true);
    actions.appendChild(refreshBtn);

    head.append(left, actions);
    const bodyEl = el('div', '', 'ds-ai-coach-body');
    card.append(head, bodyEl);
    return card;
  }

  // =========================================================================
  // 5. CALIFORNIA DMV NEWS UPDATES (Google Search Grounding)
  // =========================================================================
  const NEWS_CACHE_KEY = 'ds-ai-dmv-news-cache-v2';
  const OFFICIAL_DMV_NEWS_URL = 'https://www.dmv.ca.gov/portal/news-and-media/';
  let newsOpen = false;
  let newsTopic = 'all';
  let newsBackdropEl = null;
  let newsTitleEl = null;
  let newsSubtitleEl = null;
  let newsBodyEl = null;
  let newsRefreshBtn = null;
  let newsTabButtons = [];

  function readNewsCache() {
    try {
      return JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeNewsCache(obj) {
    try {
      localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(obj));
    } catch {}
  }

  function renderNewsCopy() {
    const copy = t();
    if (newsTriggerBtn && newsTriggerBtn.firstChild) {
      newsTriggerBtn.firstChild.textContent = `📰 ${copy.newsBtn}`;
    }
    if (newsTitleEl) newsTitleEl.textContent = copy.newsTitle;
    if (newsSubtitleEl) newsSubtitleEl.textContent = copy.newsSubtitle;
    if (newsRefreshBtn) newsRefreshBtn.textContent = copy.newsRefresh;
    for (const btn of newsTabButtons) {
      if (btn.dataset.topic === 'all') btn.textContent = copy.newsTabAll;
      else if (btn.dataset.topic === 'laws') btn.textContent = copy.newsTabLaws;
      else if (btn.dataset.topic === 'permits') btn.textContent = copy.newsTabPermits;
      btn.setAttribute('aria-pressed', String(btn.dataset.topic === newsTopic));
    }
  }

  function renderNewsResult(data, lang) {
    const copy = t();
    newsBodyEl.replaceChildren();

    const metaBar = el('div', '', 'ds-ai-news-meta-bar');
    const updatedLabel = data.fetchedAt
      ? `Updated ${new Date(data.fetchedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}`
      : '';
    metaBar.appendChild(el('span', updatedLabel));

    const spokenText = [
      data.summary,
      ...(Array.isArray(data.items) ? data.items.slice(0, 3).map((i) => `${i.headline}. ${i.details || ''}`) : []),
    ]
      .filter(Boolean)
      .join(' ');
    if (spokenText) {
      const hearBtn = el('button', copy.hear, 'ds-ai-hear-btn');
      hearBtn.type = 'button';
      hearBtn.onclick = () => speakTextOutLoud(spokenText, lang, hearBtn);
      metaBar.appendChild(hearBtn);
    }
    newsBodyEl.appendChild(metaBar);

    if (data.summary) {
      newsBodyEl.appendChild(el('div', data.summary, 'ds-ai-news-summary'));
    }

    if (Array.isArray(data.items) && data.items.length) {
      const list = el('div', '', 'ds-ai-news-list');
      for (const item of data.items) {
        const card = el('article', '', 'ds-ai-news-item');
        const head = el('div', '', 'ds-ai-news-item-head');
        head.appendChild(el('strong', item.headline || 'Update'));
        if (item.date) head.appendChild(el('span', item.date, 'ds-ai-date'));
        card.appendChild(head);
        if (item.details) card.appendChild(el('p', item.details));
        if (item.url && isSafeDmvUrl(item.url)) {
          const link = el('a', copy.newsReadRelease, 'ds-ai-news-item-link');
          link.href = item.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          card.appendChild(link);
        }
        list.appendChild(card);
      }
      newsBodyEl.appendChild(list);
    }

    const sourcesBox = el('div', '', 'ds-ai-news-sources');
    sourcesBox.appendChild(el('div', copy.newsSources, 'ds-ai-news-sources-label'));
    const linksWrap = el('div', '', 'ds-ai-news-source-links');

    const safeSources = Array.isArray(data.sources) ? data.sources.filter((s) => isSafeHttpUrl(s?.url)) : [];
    for (const src of safeSources) {
      const a = el('a', `${src.title || src.url} ↗`);
      a.href = src.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      linksWrap.appendChild(a);
    }

    // Always include direct official CA DMV Newsroom link
    const officialA = el('a', copy.newsOfficialLink);
    officialA.href = isSafeDmvUrl(data.officialNewsUrl) ? data.officialNewsUrl : OFFICIAL_DMV_NEWS_URL;
    officialA.target = '_blank';
    officialA.rel = 'noopener noreferrer';
    linksWrap.appendChild(officialA);

    sourcesBox.appendChild(linksWrap);
    newsBodyEl.appendChild(sourcesBox);
  }

  function renderNewsStatus(message, officialUrl) {
    const copy = t();
    newsBodyEl.replaceChildren();
    const box = el('div', '', 'ds-ai-news-status');
    box.appendChild(el('div', message));
    const linksWrap = el('div', '', 'ds-ai-news-source-links');
    const a = el('a', copy.newsOfficialLink);
    a.href = isSafeDmvUrl(officialUrl) ? officialUrl : OFFICIAL_DMV_NEWS_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    linksWrap.appendChild(a);
    box.appendChild(linksWrap);
    newsBodyEl.appendChild(box);
  }

  async function loadDmvNews(forceRefresh = false) {
    if (!newsBodyEl) return;
    const copy = t();
    const lang = getLang();
    const key = `${newsTopic}|${lang}`;
    const cache = readNewsCache();
    const hit = cache[key];

    if (!forceRefresh && hit && hit.expiresAt && hit.expiresAt > Date.now()) {
      renderNewsResult(hit.data, lang);
      return;
    }

    if (!navigator.onLine) {
      renderNewsStatus(copy.newsOffline, OFFICIAL_DMV_NEWS_URL);
      return;
    }

    if (newsRefreshBtn) newsRefreshBtn.disabled = true;
    newsBodyEl.replaceChildren(el('p', copy.newsLoading));

    try {
      const res = await fetch('/api/ai/dmv-news', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({topic: newsTopic, lang, refresh: forceRefresh}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        renderNewsStatus(data.error || 'Could not fetch California DMV news right now.', data.officialNewsUrl);
        return;
      }
      cache[key] = {expiresAt: Date.now() + 10 * 60 * 1000, data};
      writeNewsCache(cache);
      renderNewsResult(data, lang);
    } catch {
      renderNewsStatus(copy.newsOffline, OFFICIAL_DMV_NEWS_URL);
    } finally {
      if (newsRefreshBtn) newsRefreshBtn.disabled = false;
    }
  }

  function setNewsOpen(open) {
    newsOpen = open;
    if (newsBackdropEl) newsBackdropEl.hidden = !open;
    if (newsTriggerBtn) newsTriggerBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      setSettingsOpen(false);
      if (bmOpen) setBookmarksOpen(false);
      if (examOpen) setExamOpen(false);
      renderNewsCopy();
      loadDmvNews(false);
    }
  }

  function mountNewsModal() {
    if (document.getElementById('ds-ai-news-backdrop')) return;

    newsBackdropEl = el('div', '', 'ds-ai-news-backdrop');
    newsBackdropEl.id = 'ds-ai-news-backdrop';
    newsBackdropEl.hidden = true;
    newsBackdropEl.addEventListener('click', (e) => {
      if (e.target === newsBackdropEl) setNewsOpen(false);
    });

    const modal = el('section', '', 'ds-ai-news-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'California DMV News Updates');
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setNewsOpen(false);
        newsTriggerBtn?.focus();
      }
      e.stopPropagation();
    });

    const head = el('div', '', 'ds-ai-panel-head');
    const titleGroup = el('div', '', 'ds-ai-panel-title-group');
    newsTitleEl = el('div', t().newsTitle, 'ds-ai-panel-title');
    newsSubtitleEl = el('div', t().newsSubtitle, 'ds-ai-panel-context');
    titleGroup.append(newsTitleEl, newsSubtitleEl);

    const headActions = el('div', '', 'ds-ai-panel-head-actions');
    const modalLang = buildLangSelect();
    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close DMV news');
    closeBtn.onclick = () => setNewsOpen(false);
    headActions.append(modalLang, closeBtn);
    head.append(titleGroup, headActions);

    const tabsBar = el('div', '', 'ds-ai-news-tabs');
    const tabGroup = el('div', '', 'ds-ai-news-tab-group');
    newsTabButtons = ['all', 'laws', 'permits'].map((topicId) => {
      const btn = el('button', '', 'ds-ai-news-tab');
      btn.type = 'button';
      btn.dataset.topic = topicId;
      btn.onclick = () => {
        newsTopic = topicId;
        renderNewsCopy();
        loadDmvNews(false);
      };
      tabGroup.appendChild(btn);
      return btn;
    });

    newsRefreshBtn = el('button', t().newsRefresh, 'ds-ai-secondary-btn');
    newsRefreshBtn.type = 'button';
    newsRefreshBtn.onclick = () => loadDmvNews(true);
    tabsBar.append(tabGroup, newsRefreshBtn);

    newsBodyEl = el('div', '', 'ds-ai-news-body');
    modal.append(head, tabsBar, newsBodyEl);
    newsBackdropEl.appendChild(modal);
    document.body.appendChild(newsBackdropEl);
    renderNewsCopy();
  }

  // =========================================================================
  // FEATURE 6: STUDY BOOK BOOKMARKS (Offline localStorage + Flashcard Review)
  // =========================================================================
  let bmTriggerBtn = null;
  let bmTriggerLabelEl = null;
  let bmTriggerBadgeEl = null;
  let bmRailBtn = null;
  let bmRailLabelEl = null;
  let bmRailCountEl = null;
  let bmSceneBtn = null;

  let bmBackdropEl = null;
  let bmTitleEl = null;
  let bmSubtitleEl = null;
  let bmModeButtons = [];
  let bmFilterButtons = [];
  let bmClearBtn = null;
  let bmBodyEl = null;

  let bmOpen = false;
  let bmMode = 'list'; // 'list' | 'flash'
  let bmFilter = 'all'; // 'all' | 'sign' | 'rule' | 'scene'
  let bmFlashIndex = 0;
  let bmFlashRevealed = false;
  let bmEditingNoteId = null;
  let bmConfirmClearTimer = null;
  let bmConfirmClearArmed = false;

  let staticSignSvgMap = null;

  function getStaticSignSvg(title) {
    if (!title) return null;
    if (!staticSignSvgMap) {
      staticSignSvgMap = new Map();
      const data = getBookData();
      const signsCh = data?.chapters?.find((c) => c.id === 'signs');
      if (signsCh && typeof signsCh.body === 'string') {
        try {
          const doc = new DOMParser().parseFromString(signsCh.body, 'text/html');
          doc.querySelectorAll('.sign-card').forEach((card) => {
            const strong = card.querySelector('figcaption strong');
            const svg = card.querySelector('svg');
            const key = strong?.textContent?.trim();
            if (key && svg) {
              staticSignSvgMap.set(key, svg);
            }
          });
        } catch {}
      }
    }
    const found = staticSignSvgMap.get(title);
    return found ? found.cloneNode(true) : null;
  }

  function readBookmarks() {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string')
        .map((item) => ({
          id: item.id,
          kind: ['chapter', 'sign', 'rule', 'distance', 'scene'].includes(item.kind) ? item.kind : 'rule',
          title: item.title,
          detail: typeof item.detail === 'string' ? item.detail : '',
          chapterId: typeof item.chapterId === 'string' ? item.chapterId : '',
          chapterTitle: typeof item.chapterTitle === 'string' ? item.chapterTitle : '',
          hash: typeof item.hash === 'string' ? item.hash : item.chapterId || '',
          sceneIndex: typeof item.sceneIndex === 'number' ? item.sceneIndex : null,
          imgSrc:
            typeof item.imgSrc === 'string' && item.imgSrc.startsWith('data:image/')
              ? item.imgSrc
              : '',
          svgKey: typeof item.svgKey === 'string' ? item.svgKey : '',
          note: typeof item.note === 'string' ? item.note : '',
          savedAt: typeof item.savedAt === 'number' ? item.savedAt : Date.now(),
        }))
        .sort((a, b) => b.savedAt - a.savedAt);
    } catch {
      return [];
    }
  }

  function writeBookmarks(list) {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
    } catch {}
  }

  function toggleBookmark(entry) {
    if (!entry || !entry.id) return false;
    const list = readBookmarks();
    const idx = list.findIndex((b) => b.id === entry.id);
    let saved = false;
    if (idx >= 0) {
      list.splice(idx, 1);
      writeBookmarks(list);
      showToast(t().bmToastRemoved);
    } else {
      list.unshift({
        id: entry.id,
        kind: entry.kind || 'rule',
        title: (entry.title || '').trim(),
        detail: (entry.detail || '').trim(),
        chapterId: entry.chapterId || '',
        chapterTitle: entry.chapterTitle || '',
        hash: entry.hash || entry.chapterId || '',
        sceneIndex: typeof entry.sceneIndex === 'number' ? entry.sceneIndex : null,
        imgSrc:
          typeof entry.imgSrc === 'string' && entry.imgSrc.startsWith('data:image/')
            ? entry.imgSrc
            : '',
        svgKey: entry.svgKey || '',
        note: '',
        savedAt: Date.now(),
      });
      writeBookmarks(list);
      saved = true;
      showToast(t().bmToastSaved);
    }
    syncBookmarkUi();
    return saved;
  }

  function removeBookmarkById(id) {
    const list = readBookmarks().filter((b) => b.id !== id);
    writeBookmarks(list);
    if (bmEditingNoteId === id) bmEditingNoteId = null;
    syncBookmarkUi();
  }

  function updateBookmarkNote(id, noteText) {
    const list = readBookmarks();
    const target = list.find((b) => b.id === id);
    if (!target) return;
    target.note = String(noteText || '').trim().slice(0, 300);
    writeBookmarks(list);
    bmEditingNoteId = null;
    syncBookmarkUi();
  }

  function clearAllBookmarks() {
    writeBookmarks([]);
    bmEditingNoteId = null;
    bmFlashIndex = 0;
    bmFlashRevealed = false;
    resetClearAllArm();
    syncBookmarkUi();
  }

  function resetClearAllArm() {
    bmConfirmClearArmed = false;
    if (bmConfirmClearTimer) {
      clearTimeout(bmConfirmClearTimer);
      bmConfirmClearTimer = null;
    }
    if (bmClearBtn) {
      bmClearBtn.textContent = t().bmClearAll;
    }
  }

  function renderBookmarkGraphic(bm) {
    if (bm.svgKey) {
      const svg = getStaticSignSvg(bm.svgKey);
      if (svg) return svg;
    }
    if (bm.imgSrc && bm.imgSrc.startsWith('data:image/')) {
      const img = document.createElement('img');
      img.src = bm.imgSrc;
      img.alt = bm.title || 'Road sign';
      return img;
    }
    return null;
  }

  function getFilteredBookmarks(allList, filterKey) {
    if (filterKey === 'chapter') return allList.filter((b) => b.kind === 'chapter');
    if (filterKey === 'sign') return allList.filter((b) => b.kind === 'sign');
    if (filterKey === 'rule') return allList.filter((b) => b.kind === 'rule' || b.kind === 'distance');
    if (filterKey === 'scene') return allList.filter((b) => b.kind === 'scene');
    return allList;
  }

  function kindLabel(kind) {
    const copy = t();
    if (kind === 'chapter') return copy.bmKindChapter;
    if (kind === 'sign') return copy.bmKindSign;
    if (kind === 'distance') return copy.bmKindDistance;
    if (kind === 'scene') return copy.bmKindScene;
    return copy.bmKindRule;
  }

  const RAIL_UTILITY_IDS = new Set(['start', 'study-plan', 'measurements', 'quiz', 'mock-test', 'sources']);
  let railFilterMode = 'all'; // 'all' | 'saved'
  let railFilterAllBtn = null;
  let railFilterSavedBtn = null;
  let railEmptyHintEl = null;
  let chapterHeaderBmBtn = null;
  let chapterHeaderDecisionBtn = null;
  let chapterHeaderThreeBtn = null;

  function buildChapterBookmarkEntry(chapterId, fallbackTitle = '') {
    const data = getBookData();
    const ch = data?.chapters?.find((c) => c.id === chapterId) || null;
    const title = ch?.title || fallbackTitle || chapterId;
    const detail = ch?.lead || ch?.key || 'Bookmarked Study Book chapter for quick review.';
    return {
      id: `chapter:${chapterId}`,
      kind: 'chapter',
      title,
      detail,
      chapterId,
      chapterTitle: 'Study Book chapter',
      hash: chapterId,
    };
  }

  function toggleChapterBookmarkById(chapterId, fallbackTitle = '') {
    if (!chapterId) return false;
    return toggleBookmark(buildChapterBookmarkEntry(chapterId, fallbackTitle));
  }

  function wireRailChapterBookmarks() {
    if (!isBookPage) return;
    const linksHost = document.getElementById('chapter-links');
    if (!linksHost) return;

    // 1. Insert compact "All / ★ Saved (N)" rail filter bar right above #chapter-links
    if (!document.getElementById('ds-rail-filter-bar') && linksHost.parentNode) {
      const bar = el('div', '', 'ds-rail-filter-bar');
      bar.id = 'ds-rail-filter-bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', 'Filter chapters');

      railFilterAllBtn = el('button', t().bmRailAll, 'ds-rail-filter-btn');
      railFilterAllBtn.type = 'button';
      railFilterAllBtn.setAttribute('aria-pressed', 'true');
      railFilterAllBtn.onclick = () => {
        railFilterMode = 'all';
        applyRailChapterFilter();
      };

      railFilterSavedBtn = el('button', `${t().bmRailSaved} (0)`, 'ds-rail-filter-btn');
      railFilterSavedBtn.type = 'button';
      railFilterSavedBtn.setAttribute('aria-pressed', 'false');
      railFilterSavedBtn.onclick = () => {
        railFilterMode = 'saved';
        applyRailChapterFilter();
      };

      bar.append(railFilterAllBtn, railFilterSavedBtn);
      linksHost.parentNode.insertBefore(bar, linksHost);

      railEmptyHintEl = el('div', t().bmRailEmpty, 'ds-rail-empty-hint');
      railEmptyHintEl.hidden = true;
      linksHost.parentNode.insertBefore(railEmptyHintEl, linksHost.nextSibling);
    }

    // 2. Wrap each real chapter link inside #chapter-links with a crisp inline star toggle
    Array.from(linksHost.children).forEach((child) => {
      if (child.tagName !== 'A' || !child.classList.contains('chapter-link')) return;
      if (child.dataset.railBmWired === '1') return;
      const href = child.getAttribute('href') || '';
      const id = href.replace(/^#/, '').trim();
      if (!id || RAIL_UTILITY_IDS.has(id)) {
        child.dataset.railUtility = '1';
        return;
      }

      child.dataset.railBmWired = '1';
      const spans = child.querySelectorAll('span');
      const chTitle = (spans[spans.length - 1]?.textContent || child.textContent || id).trim();

      const row = el('div', '', 'ds-rail-row');
      row.dataset.railChapterId = id;
      linksHost.insertBefore(row, child);
      row.appendChild(child);

      const starBtn = el('button', '☆', 'ds-rail-ch-star');
      starBtn.type = 'button';
      starBtn.dataset.bmId = `chapter:${id}`;
      starBtn.setAttribute('aria-pressed', 'false');
      starBtn.setAttribute('aria-label', `${t().bmChapterBtn}: ${chTitle}`);
      starBtn.title = t().bmChapterBtn;
      starBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleChapterBookmarkById(id, chTitle);
      };
      row.appendChild(starBtn);
    });
  }

  function applyRailChapterFilter() {
    if (!isBookPage) return;
    const copy = t();
    const all = readBookmarks();
    const savedChapterIds = new Set(all.filter((b) => b.kind === 'chapter').map((b) => b.chapterId));
    const savedCount = savedChapterIds.size;

    if (railFilterAllBtn) {
      railFilterAllBtn.textContent = copy.bmRailAll;
      railFilterAllBtn.setAttribute('aria-pressed', String(railFilterMode === 'all'));
    }
    if (railFilterSavedBtn) {
      railFilterSavedBtn.textContent = `${copy.bmRailSaved} (${savedCount})`;
      railFilterSavedBtn.setAttribute('aria-pressed', String(railFilterMode === 'saved'));
    }

    const linksHost = document.getElementById('chapter-links');
    if (!linksHost) return;

    let visibleSavedRows = 0;
    linksHost.querySelectorAll('.ds-rail-row[data-rail-chapter-id]').forEach((row) => {
      const chId = row.dataset.railChapterId;
      const isSaved = savedChapterIds.has(chId);
      const show = railFilterMode === 'all' || isSaved;
      row.hidden = !show;
      if (show && isSaved) visibleSavedRows++;
    });

    // Keep utility links hidden only while viewing Saved Chapters filter
    linksHost.querySelectorAll('a[data-rail-utility="1"]').forEach((a) => {
      a.hidden = railFilterMode === 'saved';
    });

    if (railEmptyHintEl) {
      railEmptyHintEl.textContent = copy.bmRailEmpty;
      railEmptyHintEl.hidden = !(railFilterMode === 'saved' && visibleSavedRows === 0);
    }
  }

  function decorateChapterHeader() {
    if (!isBookPage) return;
    const chapterSec = document.getElementById('chapter');
    const introHeader = chapterSec?.querySelector('header.intro');
    if (!introHeader) return;

    const ctx = typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
    const ch = ctx?.chapter || null;

    let bar = introHeader.querySelector('.ds-ch-header-bar');
    if (!bar) {
      bar = el('div', '', 'ds-ch-header-bar');

      chapterHeaderBmBtn = el('button', `☆ ${t().bmChapterBtn}`, 'ds-ch-bm-btn');
      chapterHeaderBmBtn.type = 'button';
      chapterHeaderBmBtn.setAttribute('aria-pressed', 'false');

      chapterHeaderDecisionBtn = el('button', `🎯 ${t().decisionBtn}`, 'ds-ch-action-btn');
      chapterHeaderDecisionBtn.type = 'button';
      chapterHeaderDecisionBtn.onclick = () => openDecisionModal();

      chapterHeaderThreeBtn = el('button', `🧊 ${t().threeBtn}`, 'ds-ch-action-btn');
      chapterHeaderThreeBtn.type = 'button';
      chapterHeaderThreeBtn.onclick = () => openThreeExplorerForChapter();

      bar.append(chapterHeaderBmBtn, chapterHeaderDecisionBtn, chapterHeaderThreeBtn);
      introHeader.appendChild(bar);
    }

    if (!ch) {
      bar.hidden = true;
      return;
    }

    bar.hidden = false;
    const id = `chapter:${ch.id}`;
    chapterHeaderBmBtn.dataset.chapterBmId = id;
    chapterHeaderBmBtn.onclick = () => toggleChapterBookmarkById(ch.id, ch.title);
    if (chapterHeaderDecisionBtn) chapterHeaderDecisionBtn.textContent = `🎯 ${t().decisionBtn}`;
    if (chapterHeaderThreeBtn) chapterHeaderThreeBtn.textContent = `🧊 ${t().threeBtn}`;
  }

  function buildCurrentSceneEntry() {
    const ctx = typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
    if (!ctx?.chapter || !ctx?.scene) return null;
    const ch = ctx.chapter;
    const sc = ctx.scene;
    const menu = document.getElementById('scene-menu');
    const sceneIndex = menu && menu.value !== '' ? Number(menu.value) : 0;
    const picEl = document.getElementById('sign-picture');
    const imgSrc =
      picEl && !picEl.hidden && typeof picEl.src === 'string' && picEl.src.startsWith('data:image/')
        ? picEl.src
        : '';
    return {
      id: `scene:${ch.id}:${sceneIndex}`,
      kind: 'scene',
      title: sc.n || document.getElementById('scene-title')?.textContent?.trim() || ch.title,
      detail: sc.rule || document.getElementById('scene-rule')?.textContent?.trim() || '',
      chapterId: ch.id,
      chapterTitle: ch.title,
      hash: ch.id,
      sceneIndex: Number.isFinite(sceneIndex) ? sceneIndex : 0,
      imgSrc,
    };
  }

  function toggleCurrentSceneBookmark() {
    const entry = buildCurrentSceneEntry();
    if (!entry) return;
    toggleBookmark(entry);
  }

  function splitTextIntoTitleAndDetail(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll('.ds-bm-inline-btn').forEach((b) => b.remove());
    const full = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    const strong = clone.querySelector('strong');
    if (strong) {
      const strongText = (strong.textContent || '').replace(/\s+/g, ' ').trim().replace(/[:.\s]+$/, '');
      const rest = full.startsWith(strong.textContent.trim())
        ? full.slice(strong.textContent.trim().length).replace(/^[:—–\-\s]+/, '').trim()
        : full;
      if (strongText && rest) {
        return {title: strongText, detail: rest};
      }
    }
    const colonIdx = full.indexOf(': ');
    if (colonIdx > 4 && colonIdx < 68) {
      return {
        title: full.slice(0, colonIdx).trim(),
        detail: full.slice(colonIdx + 2).trim(),
      };
    }
    const dotIdx = full.indexOf('. ');
    if (dotIdx > 8 && dotIdx < 80) {
      return {
        title: full.slice(0, dotIdx + 1).trim(),
        detail: full.slice(dotIdx + 2).trim(),
      };
    }
    return {
      title: full.length > 74 ? full.slice(0, 72).trim() + '…' : full,
      detail: full.length > 74 ? full : '',
    };
  }

  function decorateBookBookmarks() {
    if (!isBookPage) return;
    const ctx = typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
    const ch = ctx?.chapter || null;

    // 1. Road signs & study note items inside #chapter-body
    const bodyEl = document.getElementById('chapter-body');
    if (bodyEl && ch) {
      bodyEl.querySelectorAll('.sign-card').forEach((card) => {
        if (card.dataset.bmWired === '1') return;
        card.dataset.bmWired = '1';
        const figcap = card.querySelector('figcaption');
        const strong = figcap?.querySelector('strong');
        const title = (strong?.textContent || figcap?.textContent || '').replace(/\s+/g, ' ').trim();
        if (!title) return;
        const fullCap = (figcap?.textContent || '').replace(/\s+/g, ' ').trim();
        const detail = fullCap.startsWith(title)
          ? fullCap.slice(title.length).replace(/^[\s—–:-]+/, '').trim()
          : fullCap;
        const img = card.querySelector('img');
        const imgSrc =
          img && typeof img.getAttribute('src') === 'string' && img.getAttribute('src').startsWith('data:image/')
            ? img.getAttribute('src')
            : '';
        const hasSvg = Boolean(card.querySelector('svg'));
        const id = `sign:${title}`;
        const btn = el('button', '☆', 'ds-bm-sign-btn');
        btn.type = 'button';
        btn.dataset.bmId = id;
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', `${t().bmSaveTitle}: ${title}`);
        btn.title = t().bmSaveTitle;
        btn.onclick = (e) => {
          e.stopPropagation();
          toggleBookmark({
            id,
            kind: 'sign',
            title,
            detail,
            chapterId: ch.id,
            chapterTitle: ch.title,
            hash: ch.id,
            imgSrc,
            svgKey: hasSvg ? title : '',
          });
        };
        card.appendChild(btn);
      });

      // Study note list items
      let liIdx = 0;
      bodyEl.querySelectorAll('ul > li').forEach((li) => {
        const idx = liIdx++;
        if (li.closest('.sign-card') || li.dataset.bmWired === '1') return;
        li.dataset.bmWired = '1';
        const {title, detail} = splitTextIntoTitleAndDetail(li);
        if (!title) return;
        const id = `rule:${ch.id}:li:${idx}`;
        const btn = el('button', '☆', 'ds-bm-inline-btn');
        btn.type = 'button';
        btn.dataset.bmId = id;
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', `${t().bmSaveTitle}: ${title}`);
        btn.title = t().bmSaveTitle;
        btn.onclick = (e) => {
          e.stopPropagation();
          toggleBookmark({
            id,
            kind: 'rule',
            title,
            detail,
            chapterId: ch.id,
            chapterTitle: ch.title,
            hash: ch.id,
          });
        };
        li.appendChild(btn);
      });

      // Study note table rows
      let trIdx = 0;
      bodyEl.querySelectorAll('tbody > tr').forEach((tr) => {
        const idx = trIdx++;
        if (tr.dataset.bmWired === '1') return;
        const cells = Array.from(tr.querySelectorAll('td'));
        if (!cells.length) return;
        tr.dataset.bmWired = '1';
        const cellTexts = cells.map((c) => (c.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
        const title = cellTexts[0] || '';
        const detail = cellTexts.slice(1).join(' — ');
        if (!title) return;
        const id = `rule:${ch.id}:tr:${idx}`;
        const btn = el('button', '☆', 'ds-bm-inline-btn ds-bm-row-btn');
        btn.type = 'button';
        btn.dataset.bmId = id;
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', `${t().bmSaveTitle}: ${title}`);
        btn.title = t().bmSaveTitle;
        btn.onclick = (e) => {
          e.stopPropagation();
          toggleBookmark({
            id,
            kind: 'rule',
            title,
            detail,
            chapterId: ch.id,
            chapterTitle: ch.title,
            hash: ch.id,
          });
        };
        cells[cells.length - 1].appendChild(btn);
      });
    }

    // 2. Chapter Key Takeaway card (#takeaway persists across chapter switches)
    const takeawayEl = document.getElementById('takeaway');
    if (takeawayEl && ch) {
      takeawayEl.dataset.bmWired = '1';
      let tBtn = takeawayEl.querySelector('.ds-bm-takeaway-btn');
      if (!tBtn) {
        tBtn = el('button', '☆', 'ds-bm-inline-btn ds-bm-takeaway-btn');
        tBtn.type = 'button';
        takeawayEl.appendChild(tBtn);
      }
      const keyText = (document.getElementById('chapter-key')?.textContent || ch.key || '').trim();
      const id = `takeaway:${ch.id}`;
      tBtn.dataset.bmId = id;
      tBtn.setAttribute('aria-label', `${t().bmSaveTitle}: ${ch.title}`);
      tBtn.title = t().bmSaveTitle;
      tBtn.onclick = (e) => {
        e.stopPropagation();
        toggleBookmark({
          id,
          kind: 'rule',
          title: `${ch.title} — Key takeaway`,
          detail: keyText,
          chapterId: ch.id,
          chapterTitle: ch.title,
          hash: ch.id,
        });
      };
    }

    // 3. Feet & Distances rows (populated once on page load)
    const groupsHost = document.getElementById('measurement-groups');
    if (groupsHost) {
      groupsHost.querySelectorAll('.measurement-group').forEach((section, gIdx) => {
        const groupId = (section.id || '').replace(/^distance-topic-/, '') || String(gIdx);
        const groupHeading = section.querySelector('h3')?.textContent?.trim() || 'Feet & distances';
        section.querySelectorAll('.measurement-row').forEach((row, rIdx) => {
          if (row.dataset.bmWired === '1') return;
          row.dataset.bmWired = '1';
          const value = row.querySelector('dt')?.textContent?.trim() || '';
          const label = row.querySelector('dd strong')?.textContent?.trim() || '';
          const desc = row.querySelector('dd p')?.textContent?.trim() || '';
          const title = value && label ? `${value} — ${label}` : value || label;
          if (!title) return;
          const id = `dist:${groupId}:${rIdx}`;
          const btn = el('button', '☆', 'ds-bm-inline-btn ds-bm-dist-btn');
          btn.type = 'button';
          btn.dataset.bmId = id;
          btn.setAttribute('aria-pressed', 'false');
          btn.setAttribute('aria-label', `${t().bmSaveTitle}: ${title}`);
          btn.title = t().bmSaveTitle;
          btn.onclick = (e) => {
            e.stopPropagation();
            toggleBookmark({
              id,
              kind: 'distance',
              title,
              detail: desc,
              chapterId: 'measurements',
              chapterTitle: `Feet & distances · ${groupHeading}`,
              hash: `measurements-${groupId}`,
            });
          };
          row.appendChild(btn);
        });
      });
    }

    // 4. Rail chapter stars + Chapter Header bookmark / Readiness / 3D action bar
    wireRailChapterBookmarks();
    decorateChapterHeader();

    syncBookmarkUi();
  }

  function syncBookmarkUi() {
    if (!isBookPage) return;
    const all = readBookmarks();
    const idSet = new Set(all.map((b) => b.id));
    const count = all.length;
    const copy = t();

    if (bmTriggerBadgeEl) {
      bmTriggerBadgeEl.textContent = String(count);
      bmTriggerBadgeEl.dataset.zero = count === 0 ? 'true' : 'false';
    }
    if (bmRailCountEl) {
      bmRailCountEl.textContent = String(count);
    }

    document.querySelectorAll('button[data-bm-id]').forEach((btn) => {
      const saved = idSet.has(btn.dataset.bmId);
      btn.setAttribute('aria-pressed', String(saved));
      btn.textContent = saved ? '★' : '☆';
      btn.title = saved ? copy.bmRemoveTitle : copy.bmSaveTitle;
    });

    if (chapterHeaderBmBtn && chapterHeaderBmBtn.dataset.chapterBmId) {
      const saved = idSet.has(chapterHeaderBmBtn.dataset.chapterBmId);
      chapterHeaderBmBtn.setAttribute('aria-pressed', String(saved));
      chapterHeaderBmBtn.textContent = saved ? `★ ${copy.bmChapterSaved}` : `☆ ${copy.bmChapterBtn}`;
    }

    applyRailChapterFilter();

    if (bmSceneBtn) {
      const currentScene = buildCurrentSceneEntry();
      if (currentScene) {
        const saved = idSet.has(currentScene.id);
        bmSceneBtn.hidden = false;
        bmSceneBtn.setAttribute('aria-pressed', String(saved));
        bmSceneBtn.textContent = saved ? `★ ${copy.bmSavedScene}` : `☆ ${copy.bmSaveScene}`;
      } else {
        bmSceneBtn.hidden = true;
      }
    }

    if (bmOpen) {
      renderBookmarksModal();
    }
  }

  function flashElement(target) {
    if (!target) return;
    target.classList.remove('ds-bm-flash');
    void target.offsetWidth;
    target.classList.add('ds-bm-flash');
    setTimeout(() => target.classList.remove('ds-bm-flash'), 1700);
  }

  function jumpToBookmark(bm) {
    setBookmarksOpen(false);
    const targetHash = '#' + (bm.hash || bm.chapterId || 'speed');
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }

    setTimeout(() => {
      decorateBookBookmarks();
      if (bm.kind === 'chapter') {
        const intro = document.querySelector('#chapter > header.intro');
        if (intro) {
          intro.scrollIntoView({behavior: 'smooth', block: 'start'});
          flashElement(intro);
        }
        return;
      }
      if (bm.kind === 'scene') {
        const animTab = document.getElementById('animation-tab');
        if (animTab && animTab.getAttribute('aria-pressed') !== 'true') {
          animTab.click();
        }
        const menu = document.getElementById('scene-menu');
        if (menu && typeof bm.sceneIndex === 'number') {
          const val = String(bm.sceneIndex);
          if (Array.from(menu.options).some((opt) => opt.value === val)) {
            menu.value = val;
            menu.dispatchEvent(new Event('change', {bubbles: true}));
          }
        }
        const panel = document.getElementById('animation-panel');
        if (panel) {
          panel.scrollIntoView({behavior: 'smooth', block: 'center'});
          flashElement(panel);
        }
        return;
      }

      const selector =
        typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
          ? `button[data-bm-id="${CSS.escape(bm.id)}"]`
          : null;
      const btn = selector ? document.querySelector(selector) : null;
      const host = btn
        ? btn.closest('.sign-card, #takeaway, .measurement-row, tr, li') || btn
        : null;
      if (host) {
        host.scrollIntoView({behavior: 'smooth', block: 'center'});
        flashElement(host);
      }
    }, 90);
  }

  function setBookmarksOpen(open) {
    if (!bmBackdropEl) return;
    bmOpen = open;
    bmBackdropEl.hidden = !open;
    if (bmTriggerBtn) bmTriggerBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      setSettingsOpen(false);
      if (panelOpen) setPanelOpen(false);
      if (newsOpen) setNewsOpen(false);
      if (examOpen) setExamOpen(false);
      resetClearAllArm();
      bmFlashRevealed = false;
      renderBookmarksCopy();
      renderBookmarksModal();
    } else {
      resetClearAllArm();
      bmEditingNoteId = null;
    }
  }

  function renderBookmarksCopy() {
    if (!isBookPage) return;
    const copy = t();
    if (bmTriggerLabelEl) bmTriggerLabelEl.textContent = `★ ${copy.bmBtn}`;
    if (bmRailLabelEl) bmRailLabelEl.textContent = `★ ${copy.bmRailBtn}`;
    if (bmTitleEl) bmTitleEl.textContent = copy.bmModalTitle;
    if (bmSubtitleEl) bmSubtitleEl.textContent = copy.bmModalSubtitle;
    bmModeButtons.forEach((btn) => {
      btn.textContent = btn.dataset.mode === 'flash' ? copy.bmFlashTab : copy.bmListTab;
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === bmMode));
    });
    if (bmClearBtn && !bmConfirmClearArmed) {
      bmClearBtn.textContent = copy.bmClearAll;
    }
    syncBookmarkUi();
  }

  function renderBookmarksModal() {
    if (!bmBodyEl) return;
    const copy = t();
    const all = readBookmarks();
    const counts = {
      all: all.length,
      chapter: all.filter((b) => b.kind === 'chapter').length,
      sign: all.filter((b) => b.kind === 'sign').length,
      rule: all.filter((b) => b.kind === 'rule' || b.kind === 'distance').length,
      scene: all.filter((b) => b.kind === 'scene').length,
    };

    const filterLabels = {
      all: copy.bmFilterAll,
      chapter: copy.bmFilterChapters,
      sign: copy.bmFilterSigns,
      rule: copy.bmFilterRules,
      scene: copy.bmFilterScenes,
    };
    bmFilterButtons.forEach((btn) => {
      const key = btn.dataset.filter;
      btn.textContent = `${filterLabels[key]} (${counts[key] || 0})`;
      btn.setAttribute('aria-pressed', String(key === bmFilter));
    });

    bmModeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === bmMode));
    });

    if (bmClearBtn) {
      bmClearBtn.hidden = all.length === 0;
    }

    bmBodyEl.replaceChildren();
    const filtered = getFilteredBookmarks(all, bmFilter);

    if (all.length === 0) {
      const empty = el('div', '', 'ds-bm-empty');
      empty.append(el('strong', copy.bmEmptyTitle), el('p', copy.bmEmptyBody));
      bmBodyEl.appendChild(empty);
      return;
    }

    if (filtered.length === 0) {
      const empty = el('div', '', 'ds-bm-empty');
      const showAllBtn = el('button', copy.bmShowAll, 'ds-bm-jump-btn');
      showAllBtn.type = 'button';
      showAllBtn.onclick = () => {
        bmFilter = 'all';
        bmFlashIndex = 0;
        bmFlashRevealed = false;
        renderBookmarksModal();
      };
      empty.append(el('strong', copy.bmEmptyFilter), showAllBtn);
      bmBodyEl.appendChild(empty);
      return;
    }

    if (bmMode === 'flash') {
      renderFlashcardView(filtered);
      return;
    }

    // List view
    for (const bm of filtered) {
      const card = el('article', '', 'ds-bm-card');
      const graphic = renderBookmarkGraphic(bm);
      if (graphic) {
        const thumb = el('div', '', 'ds-bm-thumb');
        thumb.appendChild(graphic);
        card.appendChild(thumb);
      }

      const main = el('div', '', 'ds-bm-card-main');
      const meta = el('div', '', 'ds-bm-card-meta');
      meta.append(el('span', kindLabel(bm.kind), 'ds-bm-kind-tag'));
      if (bm.chapterTitle) {
        meta.append(el('span', bm.chapterTitle));
      }

      const titleEl = el('div', bm.title, 'ds-bm-card-title');
      main.append(meta, titleEl);

      if (bm.detail) {
        main.append(el('p', bm.detail, 'ds-bm-card-detail'));
      }

      if (bmEditingNoteId === bm.id) {
        const form = el('form', '', 'ds-bm-note-form');
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 300;
        input.value = bm.note || '';
        input.placeholder = copy.bmNotePlaceholder;
        const saveBtn = el('button', copy.bmSaveNote, 'ds-bm-jump-btn');
        saveBtn.type = 'submit';
        const cancelBtn = el('button', copy.bmCancel, 'ds-ai-secondary-btn');
        cancelBtn.type = 'button';
        cancelBtn.onclick = () => {
          bmEditingNoteId = null;
          renderBookmarksModal();
        };
        form.onsubmit = (e) => {
          e.preventDefault();
          updateBookmarkNote(bm.id, input.value);
        };
        form.append(input, saveBtn, cancelBtn);
        main.appendChild(form);
        setTimeout(() => input.focus(), 0);
      } else if (bm.note) {
        main.append(el('div', bm.note, 'ds-bm-note-box'));
      }

      const actions = el('div', '', 'ds-bm-card-actions');
      const jumpBtn = el('button', copy.bmOpenInBook, 'ds-bm-jump-btn');
      jumpBtn.type = 'button';
      jumpBtn.onclick = () => jumpToBookmark(bm);

      const hearBtn = el('button', copy.hear, 'ds-ai-hear-btn');
      hearBtn.type = 'button';
      hearBtn.onclick = () => {
        const spoken = bm.detail ? `${bm.title}. ${bm.detail}` : bm.title;
        speakTextOutLoud(spoken, 'en', hearBtn);
      };

      const noteBtn = el('button', bm.note ? copy.bmEditNote : copy.bmAddNote, 'ds-ai-secondary-btn');
      noteBtn.type = 'button';
      noteBtn.onclick = () => {
        bmEditingNoteId = bm.id;
        renderBookmarksModal();
      };

      const removeBtn = el('button', copy.bmRemove, 'ds-bm-remove-btn');
      removeBtn.type = 'button';
      removeBtn.onclick = () => removeBookmarkById(bm.id);

      actions.append(jumpBtn, hearBtn, noteBtn, removeBtn);
      main.appendChild(actions);
      card.appendChild(main);
      bmBodyEl.appendChild(card);
    }
  }

  function renderFlashcardView(list) {
    const copy = t();
    if (bmFlashIndex >= list.length) bmFlashIndex = 0;
    if (bmFlashIndex < 0) bmFlashIndex = list.length - 1;
    const bm = list[bmFlashIndex];

    const card = el('div', '', 'ds-bm-flashcard');
    const meta = el('div', '', 'ds-bm-card-meta');
    meta.append(el('span', kindLabel(bm.kind), 'ds-bm-kind-tag'));
    if (bm.chapterTitle) meta.append(el('span', bm.chapterTitle));
    card.appendChild(meta);

    const graphic = renderBookmarkGraphic(bm);
    if (graphic) {
      const vis = el('div', '', 'ds-bm-flash-visual');
      vis.appendChild(graphic);
      card.appendChild(vis);
    }

    const isVisualSignQuiz = bm.kind === 'sign' && Boolean(graphic);
    const promptText = isVisualSignQuiz ? copy.bmSignPrompt : bm.title;
    card.appendChild(el('div', promptText, 'ds-bm-flash-prompt'));

    const toggleRevealBtn = el(
      'button',
      bmFlashRevealed ? copy.bmHide : copy.bmReveal,
      'ds-bm-jump-btn',
    );
    toggleRevealBtn.type = 'button';
    toggleRevealBtn.onclick = () => {
      bmFlashRevealed = !bmFlashRevealed;
      renderBookmarksModal();
    };
    card.appendChild(toggleRevealBtn);

    if (bmFlashRevealed) {
      const ans = el('div', '', 'ds-bm-flash-answer');
      if (isVisualSignQuiz) {
        ans.appendChild(el('strong', bm.title));
      }
      if (bm.detail) {
        ans.appendChild(el('div', bm.detail));
      }
      if (bm.note) {
        ans.appendChild(el('div', bm.note, 'ds-bm-note-box'));
      }

      const ansActions = el('div', '', 'ds-bm-card-actions');
      const hearBtn = el('button', copy.hear, 'ds-ai-hear-btn');
      hearBtn.type = 'button';
      hearBtn.onclick = () => {
        const spoken = bm.detail ? `${bm.title}. ${bm.detail}` : bm.title;
        speakTextOutLoud(spoken, 'en', hearBtn);
      };
      const jumpBtn = el('button', copy.bmOpenInBook, 'ds-ai-secondary-btn');
      jumpBtn.type = 'button';
      jumpBtn.onclick = () => jumpToBookmark(bm);
      const gotItBtn = el('button', copy.bmMastered, 'ds-bm-remove-btn');
      gotItBtn.type = 'button';
      gotItBtn.onclick = () => {
        bmFlashRevealed = false;
        removeBookmarkById(bm.id);
      };
      ansActions.append(hearBtn, jumpBtn, gotItBtn);
      ans.appendChild(ansActions);
      card.appendChild(ans);
    }

    const nav = el('div', '', 'ds-bm-flash-nav');
    const prevBtn = el('button', copy.bmPrev, 'ds-ai-secondary-btn');
    prevBtn.type = 'button';
    prevBtn.disabled = list.length <= 1;
    prevBtn.onclick = () => {
      bmFlashIndex = (bmFlashIndex - 1 + list.length) % list.length;
      bmFlashRevealed = false;
      renderBookmarksModal();
    };
    const counter = el('span', `${bmFlashIndex + 1} / ${list.length}`, 'ds-bm-flash-counter');
    const nextBtn = el('button', copy.bmNext, 'ds-ai-secondary-btn');
    nextBtn.type = 'button';
    nextBtn.disabled = list.length <= 1;
    nextBtn.onclick = () => {
      bmFlashIndex = (bmFlashIndex + 1) % list.length;
      bmFlashRevealed = false;
      renderBookmarksModal();
    };
    nav.append(prevBtn, counter, nextBtn);
    card.appendChild(nav);

    bmBodyEl.appendChild(card);
  }

  function mountBookmarksModal() {
    if (!isBookPage || bmBackdropEl) return;

    bmBackdropEl = el('div', '', 'ds-ai-news-backdrop');
    bmBackdropEl.id = 'ds-bm-backdrop';
    bmBackdropEl.hidden = true;
    bmBackdropEl.addEventListener('click', (e) => {
      if (e.target === bmBackdropEl) setBookmarksOpen(false);
    });

    const modal = el('section', '', 'ds-ai-news-modal ds-bm-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Saved Study Book Bookmarks');
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setBookmarksOpen(false);
        bmTriggerBtn?.focus();
      }
      e.stopPropagation();
    });

    const head = el('div', '', 'ds-ai-panel-head');
    const titleGroup = el('div', '', 'ds-ai-panel-title-group');
    bmTitleEl = el('div', t().bmModalTitle, 'ds-ai-panel-title');
    bmSubtitleEl = el('div', t().bmModalSubtitle, 'ds-ai-panel-context');
    titleGroup.append(bmTitleEl, bmSubtitleEl);

    const headActions = el('div', '', 'ds-ai-panel-head-actions');
    const modeGroup = el('div', '', 'ds-bm-mode-group');
    bmModeButtons = ['list', 'flash'].map((modeKey) => {
      const btn = el('button', '', 'ds-bm-mode-btn');
      btn.type = 'button';
      btn.dataset.mode = modeKey;
      btn.onclick = () => {
        bmMode = modeKey;
        bmFlashRevealed = false;
        renderBookmarksModal();
      };
      modeGroup.appendChild(btn);
      return btn;
    });

    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close saved bookmarks');
    closeBtn.onclick = () => setBookmarksOpen(false);

    headActions.append(modeGroup, closeBtn);
    head.append(titleGroup, headActions);

    const filterBar = el('div', '', 'ds-ai-news-tabs');
    const filterGroup = el('div', '', 'ds-ai-news-tab-group');
    bmFilterButtons = ['all', 'chapter', 'sign', 'rule', 'scene'].map((key) => {
      const btn = el('button', '', 'ds-ai-news-tab');
      btn.type = 'button';
      btn.dataset.filter = key;
      btn.onclick = () => {
        bmFilter = key;
        bmFlashIndex = 0;
        bmFlashRevealed = false;
        renderBookmarksModal();
      };
      filterGroup.appendChild(btn);
      return btn;
    });

    bmClearBtn = el('button', t().bmClearAll, 'ds-ai-secondary-btn');
    bmClearBtn.type = 'button';
    bmClearBtn.onclick = () => {
      if (!bmConfirmClearArmed) {
        bmConfirmClearArmed = true;
        bmClearBtn.textContent = t().bmConfirmClear;
        bmConfirmClearTimer = setTimeout(resetClearAllArm, 4000);
        return;
      }
      clearAllBookmarks();
    };

    filterBar.append(filterGroup, bmClearBtn);
    bmBodyEl = el('div', '', 'ds-ai-news-body');

    modal.append(head, filterBar, bmBodyEl);
    bmBackdropEl.appendChild(modal);
    document.body.appendChild(bmBackdropEl);
    renderBookmarksCopy();
  }

  // =========================================================================
  // FEATURE 7: TIMED 46-QUESTION CALIFORNIA DMV MOCK EXAM SIMULATOR
  // =========================================================================
  const EXAM_TOTAL = 46;
  const EXAM_PASS = 38; // 83% (max 8 misses allowed on CA DMV 46-question test)
  const EXAM_LETTERS = ['A', 'B', 'C', 'D'];

  let examBackdropEl = null;
  let examTopbarEl = null;
  let examProgressFillEl = null;
  let examBodyEl = null;
  let examOpen = false;
  let examState = null;
  let examTimerInterval = null;
  let examShowGrid = false;
  let examReviewFilter = 'missed'; // 'missed' | 'flagged' | 'all'
  let examConfirmSubmit = false;
  let examSetupLimitSec = 1800; // 30 min default
  let examSetupMode = 'strict'; // 'strict' | 'practice'

  function readExamHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(EXAM46_HISTORY_KEY) || '[]');
      return Array.isArray(raw) ? raw.slice(0, 10) : [];
    } catch {
      return [];
    }
  }

  function appendExamHistory(entry) {
    const list = readExamHistory();
    list.unshift(entry);
    try {
      localStorage.setItem(EXAM46_HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
    } catch {}
  }

  function readSavedExamState() {
    const data = getBookData();
    const totalPool = data?.questions?.length || 0;
    if (!totalPool) return null;
    try {
      const saved = JSON.parse(localStorage.getItem(EXAM46_STATE_KEY) || 'null');
      if (
        saved &&
        Array.isArray(saved.pick) &&
        saved.pick.length > 0 &&
        saved.pick.every((idx) => Number.isInteger(idx) && idx >= 0 && idx < totalPool) &&
        Array.isArray(saved.answers) &&
        saved.answers.length === saved.pick.length
      ) {
        return saved;
      }
    } catch {}
    return null;
  }

  function writeSavedExamState(st) {
    try {
      if (!st) localStorage.removeItem(EXAM46_STATE_KEY);
      else localStorage.setItem(EXAM46_STATE_KEY, JSON.stringify(st));
    } catch {}
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildStratified46Pick(allQuestions) {
    const target = Math.min(EXAM_TOTAL, allQuestions.length);
    const byTopic = new Map();
    allQuestions.forEach((q, idx) => {
      const topic = q.topic || 'general';
      if (!byTopic.has(topic)) byTopic.set(topic, []);
      byTopic.get(topic).push(idx);
    });

    const picked = new Set();
    // 1. Reserve 10 road sign questions (realistic DMV exam proportion)
    const signIndices = shuffleArray(byTopic.get('signs') || []);
    for (const idx of signIndices.slice(0, 10)) picked.add(idx);

    // 2. Pull 2 questions from every other chapter for broad statewide coverage
    const otherTopics = shuffleArray(Array.from(byTopic.keys()).filter((k) => k !== 'signs'));
    for (const topic of otherTopics) {
      const pool = shuffleArray(byTopic.get(topic));
      for (const idx of pool.slice(0, 2)) {
        if (picked.size < target) picked.add(idx);
      }
    }

    // 3. Fill remaining slots randomly across the full 180-question handbook bank
    const remaining = shuffleArray(allQuestions.map((_, i) => i).filter((i) => !picked.has(i)));
    for (const idx of remaining) {
      if (picked.size >= target) break;
      picked.add(idx);
    }

    return shuffleArray(Array.from(picked));
  }

  function formatExamClock(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mm = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function renderExamSignGraphic(signField) {
    if (!signField || typeof signField !== 'string') return null;
    if (signField.startsWith('sg:')) {
      const key = signField.slice(3);
      const src = window.driveScenes?.signImages?.[key];
      if (typeof src === 'string' && src.startsWith('data:image/')) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'California road sign for this question';
        return img;
      }
      return null;
    }
    if (signField.trim().startsWith('<svg')) {
      try {
        const doc = new DOMParser().parseFromString(signField, 'image/svg+xml');
        const svg = doc.querySelector('svg');
        if (svg && !doc.querySelector('parsererror')) {
          return document.importNode(svg, true);
        }
      } catch {}
    }
    return null;
  }

  function stopExamTimer() {
    if (examTimerInterval) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
    }
  }

  function startExamTimer() {
    stopExamTimer();
    if (!examOpen || !examState || examState.status !== 'active' || examState.paused) return;
    examTimerInterval = setInterval(() => {
      if (!examOpen || !examState || examState.status !== 'active' || examState.paused) {
        stopExamTimer();
        return;
      }
      examState.elapsedSec = (examState.elapsedSec || 0) + 1;
      if (examState.limitSec > 0) {
        examState.remainingSec = Math.max(0, (examState.remainingSec || 0) - 1);
        if (examState.remainingSec === 300) {
          showToast('5 minutes remaining on your California DMV mock exam.');
        } else if (examState.remainingSec === 60) {
          showToast('1 minute remaining — review any flagged questions.');
        }
        if (examState.remainingSec <= 0) {
          stopExamTimer();
          gradeExamSession(true);
          return;
        }
      }
      writeSavedExamState(examState);
      updateExamTimerDisplay();
    }, 1000);
  }

  function updateExamTimerDisplay() {
    if (!examTopbarEl || !examState) return;
    const timerEl = examTopbarEl.querySelector('.ds-exam-timer');
    if (!timerEl) return;
    if (examState.limitSec > 0) {
      timerEl.textContent = `⏱ ${formatExamClock(examState.remainingSec)}`;
      timerEl.classList.toggle('is-warn', examState.remainingSec <= 300 && examState.remainingSec > 60);
      timerEl.classList.toggle('is-danger', examState.remainingSec <= 60);
    } else {
      timerEl.textContent = `⏱ ${formatExamClock(examState.elapsedSec)}`;
      timerEl.classList.remove('is-warn', 'is-danger');
    }
  }

  function startNewExamSession(customPick = null, isMissedDrill = false) {
    const data = getBookData();
    const allQ = data?.questions || [];
    if (!allQ.length) return;
    const pick = Array.isArray(customPick) && customPick.length ? customPick : buildStratified46Pick(allQ);
    const limitSec = isMissedDrill ? 0 : examSetupLimitSec;
    examState = {
      status: 'active',
      pick,
      answers: Array(pick.length).fill(null),
      flagged: Array(pick.length).fill(false),
      index: 0,
      mode: isMissedDrill ? 'practice' : examSetupMode,
      limitSec,
      remainingSec: limitSec,
      elapsedSec: 0,
      paused: false,
      startedAt: Date.now(),
      isMissedDrill,
    };
    examShowGrid = false;
    examConfirmSubmit = false;
    writeSavedExamState(examState);
    renderExamModal();
    startExamTimer();
  }

  function gradeExamSession(timedOut = false) {
    if (!examState) return;
    stopExamTimer();
    const data = getBookData();
    const allQ = data?.questions || [];
    examState.status = 'graded';
    examState.paused = false;
    examState.timedOut = timedOut;
    examConfirmSubmit = false;

    const total = examState.pick.length;
    let correct = 0;
    examState.pick.forEach((qIdx, pos) => {
      const q = allQ[qIdx];
      if (q && examState.answers[pos] === q.correct) correct++;
    });
    const passTarget = total === EXAM_TOTAL ? EXAM_PASS : Math.ceil(total * 0.83);
    const passed = correct >= passTarget;

    if (!examState.isMissedDrill && total >= 36) {
      appendExamHistory({
        date: new Date().toISOString(),
        correct,
        total,
        passed,
        elapsedSec: examState.elapsedSec || 0,
        mode: examState.mode,
      });
    }

    writeSavedExamState(examState);
    examReviewFilter = correct === total ? 'all' : 'missed';
    if (timedOut) {
      showToast('Time is up — your California DMV mock exam has been graded.');
    }
    renderExamModal();
  }

  function renderExamModal() {
    if (!examBodyEl || !examTopbarEl) return;
    const data = getBookData();
    const allQ = data?.questions || [];
    const chapters = data?.chapters || [];
    const chapterMap = new Map(chapters.map((c) => [c.id, c.title]));

    examTopbarEl.replaceChildren();
    examBodyEl.replaceChildren();

    if (!examState || examState.status === 'setup') {
      examTopbarEl.hidden = true;
      if (examProgressFillEl) examProgressFillEl.style.width = '0%';
      renderExamSetupScreen();
      return;
    }

    if (examState.status === 'active') {
      examTopbarEl.hidden = false;
      renderExamActiveScreen(allQ, chapterMap);
      return;
    }

    examTopbarEl.hidden = true;
    if (examProgressFillEl) examProgressFillEl.style.width = '100%';
    renderExamReportScreen(allQ, chapterMap);
  }

  function renderExamSetupScreen() {
    const saved = readSavedExamState();
    const hasInProgress = saved && saved.status === 'active';

    const rulesBox = el('div', '', 'ds-exam-rules-box');
    const r1 = el('div');
    r1.append(el('div', '46 Questions', 'ds-exam-rule-num'), el('div', 'Stratified signs + rules', 'ds-exam-rule-lbl'));
    const r2 = el('div');
    r2.append(el('div', '38 / 46 (83%)', 'ds-exam-rule-num'), el('div', 'Official CA pass score', 'ds-exam-rule-lbl'));
    const r3 = el('div');
    r3.append(el('div', 'Max 8 Misses', 'ds-exam-rule-num'), el('div', 'Drawn from 180-Q bank', 'ds-exam-rule-lbl'));
    rulesBox.append(r1, r2, r3);
    examBodyEl.appendChild(rulesBox);

    if (hasInProgress) {
      const answeredCount = saved.answers.filter((a) => a !== null).length;
      const resumeCard = el('div', '', 'ds-exam-banner');
      const txt = el('div', '', 'ds-exam-banner-text');
      txt.append(
        el('div', 'In-progress exam saved', 'ds-exam-banner-kicker'),
        el('div', `Question ${saved.index + 1} of ${saved.pick.length} · ${answeredCount} answered`, 'ds-exam-banner-title'),
        el(
          'p',
          saved.limitSec > 0
            ? `${formatExamClock(saved.remainingSec)} remaining on your timer.`
            : `${formatExamClock(saved.elapsedSec)} elapsed so far.`,
          'ds-exam-banner-desc',
        ),
      );
      const resumeBtn = el('button', 'Resume Exam →', 'ds-exam-launch-btn');
      resumeBtn.type = 'button';
      resumeBtn.onclick = () => {
        examState = saved;
        examState.paused = false;
        renderExamModal();
        startExamTimer();
      };
      resumeCard.append(txt, resumeBtn);
      examBodyEl.appendChild(resumeCard);
    }

    const setupGrid = el('div', '', 'ds-exam-setup-grid');

    // Time limit chooser
    const timeCard = el('div', '', 'ds-exam-setup-card');
    timeCard.append(el('strong', 'Exam timer'));
    const timeRow = el('div', '', 'ds-exam-option-row');
    [
      {sec: 1800, label: '30 min (DMV standard)'},
      {sec: 2700, label: '45 min (Relaxed)'},
      {sec: 0, label: 'Untimed'},
    ].forEach((opt) => {
      const btn = el('button', opt.label, 'ds-exam-opt-btn');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(examSetupLimitSec === opt.sec));
      btn.onclick = () => {
        examSetupLimitSec = opt.sec;
        renderExamModal();
      };
      timeRow.appendChild(btn);
    });
    timeCard.append(timeRow);

    // Feedback mode chooser
    const modeCard = el('div', '', 'ds-exam-setup-card');
    modeCard.append(el('strong', 'Exam simulation mode'));
    const modeRow = el('div', '', 'ds-exam-option-row');
    [
      {key: 'strict', label: 'Real DMV Exam (grade at end)'},
      {key: 'practice', label: 'Instant feedback'},
    ].forEach((opt) => {
      const btn = el('button', opt.label, 'ds-exam-opt-btn');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(examSetupMode === opt.key));
      btn.onclick = () => {
        examSetupMode = opt.key;
        renderExamModal();
      };
      modeRow.appendChild(btn);
    });
    modeCard.append(modeRow);

    setupGrid.append(timeCard, modeCard);
    examBodyEl.appendChild(setupGrid);

    const startRow = el('div', '', 'ds-exam-footer-nav');
    const tip = el('span', 'Shortcuts: keys 1–4 or A–D to answer · ←/→ to move · F to flag', 'ds-ai-mic-hint');
    const startBtn = el(
      'button',
      hasInProgress ? 'Start Fresh 46-Question Exam →' : 'Start 46-Question Timed Exam →',
      'ds-exam-launch-btn',
    );
    startBtn.type = 'button';
    startBtn.onclick = () => startNewExamSession();
    startRow.append(tip, startBtn);
    examBodyEl.appendChild(startRow);

    const history = readExamHistory();
    if (history.length) {
      const histBox = el('div', '', 'ds-exam-setup-card');
      histBox.append(el('strong', 'Recent 46-Question Exam History'));
      const list = el('div', '', 'ds-exam-history-list');
      for (const h of history.slice(0, 5)) {
        const row = el('div', '', 'ds-exam-history-row');
        const dateStr = new Date(h.date).toLocaleDateString([], {month: 'short', day: 'numeric'});
        const pct = Math.round((h.correct / h.total) * 100);
        const tag = el('span', h.passed ? 'PASS' : 'NOT YET', `ds-exam-status-tag ${h.passed ? 'is-pass' : 'is-fail'}`);
        row.append(
          el('span', `${dateStr} · ${h.correct}/${h.total} (${pct}%) · ${formatExamClock(h.elapsedSec)}`),
          tag,
        );
        list.appendChild(row);
      }
      histBox.appendChild(list);
      examBodyEl.appendChild(histBox);
    }
  }

  function renderExamActiveScreen(allQ, chapterMap) {
    const total = examState.pick.length;
    const idx = Math.max(0, Math.min(total - 1, examState.index));
    examState.index = idx;
    const q = allQ[examState.pick[idx]];
    if (!q) return;

    const answered = examState.answers.filter((a) => a !== null).length;
    const flaggedCount = examState.flagged.filter(Boolean).length;
    if (examProgressFillEl) {
      examProgressFillEl.style.width = `${Math.round((answered / total) * 100)}%`;
    }

    // Top bar stats + timer + controls
    const statsRow = el('div', '', 'ds-exam-stats-row');
    statsRow.append(
      el('span', `Q ${idx + 1} / ${total}`, 'ds-exam-stat-chip'),
      el('span', `Answered ${answered}/${total}`, 'ds-exam-stat-chip'),
    );
    if (flaggedCount > 0) {
      statsRow.append(el('span', `⚑ ${flaggedCount}`, 'ds-exam-stat-chip'));
    }

    const timerChip = el(
      'span',
      examState.limitSec > 0
        ? `⏱ ${formatExamClock(examState.remainingSec)}`
        : `⏱ ${formatExamClock(examState.elapsedSec)}`,
      'ds-exam-stat-chip ds-exam-timer',
    );
    statsRow.appendChild(timerChip);

    const topControls = el('div', '', 'ds-exam-stats-row');
    if (examState.limitSec > 0) {
      const pauseBtn = el('button', examState.paused ? '▶ Resume' : '⏸ Pause', 'ds-ai-secondary-btn');
      pauseBtn.type = 'button';
      pauseBtn.onclick = () => {
        examState.paused = !examState.paused;
        writeSavedExamState(examState);
        if (examState.paused) stopExamTimer();
        else startExamTimer();
        renderExamModal();
      };
      topControls.appendChild(pauseBtn);
    }

    const gridBtn = el('button', examShowGrid ? 'Hide map' : `Map (${total})`, 'ds-ai-secondary-btn');
    gridBtn.type = 'button';
    gridBtn.onclick = () => {
      examShowGrid = !examShowGrid;
      renderExamModal();
    };

    const submitBtn = el(
      'button',
      examConfirmSubmit ? `Confirm submit (${total - answered} blank)?` : 'Submit exam',
      'ds-bm-jump-btn',
    );
    submitBtn.type = 'button';
    submitBtn.onclick = () => {
      if (answered < total && !examConfirmSubmit) {
        examConfirmSubmit = true;
        renderExamModal();
        return;
      }
      gradeExamSession(false);
    };

    topControls.append(gridBtn, submitBtn);
    examTopbarEl.append(statsRow, topControls);
    updateExamTimerDisplay();

    if (examState.paused) {
      const pausedBox = el('div', '', 'ds-bm-empty');
      pausedBox.append(
        el('strong', 'Exam timer paused'),
        el('p', 'Questions are hidden while paused to keep your simulation realistic.'),
      );
      const resumeNow = el('button', 'Resume Exam', 'ds-exam-launch-btn');
      resumeNow.type = 'button';
      resumeNow.onclick = () => {
        examState.paused = false;
        writeSavedExamState(examState);
        renderExamModal();
        startExamTimer();
      };
      pausedBox.appendChild(resumeNow);
      examBodyEl.appendChild(pausedBox);
      return;
    }

    if (examShowGrid) {
      const navGrid = el('div', '', 'ds-exam-navgrid');
      examState.pick.forEach((_, pos) => {
        const cell = el('button', String(pos + 1), 'ds-exam-navcell');
        cell.type = 'button';
        if (examState.answers[pos] !== null) cell.classList.add('is-answered');
        if (examState.flagged[pos]) cell.classList.add('is-flagged');
        if (pos === idx) cell.classList.add('is-current');
        cell.setAttribute('aria-label', `Jump to question ${pos + 1}`);
        cell.onclick = () => {
          examState.index = pos;
          examConfirmSubmit = false;
          writeSavedExamState(examState);
          renderExamModal();
        };
        navGrid.appendChild(cell);
      });
      examBodyEl.appendChild(navGrid);
    }

    // Question Card
    const qCard = el('div', '', 'ds-exam-qcard');
    const qHead = el('div', '', 'ds-exam-qhead');
    const metaLabel =
      examState.mode === 'practice'
        ? `Question ${idx + 1} of ${total} · ${chapterMap.get(q.topic) || 'California DMV'}`
        : `Question ${idx + 1} of ${total} · California DMV Knowledge Test`;
    qHead.append(el('span', metaLabel, 'ds-bm-kind-tag'));

    const flagBtn = el(
      'button',
      examState.flagged[idx] ? '⚑ Flagged' : '⚐ Flag for review',
      'ds-ai-secondary-btn ds-exam-flag-btn',
    );
    flagBtn.type = 'button';
    flagBtn.setAttribute('aria-pressed', String(Boolean(examState.flagged[idx])));
    flagBtn.onclick = () => {
      examState.flagged[idx] = !examState.flagged[idx];
      writeSavedExamState(examState);
      renderExamModal();
    };
    qHead.appendChild(flagBtn);
    qCard.appendChild(qHead);

    qCard.appendChild(el('h3', q.text, 'ds-exam-qtext'));

    const graphic = renderExamSignGraphic(q.sign);
    if (graphic) {
      const signBox = el('div', '', 'ds-exam-sign-box');
      signBox.appendChild(graphic);
      qCard.appendChild(signBox);
    }

    const chosen = examState.answers[idx];
    const showInstant = examState.mode === 'practice' && chosen !== null;
    const choicesWrap = el('div', '', 'ds-exam-choices');
    choicesWrap.setAttribute('role', 'radiogroup');
    choicesWrap.setAttribute('aria-label', q.text);

    (q.options || []).forEach((optText, optIdx) => {
      const btn = el('button', '', 'ds-exam-choice');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(chosen === optIdx));
      if (showInstant) {
        if (optIdx === q.correct) btn.classList.add('is-right');
        else if (optIdx === chosen && optIdx !== q.correct) btn.classList.add('is-wrong');
      }
      btn.append(el('span', EXAM_LETTERS[optIdx] || String(optIdx + 1), 'ds-exam-choice-letter'), el('span', optText));
      btn.onclick = () => {
        examState.answers[idx] = optIdx;
        examConfirmSubmit = false;
        writeSavedExamState(examState);
        renderExamModal();
      };
      choicesWrap.appendChild(btn);
    });
    qCard.appendChild(choicesWrap);

    if (showInstant) {
      const isRight = chosen === q.correct;
      const fb = el(
        'div',
        `${isRight ? '✓ Correct: ' : '✗ Incorrect: '}${q.why || ''}`,
        `ds-exam-practice-feedback ${isRight ? 'is-right' : 'is-wrong'}`,
      );
      qCard.appendChild(fb);
    }

    examBodyEl.appendChild(qCard);

    // Bottom Previous / Next bar
    const footer = el('div', '', 'ds-exam-footer-nav');
    const prevBtn = el('button', '← Previous', 'ds-ai-secondary-btn');
    prevBtn.type = 'button';
    prevBtn.disabled = idx === 0;
    prevBtn.onclick = () => {
      examState.index = Math.max(0, idx - 1);
      examConfirmSubmit = false;
      writeSavedExamState(examState);
      renderExamModal();
    };

    const nextIsFinish = idx === total - 1;
    const nextBtn = el(
      'button',
      nextIsFinish ? 'Review & Submit Exam' : 'Next Question →',
      nextIsFinish ? 'ds-exam-launch-btn' : 'ds-bm-jump-btn',
    );
    nextBtn.type = 'button';
    nextBtn.onclick = () => {
      if (nextIsFinish) {
        if (answered < total && !examConfirmSubmit) {
          examShowGrid = true;
          examConfirmSubmit = true;
          renderExamModal();
          return;
        }
        gradeExamSession(false);
      } else {
        examState.index = Math.min(total - 1, idx + 1);
        examConfirmSubmit = false;
        writeSavedExamState(examState);
        renderExamModal();
      }
    };

    footer.append(prevBtn, nextBtn);
    examBodyEl.appendChild(footer);
  }

  function renderExamReportScreen(allQ, chapterMap) {
    const total = examState.pick.length;
    const passTarget = total === EXAM_TOTAL ? EXAM_PASS : Math.ceil(total * 0.83);
    const maxMisses = total - passTarget;

    let correct = 0;
    const topicStats = new Map();
    const missedQIndices = [];

    examState.pick.forEach((qIdx, pos) => {
      const q = allQ[qIdx];
      if (!q) return;
      const isRight = examState.answers[pos] === q.correct;
      if (isRight) correct++;
      else missedQIndices.push(qIdx);

      const topicId = q.topic || 'general';
      const st = topicStats.get(topicId) || {topicId, right: 0, total: 0};
      st.total++;
      if (isRight) st.right++;
      topicStats.set(topicId, st);
    });

    const misses = total - correct;
    const pct = Math.round((correct / total) * 100);
    const passed = correct >= passTarget;

    const verdict = el('div', '', `ds-exam-verdict ${passed ? 'is-pass' : 'is-fail'}`);
    const vLeft = el('div');
    vLeft.append(
      el(
        'div',
        passed ? 'CALIFORNIA DMV MOCK EXAM: PASS' : 'CALIFORNIA DMV MOCK EXAM: NOT YET',
        'ds-exam-banner-kicker',
      ),
      el('div', `${correct} / ${total} · ${pct}%`, 'ds-exam-verdict-score'),
      el(
        'div',
        `Misses: ${misses} of ${maxMisses} allowed · Time used: ${formatExamClock(examState.elapsedSec)}${examState.timedOut ? ' (Time expired)' : ''}`,
        'ds-exam-banner-desc',
      ),
    );
    const vRight = el('div', '', 'ds-exam-stats-row');
    if (missedQIndices.length > 0) {
      const drillBtn = el('button', `Retest ${missedQIndices.length} Missed`, 'ds-ai-secondary-btn');
      drillBtn.type = 'button';
      drillBtn.onclick = () => startNewExamSession(shuffleArray(missedQIndices), true);
      vRight.appendChild(drillBtn);
    }
    const newBtn = el('button', 'New 46-Q Exam', 'ds-exam-launch-btn');
    newBtn.type = 'button';
    newBtn.onclick = () => {
      examState = null;
      writeSavedExamState(null);
      renderExamModal();
    };
    vRight.appendChild(newBtn);
    verdict.append(vLeft, vRight);
    examBodyEl.appendChild(verdict);

    // Chapter breakdown bars (weakest first)
    const sortedTopics = Array.from(topicStats.values()).sort(
      (a, b) => a.right / a.total - b.right / b.total || b.total - a.total,
    );
    const breakdownCard = el('div', '', 'ds-exam-setup-card');
    breakdownCard.append(el('strong', 'Topic accuracy breakdown (weakest first)'));
    const barsWrap = el('div', '', 'ds-exam-bars');
    for (const st of sortedTopics) {
      const ratio = Math.round((st.right / st.total) * 100);
      const row = el('div', '', 'ds-exam-bar-row');
      const title = chapterMap.get(st.topicId) || st.topicId;
      const track = el('div', '', 'ds-exam-bar-track');
      const fill = el('div', '', `ds-exam-bar-fill ${ratio < 75 ? 'is-weak' : ratio === 100 ? 'is-ok' : ''}`);
      fill.style.width = `${ratio}%`;
      track.appendChild(fill);

      const studyLink = el('button', 'Study →', 'ds-ai-secondary-btn');
      studyLink.type = 'button';
      studyLink.onclick = () => {
        setExamOpen(false);
        window.location.hash = '#' + st.topicId;
      };
      row.append(el('span', title), track, el('strong', `${st.right}/${st.total}`), studyLink);
      barsWrap.appendChild(row);
    }
    breakdownCard.appendChild(barsWrap);
    examBodyEl.appendChild(breakdownCard);

    // Filter tabs for question review
    const flaggedCount = examState.flagged.filter(Boolean).length;
    const filterRow = el('div', '', 'ds-ai-news-tab-group');
    [
      {key: 'missed', label: `Missed (${misses})`},
      {key: 'flagged', label: `Flagged (${flaggedCount})`},
      {key: 'all', label: `All (${total})`},
    ].forEach((tab) => {
      const btn = el('button', tab.label, 'ds-ai-news-tab');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(examReviewFilter === tab.key));
      btn.onclick = () => {
        examReviewFilter = tab.key;
        renderExamModal();
      };
      filterRow.appendChild(btn);
    });
    examBodyEl.appendChild(filterRow);

    const savedBookmarkIds = new Set(readBookmarks().map((b) => b.id));
    let shownCount = 0;

    examState.pick.forEach((qIdx, pos) => {
      const q = allQ[qIdx];
      if (!q) return;
      const choice = examState.answers[pos];
      const isRight = choice === q.correct;
      const isFlagged = Boolean(examState.flagged[pos]);
      if (examReviewFilter === 'missed' && isRight) return;
      if (examReviewFilter === 'flagged' && !isFlagged) return;
      shownCount++;

      const card = el('article', '', 'ds-bm-card');
      const graphic = renderExamSignGraphic(q.sign);
      if (graphic) {
        const thumb = el('div', '', 'ds-bm-thumb');
        thumb.appendChild(graphic);
        card.appendChild(thumb);
      }

      const main = el('div', '', 'ds-bm-card-main');
      const meta = el('div', '', 'ds-bm-card-meta');
      meta.append(
        el(
          'span',
          isRight ? `✓ Q${pos + 1} Correct` : `✗ Q${pos + 1} Missed`,
          `ds-exam-status-tag ${isRight ? 'is-pass' : 'is-fail'}`,
        ),
        el('span', chapterMap.get(q.topic) || q.topic || 'DMV Rule'),
      );
      if (isFlagged) meta.append(el('span', '⚑ Flagged'));

      main.append(meta, el('div', q.text, 'ds-bm-card-title'));
      const yourText = choice === null ? 'Unanswered' : q.options[choice];
      main.append(
        el('p', `Your answer: ${yourText}`, 'ds-bm-card-detail'),
        el('p', `Correct answer: ${q.options[q.correct]} — ${q.why || ''}`, 'ds-bm-card-detail'),
      );

      const actions = el('div', '', 'ds-bm-card-actions');
      const bmId = `rule:examq:${qIdx}`;
      const isSaved = savedBookmarkIds.has(bmId);
      const saveBmBtn = el('button', isSaved ? '★ Saved' : '☆ Save rule', 'ds-ai-secondary-btn');
      saveBmBtn.type = 'button';
      saveBmBtn.onclick = () => {
        const imgSrc =
          typeof q.sign === 'string' && q.sign.startsWith('sg:')
            ? window.driveScenes?.signImages?.[q.sign.slice(3)] || ''
            : '';
        toggleBookmark({
          id: bmId,
          kind: q.topic === 'signs' ? 'sign' : 'rule',
          title: q.text,
          detail: `${q.options[q.correct]}. ${q.why || ''}`,
          chapterId: q.topic || 'speed',
          chapterTitle: chapterMap.get(q.topic) || 'DMV Exam Review',
          hash: q.topic || 'speed',
          imgSrc,
        });
        renderExamModal();
      };

      const openChBtn = el('button', `Study ${chapterMap.get(q.topic) || 'chapter'} →`, 'ds-bm-jump-btn');
      openChBtn.type = 'button';
      openChBtn.onclick = () => {
        setExamOpen(false);
        window.location.hash = '#' + (q.topic || 'speed');
      };

      actions.append(openChBtn, saveBmBtn);
      main.appendChild(actions);
      card.appendChild(main);
      examBodyEl.appendChild(card);
    });

    if (shownCount === 0) {
      const empty = el('div', '', 'ds-bm-empty');
      empty.append(
        el(
          'strong',
          examReviewFilter === 'missed'
            ? 'Zero missed questions — perfect score!'
            : 'No flagged questions in this exam.',
        ),
      );
      examBodyEl.appendChild(empty);
    }
  }

  function setExamOpen(open) {
    if (!examBackdropEl) return;
    examOpen = open;
    examBackdropEl.hidden = !open;
    if (open) {
      setSettingsOpen(false);
      if (panelOpen) setPanelOpen(false);
      if (newsOpen) setNewsOpen(false);
      if (bmOpen) setBookmarksOpen(false);
      if (!examState) {
        const saved = readSavedExamState();
        examState = saved && saved.status === 'active' ? {status: 'setup'} : {status: 'setup'};
      }
      renderExamModal();
      if (examState?.status === 'active' && !examState.paused) {
        startExamTimer();
      }
    } else {
      stopExamTimer();
      if (window.location.hash === '#timed-exam-46') {
        window.location.hash = '#mock-test';
      }
    }
  }

  function mountExamModal() {
    if (!isBookPage || examBackdropEl) return;

    examBackdropEl = el('div', '', 'ds-ai-news-backdrop');
    examBackdropEl.id = 'ds-exam-backdrop';
    examBackdropEl.hidden = true;
    examBackdropEl.addEventListener('click', (e) => {
      if (e.target === examBackdropEl) setExamOpen(false);
    });

    const modal = el('section', '', 'ds-ai-news-modal ds-exam-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Timed 46-Question California DMV Mock Exam');
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setExamOpen(false);
        return;
      }
      // Realistic kiosk keyboard shortcuts during active exam
      if (examState && examState.status === 'active' && !examState.paused) {
        const keyLower = e.key.toLowerCase();
        const choiceIdx = ['1', '2', '3', '4'].indexOf(keyLower);
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(keyLower);
        const pickedOpt = choiceIdx >= 0 ? choiceIdx : letterIdx;
        if (pickedOpt >= 0) {
          const allQ = getBookData()?.questions || [];
          const q = allQ[examState.pick[examState.index]];
          if (q && pickedOpt < (q.options?.length || 0)) {
            e.preventDefault();
            examState.answers[examState.index] = pickedOpt;
            examConfirmSubmit = false;
            writeSavedExamState(examState);
            renderExamModal();
          }
        } else if (e.key === 'ArrowRight' && examState.index < examState.pick.length - 1) {
          e.preventDefault();
          examState.index++;
          writeSavedExamState(examState);
          renderExamModal();
        } else if (e.key === 'ArrowLeft' && examState.index > 0) {
          e.preventDefault();
          examState.index--;
          writeSavedExamState(examState);
          renderExamModal();
        } else if (keyLower === 'f') {
          e.preventDefault();
          examState.flagged[examState.index] = !examState.flagged[examState.index];
          writeSavedExamState(examState);
          renderExamModal();
        }
      }
      e.stopPropagation();
    });

    const head = el('div', '', 'ds-ai-panel-head');
    const titleGroup = el('div', '', 'ds-ai-panel-title-group');
    titleGroup.append(
      el('div', 'California DMV 46-Question Timed Exam', 'ds-ai-panel-title'),
      el('div', 'Official permit knowledge test format · 38/46 (83%) to pass · Works offline', 'ds-ai-panel-context'),
    );
    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close timed DMV mock exam');
    closeBtn.onclick = () => setExamOpen(false);
    head.append(titleGroup, closeBtn);

    const progressTrack = el('div', '', 'ds-exam-progress-bar');
    examProgressFillEl = el('div', '', 'ds-exam-progress-fill');
    progressTrack.appendChild(examProgressFillEl);

    examTopbarEl = el('div', '', 'ds-exam-topbar');
    examTopbarEl.hidden = true;

    examBodyEl = el('div', '', 'ds-ai-news-body');

    modal.append(head, progressTrack, examTopbarEl, examBodyEl);
    examBackdropEl.appendChild(modal);
    document.body.appendChild(examBackdropEl);
  }

  function injectExamBannerIfNeeded() {
    if (!isBookPage) return;
    const quizSection = document.getElementById('quiz');
    if (!quizSection || quizSection.hidden) return;
    const hash = window.location.hash.slice(1);
    if (hash !== 'mock-test' && hash !== 'quiz') {
      const existing = quizSection.querySelector('.ds-exam-banner');
      if (existing) existing.remove();
      return;
    }
    if (quizSection.querySelector('.ds-exam-banner')) return;

    const banner = el('div', '', 'ds-exam-banner');
    const textWrap = el('div', '', 'ds-exam-banner-text');
    textWrap.append(
      el('div', 'Official California Permit Format', 'ds-exam-banner-kicker'),
      el('h3', 'Timed 46-Question California DMV Mock Exam', 'ds-exam-banner-title'),
      el(
        'p',
        '30-minute countdown timer, 46 stratified road-sign & handbook questions, flag-for-review map, chapter score breakdown, and 38/46 pass scoring.',
        'ds-exam-banner-desc',
      ),
    );
    const launchBtn = el('button', '⏱ Start 46-Q Timed Exam →', 'ds-exam-launch-btn');
    launchBtn.type = 'button';
    launchBtn.onclick = () => setExamOpen(true);
    banner.append(textWrap, launchBtn);

    const quizCard = document.getElementById('quiz-card');
    if (quizCard && quizCard.parentNode === quizSection) {
      quizSection.insertBefore(banner, quizCard);
    } else {
      quizSection.prepend(banner);
    }
  }

  // =========================================================================
  // FEATURE 8: GEMINI DECISION 2 CHAPTER READINESS & RUBRIC CHECK
  // =========================================================================
  let decisionBackdropEl = null;
  let decisionTitleEl = null;
  let decisionBodyEl = null;
  let decisionOpen = false;
  let decisionChapter = null;

  function setDecisionOpen(open) {
    if (!decisionBackdropEl) return;
    decisionOpen = open;
    decisionBackdropEl.hidden = !open;
    if (open) {
      setSettingsOpen(false);
      if (panelOpen) setPanelOpen(false);
      if (newsOpen) setNewsOpen(false);
      if (bmOpen) setBookmarksOpen(false);
      if (examOpen) setExamOpen(false);
    }
  }

  function openDecisionModal() {
    if (!isBookPage) return;
    if (!decisionBackdropEl) mountDecisionModal();
    const ctx = typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
    decisionChapter = ctx?.chapter || getBookData()?.chapters?.[0] || null;
    if (!decisionChapter) return;
    renderDecisionForm();
    setDecisionOpen(true);
  }

  function renderDecisionForm(prevText = '', prevResult = null, prevError = '') {
    if (!decisionBodyEl || !decisionChapter) return;
    const ch = decisionChapter;
    if (decisionTitleEl) decisionTitleEl.textContent = `Readiness Check · ${ch.title}`;
    decisionBodyEl.replaceChildren();

    const promptBox = el(
      'div',
      `In 1–2 sentences, explain the core California DMV rule for "${ch.title}" from memory. Gemini Decision 2 will calibrate your exam readiness, difficulty tier, and 0–4 mastery score.`,
      'ds-decision-prompt-box',
    );
    decisionBodyEl.appendChild(promptBox);

    const form = el('form');
    form.style.display = 'flex';
    form.style.flexDirection = 'column';
    form.style.gap = '0.6rem';

    const textarea = document.createElement('textarea');
    textarea.className = 'ds-decision-textarea';
    textarea.maxLength = 1200;
    textarea.placeholder = `Example: State the California speed limit, distance, or right-of-way order for ${ch.title}…`;
    textarea.value = prevText;
    form.appendChild(textarea);

    const actionRow = el('div', '', 'ds-exam-footer-nav');
    const hint = el('span', 'Scored server-side by gemini-decision-2 (calibrated rubric)', 'ds-ai-mic-hint');
    const submitBtn = el('button', 'Evaluate Readiness →', 'ds-exam-launch-btn');
    submitBtn.type = 'submit';
    actionRow.append(hint, submitBtn);
    form.appendChild(actionRow);

    form.onsubmit = async (e) => {
      e.preventDefault();
      const explanation = textarea.value.trim();
      if (explanation.length < 5) {
        renderDecisionForm(explanation, null, 'Write at least one short sentence explaining the rule so it can be scored.');
        return;
      }
      if (!navigator.onLine) {
        renderDecisionForm(explanation, null, t().offlineNote);
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Scoring with Gemini Decision 2…';
      try {
        const chapterSummary = [
          ch.lead || '',
          ch.key ? `Key takeaway: ${ch.key}` : '',
          ch.body ? stripHtml(ch.body).slice(0, 1800) : '',
        ]
          .filter(Boolean)
          .join('\n');

        const res = await fetch('/api/ai/decision', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            chapterId: ch.id,
            chapterTitle: ch.title,
            chapterSummary,
            studentExplanation: explanation,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          renderDecisionForm(
            explanation,
            null,
            data.error || 'Could not score your readiness check right now. Please try again.',
          );
          return;
        }
        renderDecisionForm(explanation, data, '');
      } catch {
        renderDecisionForm(explanation, null, t().offlineNote);
      }
    };

    decisionBodyEl.appendChild(form);

    if (prevError) {
      decisionBodyEl.appendChild(el('div', prevError, 'ds-ai-msg ds-ai-msg--error'));
    }

    if (prevResult) {
      const grid = el('div', '', 'ds-decision-result-grid');

      // 1. Calibrated Exam Ready (noul)
      const yesPct = Math.round((prevResult.examReady?.yesProbability ?? 0) * 100);
      const readyCard = el('div', '', 'ds-decision-metric');
      readyCard.append(
        el('div', 'DMV Exam Ready', 'ds-decision-metric-kicker'),
        el('div', prevResult.examReady?.answer ? `Yes (${yesPct}%)` : `Not Yet (${yesPct}%)`, 'ds-decision-metric-val'),
        el('div', `Calibrated pass confidence: ${yesPct}%`, 'ds-decision-metric-sub'),
      );

      // 2. Difficulty / Mastery Tier (choice)
      const tierChoice = prevResult.difficultyTier?.choice || 'moderate';
      const tierPct = Math.round((prevResult.difficultyTier?.probability ?? 0) * 100);
      const tierLabels = {
        needs_review: 'Needs Review',
        moderate: 'Moderate',
        exam_ready: 'Exam Ready',
      };
      const tierCard = el('div', '', 'ds-decision-metric');
      tierCard.append(
        el('div', 'Mastery Tier', 'ds-decision-metric-kicker'),
        el('span', tierLabels[tierChoice] || tierChoice, `ds-decision-tier-tag is-${tierChoice}`),
        el('div', `Confidence: ${tierPct}%`, 'ds-decision-metric-sub'),
      );

      // 3. Mastery Rubric Score (score 0..4)
      const rubricScore = Number(prevResult.masteryRubric?.score ?? 0);
      const rubricLevel =
        typeof prevResult.masteryRubric?.level === 'number'
          ? prevResult.masteryRubric.level
          : Math.round(rubricScore);
      const expected = prevResult.masteryRubric?.expectedScore ?? rubricScore;
      const rubricCard = el('div', '', 'ds-decision-metric');
      rubricCard.append(
        el('div', 'Rubric Score', 'ds-decision-metric-kicker'),
        el('div', `${rubricScore.toFixed(1)} / 4`, 'ds-decision-metric-val'),
        el('div', `Expected score: ${expected} / 4`, 'ds-decision-metric-sub'),
      );
      const ladder = el('div', '', 'ds-decision-rubric-bar');
      for (let lvl = 0; lvl <= 4; lvl++) {
        const step = el('div', '', 'ds-decision-rubric-step');
        if (lvl <= rubricLevel) {
          step.classList.add('is-filled');
          if (rubricLevel <= 1) step.classList.add('is-low');
          else if (rubricLevel >= 3) step.classList.add('is-high');
        }
        ladder.appendChild(step);
      }
      rubricCard.appendChild(ladder);

      grid.append(readyCard, tierCard, rubricCard);
      decisionBodyEl.appendChild(grid);

      if (prevResult.masteryRubric?.criterion) {
        decisionBodyEl.appendChild(
          el('div', `Rubric level matched: ${prevResult.masteryRubric.criterion}`, 'ds-ai-news-summary'),
        );
      }

      if (tierChoice === 'needs_review' || rubricScore <= 2) {
        const bmId = `chapter:${ch.id}`;
        const alreadySaved = readBookmarks().some((b) => b.id === bmId);
        const cta = el('div', '', 'ds-decision-review-cta');
        cta.appendChild(
          el(
            'span',
            alreadySaved
              ? `"${ch.title}" is already bookmarked in your chapter rail for review.`
              : `This chapter needs more practice. Bookmark "${ch.title}" so it stays in your quick-review filter.`,
          ),
        );
        const bmBtn = el('button', alreadySaved ? '★ Chapter saved' : '☆ Bookmark this chapter', 'ds-ch-bm-btn');
        bmBtn.type = 'button';
        bmBtn.setAttribute('aria-pressed', String(alreadySaved));
        bmBtn.onclick = () => {
          toggleChapterBookmarkById(ch.id, ch.title);
          renderDecisionForm(prevText, prevResult, '');
        };
        cta.appendChild(bmBtn);
        decisionBodyEl.appendChild(cta);
      }
    }
  }

  function mountDecisionModal() {
    if (!isBookPage || decisionBackdropEl) return;
    decisionBackdropEl = el('div', '', 'ds-ai-news-backdrop');
    decisionBackdropEl.id = 'ds-decision-backdrop';
    decisionBackdropEl.hidden = true;
    decisionBackdropEl.addEventListener('click', (e) => {
      if (e.target === decisionBackdropEl) setDecisionOpen(false);
    });

    const modal = el('section', '', 'ds-ai-news-modal ds-decision-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Chapter Readiness Check');
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setDecisionOpen(false);
      e.stopPropagation();
    });

    const head = el('div', '', 'ds-ai-panel-head');
    const titleGroup = el('div', '', 'ds-ai-panel-title-group');
    decisionTitleEl = el('div', 'Chapter Readiness Check', 'ds-ai-panel-title');
    titleGroup.append(
      decisionTitleEl,
      el('div', 'Calibrated California DMV exam-readiness scorer', 'ds-ai-panel-context'),
    );
    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close readiness check');
    closeBtn.onclick = () => setDecisionOpen(false);
    head.append(titleGroup, closeBtn);

    decisionBodyEl = el('div', '', 'ds-ai-news-body');
    modal.append(head, decisionBodyEl);
    decisionBackdropEl.appendChild(modal);
    document.body.appendChild(decisionBackdropEl);
  }

  // =========================================================================
  // FEATURE 9: LAZY THREE.JS 3D DRIVING SCENARIO EXPLORER LOADER
  // =========================================================================
  let threeModulePromise = null;
  async function openThreeExplorerForChapter(explicitChapterId = '') {
    try {
      const ctx = isBookPage && typeof window.__dsBookContext === 'function' ? window.__dsBookContext() : null;
      const targetId = explicitChapterId || ctx?.chapter?.id || 'way';
      if (!window.DriversSeat3D) {
        if (!threeModulePromise) {
          threeModulePromise = import('/three-explorer.js');
        }
        const mod = await threeModulePromise;
        if (typeof mod?.openThreeExplorer === 'function') {
          mod.openThreeExplorer(targetId);
          return;
        }
      }
      if (window.DriversSeat3D?.open) {
        window.DriversSeat3D.open(targetId);
      }
    } catch {
      showToast('Could not open 3D Scenario Explorer in this browser.');
    }
  }

  function refreshLocalizedViews() {
    renderSettingsCopy();
    renderPanelCopy();
    renderNewsCopy();
    renderBookmarksCopy();
    if (isBookPage) {
      decorateChapterHeader();
      applyRailChapterFilter();
    }
    if (newsOpen) {
      loadDmvNews(false);
    }
    if (activeWhyContainer) {
      activeWhyContainer.btnEl.textContent = t().whyBtn;
      const openCard = activeWhyContainer.wrap.querySelector('.ds-ai-why-card');
      if (openCard) {
        loadWhyExplanation(
          activeWhyContainer.wrap,
          activeWhyContainer.btnEl,
          activeWhyContainer.scene,
          activeWhyContainer.selectedIndex,
        );
      }
    }
    mountStudyCoachIfNeeded();
  }

  // =========================================================================
  // BOOTSTRAP & EVENT WIRING
  // =========================================================================
  function init() {
    mountHeaderControls();
    mountInstructorPanel();
    mountNewsModal();
    if (isBookPage) {
      mountBookmarksModal();
      mountExamModal();
      mountDecisionModal();
    }

    if (isTestPage) {
      window.addEventListener('ds:test-render', () => {
        updatePanelContextLabel();
        injectWhyButtonIfNeeded();
        mountStudyCoachIfNeeded();
      });
      // Initial sync
      updatePanelContextLabel();
      injectWhyButtonIfNeeded();
      mountStudyCoachIfNeeded();
    }

    if (isBookPage) {
      const onBookRoute = () => {
        updatePanelContextLabel();
        mountStudyCoachIfNeeded();
        decorateBookBookmarks();
        injectExamBannerIfNeeded();
        if (window.location.hash === '#timed-exam-46') {
          setExamOpen(true);
        }
      };
      window.addEventListener('ds:book-route', onBookRoute);
      window.addEventListener('hashchange', () => {
        setTimeout(onBookRoute, 0);
      });
      onBookRoute();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
