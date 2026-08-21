---
layout: default
title: Settings
description: "Local AI settings and optional account sync"
permalink: /account/
---
<section class="container page-hero" data-aos="fade-up">
  <p class="eyebrow">Account</p>
  <h1 data-lang-en="Settings" data-lang-zh="设置">Settings</h1>
  <p class="lead lang-en">Local AI settings are available without signing in. Login only enables cloud sync.</p>
  <p class="lead lang-zh" style="display:none">无需登录即可使用本地 AI 设置；登录仅用于云端同步。</p>
</section>

<section class="container account-settings-stack">
  <article class="acct-card" data-account-only data-aos="fade-up">
    <div class="acct-avatar-row">
      <img id="acct-avatar" class="acct-avatar" src="" alt="avatar">
      <div>
        <h2 id="acct-name" class="acct-name">—</h2>
        <p id="acct-email" class="acct-email">—</p>
        <a id="acct-github-link" href="#" target="_blank" rel="noopener noreferrer" class="acct-gh-link">
          View GitHub Profile →
        </a>
      </div>
    </div>
  </article>

  <article class="acct-card" data-account-only data-aos="fade-up" data-aos-delay="60">
    <h2 data-lang-en="Bookmark Sync" data-lang-zh="收藏夹同步">Bookmark Sync</h2>
    <div class="acct-sync-row">
      <span class="acct-sync-label" data-lang-en="Status:" data-lang-zh="状态：">Status:</span>
      <span id="acct-sync-status" class="acct-sync-checking" data-lang-en="Checking..." data-lang-zh="检查中...">Checking...</span>
    </div>
    <div class="acct-sync-row">
      <span class="acct-sync-label" data-lang-en="Bookmarks:" data-lang-zh="书签数：">Bookmarks:</span>
      <span id="acct-bookmark-count">—</span>
    </div>
    <p class="acct-sync-hint" data-lang-en="Your bookmarks are automatically synced to your Supabase account."
       data-lang-zh="您的收藏夹会自动同步到 Supabase 账户。">
      Your bookmarks are automatically synced to your Supabase account.
    </p>
  </article>

  <article class="acct-card" data-account-only data-aos="fade-up" data-aos-delay="120">
    <h2 data-lang-en="Homepage Hero" data-lang-zh="首页文案设置">Homepage Hero</h2>
    <p data-lang-en="Customize your homepage greeting. Saved to your account — only you see it when logged in."
       data-lang-zh="自定义首页欢迎文案。保存到您的账户，仅登录后自己可见。">
      Customize your homepage greeting. Saved to your account — only you see it when logged in.
    </p>

    <!-- 英文 -->
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">EN</span>
        <span data-lang-en="Eyebrow (top line)" data-lang-zh="眉标（最上面一行）">Eyebrow</span>
      </label>
      <input type="text" id="hp-eyebrow-en" class="hp-input" placeholder="Nous の little nest">
    </div>
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">EN</span>
        <span data-lang-en="Title (main heading)" data-lang-zh="标题（主标题）">Title</span>
      </label>
      <input type="text" id="hp-title-en" class="hp-input" placeholder="Build real things. Learn fast. Iterate.">
    </div>
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">EN</span>
        <span data-lang-en="Description (subtitle)" data-lang-zh="描述（副标题）">Description</span>
      </label>
      <input type="text" id="hp-desc-en" class="hp-input" placeholder="Student • Smart Manufacturing • Aspiring Embedded Engineer">
    </div>

    <!-- 中文 -->
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">ZH</span>
        <span data-lang-en="Eyebrow (top line)" data-lang-zh="眉标（最上面一行）">眉标</span>
      </label>
      <input type="text" id="hp-eyebrow-zh" class="hp-input" placeholder="Nous の little nest">
    </div>
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">ZH</span>
        <span data-lang-en="Title (main heading)" data-lang-zh="标题（主标题）">标题</span>
      </label>
      <input type="text" id="hp-title-zh" class="hp-input" placeholder="Build real things. Learn fast. Iterate.">
    </div>
    <div class="hp-field-group">
      <label class="hp-field-label">
        <span class="hp-lang-tag">ZH</span>
        <span data-lang-en="Description (subtitle)" data-lang-zh="描述（副标题）">描述</span>
      </label>
      <input type="text" id="hp-desc-zh" class="hp-input" placeholder="学生 • 智能制造 • 未来嵌入式工程师">
    </div>

    <div class="hp-actions">
      <button id="hp-save-btn" class="hp-save-btn" data-lang-en="Save" data-lang-zh="保存">💾 Save</button>
      <button id="hp-reset-btn" class="hp-reset-btn" data-lang-en="Reset to Default" data-lang-zh="恢复默认">↺ Reset</button>
      <span id="hp-status" class="hp-status"></span>
    </div>
  </article>

  <article class="acct-card" data-aos="fade-up" data-aos-delay="180">
    <h2 data-lang-en="Sidebar Nav Opacity" data-lang-zh="侧边导航栏透明度">Sidebar Nav Opacity</h2>
    <p data-lang-en="Adjust the background transparency of the sidebar bookmark nav. Text remains fully readable."
       data-lang-zh="调整侧边书签导航栏的背景透明度，文字始终保持清晰可读。">
      Adjust the background transparency of the sidebar bookmark nav. Text remains fully readable.
    </p>
    <div class="opacity-control-row">
      <label data-lang-en="Opacity" data-lang-zh="透明度">Opacity</label>
      <input type="range" id="acct-bm-opacity" class="opacity-slider" min="15" max="100" value="100">
      <span class="opacity-value" id="acct-bm-opacity-value">100%</span>
    </div>
  </article>

  <article class="acct-card" data-aos="fade-up" data-aos-delay="200">
    <h2 data-lang-en="Card Background Opacity" data-lang-zh="全局卡片透明度">Card Background Opacity</h2>
    <p data-lang-en="Adjust the background transparency of all cards (projects, blog, profile, etc.). Sidebar nav is not affected. Text stays fully readable."
       data-lang-zh="调整所有卡片（项目、博客、个人简介等）的背景透明度，侧边导航栏不受影响，文字始终保持清晰可读。">
      Adjust the background transparency of all cards (projects, blog, profile, etc.). Sidebar nav is not affected. Text stays fully readable.
    </p>
    <div class="opacity-control-row">
      <label data-lang-en="Opacity" data-lang-zh="透明度">Opacity</label>
      <input type="range" id="acct-card-opacity" class="opacity-slider" min="15" max="100" value="100">
      <span class="opacity-value" id="acct-card-opacity-value">100%</span>
    </div>
  </article>

  <article class="acct-card" data-account-only data-aos="fade-up" data-aos-delay="220">
    <h2 data-lang-en="Sign Out" data-lang-zh="退出登录">Sign Out</h2>
    <p data-lang-en="Sign out of your account. Local bookmarks will be preserved."
       data-lang-zh="退出登录。本地收藏夹会保留。">
      Sign out of your account. Local bookmarks will be preserved.
    </p>
    <button id="acct-signout" class="acct-signout-btn" data-lang-en="Sign Out" data-lang-zh="退出登录">Sign Out</button>
  </article>

  <!-- ======================================== -->
  <!-- AI 对话设置                              -->
  <!-- ======================================== -->
  <article class="acct-card" id="ai-chat-settings" data-aos="fade-up" data-aos-delay="240">
    <h2 data-lang-en="🤖 AI Chat Settings" data-lang-zh="🤖 AI 对话设置">🤖 AI Chat Settings</h2>
    <p data-lang-en="Configure the AI avatar, local API keys, and default model. API keys never leave this browser."
       data-lang-zh="配置 AI 头像、本地 API Key 和默认模型。API Key 不会离开当前浏览器。">
      Configure the AI avatar, local API keys, and default model. API keys never leave this browser.
    </p>
    <div class="acct-local-notice" id="acct-local-notice" hidden>
      <strong data-lang-en="Local settings mode" data-lang-zh="本地设置模式">Local settings mode</strong>
      <span data-lang-en="You can configure API keys and models without signing in. Cloud sync requires a working login."
            data-lang-zh="无需登录即可配置 API Key 和模型；只有云同步需要登录。">You can configure API keys and models without signing in. Cloud sync requires a working login.</span>
    </div>

    <!-- AI 头像 -->
    <div class="acct-section">
      <label class="acct-label" data-lang-en="AI Avatar" data-lang-zh="AI 头像">AI Avatar</label>
      <div class="chat-avatar-setup">
        <div class="chat-avatar-preview" id="chat-avatar-preview">🤖</div>
        <div class="chat-avatar-options">
          <button class="chat-avatar-option" data-avatar="🤖">🤖</button>
          <button class="chat-avatar-option" data-avatar="🧠">🧠</button>
          <button class="chat-avatar-option" data-avatar="🚀">🚀</button>
          <button class="chat-avatar-option" data-avatar="💡">💡</button>
          <button class="chat-avatar-option" data-avatar="🤯">🤯</button>
          <button class="chat-avatar-option" data-avatar="✨">✨</button>
          <button class="chat-avatar-option" data-avatar="🎯">🎯</button>
          <button class="chat-avatar-option" data-avatar="⚡">⚡</button>
          <button class="chat-avatar-option" data-avatar="🌟">🌟</button>
          <button class="chat-avatar-option" data-avatar="🔮">🔮</button>
        </div>
        <label class="chat-avatar-upload-label">
          <span data-lang-en="Upload Image" data-lang-zh="上传图片">Upload Image</span>
          <input type="file" id="chat-avatar-upload" accept="image/png,image/jpeg,image/gif,image/webp" class="chat-avatar-upload-input">
        </label>
      </div>
    </div>

    <hr class="acct-divider">

    <!-- API Key 管理（重构版：选择提供商→查看模型→填写 Key） -->
    <div class="acct-section">
      <label class="acct-label" data-lang-en="API Keys" data-lang-zh="API Key 管理">API Keys</label>
      <p class="acct-hint" data-lang-en="Select a provider, view its models, and enter your API key."
         data-lang-zh="选择提供商，查看可用模型，然后填写 API Key。">
        Select a provider, view its models, and enter your API key.
      </p>
      <p class="acct-hint acct-key-privacy" data-lang-en="Keys are stored only in this browser. Use a limited, revocable key and avoid saving one on a shared computer."
         data-lang-zh="Key 仅保存在当前浏览器。请使用低额度、可撤销的 Key，不要在公共电脑保存。">
        Keys are stored only in this browser. Use a limited, revocable key and avoid saving one on a shared computer.
      </p>

      <!-- 提供商选择行 -->
      <div class="acct-inline-row acct-api-picker">
        <select id="acct-api-provider" class="acct-select acct-api-provider-select">
          <option value="">— 选择提供商 —</option>
        </select>
        <input type="url" id="acct-api-baseurl" class="acct-api-url" placeholder="Base URL (可选，留空用默认)" style="flex:1.5">
      </div>

      <!-- 模型列表（选中提供商后显示） -->
      <div id="acct-api-models" class="acct-api-models" style="display:none">
        <div class="acct-api-models-label" data-lang-en="Available Models" data-lang-zh="可用模型">可用模型</div>
        <div id="acct-api-model-tags" class="acct-api-model-tags"></div>
      </div>

      <!-- API Key 输入 -->
      <div class="acct-inline-row acct-api-key-row" style="margin-top:12px">
        <input type="password" id="acct-api-key-input" class="acct-api-input" placeholder="sk-..." style="flex:2">
        <button id="acct-api-key-toggle" type="button" class="acct-btn" aria-label="Show API key" title="显示或隐藏 Key">显示</button>
        <button id="acct-api-save-btn" class="acct-btn acct-btn--primary" data-lang-en="💾 Save Key" data-lang-zh="💾 保存 Key">💾 保存 Key</button>
      </div>
      <div id="acct-api-key-status" class="acct-api-key-status"></div>

      <!-- 已保存的 Key 概览 -->
      <div style="margin-top:16px">
        <div class="acct-api-models-label" data-lang-en="Saved Keys" data-lang-zh="已保存的 Key">已保存的 Key</div>
        <div id="acct-api-status-bar" class="acct-api-status-bar"></div>
      </div>

      <!-- 自定义 API（折叠） -->
      <details class="acct-details" style="margin-top:16px">
        <summary data-lang-en="+ Add Custom API Provider" data-lang-zh="+ 添加自定义 API 提供商">+ 添加自定义 API 提供商</summary>
        <div class="acct-custom-form">
          <label>
            <span data-lang-en="Name" data-lang-zh="名称">Name</span>
            <input type="text" id="acct-custom-name" placeholder="e.g. My Worker">
          </label>
          <label>
            <span data-lang-en="Base URL" data-lang-zh="接口地址">Base URL</span>
            <input type="url" id="acct-custom-baseurl" placeholder="https://your-worker.workers.dev/v1">
          </label>
          <label>
            <span data-lang-en="API Key" data-lang-zh="API Key">API Key</span>
            <input type="password" id="acct-custom-key" placeholder="sk-...">
          </label>
          <label>
            <span data-lang-en="Models (comma-separated)" data-lang-zh="模型列表（逗号分隔）">Models (comma-separated)</span>
            <input type="text" id="acct-custom-models" placeholder="gpt-4, gpt-3.5-turbo">
          </label>
          <button class="acct-btn" id="acct-custom-add-btn" data-lang-en="Add" data-lang-zh="添加">＋ Add</button>
        </div>
      </details>
    </div>

    <hr class="acct-divider">

    <!-- 默认模型 -->
    <div class="acct-section">
      <label class="acct-label" data-lang-en="Default Model" data-lang-zh="默认模型">Default Model</label>
      <div class="acct-inline-row">
        <select id="acct-default-provider" class="acct-select">
          <option value="deepseek">DeepSeek</option>
          <option value="siliconflow">SiliconFlow</option>
          <option value="openai">OpenAI</option>
          <option value="moonshot">Moonshot</option>
          <option value="groq">Groq</option>
          <option value="bailian">阿里百炼 Qwen</option>
          <option value="zhipu">智谱 GLM</option>
          <option value="mistral">Mistral</option>
          <option value="anthropic">Anthropic Claude</option>
          <option value="google">Google Gemini</option>
          <option value="baidu">百度 ERNIE</option>
        </select>
        <select id="acct-default-model" class="acct-select">
          <option value="">-- Model --</option>
        </select>
      </div>
    </div>

    <hr class="acct-divider">

    <!-- 云端同步 -->
    <div class="acct-section">
      <label class="acct-label" data-lang-en="Cloud Sync" data-lang-zh="云端同步">Cloud Sync</label>
      <p class="acct-hint" data-lang-en="Only your avatar and model preferences are synced. API keys always remain in this browser."
         data-lang-zh="仅同步头像和模型偏好。API Key 始终只保存在当前浏览器。">
        Only your avatar and model preferences are synced. API keys always remain in this browser.
      </p>
      <div class="acct-sync-actions">
        <button class="acct-btn" id="acct-chat-push-btn" data-lang-en="☁️ Push to Cloud" data-lang-zh="☁️ 推送到云端">☁️ Push to Cloud</button>
        <button class="acct-btn" id="acct-chat-pull-btn" data-lang-en="☁️ Pull from Cloud" data-lang-zh="☁️ 从云端拉取">☁️ Pull from Cloud</button>
        <span id="acct-chat-sync-status" class="acct-sync-status"></span>
      </div>
    </div>
  </article>
</section>
