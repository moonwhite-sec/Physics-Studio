# Physics Studio 的 Codex 协作约定

本文件只适用于本仓库。用户级 Codex 配置保持干净，不依赖外部顾问项目、知识库或 MCP。

## 项目特点

- 面向高中物理课堂的纯静态交互演示站，入口是 `index.html`（模型中心）和 `lab.html`（演示工作台）。
- 无需安装依赖、无需构建。浏览器直接运行原生 HTML/CSS/JavaScript，所有脚本都是经典脚本，不是 ES Module。
- `js/models/` 中每个模型是独立模块，`registry.js` 注册模型；`lab.html` 的脚本加载顺序有意义。
- `assets/katex/` 是随仓库分发的第三方 KaTeX，不要手改、重新压缩或升级，除非任务明确要求。
- 当前没有浏览器端自动化测试；GitHub Actions 只做 JavaScript 语法检查，不能代替课堂交互验证。

## 本地检查

修改 JavaScript 后，在普通 PowerShell 或 Codex 终端中运行：

```powershell
Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

本地预览：

```powershell
python -m http.server 8000
```

然后打开 <http://localhost:8000>，至少验证改动涉及的入口、模型、参数和交互。改动模型时同时检查相关物理计算、画面/读数/公式/图表，以及 `registry.js` 和 `lab.html` 是否需要同步。

不要声称运行了不存在的自动化测试。报告时写明实际运行的检查、浏览器中观察到的结果和未覆盖的场景。

## 工作方式与边界

- 默认分支 `main`，GitHub Pages 会在合并到 `main` 后自动构建并发布。**合并即上线**，必须谨慎。
- 从最新 `main` 建短分支，通过 PR 合并；不直接推送 `main`、不 force-push、不删除保护规则、不绕过必需检查。
- 先读相关 HTML/JS 和模型约定，再给出最小改动；不要顺手重构 19 个模型，不引入框架、打包器、第三方 CDN、运行时网络请求或新依赖。
- 保留离线可用、视觉风格、无障碍和移动端行为。不要把公式简化为只对示例数值有效的硬编码。
- 默认只改文件并做本地验证。未经用户在当前对话明确授权，不提交、不推送、不创建或合并 PR、不发表评论或修改仓库设置。
- 不读取、输出或提交 `.env`、token、凭据或用户私密数据。测试产生的临时文件不要混入提交。
