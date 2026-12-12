/**
 * 部署基址工具 —— 把以 '/' 开头的绝对资源路径转成带 base 前缀的路径。
 *
 * 背景：
 *   - 本地开发 / 站点根部署：base = '/'，路径原样返回。
 *   - GitHub Pages 子路径部署（如 /toddler-adventure-3d/）：base 由 vite 的
 *     `base` 选项注入到 import.meta.env.BASE_URL，绝对路径必须补上该前缀，
 *     否则 /models/xxx.glb 会 404（站点根目录没有这些文件）。
 *
 * 音频走 BASE_URL 的既有逻辑（core/audio.js），本模块只补模型 / 纹理等
 * 其余以 '/' 开头的硬编码路径。
 */

/** 站点基址，末尾保证带斜杠（如 '/' 或 '/toddler-adventure-3d/'） */
export const BASE_URL = (typeof import.meta !== 'undefined'
  && import.meta.env
  && import.meta.env.BASE_URL) || '/';

/**
 * 把绝对资源路径转成可直接请求的 URL。
 *
 * @param {string} path 以 '/' 开头的绝对路径，如 '/models/mom.glb'
 * @returns {string} 补齐 base 前缀后的路径
 */
export function assetUrl(path) {
  if (!path) return path;
  // 已经是完整 URL（http/https/data/blob）就不动
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  // 相对路径原样返回
  if (!path.startsWith('/')) return path;
  // base 为 '/' 时无需处理
  if (BASE_URL === '/') return path;
  // 相对 base（如 './'）：去掉开头斜杠，拼成 './models/xxx.glb'，
  // 由浏览器按当前页面所在目录解析，根路径与子路径部署都命中。
  if (!BASE_URL.startsWith('/')) {
    return BASE_URL.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
  }
  // 绝对 base（如 '/repo/'）：去掉 base 末尾斜杠再拼，避免双斜杠
  return BASE_URL.replace(/\/+$/, '') + path;
}
