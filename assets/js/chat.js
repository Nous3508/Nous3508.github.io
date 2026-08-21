/**
 * chat.js - AI 对话界面逻辑
 *
 * 依赖：chat-api.js（全局 ChatAPI）、marked（UMD 全局）
 * 功能：消息展示、流式输出、多轮对话、模型选择、API Key 管理、历史记录
 */
(() => {
  'use strict';

  // ==================== DOM 引用 ====================
  const $ = id => document.getElementById(id);
  const messagesEl = $('chat-messages');
  const welcomeEl = $('chat-welcome');
  const textarea = $('chat-textarea');
  const sendBtn = $('chat-send-btn');
  const stopBtn = $('chat-stop-btn-bar');
  const providerWrap = $('chat-provider-select-wrap');
  const providerBtn = $('chat-provider-btn');
  const providerMenu = $('chat-provider-menu');
  const providerLabel = $('chat-provider-label');
  const modelWrap = $('chat-model-select-wrap');
  const modelBtn = $('chat-model-btn');
  const modelMenu = $('chat-model-menu');
  const modelLabel = $('chat-model-label');
  const depthSlider = $('chat-depth-slider');
  const depthValue = $('chat-depth-value');
  const sidebar = $('chat-sidebar');
  const sidebarList = $('chat-sidebar-list');
  const sidebarToggle = $('chat-sidebar-toggle');
  const sidebarToggleMobile = $('chat-sidebar-toggle-mobile');
  const sidebarNewBtn = $('chat-sidebar-new-btn');
  const moreBtn = $('chat-more-btn');
  const moreDropdown = $('chat-more-dropdown');
  const exportMdBtn = $('chat-export-md-btn');
  const exportJsonBtn = $('chat-export-json-btn');
  const copyMdBtn = $('chat-copy-md-btn');
  const clearBtn = $('chat-clear-btn');
  const expandBtn = $('chat-expand-btn');
  const webToggle = $('chat-web-toggle');
  const historySearch = $('chat-history-search');
  const connectionStatus = $('chat-connection-status');
  const welcomeStatus = $('chat-welcome-status');
  const draftStatus = $('chat-draft-status');

  // ==================== 状态 ====================
  const state = {
    provider: '',
    model: '',
    messages: [],           // [{role, content}]
    isStreaming: false,
    abortController: null,
    currentSessionId: null,  // 当前对话历史 ID
    currentAiMsgEl: null,    // 当前正在输出的 AI 消息 DOM
    currentAiContent: '',    // 当前 AI 消息的纯文本缓存
    currentAiReasoning: '',  // 当前 AI 消息的推理文本缓存
    hasReasoningPhase: false, // 是否已收到推理内容
    wasStopped: false,
    discardStreamResult: false,
    afterStreamSettled: null,
    webSearchEnabled: false,
    sidebarCollapsed: false,
    thinkingDepth: 'medium',
    isExpanded: false,       // 输入框是否展开
    isNearBottom: true,      // 用户是否在消息列表底部
  };

  // ==================== 初始化 ====================
  function init() {
    const { apiManager } = ChatAPI;

    // 恢复配置
    const savedConfig = apiManager.getConfig();
    state.provider = savedConfig.provider || 'deepseek';
    state.model = savedConfig.model || '';
    state.thinkingDepth = savedConfig.thinkingDepth || 'medium';

    // 填充提供商下拉
    populateProviders();

    // 如果已有 provider，选中并填充模型
    if (state.provider) {
      updateProviderLabel();
      populateModels(state.provider);
    } else {
      if (modelBtn) modelBtn.disabled = true;
      updateModelLabel([]);
    }

    updateDepthUI();
    updateConfigurationStatus();
    configureWebSearchControl();
    updateComposerState();

    // 读取 URL 参数 ?q=...
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q');

    if (initialQuery) {
      setTimeout(() => sendMessage(initialQuery), 300);
    }

    // 异步获取用户头像
    getUserAvatarUrl();
    renderSidebarHistory();
    // 初始化滚动状态
    checkNearBottom();
    // 更新欢迎界面头像
    const welcomeIcon = document.querySelector('.chat-welcome-icon');
    if (welcomeIcon) {
      const aiAvatar = getAiAvatar();
      if (aiAvatar && aiAvatar.startsWith('data:')) {
        welcomeIcon.innerHTML = `<img src="${aiAvatar}" alt="AI" style="width:3rem;height:3rem;border-radius:50%;object-fit:cover">`;
      } else {
        welcomeIcon.textContent = aiAvatar;
      }
    }
    bindEvents();
  }

  // ==================== 提供商/模型选择 ====================
  const DEPTH_LABELS = {
    low: { en: 'Low', zh: '浅' },
    medium: { en: 'Medium', zh: '中' },
    high: { en: 'High', zh: '深' }
  };

  const DEPTH_INSTRUCTIONS = {
    low: {
      en: 'Answer briefly and directly. Avoid extra explanation unless asked.',
      zh: '请简洁直接回答，避免多余解释，除非用户要求。'
    },
    medium: {
      en: 'Answer with balanced detail. Include key steps or rationale when helpful.',
      zh: '请提供适中细节的回答，必要时给出关键步骤或理由。'
    },
    high: {
      en: 'Answer thoroughly with reasoning steps, caveats, and examples when relevant.',
      zh: '请给出深入回答，包含推理步骤、注意事项与必要示例。'
    }
  };

  function getLangKey() {
    const lang = document.documentElement.lang || 'en';
    return lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  function normalizeDepth(depth) {
    return (depth === 'low' || depth === 'medium' || depth === 'high') ? depth : 'medium';
  }

  function getDepthInstruction(depth) {
    const d = normalizeDepth(depth);
    return DEPTH_INSTRUCTIONS[d]?.[getLangKey()] || '';
  }

  function getDepthTemperature(depth) {
    const d = normalizeDepth(depth);
    if (d === 'low') return 0.4;
    if (d === 'high') return 0.9;
    return 0.7;
  }

  function updateDepthUI() {
    if (!depthSlider || !depthValue) return;
    const depth = normalizeDepth(state.thinkingDepth);
    depthSlider.value = depth === 'low' ? '1' : depth === 'high' ? '3' : '2';
    depthValue.dataset.langEn = DEPTH_LABELS[depth].en;
    depthValue.dataset.langZh = DEPTH_LABELS[depth].zh;
    depthValue.textContent = DEPTH_LABELS[depth][getLangKey()];
  }

  function getBingSearchConfig() {
    const endpoint = (window.BING_SEARCH_ENDPOINT || '').trim();
    const market = (window.BING_SEARCH_MARKET || 'zh-CN').trim();
    const count = Number(window.BING_SEARCH_COUNT || 5);
    return { endpoint, market, count: Number.isFinite(count) ? count : 5 };
  }

  function formatWebContext(query, results) {
    const lines = results.map((r, i) => {
      const title = r.name || r.title || 'Untitled';
      const url = r.url || r.link || '';
      const snippet = r.snippet || r.description || '';
      return `${i + 1}. ${title}\n${url}\n${snippet}`.trim();
    });
    const header = getLangKey() === 'zh'
      ? `以下是 Bing 搜索结果（query: ${query}）：`
      : `Bing search results (query: ${query}):`;
    const footer = getLangKey() === 'zh'
      ? '请仅在需要时使用这些信息，并标注来源链接。'
      : 'Use these sources when helpful and cite the links.';
    return `${header}\n\n${lines.join('\n\n')}\n\n${footer}`;
  }

  async function runWebSearch(query) {
    const { endpoint, market, count } = getBingSearchConfig();
    if (!endpoint) {
      showToast(getLangKey() === 'zh' ? '请先配置 Bing 搜索代理' : 'Configure Bing search proxy first');
      return '';
    }

    try {
      const url = new URL(endpoint);
      url.searchParams.set('q', query);
      url.searchParams.set('mkt', market || 'zh-CN');
      url.searchParams.set('count', String(Math.max(1, Math.min(count || 5, 10))));

      const res = await fetch(url.toString(), { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const raw = data.results || data.webPages?.value || [];
      if (!raw.length) return '';

      const results = raw.slice(0, 8).map(r => ({
        name: r.name,
        url: r.url,
        snippet: r.snippet
      }));

      return formatWebContext(query, results);
    } catch (e) {
      console.error('[Chat] Web search failed:', e);
      showToast(getLangKey() === 'zh' ? '联网搜索失败，已继续回答' : 'Web search failed, continuing without it');
      return '';
    }
  }

  function closeSelectMenus() {
    providerWrap?.classList.remove('is-open');
    modelWrap?.classList.remove('is-open');
    if (providerBtn) providerBtn.setAttribute('aria-expanded', 'false');
    if (modelBtn) modelBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleSelectMenu(type) {
    const wrap = type === 'provider' ? providerWrap : modelWrap;
    if (!wrap) return;
    const isOpen = wrap.classList.contains('is-open');
    closeSelectMenus();
    if (!isOpen) {
      wrap.classList.add('is-open');
      const btn = type === 'provider' ? providerBtn : modelBtn;
      if (btn) btn.setAttribute('aria-expanded', 'true');
    }
  }

  function updateProviderLabel() {
    if (!providerLabel) return;
    if (!state.provider) {
      providerLabel.textContent = '-- Provider --';
      return;
    }
    const providers = ChatAPI.apiManager.getAllProviders();
    providerLabel.textContent = providers[state.provider]?.name || state.provider;
  }

  function updateModelLabel(models) {
    if (!modelLabel) return;
    if (!state.model) {
      modelLabel.textContent = '-- Model --';
      return;
    }
    const list = models || ChatAPI.apiManager.getModels(state.provider);
    const found = list.find(m => m.id === state.model);
    modelLabel.textContent = found?.name || state.model;
  }

  function setProvider(providerId) {
    if (!providerId) return;
    if (state.provider === providerId) {
      closeSelectMenus();
      return;
    }
    state.provider = providerId;
    state.model = '';
    ChatAPI.apiManager.setConfig({ provider: state.provider, model: '' });
    populateProviders();
    populateModels(providerId);
    updateConfigurationStatus();
    closeSelectMenus();
  }

  function setModel(modelId) {
    if (!modelId) return;
    state.model = modelId;
    ChatAPI.apiManager.setConfig({ model: state.model });
    populateModels(state.provider);
    updateConfigurationStatus();
    closeSelectMenus();
  }

  function populateProviders() {
    if (!providerMenu) return;
    providerMenu.innerHTML = '';
    const providers = ChatAPI.apiManager.getAllProviders();
    Object.entries(providers).forEach(([id, cfg]) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'chat-select-item' + (id === state.provider ? ' is-active' : '');
      item.dataset.value = id;
      const configured = !!ChatAPI.apiManager.getKeys()[id]?.key;
      item.textContent = `${cfg.name}${configured ? '  ✓' : ''}`;
      item.addEventListener('click', () => setProvider(id));
      providerMenu.appendChild(item);
    });
    updateProviderLabel();
  }

  function updateConfigurationStatus() {
    const provider = ChatAPI.apiManager.getAllProviders()[state.provider];
    const configured = !!ChatAPI.apiManager.getKeys()[state.provider]?.key;
    const providerName = provider?.name || state.provider || 'AI';
    const modelName = ChatAPI.apiManager.getModels(state.provider).find(model => model.id === state.model)?.name || state.model;
    const text = configured
      ? `● ${providerName}${modelName ? ` · ${modelName}` : ''}`
      : `○ ${providerName} · ${getLangKey() === 'zh' ? '未配置 Key' : 'Key not configured'}`;
    if (connectionStatus) {
      connectionStatus.textContent = text;
      connectionStatus.classList.toggle('is-ready', configured);
    }
    if (welcomeStatus) {
      welcomeStatus.textContent = configured
        ? (getLangKey() === 'zh' ? `已就绪：${providerName}` : `Ready: ${providerName}`)
        : (getLangKey() === 'zh' ? `需要先配置 ${providerName} API Key` : `Configure a ${providerName} API key to begin`);
      welcomeStatus.classList.toggle('is-ready', configured);
    }
  }

  function configureWebSearchControl() {
    if (!webToggle) return;
    const available = !!getBingSearchConfig().endpoint;
    webToggle.disabled = !available;
    webToggle.setAttribute('aria-disabled', String(!available));
    webToggle.title = available
      ? (getLangKey() === 'zh' ? '联网搜索' : 'Web search')
      : (getLangKey() === 'zh' ? '联网搜索尚未配置' : 'Web search is not configured');
  }

  function populateModels(providerId) {
    if (!modelMenu || !modelBtn) return;
    modelMenu.innerHTML = '';
    const models = ChatAPI.apiManager.getModels(providerId);
    if (!providerId || !models.length) {
      modelBtn.disabled = true;
      state.model = '';
      updateModelLabel([]);
      return;
    }
    modelBtn.disabled = false;

    const defaultModel = ChatAPI.apiManager.getDefaultModel(providerId);
    const hasSaved = models.some(m => m.id === state.model);
    const selected = hasSaved ? state.model : (defaultModel || models[0].id);
    state.model = selected;

    models.forEach(m => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'chat-select-item' + (m.id === state.model ? ' is-active' : '');
      item.dataset.value = m.id;
      item.textContent = m.name;
      item.addEventListener('click', () => setModel(m.id));
      modelMenu.appendChild(item);
    });

    updateModelLabel(models);
  }

  // ==================== 发送消息 ====================
  async function sendMessage(text, options = {}) {
    const q = (text || textarea?.value)?.trim();
    if (!q || state.isStreaming) return;
    const appendUser = options.appendUser !== false;

    // 如果未选择模型，提示
    if (!state.model || !state.provider) {
      appendMessage('system', '请先在下方选择 AI 提供商和模型。', '');
      return;
    }

    // 隐藏欢迎界面
    if (welcomeEl) welcomeEl.style.display = 'none';

    // 添加用户消息
    if (appendUser) {
      const userMessage = ChatState.create('user', q);
      state.messages.push(userMessage);
      appendMessage('user', q, '', userMessage.id);
    }

    // 清空输入框
    if (textarea) textarea.value = '';
    autoResizeTextarea();

    // 创建 AI 消息占位
    const assistantMessage = ChatState.create('assistant', '');
    const aiMsgEl = appendMessage('ai', '', '', assistantMessage.id);
    state.currentAiMsgEl = aiMsgEl;
    state.currentAiContent = '';
    state.wasStopped = false;

    // 显示停止按钮
    setStreaming(true);

    // 开始流式请求
    const { apiManager, chatAPI } = ChatAPI;
    const config = {
      provider: state.provider,
      model: state.model,
      temperature: getDepthTemperature(state.thinkingDepth),
      reasoningEffort: state.thinkingDepth
    };

    // 保存配置
    apiManager.setConfig(config);

    const requestMessages = [];
    const depthInstruction = getDepthInstruction(state.thinkingDepth);
    if (depthInstruction) {
      requestMessages.push({ role: 'system', content: depthInstruction });
    }

    if (state.webSearchEnabled) {
      const webContext = await runWebSearch(q);
      if (webContext) {
        requestMessages.push({ role: 'system', content: webContext });
      }
    }

    requestMessages.push(...state.messages);

    // 重置推理状态
    state.currentAiReasoning = '';
    state.hasReasoningPhase = false;

    state.abortController = chatAPI.streamChat(
      requestMessages,
      config,
      // onChunk — 普通内容
      (chunk) => {
        // 首次收到内容时，标记推理阶段结束（如果有推理的话）
        if (state.hasReasoningPhase) {
          finalizeReasoning(state.currentAiMsgEl);
          state.hasReasoningPhase = false;
        }
        state.currentAiContent += chunk;
        updateAiMessage(state.currentAiMsgEl, state.currentAiContent);
      },
      // onDone
      () => {
        const suffix = state.wasStopped
          ? (getLangKey() === 'zh' ? '\n\n> ⏹ 已停止生成' : '\n\n> ⏹ Generation stopped')
          : '';
        const finalContent = state.currentAiContent + suffix;
        if (suffix) updateAiMessage(state.currentAiMsgEl, finalContent);
        assistantMessage.content = finalContent;
        if (!state.discardStreamResult) state.messages.push(assistantMessage);
        setStreaming(false);
        if (!state.discardStreamResult && state.currentAiMsgEl) addMsgActions(state.currentAiMsgEl);
        state.currentAiMsgEl = null;
        state.currentAiContent = '';
        state.currentAiReasoning = '';
        state.wasStopped = false;

        if (!state.discardStreamResult) saveSession();
        const afterSettled = state.afterStreamSettled;
        state.discardStreamResult = false;
        state.afterStreamSettled = null;
        if (afterSettled) afterSettled();
      },
      // onError
      (err) => {
        setStreaming(false);
        // 追加错误信息到 AI 回复中
        const friendlyError = ChatAPI.describeError(err, getLangKey());
        const errorSuffix = `\n\n> ❌ ${friendlyError}`;
        updateAiMessage(state.currentAiMsgEl, state.currentAiContent + errorSuffix);
        // 添加重试按钮
        addRetryButton(state.currentAiMsgEl, textarea?.value || getLastUserMessage());
        assistantMessage.content = state.currentAiContent + `\n\n[Error: ${friendlyError}]`;
        state.messages.push(assistantMessage);
        saveSession();
        state.currentAiMsgEl = null;
        state.currentAiContent = '';
        state.currentAiReasoning = '';
        const afterSettled = state.afterStreamSettled;
        state.discardStreamResult = false;
        state.afterStreamSettled = null;
        console.error('[Chat] API error:', err);
        if (afterSettled) afterSettled();
      },
      // onReasoning
      (reasoningText) => {
        state.hasReasoningPhase = true;
        state.currentAiReasoning += reasoningText;
        updateReasoning(state.currentAiMsgEl, state.currentAiReasoning);
      }
    );
  }

  // ==================== 停止输出 ====================
  function stopStreaming(options = {}) {
    if (state.abortController) {
      state.wasStopped = true;
      state.discardStreamResult = !!options.discard;
      state.afterStreamSettled = typeof options.afterSettled === 'function' ? options.afterSettled : null;
      state.abortController.abort();
      state.abortController = null;
    }
  }

  // ==================== 设置流式状态 ====================
  function setStreaming(streaming) {
    state.isStreaming = streaming;
    if (sendBtn) sendBtn.style.display = streaming ? 'none' : '';
    if (stopBtn) stopBtn.style.display = streaming ? '' : 'none';
    updateComposerState();
  }

  function updateComposerState() {
    const hasText = !!textarea?.value.trim();
    if (sendBtn) sendBtn.disabled = !hasText || state.isStreaming;
    if (draftStatus) {
      const length = textarea?.value.length || 0;
      draftStatus.textContent = length > 6000
        ? (getLangKey() === 'zh' ? `内容较长 · ${length} 字符` : `Long prompt · ${length} characters`)
        : '';
    }
  }

  // ==================== 用户头像（与导航栏一致） ====================
  let _userAvatarUrl = '';
  async function getUserAvatarUrl() {
    if (_userAvatarUrl) return _userAvatarUrl;
    try {
      const Auth = window.Auth;
      if (Auth && typeof Auth.getUser === 'function') {
        const { data } = await Auth.getUser();
        const user = data?.user;
        if (user) {
          const identities = user.identities || [];
          const githubIdentity = identities.find(id => id.provider === 'github');
          _userAvatarUrl = githubIdentity?.identity_data?.avatar_url
            || user.user_metadata?.avatar_url
            || '';
        }
      }
    } catch (e) { /* ignore */ }
    return _userAvatarUrl;
  }

  // ==================== 消息渲染 ====================
  function appendMessage(role, content, extraClass = '', messageId = '') {
    if (welcomeEl) welcomeEl.style.display = 'none';

    const div = document.createElement('div');
    div.className = `chat-msg chat-msg--${role} ${extraClass}`;
    if (messageId) div.dataset.messageId = messageId;

    const avatar = document.createElement('div');
    avatar.className = 'chat-msg-avatar';
    if (role === 'user') {
      const url = _userAvatarUrl;
      if (url) {
        const img = document.createElement('img');
        img.className = 'nav-avatar-img';
        img.src = url;
        img.alt = 'avatar';
        img.referrerPolicy = 'no-referrer';
        Object.assign(img.style, { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' });
        avatar.appendChild(img);
      } else {
        avatar.textContent = '👤';
      }
    } else if (role === 'ai') {
      const aiAvatar = getAiAvatar();
      if (aiAvatar && aiAvatar.startsWith('data:')) {
        const img = document.createElement('img');
        img.src = aiAvatar;
        img.alt = 'AI';
        Object.assign(img.style, { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' });
        avatar.appendChild(img);
      } else {
        avatar.textContent = aiAvatar;
      }
    } else {
      avatar.textContent = '⚙️';
    }

    const bubble = document.createElement('div');
    bubble.className = 'chat-msg-bubble';

    const body = document.createElement('div');
    body.className = 'chat-msg-body';

    if (role === 'user') {
      bubble.textContent = content;
    } else if (role === 'system') {
      bubble.textContent = content;
    } else {
      // AI 消息：不再显示"思考中"，由 reasoning 回调实时显示
      bubble.innerHTML = '';
    }

    body.appendChild(bubble);
    div.appendChild(avatar);
    div.appendChild(body);

    // 添加时间戳
    if (role === 'user' || role === 'ai') {
      const time = document.createElement('div');
      time.className = 'chat-msg-time';
      time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      body.appendChild(time);
    }

    messagesEl.appendChild(div);
    scrollToBottom();

    // 为用户消息添加操作按钮，AI 消息稍后由 updateAiMessage 添加
    if (role === 'user') {
      addMsgActions(div);
    }

    return div;
  }

  async function updateAiMessage(msgEl, content) {
    if (!msgEl) return;
    const bubble = msgEl.querySelector('.chat-msg-bubble');
    if (!bubble) return;

    // 如果 marked 尚未加载完成，回退到纯文本
    const marked = window.marked;
    if (!marked || typeof marked.parse !== 'function') {
      bubble.textContent = content;
      scrollToBottom();
      return;
    }

    // 如果有旧的 thinking 占位，移除（兼容旧版）
    const thinkingEl = bubble.querySelector('.chat-msg-thinking');
    if (thinkingEl) thinkingEl.remove();

    try {
      const rawHtml = marked.parse(content);
      if (window.DOMPurify) {
        // 保留 reasoning block（如果有的话）
        const existingReasoning = bubble.querySelector('.chat-msg-reasoning');
        bubble.innerHTML = window.DOMPurify.sanitize(rawHtml, { ADD_ATTR: ['target', 'rel'] });
        // 将 reasoning block 重新插到最前面
        if (existingReasoning) {
          bubble.insertBefore(existingReasoning, bubble.firstChild);
        }
        // 为代码块添加复制按钮和语言标签
        enhanceCodeBlocks(bubble);
      } else {
        bubble.textContent = content;
      }
    } catch {
      bubble.textContent = content;
    }

    // AI 消息添加操作按钮（确保只添加一次）
    if (!msgEl.querySelector('.chat-msg-actions')) {
      addMsgActions(msgEl);
    }

    scrollToBottom();
  }

  /** 为代码块添加复制按钮 + 语言标签 */
  function enhanceCodeBlocks(container) {
    container.querySelectorAll('pre').forEach(pre => {
      // 语言标签
      const code = pre.querySelector('code');
      let lang = '';
      if (code && code.className) {
        const match = code.className.match(/language-(\w+)/);
        if (match) lang = match[1];
      }
      if (!lang && pre.dataset?.lang) lang = pre.dataset.lang;
      if (!lang && code && code.dataset?.lang) lang = code.dataset.lang;

      // 添加语言标签栏（放在顶部）
      if (lang && !pre.querySelector('.chat-code-lang')) {
        const langBar = document.createElement('div');
        langBar.className = 'chat-code-lang';
        langBar.textContent = lang;
        pre.insertBefore(langBar, pre.firstChild);
      }

      // 复制按钮（已存在则跳过）
      if (pre.querySelector('.chat-code-copy-btn')) return;
      const btn = document.createElement('button');
      btn.className = 'chat-code-copy-btn';
      btn.textContent = '📋';
      btn.title = 'Copy code';
      btn.addEventListener('click', () => {
        if (code) {
          navigator.clipboard.writeText(code.textContent || '').catch(() => {});
          btn.textContent = '✅';
          setTimeout(() => { btn.textContent = '📋'; }, 2000);
        }
      });
      pre.style.position = 'relative';
      pre.appendChild(btn);
    });
  }

  /** 智能滚动：仅在用户靠近底部时自动滚动 */
  function scrollToBottom(force = false) {
    if (!force && !state.isNearBottom) return;
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  /** 检测用户是否在消息列表底部 */
  function checkNearBottom() {
    if (!messagesEl) return;
    const threshold = 120;
    state.isNearBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < threshold;
    updateScrollDownBtn();
  }

  /** 更新"滚动到底部"按钮 */
  function updateScrollDownBtn() {
    let btn = document.querySelector('.chat-scroll-down-btn');
    if (state.isNearBottom) {
      if (btn) btn.remove();
      return;
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'chat-scroll-down-btn';
      btn.textContent = '↓';
      btn.setAttribute('aria-label', 'Scroll to bottom');
      btn.addEventListener('click', () => scrollToBottom(true));
      messagesEl?.parentNode?.appendChild(btn);
    }
  }

  // ==================== 消息操作（编辑/删除/重试）====================

  /** 获取最后一条用户消息 */
  function getLastUserMessage() {
    for (let i = state.messages.length - 1; i >= 0; i--) {
      if (state.messages[i].role === 'user') return state.messages[i].content;
    }
    return '';
  }

  /** 添加重试按钮到 AI 消息气泡 */
  function addRetryButton(msgEl, lastUserMsg) {
    if (!msgEl) return;
    const bubble = msgEl.querySelector('.chat-msg-bubble');
    if (!bubble || bubble.querySelector('.chat-retry-btn')) return;
    const retryBtn = document.createElement('button');
    retryBtn.className = 'chat-retry-btn';
    retryBtn.textContent = '↻ Retry';
    retryBtn.addEventListener('click', () => {
      retryMessage(msgEl, lastUserMsg);
    });
    bubble.appendChild(retryBtn);
  }

  /** 编辑用户消息：双击或点击编辑按钮进入编辑模式 */
  function enableMessageEdit(msgEl) {
    if (state.isStreaming) return;
    const bubble = msgEl.querySelector('.chat-msg-bubble');
    if (!bubble) return;
    const originalText = bubble.textContent;
    const textarea = document.createElement('textarea');
    textarea.className = 'chat-edit-textarea';
    textarea.value = originalText;
    textarea.style.width = '100%';
    textarea.style.minHeight = '60px';
    bubble.innerHTML = '';
    bubble.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let cancelled = false;

    const saveEdit = () => {
      if (cancelled) return;
      const newText = textarea.value.trim();
      if (newText && newText !== originalText) {
        bubble.textContent = newText;
        state.messages = ChatState.updateContent(state.messages, msgEl.dataset.messageId, newText);
        if (confirm(getLangKey() === 'zh' ? '从这条消息重新生成后续回答？' : 'Regenerate the conversation from this message?')) {
          state.messages = ChatState.truncateAfter(state.messages, msgEl.dataset.messageId);
          const keepIds = new Set(state.messages.map(message => message.id));
          messagesEl.querySelectorAll('.chat-msg').forEach(el => {
            if (el.dataset.messageId && !keepIds.has(el.dataset.messageId)) el.remove();
          });
          saveSession();
          sendMessage(newText, { appendUser: false });
          return;
        }
        saveSession();
      } else {
        bubble.textContent = originalText;
      }
      // 重新绑定编辑按钮
      addMsgActions(msgEl);
    };

    textarea.addEventListener('blur', saveEdit);
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        textarea.blur();
      }
      if (e.key === 'Escape') {
        cancelled = true;
        bubble.textContent = originalText;
        addMsgActions(msgEl);
        textarea.blur();
      }
    });
  }

  /** 删除单条消息 */
  function deleteMessage(msgEl) {
    const messageId = msgEl.dataset.messageId;
    state.messages = ChatState.remove(state.messages, messageId);
    msgEl.remove();
    saveSession();
  }

  function retryMessage(msgEl, fallbackPrompt = '') {
    if (state.isStreaming) return;
    const retry = ChatState.prepareRetry(state.messages, msgEl.dataset.messageId);
    const prompt = retry.prompt || fallbackPrompt;
    if (!prompt) return;
    state.messages = retry.context;
    msgEl.parentElement?.querySelectorAll('.chat-msg').forEach(el => {
      const id = el.dataset.messageId;
      if (id && !state.messages.some(message => message.id === id)) el.remove();
    });
    sendMessage(prompt, { appendUser: false });
  }

  /** 为消息添加操作按钮（编辑/删除） */
  function addMsgActions(msgEl) {
    const role = msgEl.classList.contains('chat-msg--user') ? 'user' : 'ai';
    // 移除旧的 actions 容器
    const oldActions = msgEl.querySelector('.chat-msg-actions');
    if (oldActions) oldActions.remove();

    const actions = document.createElement('div');
    actions.className = 'chat-msg-actions';

    if (role === 'user') {
      const editBtn = document.createElement('button');
      editBtn.className = 'chat-msg-action-btn';
      editBtn.textContent = '✎';
      editBtn.title = 'Edit';
      editBtn.addEventListener('click', () => enableMessageEdit(msgEl));
      actions.appendChild(editBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.className = 'chat-msg-action-btn chat-msg-action-btn--del';
    delBtn.textContent = '✕';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', () => deleteMessage(msgEl));
    actions.appendChild(delBtn);

    const copyBtn = document.createElement('button');
    copyBtn.className = 'chat-msg-action-btn';
    copyBtn.textContent = '⧉';
    copyBtn.title = 'Copy';
    copyBtn.addEventListener('click', () => {
      const message = state.messages.find(item => item.id === msgEl.dataset.messageId);
      navigator.clipboard.writeText(message?.content || '')
        .then(() => showToast(getLangKey() === 'zh' ? '已复制' : 'Copied'))
        .catch(() => showToast(getLangKey() === 'zh' ? '复制失败' : 'Copy failed'));
    });
    actions.insertBefore(copyBtn, actions.firstChild);

    // 如果是 AI 消息且非 streaming 状态，添加重试按钮
    if (role === 'ai' && !state.isStreaming) {
      const retryBtn = document.createElement('button');
      retryBtn.className = 'chat-msg-action-btn';
      retryBtn.textContent = '↻';
      retryBtn.title = 'Retry';
      retryBtn.addEventListener('click', () => {
        retryMessage(msgEl, getLastUserMessage());
      });
      actions.appendChild(retryBtn);
    }

    (msgEl.querySelector('.chat-msg-body') || msgEl).appendChild(actions);
  }

  // ==================== 推理内容显示 ====================

  /** 更新推理内容（流式） */
  function updateReasoning(msgEl, text) {
    if (!msgEl) return;
    let reasoningBlock = msgEl.querySelector('.chat-msg-reasoning');
    if (!reasoningBlock) {
      const bubble = msgEl.querySelector('.chat-msg-bubble');
      if (!bubble) return;
      // 创建推理区块
      reasoningBlock = document.createElement('div');
      reasoningBlock.className = 'chat-msg-reasoning';
      const header = document.createElement('div');
      header.className = 'chat-reasoning-header';
      header.innerHTML = '<span class="chat-reasoning-icon">🧠</span> <span>思考中...</span>';
      reasoningBlock.appendChild(header);
      const content = document.createElement('div');
      content.className = 'chat-reasoning-content';
      reasoningBlock.appendChild(content);
      // 插入到气泡最前面
      bubble.insertBefore(reasoningBlock, bubble.firstChild);
    }
    const contentEl = reasoningBlock.querySelector('.chat-reasoning-content');
    if (contentEl) {
      contentEl.textContent = text;
      scrollToBottom();
    }
  }

  /** 推理阶段结束，将推理块标记为已完成 */
  function finalizeReasoning(msgEl) {
    if (!msgEl) return;
    const reasoningBlock = msgEl.querySelector('.chat-msg-reasoning');
    const header = msgEl.querySelector('.chat-reasoning-header');
    if (header) {
      const span = header.querySelector('span:last-child');
      if (span) span.textContent = '已完成思考';
      header.setAttribute('role', 'button');
      header.setAttribute('tabindex', '0');
      header.setAttribute('aria-expanded', 'false');
      const toggle = () => {
        const collapsed = reasoningBlock?.classList.toggle('is-collapsed');
        header.setAttribute('aria-expanded', String(!collapsed));
      };
      header.addEventListener('click', toggle);
      header.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      });
    }
    reasoningBlock?.classList.add('is-complete', 'is-collapsed');
  }

  // ==================== 对话历史管理 ====================
  function saveSession() {
    const { chatHistory } = ChatAPI;
    if (state.currentSessionId) {
      if (state.messages.length) chatHistory.update(state.currentSessionId, state.messages);
      else chatHistory.remove(state.currentSessionId);
    } else if (state.messages.length >= 2) {
      const session = chatHistory.create(state.messages);
      state.currentSessionId = session.id;
    }
    renderSidebarHistory();
  }

  function loadSession(sessionId) {
    const { chatHistory } = ChatAPI;
    const all = chatHistory.getAll();
    const session = all.find(s => s.id === sessionId);
    if (!session) return;

    // 清空当前
    clearMessages();
    state.messages = ChatState.normalize(JSON.parse(JSON.stringify(session.messages)));
    state.currentSessionId = session.id;

    // 重新渲染所有消息
    state.messages.forEach(msg => {
      if (msg.role === 'user') {
        appendMessage('user', msg.content, '', msg.id);
      } else if (msg.role === 'assistant') {
        const el = appendMessage('ai', '', '', msg.id);
        updateAiMessage(el, msg.content);
      }
    });
    // 确保所有消息都有操作按钮
    messagesEl.querySelectorAll('.chat-msg--ai').forEach(el => {
      if (!el.querySelector('.chat-msg-actions')) addMsgActions(el);
    });

    renderSidebarHistory();
  }

  function deleteSession(sessionId) {
    const { chatHistory } = ChatAPI;
    chatHistory.remove(sessionId);
    if (state.currentSessionId === sessionId) {
      clearMessages();
    }
    renderSidebarHistory();
  }

  function clearMessages(removeHistory = false) {
    const previousSessionId = state.currentSessionId;
    // 保留 welcome
    messagesEl.querySelectorAll('.chat-msg').forEach(el => el.remove());
    state.messages = [];
    state.currentSessionId = null;
    if (removeHistory && previousSessionId) ChatAPI.chatHistory.remove(previousSessionId);
    if (welcomeEl) welcomeEl.style.display = '';
  }

  function newChat() {
    const reset = () => {
      clearMessages();
      textarea?.focus();
    };
    if (state.isStreaming) {
      stopStreaming({ afterSettled: reset });
      return;
    }
    reset();
  }

  // ==================== 侧栏历史 ====================
  function renderSidebarHistory() {
    if (!sidebarList) return;
    const { chatHistory } = ChatAPI;
    const all = chatHistory.search(historySearch?.value || '');

    if (!all.length) {
      sidebarList.innerHTML = '<div class="chat-sidebar-empty" data-lang-en="No history yet" data-lang-zh="暂无历史记录">暂无历史记录</div>';
      return;
    }

    sidebarList.innerHTML = all.map(session => `
      <div class="chat-sidebar-item ${session.id === state.currentSessionId ? 'chat-sidebar-item--active' : ''}"
           data-id="${escapeHtml(session.id)}">
        <div class="chat-sidebar-item-main">
          <span class="chat-sidebar-item-title">${escapeHtml(session.title)}</span>
          <span class="chat-sidebar-item-time">${escapeHtml(formatTime(session.updatedAt || session.createdAt))}</span>
        </div>
        <div class="chat-sidebar-item-actions">
          <button class="chat-sidebar-item-rename" data-id="${escapeHtml(session.id)}" title="Rename">✎</button>
          <button class="chat-sidebar-item-delete" data-id="${escapeHtml(session.id)}" title="Delete">✕</button>
        </div>
      </div>
    `).join('');

    sidebarList.querySelectorAll('.chat-sidebar-item').forEach(item => {
      item.addEventListener('click', e => {
        if (e.target.closest('.chat-sidebar-item-actions')) return;
        loadSession(item.dataset.id);
      });
    });
    sidebarList.querySelectorAll('.chat-sidebar-item-rename').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const session = chatHistory.getAll().find(item => item.id === btn.dataset.id);
        const title = prompt(getLangKey() === 'zh' ? '重命名对话' : 'Rename conversation', session?.title || '');
        if (title && chatHistory.rename(btn.dataset.id, title)) renderSidebarHistory();
      });
    });
    sidebarList.querySelectorAll('.chat-sidebar-item-delete').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (confirm(getLangKey() === 'zh' ? '确定删除这条对话？' : 'Delete this conversation?')) deleteSession(btn.dataset.id);
      });
    });
  }

  // ==================== 侧栏折叠 ====================
  function toggleSidebar() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    if (!sidebar) return;
    sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
  }

  // ==================== More 下拉 ====================
  function toggleMoreDropdown(e) {
    e.stopPropagation();
    if (!moreDropdown) return;
    const isOpen = moreDropdown.style.display !== 'none';
    moreDropdown.style.display = isOpen ? 'none' : '';
    moreBtn?.setAttribute('aria-expanded', String(!isOpen));
  }

  function closeMoreDropdown() {
    if (moreDropdown) moreDropdown.style.display = 'none';
    moreBtn?.setAttribute('aria-expanded', 'false');
  }

  // ==================== 导出 ====================
  function serializeChat(format) {
    const title = ChatAPI.chatHistory.getAll().find(item => item.id === state.currentSessionId)?.title || 'AI Chat';
    if (format === 'markdown') {
      let output = `# ${title}\n\n`;
      state.messages.forEach(msg => {
        output += `**${msg.role === 'user' ? 'You' : 'AI'}**:\n${msg.content}\n\n---\n\n`;
      });
      return output;
    }
    return JSON.stringify({ title, exportedAt: new Date().toISOString(), messages: state.messages }, null, 2);
  }

  function exportChat(format) {
    if (!state.messages.length) { showToast('没有可导出的对话'); return; }
    const content = serializeChat(format);
    const blob = new Blob([content], { type: format === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ai-chat-${new Date().toISOString().slice(0, 10)}.${format === 'markdown' ? 'md' : 'json'}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 0);
    showToast(format === 'markdown' ? 'Markdown 已下载' : 'JSON 已下载');
    closeMoreDropdown();
  }

  function copyMarkdown() {
    if (!state.messages.length) { showToast('没有可复制的对话'); return; }
    navigator.clipboard.writeText(serializeChat('markdown'))
      .then(() => showToast('已复制 Markdown'))
      .catch(() => showToast('复制失败，请重试'));
    closeMoreDropdown();
  }

  // ==================== Toast 提示 ====================
  let toastTimer = null;
  function showToast(msg) {
    let toast = document.querySelector('.chat-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'chat-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = 'none'; }, 2500);
  }

  // ==================== 工具函数 ====================
  function getAiAvatar() {
    const type = localStorage.getItem('nous_chat_avatar_type') || 'emoji';
    const data = localStorage.getItem('nous_chat_avatar') || '🤖';
    if (type === 'upload' && data.startsWith('data:')) {
      return data; // data URL — 由 CSS background-image 处理
    }
    return data;
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function autoResizeTextarea() {
    if (!textarea) return;
    textarea.style.height = 'auto';
    const maxCap = state.isExpanded ? window.innerHeight / 2 : 200;
    textarea.style.height = Math.min(textarea.scrollHeight, maxCap) + 'px';
  }

  // ==================== 事件绑定 ====================
  function bindEvents() {
    sendBtn?.addEventListener('click', () => sendMessage());
    stopBtn?.addEventListener('click', stopStreaming);
    textarea?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    textarea?.addEventListener('input', () => {
      autoResizeTextarea();
      updateComposerState();
    });

    providerBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSelectMenu('provider');
    });
    modelBtn?.addEventListener('click', (e) => {
      if (modelBtn.disabled) return;
      e.stopPropagation();
      toggleSelectMenu('model');
    });

    providerMenu?.addEventListener('click', (e) => e.stopPropagation());
    modelMenu?.addEventListener('click', (e) => e.stopPropagation());

    depthSlider?.addEventListener('input', () => {
      const v = Number(depthSlider.value || 2);
      state.thinkingDepth = v <= 1 ? 'low' : v >= 3 ? 'high' : 'medium';
      ChatAPI.apiManager.setConfig({ thinkingDepth: state.thinkingDepth });
      updateDepthUI();
    });

    webToggle?.addEventListener('click', () => {
      if (webToggle.disabled) return;
      state.webSearchEnabled = !state.webSearchEnabled;
      webToggle.classList.toggle('chat-web-toggle--active', state.webSearchEnabled);
    });

    expandBtn?.addEventListener('click', () => {
      if (!textarea) return;
      state.isExpanded = !state.isExpanded;
      if (state.isExpanded) {
        const halfScreen = window.innerHeight / 2;
        textarea.style.maxHeight = halfScreen + 'px';
        textarea.style.height = Math.min(textarea.scrollHeight, halfScreen) + 'px';
        expandBtn.classList.add('is-expanded');
        expandBtn.title = 'Collapse';
      } else {
        textarea.style.maxHeight = '';
        textarea.style.height = 'auto';
        expandBtn.classList.remove('is-expanded');
        expandBtn.title = 'Expand input';
      }
      autoResizeTextarea();
      textarea.focus();
    });

    // 滚动监听（自动滚动行为）
    messagesEl?.addEventListener('scroll', checkNearBottom, { passive: true });

    sidebarToggle?.addEventListener('click', toggleSidebar);
    sidebarToggleMobile?.addEventListener('click', toggleSidebar);
    sidebarNewBtn?.addEventListener('click', newChat);
    historySearch?.addEventListener('input', renderSidebarHistory);
    document.querySelectorAll('.chat-starter').forEach(button => {
      button.addEventListener('click', () => {
        const promptText = getLangKey() === 'zh' ? button.dataset.promptZh : button.dataset.promptEn;
        if (textarea) textarea.value = promptText || '';
        autoResizeTextarea();
        updateComposerState();
        textarea?.focus();
      });
    });

    moreBtn?.addEventListener('click', toggleMoreDropdown);
    document.addEventListener('click', closeMoreDropdown);
    document.addEventListener('click', closeSelectMenus);
    moreDropdown?.addEventListener('click', e => e.stopPropagation());

    exportMdBtn?.addEventListener('click', () => exportChat('markdown'));
    exportJsonBtn?.addEventListener('click', () => exportChat('json'));
    copyMdBtn?.addEventListener('click', copyMarkdown);
    window.addEventListener('apikey:saved', () => {
      populateProviders();
      updateConfigurationStatus();
    });
    clearBtn?.addEventListener('click', () => {
      if (state.messages.length && confirm('确定清空当前对话？')) {
        const clearCurrent = () => {
          clearMessages(true);
          renderSidebarHistory();
          textarea?.focus();
        };
        if (state.isStreaming) stopStreaming({ discard: true, afterSettled: clearCurrent });
        else clearCurrent();
      }
      closeMoreDropdown();
    });
  }

  // ==================== 启动 ====================
  document.addEventListener('DOMContentLoaded', init);

})();
