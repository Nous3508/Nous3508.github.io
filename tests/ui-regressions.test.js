const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('About is the last primary navigation entry', () => {
  const nav = read('_includes/nav.html');
  const layoutCss = read('assets/css/layout.css');
  const about = nav.indexOf('href="/about/"');
  const chat = nav.indexOf('href="/chat/"');
  assert.ok(about > chat, 'About should appear after AI Chat');
  assert.match(layoutCss, /\.nav-links a\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(nav, /class="nav-settings-btn"[\s\S]*<span aria-hidden="true">⚙<\/span>[\s\S]*<\/a>/);
  assert.doesNotMatch(nav, /class="nav-settings-btn"[\s\S]*data-lang-en="Settings"[\s\S]*<\/a>/);
});

test('logged-out visitors can open local settings without an account redirect', () => {
  const auth = read('assets/js/supabase-auth.js');
  const accountCss = read('assets/css/components.css');
  assert.doesNotMatch(auth, /if\s*\(!user\)[\s\S]{0,120}window\.location\.href\s*=\s*['"]\/['"]/);
  assert.match(auth, /renderAccountGuest/);
  assert.match(auth, /scrollAccountHashIntoView/);
  assert.match(accountCss, /\.account-settings-stack #ai-chat-settings\s*\{[^}]*order:\s*-20/s);
  const account = read('account/index.md');
  assert.match(account, /id="ai-chat-settings"/);
});

test('AI Chat uses styled scrollbars and a custom depth range', () => {
  const css = read('assets/css/chat.css');
  assert.match(css, /\.chat-messages\s*\{[^}]*scrollbar-width:\s*thin/s);
  assert.match(css, /\.chat-depth-slider::?-webkit-slider-runnable-track/);
  assert.match(css, /\.chat-sidebar-item::before/);
  assert.match(css, /\.chat-sidebar\.collapsed \.chat-sidebar-inner\s*\{[^}]*height:\s*40px/s);
  assert.match(css, /\.chat-sidebar\.collapsed \.chat-sidebar-toggle-btn\s*\{[^}]*z-index:\s*3/s);
  assert.match(css, /\.chat-select-menu\s*\{[^}]*bottom:\s*calc\(100% \+ 8px\)/s);
  assert.doesNotMatch(css, /\.chat-sidebar\.collapsed \.chat-sidebar-header\s*\{[^}]*opacity:\s*0/s);
});

test('learning library uses one mechanical overview route and no breadcrumb bar', () => {
  const tree = read('_includes/learning-tree.html');
  const layout = read('_layouts/knowledge.html');
  const overview = read('resources/mechanical/overview.md');
  assert.doesNotMatch(tree, /\/resources\/mechanical\/overview\//);
  assert.doesNotMatch(layout, /knowledge-breadcrumbs/);
  assert.match(overview, /permalink:\s*\/resources\/mechanical\//);
  assert.match(overview, /推荐学习资料/);
});

test('settings stay directly accessible when login is unavailable', () => {
  const nav = read('_includes/nav.html');
  const auth = read('assets/js/supabase-auth.js');
  const chat = read('_layouts/chat.html');
  assert.match(nav, /class="nav-settings-btn"[\s\S]*href="\/account\/#ai-chat-settings"/);
  assert.match(auth, /auth-local-settings-link/);
  assert.match(chat, /chat-topbar-settings[\s\S]*data-lang-zh="设置"/);
});

test('mechanical member path does not include simulation group training tasks', () => {
  const memberPath = read('resources/mechanical/member-path.md');
  assert.doesNotMatch(memberPath, /仿真组训练任务/);
  assert.doesNotMatch(memberPath, /机械仿真组培养方案/);
  assert.match(memberPath, /文档 01 · 基准学习路径/);
});

test('learning tree follows member-path knowledge base hierarchy', () => {
  const tree = read('_includes/learning-tree.html');
  assert.match(tree, /机械组学习路径概览/);
  assert.match(tree, /1\. 基础设计软件的使用/);
  assert.match(tree, /CAD 二维绘图基础/);
  assert.match(tree, /SolidWorks 三维建模/);
  assert.match(tree, /2\. 机械设计入门/);
  assert.match(tree, /3\. ANSYS 仿真基础/);
  assert.match(tree, /4\. 机器人机械结构设计/);
  assert.match(tree, /相关资料/);
  assert.match(tree, /常用工具与机械模型库/);
  assert.match(tree, /电控组学习路径/);
  assert.match(tree, /机械臂运控组学习路径/);
  assert.doesNotMatch(tree, /其他方向/);
  assert.doesNotMatch(tree, /具身智能方向/);
});

test('electrical and arm-control paths expose real chapter pages instead of placeholders', () => {
  const tree = read('_includes/learning-tree.html');
  assert.doesNotMatch(tree, /\/resources\/(electrical|embodied-ai)\/placeholder\/|跟机械组一样整理/);
  assert.match(tree, /resources\/electrical\/c-basics/);
  assert.match(tree, /resources\/electrical\/mcu-51/);
  assert.match(tree, /resources\/electrical\/stm32/);
  assert.match(tree, /resources\/electrical\/pcb/);
  assert.match(tree, /resources\/electrical\/ros-integration/);
  assert.match(tree, /resources\/electrical\/projects/);
  assert.match(tree, /resources\/embodied-ai\/foundations/);
  assert.match(tree, /resources\/embodied-ai\/ros2-moveit/);
  assert.match(tree, /resources\/embodied-ai\/motion-control/);
  assert.match(tree, /resources\/embodied-ai\/deployment/);
});

test('tree chevrons reflect only their own details open state', () => {
  const css = read('assets/css/knowledge.css');
  assert.match(css, /\.knowledge-tree-group\[open\]\s*>\s*summary\s+\.tree-chevron/);
  assert.doesNotMatch(css, /\.knowledge-tree-group\[open\]\s+\.tree-chevron/);
});

test('mechanical course links are available in their matching chapter pages', () => {
  const cad = read('resources/mechanical/cad-basics.md');
  const solidworks = read('resources/mechanical/solidworks-basics.md');
  assert.match(cad, /CAD 2020 入门级教程/);
  assert.match(solidworks, /SOLIDWORKS 教学精品教程/);
});

test('AI Chat keeps message controls and streaming stop action inside their visual groups', () => {
  const html = read('_layouts/chat.html');
  const js = read('assets/js/chat.js');
  const css = read('assets/css/chat.css');
  assert.match(html, /chat-send-btn[\s\S]{0,240}chat-stop-btn/);
  assert.match(js, /chat-msg-body/);
  assert.match(js, /reasoningBlock\?\.classList\.add\('is-complete', 'is-collapsed'\)/);
  assert.match(css, /\.chat-msg-body\s*\{/);
  assert.match(css, /\.chat-msg-reasoning\.is-collapsed \.chat-reasoning-content\s*\{[^}]*display:\s*none/s);
});
