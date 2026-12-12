import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace } from 'three';
import { FRUIT_ITEMS, PROPS } from '../game/storyData.js';

const HELP = {
  intro: '张开手，再捏合拇指与食指开始',
  '08:00': '食指靠近水杯 · 呼叫铃旁捏合',
  '10:00': '靠近水果或推开标签后捏合，也可看向目标捏合',
  '17:00': '看向药瓶或药勺捏合 · 昏迷时看向水杯捏合',
  '06:00': '自由转头观看 · 看向信物捏合可推近端详',
};
const LABELS = { ...PROPS, ...FRUIT_ITEMS, bedrail: { label: '金属护栏' } };

/** Mirror the existing story UI so its text, timing and callbacks stay authoritative. */
export function createXRInterface({ scene, camera, vfx }) {
  const root = document.getElementById('hud');
  const role = (name) => root.querySelector(`[data-role="${name}"]`);
  const text = (name) => {
    const element = role(name);
    return element && !element.hidden ? element.textContent.trim() : '';
  };
  function makePanel(name, width, height, x, y, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 1536;
    canvas.height = 768;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    const mesh = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({
      map: texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    }));
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1100;
    mesh.visible = false;
    camera.add(mesh);
    return { mesh, canvas, texture, context: canvas.getContext('2d'), key: '' };
  }
  const hud = makePanel('xr-story-hud', 1.25, 0.625, 0, -0.40, -1.25);
  const modal = makePanel('xr-story-modal', 1.30, 0.65, 0, 0, -1.15);
  const controls = ['mute', 'replay', 'exit'].map((action, index) => {
    const panel = makePanel(`xr-${action}-button`, action === 'replay' ? 0.28 : 0.20, 0.065,
      (index - 1) * 0.30, -0.45, -0.65);
    panel.canvas.height = 256;
    panel.canvas.width = Math.round(256 * (action === 'replay' ? 0.28 : 0.20) / 0.065);
    panel.mesh.renderOrder = 1101;
    return { action, panel, position: panel.mesh.position.clone(), radius: 0.095 };
  });
  const overlay = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: vfx.overlay.material.uniforms,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: vfx.overlay.material.fragmentShader,
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  overlay.name = 'xr-story-overlay';
  overlay.frustumCulled = false;
  overlay.renderOrder = 999;
  overlay.visible = false;
  overlay.onBeforeRender = (_renderer, _scene, eye) => {
    const projection = eye.projectionMatrix.elements;
    overlay.material.uniforms.uAspect.value = projection[5] / projection[0];
  };
  scene.add(overlay);
  const blackout = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }',
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  blackout.name = 'xr-story-blackout';
  blackout.frustumCulled = false;
  blackout.renderOrder = 1002;
  blackout.visible = false;
  scene.add(blackout);
  let lastUpdate = -Infinity;

  function modalAction() {
    if (!role('intro').hidden && !role('intro').classList.contains('is-leaving')) return 'start';
    if (!role('death').hidden) return 'retry';
    if (!role('ending').hidden && !role('footer').hidden) return 'replay';
    return null;
  }

  function targets() {
    return controls.filter((control) => control.panel.mesh.visible).map((control) => {
      control.panel.mesh.getWorldPosition(control.position);
      return control;
    });
  }

  function draw(panel, lines, focused = false) {
    const key = JSON.stringify([lines, focused]);
    if (key === panel.key) return;
    panel.key = key;
    const { context, canvas } = panel;
    context.clearRect(0, 0, canvas.width, canvas.height);
    const button = canvas.height === 256;
    const rows = [];
    let height = 0;
    for (const [content, size, color] of lines) {
      if (!content) continue;
      context.font = `500 ${size}px sans-serif`;
      let line = '';
      for (const character of content) {
        if (character === '\n' || context.measureText(line + character).width > canvas.width - 96) {
          rows.push({ line, size, color, offset: height });
          height += size * 1.32;
          line = character === '\n' ? '' : character;
        } else line += character;
      }
      rows.push({ line, size, color, offset: height });
      height += size * 1.5;
    }
    // Keep empty HUD pixels transparent so the child can see the tray and hands.
    // 非聚焦态不画底板（完全透明），避免大面积色块破坏沉浸感；
    // 聚焦态保留高亮块，作为手部对准控件的反馈。
    const h = button ? canvas.height : Math.min(canvas.height, height + 70);
    const top = panel === hud ? canvas.height - h - 32 : (canvas.height - h) / 2;
    if (focused) {
      context.fillStyle = '#98ecd4';
      context.beginPath();
      context.roundRect(0, top, canvas.width, h, button ? 128 : 50);
      context.fill();
    }
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const scale = button ? 1 : Math.min(1, (h - 60) / Math.max(height, 1));
    for (const { line, size, color, offset } of rows) {
      context.font = `500 ${size * scale}px sans-serif`;
      const y = button ? h / 2 : top + 35 + (offset + size * .7) * scale;
      if (focused) {
        context.fillStyle = '#123942';
        context.fillText(line, canvas.width / 2, y);
      } else {
        // 无底板时靠描边保住可读性：深色外描 + 浅色内芯
        context.lineJoin = 'round';
        context.lineWidth = Math.max(3, size * scale * 0.16);
        context.strokeStyle = 'rgba(0, 0, 0, 0.78)';
        context.strokeText(line, canvas.width / 2, y);
        context.fillStyle = color;
        context.fillText(line, canvas.width / 2, y);
      }
    }
    panel.texture.needsUpdate = true;
  }

  function update(active, state, selection, time, focusedControl) {
    overlay.visible = active;
    vfx.overlay.visible = !active;
    blackout.visible = active && !role('blackout').hidden;
    const hasModal = !role('intro').hidden || !role('death').hidden || !role('ending').hidden;
    hud.mesh.visible = active && !hasModal;
    const ending = !role('ending').hidden;
    modal.mesh.visible = active && hasModal && !(ending && state.fovTarget === 18);
    modal.mesh.position.y = ending ? -0.49 : 0;
    controls.forEach((control) => {
      control.panel.mesh.visible = active && (control.action !== 'replay' || modalAction() === 'replay');
    });
    if (!active) return;
    controls.forEach((control) => {
      const label = control.action === 'mute' ? role('mute').getAttribute('aria-label')
        : control.action === 'exit' ? '退出 VR' : '重玩';
      const focused = control.action === focusedControl;
      control.panel.mesh.scale.setScalar(focused ? 1.08 : 1);
      if (control.focused !== focused || control.label !== label) {
        control.focused = focused;
        control.label = label;
        draw(control.panel, [[label, 92, '#dcfff4']], focused);
      }
    });
    if (time - lastUpdate < 80) return;
    lastUpdate = time;
    const instruction = state.sub === 'choke'
      ? '伸手触碰护栏后收回，重复 5 次；也可看向护栏反复张手捏合'
      : HELP[state.phase];
    const prompt = text('prompt').replaceAll('连续点击', '反复触碰或捏合').replaceAll('点击', '捏合');
    draw(hud, [
      [text('clock'), 38, '#a6d7ff'],
      [text('subtitleText'), 44, '#ffffff'],
      [text('echo'), 34, '#d1c5b6'],
      [prompt, 43, '#ffdf9e'],
      [text('float'), 44, '#ffca9e'],
      [focusedControl ? '捏合确认' : selection ? `${LABELS[selection]?.label ?? selection} · 捏合确认` : instruction, 43, '#bcebd7'],
    ]);
    if (!hasModal) return;
    const action = modalAction();
    let lines;
    if (!role('intro').hidden) {
      lines = [[role('intro').querySelector('.panel__title').textContent, 54, '#ffffff'],
        [text('introSub'), 38, '#dce9f2'], [text('start'), 46, '#ffdf9e']];
    } else if (!role('death').hidden) {
      lines = [[role('death').querySelector('.panel__title').textContent, 54, '#ffdf9e'],
        [role('death').querySelector('.panel__text').textContent, 44, '#ffffff'],
        [text('nag'), 40, '#dce9f2'], [text('retry'), 44, '#bcebd7']];
    } else {
      lines = [1, 2, 3].map((index) => [text(`line${index}`), index === 1 ? 52 : 43, index === 3 ? '#ffdf9e' : '#ffffff']);
      if (action) {
        const results = Array.from(role('badges').children, badge =>
          Array.from(badge.childNodes, node => node.textContent).join(' '));
        lines.push([results.join('     ·     '), 38, '#bcebd7']);
      }
    }
    if (action) lines.push([action === 'replay'
      ? '看向信物捏合端详 · 在「重玩」按钮旁捏合重玩'
      : '张开手，再捏合拇指与食指确认', 40, '#a6d7ff']);
    draw(modal, lines);
  }

  function activate(action) {
    if (action === 'mute' || action === modalAction()) role(action).click();
  }

  return { update, modalAction, activate, targets };
}
