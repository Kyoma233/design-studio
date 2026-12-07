<a href="https://itspatmorgan.com/design-studio">
  <img src="public/images/design-studio-readme-share.jpg" alt="Design Studio — 有意识地设计，与智能体一起构建。Design Studio 是一个开源、面向动手做设计的设计师与产品经理的 AI 原型沙盒。">
</a>

# Design Studio（简体中文汉化版）

这是一个开源、本地运行的原型沙盒，给习惯和编码智能体一起做东西的设计师与产品经理使用。把想法变成可交互的原型，把背后的思考留在原型旁边，并把这个环境调成适合你团队的样子。

你在自己顺手的智能体运行环境里指挥工作。Design Studio 提供浏览器预览、可复用的设计系统，以及一个能把页面、图表、画布和文档连在一起的地方。代码和上下文都放在你自己拥有的文件夹里。

**本仓库是 [itspatmorgan/design-studio](https://github.com/itspatmorgan/design-studio) 的简体中文汉化分支**：界面文案已全部翻译为中文。想查看原版英文仓库或贡献上游，请前往原作者仓库；汉化相关的问题请提到本仓库的 Issue。

## 你可以构建什么

- **可交互原型。** 探索新手引导、仪表盘、设置等产品流程。搭建带状态和模拟数据的连续页面，让别人能在浏览器里直接试用。
- **线框图和备选方案。** 从粗糙的布局开始，比较几种思路，再和你选中的那一版一起打磨。
- **图表和画布。** 用 Mermaid 画流程图或系统图，在 Excalidraw 里随手画，或者在画布上把页面、文档和便签摆在一起。
- **作品背后的思考。** 把需求简述、假设、决策和未解决的问题写在原型旁边的 Markdown 文档里。你和你的智能体读写的是同一批文件。
- **给团队的基础。** 把 React 组件、主题、资源、产品上下文和说明整理成一套设计系统，让智能体在不同原型之间复用。

你可以单独用一个制品，也可以把几件连起来说明一个想法。内置的 Product 和 Marketing 两套设计系统，以及示例原型，是给你探索、改造或替换的起点。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/images/design-studio-product-dark.jpg">
  <source media="(prefers-color-scheme: light)" srcset="public/images/design-studio-product-light.jpg">
  <img src="public/images/design-studio-product-light.jpg" alt="Design Studio 打开 Echo 示例应用：旁边是可用状态的反馈表格，左侧导航列出页面、状态、图表和项目上下文。">
</picture>

Echo 示例把可用页面、备选状态和项目上下文放在了一起。

## 使用你已经在用的智能体环境

Design Studio 不自带编码智能体。用任何能读写文件、能执行命令的智能体运行环境打开你的 Design Studio 文件夹即可，比如 Codex、Claude Code 或 Cursor。你的智能体会按照仓库里的 `AGENTS.md` 和它链接的说明来配置环境，并和你一起搭建。

工作文件都是常见格式：页面用 React 和 TypeScript，文档用 Markdown，图表用 Mermaid，画布用 Excalidraw。起始技术栈是 React、TypeScript 和 Tailwind CSS。把团队现有的组件和依赖引进来之前，先让你的智能体评估一遍。

Design Studio 是前端原型环境。数据和接口行为可以模拟；接入真实线上服务需要额外工作。

## 开始使用

把仓库克隆成你电脑上的 `design-studio` 文件夹，然后用你惯用的智能体环境打开它。本地使用不需要 GitHub 账号。

自己跑起来：

```bash
git clone https://github.com/Kyoma233/design-studio.git design-studio
cd design-studio
pnpm install
pnpm dev
```

需要 Node 24 和 pnpm 12（`mise.toml` 已写好版本）。

也可以让智能体按[安装指南](src/platform/context/installing.md)带你走一遍：

> 用 https://github.com/Kyoma233/design-studio/blob/main/src/platform/context/installing.md 这份安装说明安装 Design Studio，不要用插件安装器。帮我选一个文件夹，保留已有文件，并确认预览能跑起来。然后把 Design Studio 文件夹在我的智能体环境里打开。

文件夹打开后，可以直接说：

> 读一下 AGENTS.md，帮我配置我的 Design Studio。先从自带的示例开始，把预览跑起来给我看。

先逛逛示例，然后描述你想做的东西。设计系统和产品上下文可以随着工作推进慢慢改。

## 拥有自己的副本，一起工作

Design Studio 可以只放在本地，也可以放进你自己的私有仓库或公司仓库。仓库的访问权限由你控制，什么时候跟进上游新版本也由你决定。这个项目不需要访问你的环境。想让智能体帮你接上仓库、审查更新，[安装指南](src/platform/context/installing.md#keep-your-own-repository-and-choose-when-to-update)里两种情况都给了提示词。

源码在你手上，所以你可以把它改成适合自己的样子。做出来的东西可以分享给社区，让别人也试试。社区链接和反馈方式见[参与贡献](CONTRIBUTING.md)。

你可以用个人模式单干，也可以用团队模式在本地 Design Studio 里登记协作者、分配权限。队友之间通过 Git 共享源码改动。交接工作时，工程师可以直接看原型代码和配套上下文。

## 发布一个查看站点

官方持续更新的公开演示部署在作者的 GitHub Pages 上：[itspatmorgan.com/design-studio-demo](https://itspatmorgan.com/design-studio-demo/)。ChatGPT Sites 是可选发布流程的一个演示。团队也可以用 [Vercel](https://vercel.com/docs/frameworks/frontend/vite)、[Netlify](https://docs.netlify.com/build/configure-builds/javascript-spas/)、[Cloudflare](https://developers.cloudflare.com/workers/static-assets/) 之类的静态托管服务发布同一份可移植的静态查看构建。让智能体带你走一遍你用的托管服务：

> 帮我用 [托管服务] 发布我的 Design Studio，让 [受众] 可以浏览。按照我这份 Design Studio 的发布说明操作，并带我完成托管配置。发布前检查会分享出去的内容，发布后验证链接可以打开。

还没想好用哪家托管，可以让智能体帮你选。评审的人打开发布链接就能试用交互原型、翻阅配套材料。你继续在本地编辑，再发布一次就能同步更新。

私有查看权限取决于托管服务自身的访问控制。Design Studio 不为发布站点提供内置登录。构建、路由和可见性方面的要求见[发布说明](src/platform/context/publishing.md)。

## 汉化说明

- **已汉化**：应用界面文案（导航、命令面板、按钮、弹窗、设置、空状态、提示与错误信息）、内置设计系统界面的说明文字，以及本 README。
- **保持原样**：
  - 内置《手册》（`src/platform/modules/documentation/pages/*.md`）与平台上下文文档（`src/platform/context/*.md`）的正文。前者是给人读的产品手册，后者是给智能体读的操作说明，保留英文可以继续与上游合并更新。
  - 示例原型（Echo app、Echo website）和示例设计系统的产品文案，它们是被展示的作品内容，不是界面本身。
  - 代码、标识符、文件路径、快捷键、产品名（Design Studio、DialKit、Excalidraw、Mermaid、shadcn、Codex、Claude Code、Cursor 等）。
- **术语对照**：prototype 原型 · design system 设计系统 · studio 工作室 · canvas 画布 · artifact 制品 · agent 智能体 · skill 技能 · contributor 协作者 · command palette 命令面板 · design token 设计令牌。
- 想继续跟进上游改动：`git remote add upstream https://github.com/itspatmorgan/design-studio.git && git fetch upstream`。

## 文档与反馈

Design Studio 还在早期测试阶段。关于安装、智能体工作流和原型的反馈，都会帮助改进第一版体验。

- [手册](src/platform/modules/documentation/pages/index.md) —— 使用和定制 Design Studio（英文）。
- [模块](src/platform/context/modules.md) —— 扩展它的能力（英文）。
- [所有权与更新](src/platform/context/ownership.md) —— 平台演进时如何保住你的工作（英文）。
- [提 Issue（本仓库）](https://github.com/Kyoma233/design-studio/issues) —— 汉化问题、翻译错误、术语建议。
- [提 Issue（上游）](https://github.com/itspatmorgan/design-studio/issues) —— 功能缺陷、使用问题、特性请求。
- [参与贡献](CONTRIBUTING.md) —— 本地定制，并把好用的东西分享出来。
- [更新日志](CHANGELOG.md) —— 改了什么。
- [English README](README.en.md) —— 原版英文说明。

原作者 **[Patrick Morgan](https://itspatmorgan.com)**，作品背后的思考见 [Unknown Arts](https://www.unknownarts.com/)。

## 许可证

[MIT](LICENSE)。包含 Steph Ango 的 [Flexoki](https://stephango.com/flexoki)（MIT）与 Atlassian 的 [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop)（Apache-2.0）。
