import { defineConfig } from 'vite';

/**
 * 部署基址：相对路径（'./'）。
 *
 * 相对 base 能同时适配两种部署形态，产物无需重新构建：
 *   - 站点根部署：index.html 与 assets/ 同级，相对路径直接命中。
 *   - GitHub Pages 子路径（如 /toddler-adventure-3d/）：相对路径按当前页面
 *     所在目录解析，同样命中。
 *
 * 代码里以 '/' 开头的资源路径（/models/xxx.glb、/textures/xxx.png）由
 * src/core/basePath.js 的 assetUrl() 补 base 前缀处理。
 */
export default defineConfig({
  base: './',
  build: {
    // GLB 模型走 public/ 原样拷贝，不参与打包
    assetsInlineLimit: 0,
  },
});
