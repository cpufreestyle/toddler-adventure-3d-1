# toddler-adventure-3d

3D 婴幼儿互动小游戏（Three.js + Vite）。第一视角幼童视角，陪护妈妈 NPC 与病房场景，支持语音与互动小任务。

## 运行

```bash
npm install
npm run dev       # 本地开发
npm run build     # 构建到 dist/
npm run preview   # 预览构建结果
```

## 3D 模型获取方式

仓库**不包含** `.glb` 文件（原始模型体积 300MB+），运行时**只从本地 `public/models/` 加载**，
绝不依赖外网 CDN —— 断网时不会卡在超时上，失败立刻回退程序化占位体。

模型存放在 `models-assets` 分支的 `public/models/`（运行时优化版，单个 0.2–0.5MB）。
拉取方式：

```bash
git fetch origin models-assets
git checkout origin/models-assets -- public/models
```

如需人工下载，也可从 [models-v1](https://github.com/hhhh124hhhh/toddler-adventure-3d/releases/tag/models-v1)
Release 附件获取。加载器实现见 `src/world/modelSource.js`。

## 部署

线上地址：<https://cpufreestyle.github.io/toddler-adventure-3d/>

采用 GitHub Pages（`gh-pages` 分支放构建产物）。因 Pages 部署在仓库子路径下，
项目已做路径适配：

- `vite.config.js` 设 `base: './'`，产物内的 `index.html` / `assets/*` 用相对路径引用，
  根路径与子路径部署都能命中。
- 代码里以 `/` 开头的资源路径（`/models/xxx.glb`、`/textures/xxx.png`）统一经
  `src/core/basePath.js` 的 `assetUrl()` 补 base 前缀。
- 音频走 `import.meta.env.BASE_URL`（`src/core/audio.js`），随 base 自动适配。

重新部署：

```bash
npm run build
rm -rf /tmp/ta_pages && mkdir -p /tmp/ta_pages && cp -R dist/. /tmp/ta_pages/
cd /tmp/ta_pages && touch .nojekyll && git init -q -b gh-pages \
  && git add -A && git commit -m "deploy: 更新静态产物" \
  && git push -f https://github.com/cpufreestyle/toddler-adventure-3d.git gh-pages:gh-pages
```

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
public/        静态资源（模型运行时从 CDN/Release 取）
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
