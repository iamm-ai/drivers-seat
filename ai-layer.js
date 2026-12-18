(() => {
  'use strict';

  const VOICE_KEY = 'ds-ai-voice-mode'; // 'classic' | 'gemini'
  const LANG_KEY = 'ds-ai-lang'; // 'en' | 'vi' | 'zh'
  const COACH_CACHE_KEY = 'ds-ai-coach-cache-v1';
  const TEST_STORAGE_KEY = 'california-visual-driving-v2';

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
      holdMic: '🎤 Hold',
      listening: '● Listening…',
      transcribing: 'Listening done — transcribing…',
      micHint: 'Tip: Type a question or press and hold the mic button to speak.',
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
      newsBtn: 'DMV News',
      newsTitle: 'California DMV News & Law Updates',
      newsSubtitle: 'Live web search via Google Search grounding',
      newsTabAll: 'All DMV updates',
      newsTabLaws: 'New CA laws',
      newsTabPermits: 'Permits & tests',
      newsRefresh: 'Refresh',
      newsLoading: 'Searching current California DMV news and traffic law updates…',
      newsSources: 'Grounded web sources',
      newsOfficialLink: 'Open Official CA DMV Newsroom ↗',
      newsOffline: 'DMV news requires an internet connection. Your Study Book and Visual Test still work offline.',
    },
    vi: {
      askBtn: 'Hỏi giáo viên',
      panelTitle: 'Hỏi giáo viên lái xe',
      placeholder: 'Hỏi về luật hoặc tình huống này…',
      holdMic: '🎤 Giữ nói',
      listening: '● Đang nghe…',
      transcribing: 'Đang nhận dạng giọng nói…',
      micHint: 'Mẹo: Gõ câu hỏi hoặc nhấn giữ nút micro để nói (giữ thuật ngữ tiếng Anh trong [ngoặc]).',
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
      newsBtn: 'Tin DMV',
      newsTitle: 'Tin tức & Luật mới California DMV',
      newsSubtitle: 'Tìm kiếm trực tiếp bằng Google Search',
      newsTabAll: 'Tất cả tin DMV',
      newsTabLaws: 'Luật giao thông mới',
      newsTabPermits: 'Bằng lái & thi sát hạch',
      newsRefresh: 'Làm mới',
      newsLoading: 'Đang tìm tin tức California DMV và luật giao thông mới nhất…',
      newsSources: 'Nguồn web đã xác minh',
      newsOfficialLink: 'Mở trang Tin tức chính thức CA DMV ↗',
      newsOffline: 'Tin tức DMV cần kết nối mạng. Sách học và Bài thi hình ảnh vẫn hoạt động ngoại tuyến.',
    },
    zh: {
      askBtn: '问教练',
      panelTitle: '问驾照教练',
      placeholder: '输入关于交规或场景的问题…',
      holdMic: '🎤 按住说',
      listening: '● 正在聆听…',
      transcribing: '正在识别语音…',
      micHint: '提示：可打字提问，或按住麦克风按钮说话（官方英文交规术语将保留在[括号]中）。',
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
      newsBtn: 'DMV 动态',
      newsTitle: '加州 DMV 最新动态与新交规',
      newsSubtitle: '由 Google 搜索实时核验',
      newsTabAll: '全部 DMV 动态',
      newsTabLaws: '加州新交规',
      newsTabPermits: '笔试与驾照更新',
      newsRefresh: '刷新',
      newsLoading: '正在搜索最新加州 DMV 公告与交规更新…',
      newsSources: '搜索来源链接',
      newsOfficialLink: '打开加州 DMV 官方新闻页 ↗',
      newsOffline: '查看 DMV 动态需要网络连接。学习手册与视觉模拟测试仍可离线使用。',
    },
  };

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

      if (typeof onDuration === 'function' && Number.isFinite(decoded.duration)) {
        onDuration(decoded.duration);
      }

      return await new Promise((resolve) => {
        let settled = false;
        const source = sharedAudioCtx.createBufferSource();
        const gain = sharedAudioCtx.createGain();
        gain.gain.value = 1.0;
        source.buffer = decoded;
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

    const blobUrl = URL.createObjectURL(new Blob([buf], {type: 'audio/wav'}));
    const audio = sharedAudioEl || new Audio();
    sharedAudioEl = audio;
    audio.volume = 1.0;
    audio.muted = false;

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
        if (typeof onDuration === 'function' && Number.isFinite(audio.duration) && audio.duration > 0) {
          onDuration(audio.duration);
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
        u.rate = 0.95;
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
      newsTriggerBtn = el('button', t().newsBtn, 'ds-ai-news-trigger');
      newsTriggerBtn.type = 'button';
      newsTriggerBtn.setAttribute('aria-expanded', 'false');
      newsTriggerBtn.onclick = () => setNewsOpen(!newsOpen);
      box.append(newsTriggerBtn, buildVoiceSwitch('ds-ai-voice-switch'), buildLangSelect());
      nav.appendChild(box);
    }

    // Study Book: also place compact voice switch beside Read aloud in scene tools
    const sceneTools = document.querySelector('.scene-tools');
    if (sceneTools && !sceneTools.querySelector('.ds-ai-book-voice-inline')) {
      const voiceBtn = document.getElementById('voice');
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
    syncLangSelectors();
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
  // 2. "ASK THE INSTRUCTOR" FLOATING PANEL (Text + Hold-to-Talk Mic)
  // =========================================================================
  const chatHistory = [];
  let panelOpen = false;
  let chatBusy = false;

  let fabBtn, panelEl, panelTitleEl, panelCtxEl, messagesEl, startersEl, inputEl, micBtn, sendBtn, micHintEl, clearBtn;

  function renderPanelCopy() {
    const copy = t();
    if (fabBtn) fabBtn.lastElementChild.textContent = copy.askBtn;
    if (panelTitleEl) panelTitleEl.textContent = copy.panelTitle;
    if (inputEl) inputEl.placeholder = copy.placeholder;
    if (micBtn && !micBtn.classList.contains('is-recording')) micBtn.textContent = copy.holdMic;
    if (sendBtn) sendBtn.textContent = copy.send;
    if (clearBtn) clearBtn.textContent = copy.clear;
    if (micHintEl) micHintEl.textContent = copy.micHint;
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
          context: {
            page: ctx.page,
            title: ctx.title,
            summary: ctx.summary,
            refs: ctx.refs,
          },
          history: chatHistory.slice(-6),
        }),
      });

      const data = await res.json().catch(() => ({}));
      loadingNode.remove();

      if (!res.ok) {
        appendMessage('error', data.error || 'Could not reach the instructor right now.');
      } else {
        const answer = data.answer || '';
        chatHistory.push({role: 'instructor', text: answer});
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

  function cleanupMicStream() {
    if (mediaStream) {
      mediaStream.getTracks().forEach((tr) => tr.stop());
      mediaStream = null;
    }
    mediaRecorder = null;
    isHoldingMic = false;
    micBtn.classList.remove('is-recording');
    micBtn.textContent = t().holdMic;
  }

  async function startHoldMic(event) {
    if (chatBusy || isHoldingMic) return;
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
    micBtn.textContent = t().listening;
    if (event?.pointerId !== undefined && micBtn.setPointerCapture) {
      try {
        micBtn.setPointerCapture(event.pointerId);
      } catch {}
    }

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
          micHintEl.textContent = 'Hold the mic button while speaking, then release.';
          return;
        }

        const blob = new Blob(chunks, {type: mimeType});
        if (blob.size < 400) {
          micHintEl.textContent = 'No speech detected. Hold the mic button and speak clearly.';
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
            micHintEl.textContent = 'Could not hear words clearly. Try holding the mic a bit closer.';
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
    } catch {
      cleanupMicStream();
      appendMessage('error', 'Microphone access was blocked. Allow microphone permission or type your question.');
    }
  }

  function stopHoldMic() {
    if (!isHoldingMic) return;
    isHoldingMic = false;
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
      updatePanelContextLabel();
      renderStarters();
      inputEl.focus();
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
      messagesEl.replaceChildren();
      renderStarters();
    };
    const closeBtn = el('button', '×', 'ds-ai-icon-btn');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close instructor panel');
    closeBtn.onclick = () => setPanelOpen(false);
    headActions.append(panelLang, clearBtn, closeBtn);
    head.append(titleGroup, headActions);

    messagesEl = el('div', '', 'ds-ai-messages');
    startersEl = el('div', '', 'ds-ai-starters');

    const composer = el('form', '', 'ds-ai-composer');
    inputEl = el('input');
    inputEl.type = 'text';
    inputEl.autocomplete = 'off';
    inputEl.placeholder = t().placeholder;
    inputEl.setAttribute('aria-label', 'Ask the driving instructor');

    micBtn = el('button', t().holdMic, 'ds-ai-mic-btn');
    micBtn.type = 'button';
    micBtn.setAttribute('aria-label', 'Hold to speak a question');
    micBtn.addEventListener('pointerdown', startHoldMic);
    micBtn.addEventListener('pointerup', stopHoldMic);
    micBtn.addEventListener('pointercancel', stopHoldMic);
    micBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        startHoldMic(e);
      }
    });
    micBtn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        stopHoldMic();
      }
    });

    sendBtn = el('button', t().send, 'ds-ai-send-btn');
    sendBtn.type = 'submit';

    composer.onsubmit = (e) => {
      e.preventDefault();
      sendInstructorQuestion(inputEl.value, false);
    };
    composer.append(inputEl, micBtn, sendBtn);

    micHintEl = el('div', t().micHint, 'ds-ai-mic-hint');

    panelEl.append(head, messagesEl, startersEl, composer, micHintEl);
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
  const NEWS_CACHE_KEY = 'ds-ai-dmv-news-cache-v1';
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
    if (newsTriggerBtn) newsTriggerBtn.textContent = copy.newsBtn;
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

  function refreshLocalizedViews() {
    renderPanelCopy();
    renderNewsCopy();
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
      window.addEventListener('ds:book-route', () => {
        updatePanelContextLabel();
        mountStudyCoachIfNeeded();
      });
      window.addEventListener('hashchange', () => {
        setTimeout(() => {
          updatePanelContextLabel();
          mountStudyCoachIfNeeded();
        }, 0);
      });
      updatePanelContextLabel();
      mountStudyCoachIfNeeded();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
