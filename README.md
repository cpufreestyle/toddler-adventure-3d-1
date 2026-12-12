# toddler-adventure-3d

3D 婴幼儿互动小游戏（Three.js + Vite）。第一视角幼童视角，陪护妈妈 NPC 与病房场景，支持语音与互动小任务。

含两个版本：**网页版**（普通 2D HUD）与 **VR 版**（全场景坐姿手部追踪 WebXR，`src/xr/`）。

## 部署（GitHub Pages）

- 网页版：<https://cpufreestyle.github.io/toddler-adventure-3d/>
- VR 版：<https://cpufreestyle.github.io/toddler-adventure-3d/vr/?xrdebug=1>

Pages 部署在仓库子路径下，项目已做路径适配：

- `vite.config.js` 设 `base: './'`，产物内 `index.html` / `assets/*` 用相对路径引用，
  根路径与任意深度子路径都能命中。
- 代码里以 `/` 开头的资源路径（`/models/xxx.glb`、`/textures/xxx.png`）统一经
  `src/core/basePath.js` 的 `assetUrl()` 补 base 前缀。
- 音频走 `import.meta.env.BASE_URL`（`src/core/audio.js`），随 base 自动适配。

VR 版需要受信任的 HTTPS 或 `localhost`（WebXR 安全上下文要求），因此不能直接用
`file://` 打开本地构建产物；用上面的公网地址，或本地起服务后 `adb reverse` 访问。

本地开发调试 VR：`npm run dev -- --host 127.0.0.1` → `adb reverse tcp:5173 tcp:5173`
→ 头显浏览器打开 `http://localhost:5173/?xrdebug=1`。详细操作见 `VR_HANDOFF.md`。

## 运行

```bash
npm install
npm run dev       # 本地开发
npm run build     # 构建到 dist/
npm run preview   # 预览构建结果
```

## 3D 模型获取方式

VR 版只读取本地 `public/models/`，缺少模型时会使用占位物。请在启动或构建前从 [VR 妈妈 V4 Release](https://github.com/hhhh124hhhh/toddler-adventure-3d/releases/tag/vr-mom-v4) 下载 `models-v4.zip`，将其中的 16 个 GLB 解压到 `public/models/`。已有旧模型时请先备份。

也可在仓库根目录用 PowerShell 安装：

```powershell
gh release download vr-mom-v4 --repo hhhh124hhhh/toddler-adventure-3d --pattern models-v4.zip
Expand-Archive models-v4.zip -DestinationPath public/models -Force
```

只更新妈妈时，下载同一 Release 的 `mom.glb` 替换 `public/models/mom.glb`。旧版资源保留在 [models-v1](https://github.com/hhhh124hhhh/toddler-adventure-3d/releases/tag/models-v1)。

旧版 Release 附件命名规则：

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
public/        静态资源（模型由 Release 下载到本地）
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
