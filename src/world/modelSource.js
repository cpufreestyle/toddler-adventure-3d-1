/**
 * 3D 模型来源解析 —— 纯本地加载。
 *
 * 铁律（明天现场演示）：
 *   - 只从 public/models/ 本地取模型，绝不依赖任何外网 CDN / GitHub Release；
 *     断网时不会卡在超时上，失败立刻回退程序化占位体。
 *   - 加载失败只打印单行 warn，不抛未捕获异常，不阻塞场景。
 */

import { assetUrl } from '../core/basePath.js';

export const LOCAL_BASE = '/models';

/**
 * 把 '/models/xxx.glb' 展开成候选地址列表。
 * 本地优先且唯一：同名文件不存在时立即失败，不再尝试外网。
 * 绝对路径经 assetUrl 补上部署基址（GitHub Pages 子路径部署必需）。
 */
export function modelCandidates(path) {
  if (!path) return [];
  if (!path.startsWith('/')) return [path];
  return [assetUrl(path)];
}

/**
 * 依次尝试候选地址加载 GLB。
 * @param {any} loader THREE.GLTFLoader
 * @param {string} path 形如 '/models/xxx.glb'
 * @param {(gltf:any, url:string)=>void} onLoad
 * @param {(err:any)=>void} onError 所有候选都失败时调用
 */
export function loadGlb(loader, path, onLoad, onError) {
  const candidates = modelCandidates(path);
  if (!candidates.length) {
    onError?.(new Error('empty model path'));
    return;
  }
  let i = 0;
  const tryNext = () => {
    if (i >= candidates.length) {
      onError?.(new Error('model not found locally: ' + path));
      return;
    }
    const url = candidates[i];
    i += 1;
    loader.load(
      url,
      (gltf) => onLoad?.(gltf, url),
      undefined,
      (err) => {
        // 本地只有一条通道：失败即结束，绝不回落外网
        if (i >= candidates.length) {
          onError?.(err);
          return;
        }
        tryNext();
      }
    );
  };
  tryNext();
}
