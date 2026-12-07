import * as T from 'three';

// Coordinates are in the figure's local space, with the face pointing along +Z.
export const landmarks: Record<string, [number, number, number]> = {
  head: [0.47, 3.15, 0.31],
  face: [0.33, 2.92, 0.43],
  hair: [0.08, 3.54, 0.22],
  brow: [0.22, 3.18, 0.49],
  eye: [0.22, 3.08, 0.51],
  ear: [0.6, 3.03, 0.12],
  nose: [0, 3.0, 0.58],
  mouth: [0.09, 2.81, 0.49],
  tooth: [0, 2.85, 0.5],
  neck: [0, 2.59, 0.26],
  shoulder: [0.68, 2.33, 0.15],
  chest: [0.25, 2.17, 0.43],
  belly: [0.12, 1.58, 0.57],
  back: [0.23, 1.99, -0.46],
  bottom: [0.34, 1.1, -0.42],
  hand: [1.13, 2.38, 0.23],
  finger: [1.15, 2.63, 0.21],
  foot: [0.57, 0.24, 0.27],
};

export function makeFigure() {
  const group = new T.Group();
  const sphere = new T.SphereGeometry(1, 40, 28);
  const skin = '#ebb18c',
    hair = '#282b32',
    blush = '#d8907d',
    silk = '#27475b',
    gold = '#e2b161';
  const materials = new Map<string, T.MeshStandardMaterial>();
  function mesh(geo: T.BufferGeometry, color: string, id?: string) {
    let material = materials.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({ color, roughness: 0.78 });
      materials.set(color, material);
    }
    const obj = new T.Mesh(geo, material);
    obj.userData.part = id;
    group.add(obj);
    return obj;
  }
  function oval(
    id: string,
    color: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    tilt = 0,
  ) {
    const obj = mesh(sphere, color, id);
    obj.position.set(x, y, z);
    obj.scale.set(width, height, depth);
    obj.rotation.z = tilt;
    return obj;
  }
  function profile(id: string, color: string, points: number[][], depth: number) {
    const obj = mesh(
      new T.LatheGeometry(
        points.map(([r, y]) => new T.Vector2(r, y)),
        72,
      ),
      color,
      id,
    );
    obj.scale.z = depth;
    return obj;
  }
  for (const s of [-1, 1]) {
    oval('foot', skin, s * 0.49, 0.79, 0, 0.3, 0.48, 0.32, -s * 0.22);
    oval('foot', skin, s * 0.58, 0.44, 0, 0.2, 0.37, 0.23);
    oval('foot', skin, s * 0.59, 0.16, 0.12, 0.24, 0.145, 0.34);
    for (let i = 0; i < 5; i++)
      oval(
        'foot',
        skin,
        s * (0.446 + i * 0.071),
        0.118,
        0.379 - i * 0.013,
        0.061 - i * 0.004,
        0.071,
        0.085,
      );
    oval('bottom', skin, s * 0.28, 1.12, -0.08, 0.45, 0.31, 0.39);
  }
  profile(
    'torso',
    skin,
    [
      [0, 1.1],
      [0.61, 1.1],
      [0.7, 1.23],
      [0.75, 1.4],
      [0.78, 1.56],
      [0.77, 1.7],
      [0.71, 1.98],
      [0.7, 2.18],
      [0.64, 2.3],
      [0.46, 2.4],
      [0.25, 2.47],
      [0, 2.47],
    ],
    0.75,
  );
  oval('neck', skin, 0, 2.48, 0, 0.285, 0.29, 0.28);
  for (const s of [-1, 1]) {
    oval('shoulder', skin, s * 0.65, 2.2, 0, 0.255, 0.245, 0.25);
    oval('arm', skin, s * 0.83, 2.08, 0.01, 0.34, 0.185, 0.205, -s * 0.51);
    oval('arm', skin, s * 1.03, 2.14, 0.07, 0.155, 0.285, 0.17, -s * 0.52);
    oval('hand', skin, s * 1.13, 2.38, 0.125, 0.156, 0.19, 0.11, -s * 0.17);
    for (let i = 0; i < 4; i++) {
      const length = [0.113, 0.14, 0.125, 0.098][i];
      oval(
        'finger',
        skin,
        s * (1.021 + i * 0.072),
        2.48 + length * 0.55,
        0.148,
        0.043,
        length,
        0.049,
        -s * (i - 1) * 0.07,
      );
    }
    oval('finger', skin, s * 0.991, 2.39, 0.18, 0.052, 0.126, 0.055, s * 0.62);
  }
  // Woven mawashi with layered hems, a front flap and a rear knot.
  profile(
    'belt',
    silk,
    [
      [0, 1.12],
      [0.71, 1.12],
      [0.75, 1.19],
      [0.78, 1.33],
      [0.77, 1.39],
      [0, 1.39],
    ],
    0.79,
  );
  for (const y of [1.17, 1.23, 1.31])
    profile(
      'belt',
      '#3e6071',
      [
        [0.74 + (y - 1.17) * 0.23, y],
        [0.745 + (y - 1.17) * 0.23, y + 0.016],
      ],
      0.81,
    );
  oval('belt', silk, 0, 1.07, 0.43, 0.21, 0.29, 0.14);
  for (let i = -3; i <= 3; i++)
    oval('belt', gold, i * 0.069, 1.05, 0.555 - Math.abs(i) * 0.012, 0.014, 0.17, 0.015, i * 0.08);
  oval('belt', silk, 0, 1.24, -0.56, 0.23, 0.14, 0.14);
  oval('face', skin, 0, 3.04, 0, 0.56, 0.49, 0.5);
  for (const s of [-1, 1]) {
    oval('ear', skin, s * 0.545, 3.04, 0.015, 0.122, 0.166, 0.107, s * 0.16);
    oval('ear', blush, s * 0.581, 3.04, 0.093, 0.059, 0.091, 0.028);
    oval('face', blush, s * 0.342, 2.939, 0.381, 0.082, 0.037, 0.022).rotation.y = s * 0.56;
    oval('eye', hair, s * 0.22, 3.075, 0.454, 0.045, 0.061, 0.03);
    oval('eye', '#fff5dc', s * 0.219 - 0.009, 3.094, 0.479, 0.012, 0.016, 0.008);
    oval('brow', hair, s * 0.225, 3.18, 0.44, 0.105, 0.024, 0.032, s * 0.11);
  }
  oval('nose', '#dfa181', 0, 2.997, 0.488, 0.079, 0.066, 0.082);
  oval('mouth', '#75483e', 0, 2.83, 0.443, 0.119, 0.056, 0.03);
  oval('tooth', '#fff1d2', 0, 2.85, 0.466, 0.084, 0.015, 0.012);
  oval('hair', hair, 0, 3.32, -0.048, 0.562, 0.267, 0.477);
  for (const s of [-1, 1]) oval('hair', hair, s * 0.474, 3.22, -0.013, 0.09, 0.2, 0.237, -s * 0.25);
  oval('hair', hair, 0, 3.53, -0.06, 0.137, 0.15, 0.14);
  oval('hair', gold, 0, 3.575, -0.056, 0.146, 0.035, 0.148);
  oval('hair', hair, 0, 3.68, -0.077, 0.28, 0.144, 0.216, -0.07);
  return group;
}

export function pickedPart(hit: T.Intersection, local: T.Vector3): string | undefined {
  const id = hit.object.userData.part;
  if (id === 'torso') return local.z < 0 ? 'back' : local.y > 1.91 ? 'chest' : 'belly';
  const atTemple = local.y > 3.1 && Math.abs(local.x) > 0.4;
  if (id === 'face' && (local.y > 3.21 || local.z < 0 || atTemple)) return 'head';
  if (id === 'belt' || id === 'arm') return;
  return id;
}
