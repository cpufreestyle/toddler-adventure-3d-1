# toddler-adventure-3d

3D 婴幼儿互动小游戏（Three.js + Vite）。第一视角幼童视角，陪护妈妈 NPC 与病房场景，支持语音与互动小任务。

> **本分支 = VR 版**（全场景坐姿手部追踪 XR）。普通网页版在 `main` 分支。
> VR 线上地址：<https://cpufreestyle.github.io/toddler-adventure-3d/vr/?xrdebug=1>

## VR 版运行方式

VR 版通过 WebXR 在头显浏览器中运行，必须由**受信任的 HTTPS** 或 `localhost` 提供（WebXR 安全上下文要求）：

- **线上（推荐）**：直接用 PICO / Quest 浏览器打开上面的 VR 地址，点右下角「进入 VR」。
- **本地开发**：`npm run dev -- --host 127.0.0.1` → `adb reverse tcp:5173 tcp:5173` → 头显浏览器打开 `http://localhost:5173/?xrdebug=1`。

详细操作（各场景手势、诊断面板）见 `VR_HANDOFF.md`。

## 运行

```bash
npm install
npm run dev       # 本地开发
npm run build     # 构建到 dist/
npm run preview   # 预览构建结果
```

## 3D 模型获取方式

仓库**不包含** `.glb` 文件（原始模型体积 300MB+）。运行时**只从本地 `public/models/` 加载**，绝不依赖外网 CDN —— 断网不会卡在超时上，失败立刻回退程序化占位体。

模型在 `models-assets` 分支的 `public/models/`（运行时优化版，单个 0.2–0.5MB）。拉取：

```bash
git fetch origin models-assets
git checkout origin/models-assets -- public/models
```

Release 附件（人工来源）：[models-v1](https://github.com/hhhh124hhhh/toddler-adventure-3d/releases/tag/models-v1)。加载器实现见 `src/world/modelSource.js`。

Release 附件命名规则：

| 前缀 | 含义 |
| --- | --- |
| 无 | 运行时优化模型（`public/models` 对应文件） |
| `opt-` | gltf-transform 压缩中间产物（`models_opt/`） |
| `src-` | 原始导出模型（`assets_src/models/`） |

加载器实现见 `src/world/modelSource.js`。

## 目录

```
src/core/      引擎、音频、输入
src/game/      主循环与剧情数据
src/world/     场景搭建、角色演出、模型加载
src/ui/        UI 适配
assets_src/    角色参考图与原始模型（模型不入库）
public/        静态资源（模型从 models-assets 分支检出到本地）
src/xr/        VR 版：手部追踪、交互、坐姿机位、诊断面板
src/core/basePath.js  部署基址适配（子路径部署必需）
scripts/       语音生成与同步脚本
tools/         模型生成与检查工具
```

## 说明

- `.env` 含第三方 API Key，不入库；复制 `.env.example` 为 `.env` 并在本地填写。
  ```bash
  cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
  ```
  用到的变量：`V2FUN_API_KEY`（必填，v2fun.art 图生 3D）、`V2FUN_API_BASE`、
  `ACESTEP_API_URL` / `ACESTEP_API_KEY` / `ACESTEP_MODEL`（语音生成）、`FFMPEG_PATH`。
- `assets_src/character_refs/` 是角色参考图，随仓库保留。

## 部署（GitHub Pages）

普通版：<https://cpufreestyle.github.io/toddler-adventure-3d/>
VR 版：<https://cpufreestyle.github.io/toddler-adventure-3d/vr/?xrdebug=1>

Pages 部署在仓库子路径下，项目已做路径适配：

- `vite.config.js` 设 `base: './'`，产物内 `index.html` / `assets/*` 用相对路径。
- 以 `/` 开头的资源路径（`/models/xxx.glb`、`/textures/xxx.png`）经
  `src/core/basePath.js` 的 `assetUrl()` 补 base 前缀，任意深度子路径都能命中。
- 音频走 `import.meta.env.BASE_URL`，随 base 自动适配。

重新部署（两版需分别构建）：

```bash
# 普通版：在 main 分支构建，产物推到 gh-pages 根目录
# VR 版：在本分支（feat/vr-pages-deploy）构建，产物推到 gh-pages 的 vr/ 子目录
npm run build
# 然后把 dist/ 内容同步到部署仓库 cpufreestyle/toddler-adventure-3d 的对应目录并推送
```
