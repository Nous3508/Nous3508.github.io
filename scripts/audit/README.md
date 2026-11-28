# 审计脚本

四个检查脚本，用来验证站点的链接、内容一致性、对比度与移动端可用性。

## 需要先准备

```bash
pnpm build      # 生成 dist/
pnpm preview    # 默认 http://localhost:4321
```

## 一、链接检查（不需要浏览器）

```bash
python scripts/audit/link-check.py
```

扫描 `dist/` 下所有 HTML 里的站内链接，验证目标文件是否存在。有失效链接时退出码为 1，可直接接进 CI。

## 二、内容一致性（不需要浏览器）

```bash
python scripts/audit/content-audit.py
```

检查分类是否越界、标签是否有近似重复、系列顺序有无缺口、描述是否缺失、正文是否过短。

## 三、对比度审计（需要浏览器）

```bash
# 先启动一个带调试端口的浏览器
msedge --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/edgeprof about:blank

node scripts/audit/contrast-audit.mjs
```

按 WCAG 公式计算每个文本元素与其有效背景的对比度（正文要求 4.5:1，大字 3:1）。

**已知盲区**：算法只读 `background-color`，读不到 `background-image`。
横幅上的白字会被误报为 1:1，实际它压在壁纸图片上——这类报告需人工判断。

## 四、移动端走查（需要浏览器）

```bash
node scripts/audit/mobile-audit.mjs     # 390px 下的溢出、过小点击目标、小字号
node scripts/audit/overflow-audit.mjs 320   # 指定宽度查横向溢出
```

脚本假定预览在 `http://127.0.0.1:4321`，浏览器调试端口 `9222`；改地址请编辑脚本内 `Page.navigate` 的 URL。