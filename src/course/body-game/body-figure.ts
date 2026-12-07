import {
  AmbientLight,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { BodyPanel } from './body-game.ts';

const pixel = (x: number, y: number, z: number) => new Vector3(x - 160, 160 - y, z);

function makeModels() {
  const shape = new SphereGeometry(1, 24, 16);
  const material = (color: number) => new MeshStandardMaterial({ color, roughness: 0.78 });
  const skin = material(0xf0a985);
  const hair = material(0x282e4a);
  const cheek = material(0xd67f7c);
  const dark = material(0x34293f);
  const inside = material(0x63253c);
  const lips = material(0xac4c64);
  const ivory = material(0xfff0dc);
  const top = material(0x43857d);
  const shorts = material(0x665c82);
  const sand = material(0xcfaa76);
  const bust = new Group();
  const head = new Group();
  const smile = new Group();
  const hand = new Group();
  const parts: Record<BodyPanel, Group> = {
    face: head,
    mouth: smile,
    hand,
    front: bust,
    back: bust,
  };

  function oval(
    group: Group,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    coat: MeshStandardMaterial,
  ) {
    const mesh = new Mesh(shape, coat);
    mesh.position.copy(pixel(x, y, z));
    mesh.scale.set(a, b, c);
    group.add(mesh);
    return mesh;
  }

  function bar(
    group: Group,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    z: number,
    radius: number,
    coat: MeshStandardMaterial,
  ) {
    const mesh = oval(
      group,
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      z,
      radius,
      Math.hypot(x2 - x1, y2 - y1) / 2 + radius * 0.55,
      radius * 0.83,
      coat,
    );
    mesh.rotation.z = Math.atan2(x2 - x1, y2 - y1);
    return mesh;
  }

  function eyes(group: Group, x: number, y: number, z: number, scale: number) {
    for (const side of [-1, 1]) {
      const px = x + side * 37 * scale;
      oval(group, px, y, z, 17 * scale, 10 * scale, 5 * scale, ivory);
      oval(group, px + 2 * scale, y, z + 4 * scale, 7 * scale, 9 * scale, 3 * scale, dark);
      oval(
        group,
        px - 1 * scale,
        y - 3 * scale,
        z + 7 * scale,
        2 * scale,
        2 * scale,
        1 * scale,
        ivory,
      );
      oval(
        group,
        px,
        y - 36 * scale,
        z - 7 * scale,
        19 * scale,
        4 * scale,
        5 * scale,
        hair,
      ).rotation.z = side * 0.12;
    }
  }

  function stage(group: Group, y: number, radius: number) {
    oval(group, 160, y, 0, radius, 4, radius * 0.66, sand);
  }

  stage(bust, 307, 90);
  for (const side of [-1, 1]) {
    const x = 160 + side * 27;
    bar(bust, x, 232, x + side * 4, 288, 0, 15, skin);
    oval(bust, x + side * 6, 290, 12, 19, 10, 26, skin);
    oval(bust, x - side * 5, 226, 0, 22, 23, 24, shorts);
    bar(bust, 160 + side * 42, 127, 160 + side * 57, 167, 0, 14, top);
    bar(bust, 160 + side * 57, 167, 160 + side * 70, 207, 0, 11, skin);
    oval(bust, 160 + side * 71, 208, 0, 12, 14, 10, skin);
    oval(bust, 160 + side * 26, 65, 0, 7, 9, 6, cheek);
  }
  oval(bust, 160, 168, 0, 54, 60, 33, top);
  oval(bust, 160, 200, 3, 43, 26, 34, top);
  oval(bust, 160, 218, 0, 45, 17, 29, shorts);
  oval(bust, 160, 105, 0, 15, 19, 15, skin);
  oval(bust, 160, 66, 0, 29, 38, 29, skin);
  oval(bust, 160, 51, -7, 31, 28, 29, hair);
  eyes(bust, 160, 65, 25, 0.29);
  oval(bust, 160, 71, 29, 4, 5, 5, skin);
  oval(bust, 160, 82, 25, 7, 3, 3, inside);

  stage(head, 299, 112);
  oval(head, 160, 275, -10, 94, 37, 45, top);
  oval(head, 160, 240, 0, 31, 27, 24, skin);
  oval(head, 160, 149, 0, 78, 101, 61, skin);
  oval(head, 160, 87, -13, 85, 59, 64, hair);
  for (const n of [-2, -1, 0, 1, 2]) {
    oval(
      head,
      160 + n * 27,
      94 - Math.abs(n) * 3,
      32,
      29,
      23 + Math.abs(n) * 4,
      27,
      hair,
    ).rotation.z = n * -0.17;
  }
  for (const side of [-1, 1]) {
    oval(head, 160 + side * 87, 161, 1, 15, 23, 19, skin);
    oval(head, 160 + side * 87, 160, 16, 8, 15, 7, cheek);
    oval(head, 160 + side * 45, 191, 44, 13, 8, 7, cheek);
  }
  eyes(head, 160, 154, 52, 1);
  oval(head, 160, 181, 56, 13, 15, 15, skin);
  oval(head, 160, 213, 41, 22, 9, 10, lips);
  oval(head, 160, 212, 48, 16, 4, 5, inside);

  oval(smile, 160, 157, 0, 124, 92, 48, skin);
  oval(smile, 160, 157, 43, 94, 50, 23, lips);
  oval(smile, 160, 151, 59, 82, 32, 17, inside);
  oval(smile, 160, 169, 68, 51, 15, 10, cheek);
  for (const n of [-3, -2, -1, 0, 1, 2, 3]) {
    oval(smile, 160 + n * 17, 134 + Math.abs(n) * 2, 71 - Math.abs(n) * 2, 10, 12, 8, ivory);
  }

  stage(hand, 302, 70);
  oval(hand, 161, 270, -1, 40, 30, 21, top);
  oval(hand, 162, 225, 0, 33, 36, 21, skin);
  oval(hand, 160, 177, 0, 54, 64, 30, skin);
  const fingers = [
    [129, 124, 111, 85, 11],
    [153, 121, 152, 52, 14],
    [178, 122, 187, 69, 13],
    [200, 137, 219, 100, 11],
  ];
  for (const [x, y, x2, y2, r] of fingers) bar(hand, x!, y!, x2!, y2!, 0, r!, skin);
  bar(hand, 126, 202, 91, 157, 1, 14, skin);
  oval(hand, 132, 180, 20, 23, 28, 13, skin);

  return {
    parts,
    shape,
    materials: [skin, hair, cheek, dark, inside, lips, ivory, top, shorts, sand],
  };
}

const depths: Record<string, number> = {
  hair: 60,
  brow: 53,
  ear: 28,
  eye: 61,
  nose: 73,
  mouth: 64,
  teeth: 81,
  finger: 15,
  hand: 33,
  neck: 19,
  face: 30,
  shoulder: 20,
  chest: 36,
  stomach: 39,
  foot: 35,
  head: -30,
  back: -36,
  bottom: -27,
};

export class BodyFigure {
  private readonly models = makeModels();
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-160, 160, 160, -160, 1, 1400);
  private readonly model = new Group();
  private readonly point = new Vector3();
  private readonly direction = new Vector3();
  private readonly resize = new ResizeObserver(() => this.draw());
  private readonly input = new AbortController();
  private panel: BodyPanel | null = null;
  private art: HTMLElement | null = null;
  private press: { x: number; angle: number } | null = null;

  constructor(
    private readonly renderer: WebGLRenderer,
    lost: () => void,
  ) {
    const canvas = renderer.domElement;
    canvas.className = 'body-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.camera.position.z = 650;
    this.scene.add(this.model, new AmbientLight(0xffeee0, 1.65));
    const key = new DirectionalLight(0xfff3e5, 2.3);
    key.position.set(-180, 240, 350);
    const rim = new DirectionalLight(0xafcffd, 1.35);
    rim.position.set(230, 150, -220);
    this.scene.add(key, rim);
    const options = { signal: this.input.signal };
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault();
        lost();
      },
      options,
    );
    canvas.addEventListener(
      'pointerdown',
      (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        this.press = { x: event.clientX, angle: this.model.rotation.y };
        canvas.setPointerCapture(event.pointerId);
      },
      options,
    );
    canvas.addEventListener(
      'pointermove',
      (event) => {
        if (!this.press || !event.isPrimary) return;
        this.model.rotation.y = this.press.angle + (event.clientX - this.press.x) * 0.018;
        this.draw();
      },
      options,
    );
    canvas.addEventListener(
      'lostpointercapture',
      () => {
        this.press = null;
      },
      options,
    );
  }

  mount(art: HTMLElement, panel: BodyPanel, reset: boolean) {
    this.resize.disconnect();
    this.art = art;
    art.dataset.figure = '3d';
    art.prepend(this.renderer.domElement);
    if (this.panel !== panel) {
      this.panel = panel;
      this.model.clear();
      this.model.add(this.models.parts[panel]);
    }
    if (reset) this.reset();
    else this.draw();
    this.resize.observe(art);
  }

  reset() {
    this.model.rotation.y = this.panel === 'back' ? Math.PI : 0;
    this.draw();
  }

  dispose() {
    this.resize.disconnect();
    this.input.abort();
    this.renderer.domElement.remove();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.models.shape.dispose();
    this.models.materials.forEach((material) => material.dispose());
    this.art = null;
  }

  private draw() {
    if (!this.art || !this.panel) return;
    const size = this.art.clientWidth;
    if (!size) return;
    const ratio = this.renderer.getPixelRatio();
    const canvas = this.renderer.domElement;
    if (canvas.width !== Math.floor(size * ratio)) this.renderer.setSize(size, size, false);
    this.renderer.render(this.scene, this.camera);
    const back = this.panel === 'back';
    for (const marker of this.art.querySelectorAll<HTMLButtonElement>('.dot')) {
      const x = Number(marker.dataset.x);
      const y = Number(marker.dataset.y);
      const id = marker.dataset.part || '';
      const depth = depths[id] ?? 0;
      this.point.copy(pixel(back ? 320 - x : x, y, depth)).applyMatrix4(this.model.matrixWorld);
      this.direction
        .set(id === 'ear' ? ((x - 160) / 90) * 0.43 : 0, 0, back ? -1 : 0.9)
        .transformDirection(this.model.matrixWorld);
      const projectedDepth = this.point.z;
      this.point.project(this.camera);
      const visible =
        this.direction.z > 0.17 && Math.abs(this.point.x) < 0.96 && Math.abs(this.point.y) < 0.96;
      marker.hidden = !visible;
      marker.style.left = `${(this.point.x + 1) * 50}%`;
      marker.style.top = `${(1 - this.point.y) * 50}%`;
      marker.style.zIndex = String(5 + Math.max(0, Math.round(projectedDepth + 110)));
    }
  }
}

export function makeBodyFigure(lost: () => void) {
  return new BodyFigure(new WebGLRenderer({ alpha: true, antialias: true }), lost);
}
