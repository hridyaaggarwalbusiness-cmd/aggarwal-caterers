import * as T from 'three';

const PI = Math.PI;

// All measurements are relative to the radius of the serving bowl.
function add(parent, geometry, material, y = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}
function lathe(parent, profile, material) {
  return add(
    parent,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      64,
    ),
    material,
  );
}
function rim(parent, r, y, width, metal) {
  const ring = add(parent, new T.TorusGeometry(r, width, 7, r > 1.5 ? 88 : 52), metal, y);
  ring.rotation.x = PI / 2;
  return ring;
}
function shadow(parent, y, size) {
  const plane = add(
    parent,
    new T.PlaneGeometry(size, size),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v; void main(){gl_FragColor=vec4(.033,.003,.001,.87*(1.-smoothstep(.13,.50,distance(v,vec2(.5)))));}',
    }),
    y,
  );
  plane.rotation.x = -PI / 2;
}
// A tileable height field for hand-hammered metal.
function hammer() {
  const size = 256,
    data = new Uint8Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x * 2 * PI) / size,
        b = (y * 2 * PI) / size;
      data[y * size + x] =
        125 +
        75 *
          Math.sin(16 * a + Math.cos(3 * b) + 0.6 * Math.sin(7 * a + b)) *
          Math.sin(9 * b + Math.cos(5 * a + 2 * b)) +
        Math.random() * 35;
    }
  const tex = new T.DataTexture(data, size, size, T.RedFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
function bowl(materials, map, covered) {
  const { gold, copper, brass } = materials;
  const base = new T.Group();
  const profile = [
    [0, 0],
    [0.54, 0],
    [0.56, 0.06],
    [0.62, 0.085],
    [0.77, 0.135],
    [0.91, 0.235],
    [1, 0.38],
    [1.02, 0.49],
    [1, 0.59],
    [0.94, 0.7],
    [0.92, 0.78],
    [0.98, 0.83],
    [0.95, 0.86],
    [0.88, 0.81],
    [0.85, 0.7],
    [0, 0.09],
  ];
  lathe(base, profile, copper);
  rim(base, 0.56, 0.04, 0.035, gold);
  rim(base, 0.92, 0.77, 0.026, gold);
  rim(base, 0.98, 0.85, 0.042, gold);
  rim(base, 0.91, 0.83, 0.017, brass);
  // Shallow displacement keeps the food surface uneven at grazing angles.
  const surface = new T.RingGeometry(0.0001, 0.91, 48, 12);
  const points = surface.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i);
    const mound = 1 - (x * x + y * y) / (0.91 * 0.91);
    points.setZ(i, (covered ? 0.074 : 0.12) * mound);
  }
  surface.computeVertexNormals();
  const top = add(
    base,
    surface,
    new T.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.016,
      roughness: 0.9,
      color: 0xd8c6b6,
    }),
    0.802,
  );
  top.rotation.x = -PI / 2;
  const lid = new T.Group();
  if (covered) {
    for (const sign of [-1, 1]) {
      const handle = add(base, new T.TorusGeometry(0.25, 0.043, 12, 48), gold, 0.72);
      handle.position.x = sign * 1.04;
      handle.rotation.z = sign * 0.5;
      handle.scale.x = 0.76;
      handle.rotation.y = 0.42 * sign;
      handle.position.z = 0.14;
    }
    // Embossed repeating petal frieze follows the vessel's curvature.
    const shape = new T.SphereGeometry(1, 12, 9);
    const petals = new T.InstancedMesh(shape, brass, 84);
    const node = new T.Object3D();
    for (let i = 0; i < 84; i++) {
      const angle = (Math.floor(i / 2) * 2 * PI) / 42 + 0.029 * (i % 2 ? 1 : -1);
      node.position.set(Math.sin(angle) * 1.015, 0.48, Math.cos(angle) * 1.015);
      node.rotation.set(0, angle, i % 2 ? 0.34 : -0.34, 'YXZ');
      node.scale.set(0.023, 0.109, 0.016);
      node.updateMatrix();
      petals.setMatrixAt(i, node.matrix);
    }
    base.add(petals);
    rim(base, 1.007, 0.392, 0.012, gold);
    rim(base, 1.005, 0.58, 0.012, gold);
    base.add(lid);
    lathe(
      lid,
      [
        [0, 0.84],
        [0.64, 0.84],
        [0.97, 0.91],
        [0.89, 0.95],
        [0.85, 1.01],
        [0.78, 1.1],
        [0.64, 1.19],
        [0.44, 1.26],
        [0.21, 1.29],
        [0, 1.29],
      ],
      brass,
    );
    for (const [r, y, w] of [
      [0.97, 0.9, 0.026],
      [0.86, 0.998, 0.011],
      [0.44, 1.26, 0.012],
      [0.23, 1.29, 0.019],
    ])
      rim(lid, r, y, w, gold);
    lathe(
      lid,
      [
        [0, 1.28],
        [0.2, 1.28],
        [0.19, 1.33],
        [0.078, 1.38],
        [0.078, 1.43],
        [0.156, 1.5],
        [0.151, 1.55],
        [0.105, 1.6],
        [0, 1.625],
      ],
      gold,
    );
  }
  return { base, lid, top };
}
function spices(scene, texture) {
  const pieces = [];
  const pepper = new T.MeshStandardMaterial({ color: 0x33170b, roughness: 0.87 });
  const cardamom = new T.MeshStandardMaterial({ map: texture('surface3'), roughness: 0.8 });
  const red = new T.MeshStandardMaterial({
    map: texture('surface0'),
    roughness: 0.47,
    side: T.DoubleSide,
  });
  const bark = new T.MeshStandardMaterial({ map: texture('surface1'), side: T.DoubleSide });
  const stem = new T.MeshStandardMaterial({ color: 0x63722d });
  const seed = new T.SphereGeometry(1, 40, 24);
  const positions = seed.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i);
    const ridge = 1 + 0.054 * Math.cos(13 * Math.atan2(z, x)) + 0.04 * Math.random();
    positions.setXYZ(i, x * ridge, positions.getY(i), z * ridge);
  }
  seed.computeVertexNormals();
  for (let i = 0; i < 39; i++) {
    const object = new T.Group();
    const type = i % 9;
    if (type === 0) {
      const chili = lathe(
        object,
        [
          [0, -0.57],
          [0.026, -0.51],
          [0.062, -0.38],
          [0.105, -0.16],
          [0.13, 0.09],
          [0.15, 0.31],
          [0.123, 0.43],
          [0.08, 0.47],
          [0, 0.48],
        ],
        red,
      );
      const a = chili.geometry.attributes.position;
      for (let j = 0; j < a.count; j++) {
        const x = a.getX(j),
          y = a.getY(j),
          z = a.getZ(j);
        a.setXYZ(
          j,
          x + 0.45 * y * y + 0.014 * Math.sin(y * 21),
          y,
          z * (0.96 + 0.08 * Math.cos(6 * Math.atan2(x, z) + y * 3)),
        );
      }
      chili.geometry.computeVertexNormals();
      add(
        object,
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            new T.Vector3(0.105, 0.45, 0),
            new T.Vector3(0.15, 0.6, 0.03),
            new T.Vector3(0.29, 0.69, -0.04),
          ]),
          18,
          0.019,
          9,
        ),
        stem,
      );
      const cap = add(object, seed, stem, 0.465);
      cap.position.x = 0.105;
      cap.scale.set(0.08, 0.053, 0.075);
    } else if (type === 3) {
      const roll = new T.PlaneGeometry(1, 1, 52, 22);
      const a = roll.attributes.position;
      for (let j = 0; j < a.count; j++) {
        const t = (a.getX(j) + 0.5) * PI * 3.6,
          r = 0.126 - 0.009 * t,
          y = a.getY(j);
        a.setXYZ(
          j,
          Math.cos(t) * r + 0.035 * y * y,
          y + 0.009 * Math.sin(t * 10),
          Math.sin(t) * r + 0.006 * Math.sin(t * 17),
        );
      }
      roll.computeVertexNormals();
      add(object, roll, bark);
    } else if (type === 7) {
      const pod = new T.SphereGeometry(1, 12, 7);
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        const arm = add(object, pod, bark);
        arm.scale.set(0.144, 0.05, 0.041);
        arm.position.set(0.128 * Math.cos(a), 0, 0.128 * Math.sin(a));
        arm.rotation.y = -a;
        const pit = add(object, pod, pepper, 0.034);
        pit.position.x = arm.position.x;
        pit.position.z = arm.position.z;
        pit.rotation.y = -a;
        pit.scale.set(0.066, 0.028, 0.032);
      }
    } else if (type === 8) {
      for (let j = -1; j <= 1; j++) {
        const leaf = add(object, seed, stem);
        leaf.scale.set(0.09, 0.151, 0.018);
        leaf.rotation.z = j;
        leaf.position.set(-0.15 * Math.sin(j), 0.15 * Math.cos(j), 0);
      }
    } else {
      const body = add(object, seed, type % 2 === 0 ? cardamom : pepper);
      if (type % 2 === 0) body.scale.set(0.097, 0.237, 0.109);
      else body.scale.setScalar(0.055 + (i % 3) * 0.019);
    }
    scene.add(object);
    pieces.push(object);
  }
  return pieces;
}
export { add, lathe, rim, shadow, bowl, spices, hammer };
