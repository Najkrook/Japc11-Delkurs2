import * as T from 'three';
import { landmarks, makeFigure, pickedPart } from './figure.ts';

export function createScene(stage: HTMLElement, onPick: (id: string) => void, onLost: () => void) {
  const canvas = stage.querySelector('canvas')!;
  const marker = stage.querySelector<HTMLElement>('.body-marker')!;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new T.Scene();
  const figure = makeFigure();
  scene.add(figure, new T.HemisphereLight(0xfff6df, 0xffc7a6, 2));
  const light = new T.DirectionalLight(0xffedce, 2.4);
  light.position.set(-4, 7, 5);
  scene.add(light);
  const rim = new T.DirectionalLight(0xc9f0e2, 1.8);
  rim.position.set(3, 5, -4);
  scene.add(rim);

  function platform(radius: number, height: number, y: number, color: number) {
    const disc = new T.Mesh(
      new T.CylinderGeometry(radius, radius, height, 96),
      new T.MeshStandardMaterial({ color }),
    );
    disc.position.y = y;
    scene.add(disc);
  }
  platform(1.47, 0.16, -0.105, 0x997858);
  platform(1.49, 0.035, -0.037, 0xd5ad73);
  platform(1.44, 0.032, -0.012, 0xcaa776);
  const ring = new T.Mesh(
    new T.TorusGeometry(1.32, 0.027, 10, 96),
    new T.MeshStandardMaterial({ color: 0xf3da9e }),
  );
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.MeshBasicMaterial({
      color: 0x6d4f42,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.98, 0.42, 1);
  shadow.position.y = 0.009;
  scene.add(shadow);

  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 30);
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  let selected: string | null = 'hand';
  let angle = 0.1;
  let closeUp = false;
  function draw() {
    const width = stage.clientWidth,
      height = stage.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const halfHeight = Math.max(closeUp ? 1.02 : 2.35, (closeUp ? 0.95 : 1.65) / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = -camera.left;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    const center = closeUp ? 3.04 : 1.85;
    camera.position.set(8 * Math.sin(angle), center + 1.02, 8 * Math.cos(angle));
    camera.lookAt(0, center, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (!selected) {
      marker.hidden = true;
      return;
    }
    const point = new T.Vector3(...landmarks[selected]);
    const visible = point.x * Math.sin(angle) + point.z * Math.cos(angle) > -0.03;
    point.project(camera);
    marker.hidden = !visible;
    marker.style.left = `${(point.x + 1) * 50}%`;
    marker.style.top = `${(1 - point.y) * 50}%`;
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw();
  });
  resize.observe(stage);
  const events = new AbortController();
  const opts = { signal: events.signal };
  let drag: { id: number; x: number; y: number; angle: number; moved: boolean } | null = null;
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, moved: false };
      canvas.setPointerCapture(e.pointerId);
    },
    opts,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true;
      if (drag.moved) {
        angle = drag.angle - (e.clientX - drag.x) * 0.012;
        draw();
      }
    },
    opts,
  );
  canvas.addEventListener(
    'pointercancel',
    () => {
      drag = null;
    },
    opts,
  );
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const tap = !drag.moved;
      drag = null;
      if (!tap) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      );
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(figure.children, false)[0];
      if (!hit) return;
      const part = pickedPart(hit, figure.worldToLocal(hit.point.clone()));
      if (part) onPick(part);
    },
    opts,
  );
  canvas.addEventListener('webglcontextlost', onLost, opts);
  return {
    select(id: string | null) {
      selected = id;
      closeUp = id !== null && landmarks[id][1] > 2.55 && id !== 'finger';
      angle = id === 'back' || id === 'bottom' ? Math.PI - 0.18 : id === 'ear' ? 0.72 : 0.1;
      draw();
    },
    get closeUp() {
      return closeUp;
    },
    toggleCloseUp() {
      closeUp = !closeUp;
      draw();
    },
    rotate(direction: number) {
      angle += (direction * Math.PI) / 4;
      draw();
    },
    dispose() {
      events.abort();
      resize.disconnect();
      const geometries = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          geometries.add(obj.geometry);
          for (const mat of [obj.material].flat()) materials.add(mat);
        }
      });
      geometries.forEach((geo) => geo.dispose());
      materials.forEach((mat) => mat.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
