import * as T from 'three';
import { add, rim, lathe, shadow, bowl, hammer, spices } from './feast';

const { lerp: mix, smoothstep: smooth } = T.MathUtils;
const { sin, cos, PI } = Math;
const circle = 2 * PI;
const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
};
function batch(parent, geometry, material, n, place) {
  const mesh = new T.InstancedMesh(geometry, material, n);
  parent.add(mesh);
  const tmp = new T.Object3D();
  for (let i = 0; i < n; i++) {
    place(tmp, i, (i / n) * circle);
    tmp.updateMatrix();
    mesh.setMatrixAt(i, tmp.matrix);
  }
  return mesh;
}
function lightRing(parent, r, y, led, size = 0.019) {
  rim(parent, r, y, size, led);
  const bloom = new T.MeshBasicMaterial({
    color: 0xff912e,
    transparent: true,
    opacity: 0.12,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  rim(parent, r, y, size * 2.8, bloom);
  rim(parent, r, y, size * 5.7, bloom);
}
function platform(parent, m, r = 2.85) {
  const base = group(parent);
  add(base, new T.CylinderGeometry(r, r, 0.32, 96), m.marble, -0.17);
  add(base, new T.CylinderGeometry(r * 0.92, r * 0.94, 0.18, 96), m.trim, -0.4);
  add(base, new T.CylinderGeometry(r * 0.84, r * 0.81, 0.23, 80), m.marble, -0.55);
  for (const [scale, y] of [
    [1, -0.025],
    [1, -0.3],
    [0.94, -0.49],
    [0.82, -0.64],
  ])
    rim(base, r * scale, y, 0.025, m.gold);
  lightRing(base, r, -0.09, m.led);
  lightRing(base, r * 0.85, -0.525, m.led, 0.028);
  rim(base, r * 0.94, 0, 0.012, m.gold);
  shadow(base, -0.68, r * 3.5);
  return base;
}
// Extruded cusped stone frame. The light strip follows the same spline as the recess.
function arch(m) {
  const node = new T.Group();
  const pts = [];
  for (let i = 0; i <= 176; i++) {
    const a = (i / 176) * PI,
      r = 2.45 - 0.155 * Math.abs(sin(a * 11));
    pts.push(new T.Vector3(cos(a) * r, sin(a) * r * 1.12 + 1.05, 0));
  }
  const shape = new T.Shape();
  shape.moveTo(-2.85, -1.6);
  shape.lineTo(-2.85, 4.22);
  shape.lineTo(2.85, 4.22);
  shape.lineTo(2.85, -1.6);
  shape.lineTo(2.45, -1.6);
  pts.forEach((p) => shape.lineTo(p.x, p.y));
  shape.lineTo(-2.45, -1.6);
  const carved = add(
    node,
    new T.ExtrudeGeometry(shape, {
      depth: 0.25,
      bevelEnabled: true,
      bevelSize: 0.024,
      bevelThickness: 0.022,
      bevelSegments: 2,
    }),
    m.jali,
  );
  carved.position.z = -0.33;
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(2.45, -1.6, 0),
    ...pts,
    new T.Vector3(-2.45, -1.6, 0),
  ]);
  add(node, new T.TubeGeometry(curve, 256, 0.022, 6), m.led);
  for (const side of [-1, 1]) {
    const pillar = lathe(
      node,
      [
        [0.29, -1.8],
        [0.29, -1.42],
        [0.22, -1.38],
        [0.255, -1.28],
        [0.16, -1.17],
        [0.13, 0.62],
        [0.2, 0.78],
        [0.24, 0.81],
        [0.24, 0.94],
        [0.3, 1.03],
        [0.28, 1.14],
      ],
      m.trim,
    );
    pillar.position.x = side * 2.62;
  }
  return node;
}
function chandelier(m) {
  const g = new T.Group();
  for (let j = 0; j < 3; j++) {
    const r = 1.65 - j * 0.46,
      y = -j * 0.35;
    rim(g, r, y, 0.045, m.gold);
    lightRing(g, r - 0.045, y - 0.05, m.led);
    batch(g, new T.OctahedronGeometry(1, 1), m.gold, 50, (n, i, t) => {
      n.scale.set(0.055, 0.25 + 0.15 * cos(t * 10), 0.055);
      n.position.set(r * cos(t), y - 0.23, r * sin(t));
    });
    batch(g, new T.OctahedronGeometry(0.043, 1), m.led, 50, (n, i, t) =>
      n.position.set(r * cos(t), y - 0.47 - 0.15 * cos(t * 10), r * sin(t)),
    );
  }
  return g;
}
function room(m, foods, texture) {
  const hall = new T.Group();
  const facade = arch(m);
  for (let i = -2; i <= 2; i++) {
    const wall = facade.clone();
    wall.name = 'facade';
    wall.position.set(i * 5.6, 0, -4.55);
    hall.add(wall);
  }
  const lamp = chandelier(m);
  for (let i = -1; i <= 1; i++) {
    const l = lamp.clone();
    l.name = 'chandelier';
    l.position.set(5 * i, 3.85, -1);
    hall.add(l);
  }
  add(hall, new T.CylinderGeometry(14, 14, 0.16, 64), m.marble, -1.74);
  for (const r of [3.3, 5.8, 8]) rim(hall, r, -1.65, 0.016, m.led);
  // Stage walls and concentric chandelier. Reuse one low-detail vessel
  // profile for the distant tables instead of duplicating the hero brasswork.
  const banquet = group(hall);
  banquet.name = 'banquet';
  const places = [];
  const palette = foods
    .slice(0, 4)
    .map((map) => new T.MeshStandardMaterial({ map, roughness: 0.87 }));
  for (let i = 0; i < 6; i++) {
    const theta = (i * circle) / 6;
    const x = 5.45 * cos(theta),
      z = 4.32 * sin(theta);
    const table = group(banquet, x, -0.81, z);
    add(table, new T.CylinderGeometry(1.7, 1.57, 0.29, 44), m.marble, -0.15);
    add(table, new T.CylinderGeometry(1.64, 1.64, 0.06, 44), m.led, -0.27);
    add(table, new T.CylinderGeometry(0.62, 1.2, 0.64, 36), m.trim, -0.61);
    shadow(table, -0.82, 4);
    for (let j = 0; j < 4; j++) {
      const angle = (j * circle) / 4 + i;
      places.push([x + 0.98 * cos(angle), -0.81, z + 0.98 * sin(angle)]);
    }
  }
  const all = (o, i) => o.position.set(...places[i]);
  const shape = [
    [0, 0],
    [0.23, 0],
    [0.39, 0.1],
    [0.48, 0.24],
    [0.43, 0.35],
    [0.46, 0.39],
  ].map(([x, y]) => new T.Vector2(x, y));
  batch(banquet, new T.LatheGeometry(shape, 26), m.copper, places.length, all);
  batch(banquet, new T.TorusGeometry(0.458, 0.018, 6, 30), m.gold, places.length, (o, i) => {
    all(o, i);
    o.position.y += 0.39;
    o.rotation.x = PI / 2;
  });
  palette.forEach((mat, n) =>
    batch(banquet, new T.CircleGeometry(0.46, 28), mat, 6, (o, i) => {
      all(o, i * 4 + n);
      o.position.y += 0.392;
      o.rotation.x = -PI / 2;
    }),
  );
  const screen = add(
    hall,
    new T.CylinderGeometry(8, 8, 5.8, 50, 1, true, PI - 0.91, 1.82),
    new T.MeshBasicMaterial({ map: texture('buffet'), side: T.BackSide, color: 0x99795f }),
    1.23,
  );
  screen.name = 'screen';
  screen.scale.x = -1;
  return hall;
}
function foodStation(m, foods) {
  const aisle = new T.Group();
  const counter = group(aisle);
  // Build a curved marble counter and recessed trims with a shared centre of curvature.
  const radius = 6,
    span = 1.53;
  const curved = (r, y, h, mat) => {
    const wall = add(
      counter,
      new T.CylinderGeometry(r, r, h, 96, 1, true, -span / 2, span),
      mat,
      y,
    );
    wall.position.z = -radius;
  };
  curved(radius, -1.4, 1.9, m.marble);
  curved(radius + 0.003, -0.64, 0.25, m.trim);
  for (const y of [-0.47, -0.8, -1.86]) curved(radius + 0.02, y, 0.038, m.led);
  const worktop = add(
    counter,
    new T.RingGeometry(radius - 2, radius + 0.12, 88, 1, PI / 2 - span / 2, span),
    m.marble,
    -0.44,
  );
  worktop.rotation.x = -PI / 2;
  worktop.position.z = -radius;
  worktop.rotation.z = PI;
  const pots = [0, 1, 2].map((i) => {
    const theta = (i - 1) * 0.447;
    const pot = bowl(m, foods[i], true);
    aisle.add(pot.base);
    pot.base.traverse((o) => (o.userData.pick = i));
    pot.base.position.set(sin(theta) * (radius - 1), -0.42, cos(theta) * (radius - 1) - radius);
    pot.base.scale.setScalar(0.76);
    pot.base.rotation.y = theta;
    shadow(pot.base, -0.01, 3);
    return pot;
  });
  return { aisle, pots };
}
// Instanced grains and garnish rather than one draw per ingredient.
function grains(parent, count, material, radius, shape) {
  return batch(parent, shape || new T.SphereGeometry(1, 7, 5), material, count, (node, i, t) => {
    const a = i * 2.39996,
      r = radius * Math.sqrt((i + 0.5) / count);
    node.position.set(r * cos(a), 0.052 * sin(t * 37) + 0.11 * (1 - r / radius), r * sin(a));
    node.rotation.set(0.17 * sin(a), i * 5.72, cos(i * 13) * 0.32);
    node.scale.set(0.058, 0.015, 0.016);
  });
}
function garnish(parent, m) {
  const geo = new T.SphereGeometry(1, 12, 8);
  return batch(parent, geo, m, 16, (o, i, t) => {
    const r = 0.14 + (i % 5) * 0.113;
    o.position.set(r * cos(t), sin(t * 5) * 0.06, r * sin(t));
    o.rotation.set(t * 0.4, -t, cos(i) * 0.34);
    o.scale.set(0.17, 0.014, 0.066);
  });
}
function atmosphere(parent) {
  const geo = new T.BufferGeometry(),
    dots = [];
  for (let i = 1; i <= 340; i++) dots.push(5 * sin(i * 8.02), 4 * cos(i * 7.05), 3 * sin(i * 1.17));
  geo.setAttribute('position', new T.Float32BufferAttribute(dots, 3));
  const dust = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float time;varying float v;void main(){
     vec3 p=position; p.y+=.12*sin(time+p.x);p.x+=.12*cos(p.y+time*.5);
     vec4 eye=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*eye;
     v=.2+.6*pow(.5+.5*sin(time+position.z*4.+p.y),3.);
     gl_PointSize=min(12.,(2.+sin(p.x*3.))*16./max(.3,-eye.z));}`,
      fragmentShader: `varying float v;void main(){float a=1.-smoothstep(.03,.5,distance(gl_PointCoord,vec2(.5)));gl_FragColor=vec4(1.,.68,.29,v*a);}`,
    }),
  );
  parent.add(dust);
  return dust;
}
function steam(parent) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { time: { value: 0 }, strength: { value: 0 } },
    vertexShader:
      'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float time,strength;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   void main(){vec2 p=v*vec2(4.,3.);p.y-=time*.5;p.x+=sin(p.y+time)*.24;float f=n(p*2.)+.5*n(p*5.)+.25*n(p*10.);
   float fade=sin(v.y*3.14159)*(1.-smoothstep(.06,.48,abs(v.x-.5)));
   gl_FragColor=vec4(1.,.86,.7,strength*fade*max(f-.45,0.)*.45);}`,
  });
  return add(parent, new T.PlaneGeometry(2.24, 2.5), mat);
}
function feastScene({ scene, camera, m, foods, texture, type }) {
  const tour = type === 'tour';
  const base = platform(scene, m);
  const hero = group(scene);
  if (type === 'explorer') base.children.at(-1).scale.setScalar(0.67);
  const ambient = atmosphere(scene);
  const vapor = steam(scene);
  const ingredients = tour ? spices(scene, texture) : [];

  const ledHalo = group(hero, 0, 0.38, -1.3);
  ledHalo.rotation.x = 1.57 - 0.24;
  lightRing(ledHalo, 2.64, 0, m.led, 0.009);
  rim(ledHalo, 2.72, 0, 0.006, m.gold);
  batch(ledHalo, new T.OctahedronGeometry(0.017), m.led, 168, (o, i, a) =>
    o.position.set(2.8 * cos(a), 0, 2.8 * sin(a)),
  );
  const orbit = group(scene);
  const goldRice = new T.MeshStandardMaterial({ color: 0xffda83, roughness: 0.71 });
  const leaf = new T.MeshStandardMaterial({ color: 0x649032, roughness: 0.62 });
  const grainGeo = new T.SphereGeometry(1, 7, 5);
  batch(orbit, grainGeo, goldRice, 470, (o, i, t) => {
    const r = 1.5 + 0.5 * cos(t * 14) + 0.84 * sin(t * 123);
    o.position.set(r * cos(t * 7), r * sin(t * 7), t * 0.83 - 2.6);
    o.scale.set(0.045, 0.012, 0.013);
    o.rotation.set(i * 0.38, t, i * 1.39);
  });
  const cooking = bowl(m, foods[1], true);
  scene.add(cooking.base);
  const layers = group(scene);
  const stack = [
    grains(layers, 620, new T.MeshStandardMaterial({ color: 0xffedc2 }), 0.85, grainGeo),
    grains(layers, 160, new T.MeshStandardMaterial({ color: 0xe87318 }), 0.76, grainGeo),
    grains(layers, 540, goldRice, 0.79, grainGeo),
    garnish(layers, leaf),
  ];
  stack[1].scale.y = 1.45;
  const wedding = group(scene);
  const trays = group(scene);
  const feast = Array.from({ length: 6 }, (_, i) => {
    const b = bowl(m, foods[[0, 2, 4, 5, 6, 7][i]], false);
    trays.add(b.base);
    shadow(b.base, -0.03, 3.2);
    return b.base;
  });
  const spark = new T.PointLight(0xff711f, 0, 6);
  spark.position.set(0.42, -0.3, 1.31);
  scene.add(spark);
  let hall, station;
  function venue() {
    if (!hall) {
      hall = room(m, foods, texture);
      wedding.add(hall);
    }
    if (!station) {
      station = foodStation(m, foods);
      scene.add(station.aisle);
    }
  }

  const aisle = group(scene),
    petals = group(scene);
  if (tour) {
    add(aisle, new T.BoxGeometry(54, 0.28, 5), m.marble, -1);
    for (const side of [-1, 1]) {
      const strip = add(aisle, new T.BoxGeometry(54, 0.018, 0.032), m.led, -0.84);
      strip.position.z = side * 2.38;
    }
    const place = (o, i) =>
      o.position.set((Math.floor(i / 2) - 10) * 2.38, -0.83, (i % 2 ? 1 : -1) * 1.38);
    batch(aisle, new T.CylinderGeometry(0.8, 0.72, 0.07, 48), m.gold, 42, place);
    batch(
      aisle,
      new T.CylinderGeometry(0.71, 0.67, 0.085, 48),
      new T.MeshStandardMaterial({ color: 0xc8b395 }),
      42,
      place,
    );
    // Rolled linen, napkin rings and polished cutlery repeat along both sides.
    const linen = new T.MeshStandardMaterial({ color: 0x20334e, roughness: 0.89 });
    batch(aisle, new T.CylinderGeometry(0.123, 0.123, 1.05, 20), linen, 42, (o, i) => {
      place(o, i);
      o.position.y += 0.16;
      o.rotation.x = PI / 2;
    });
    batch(aisle, new T.TorusGeometry(0.129, 0.032, 8, 24), m.gold, 42, (o, i) => {
      place(o, i);
      o.position.y += 0.16;
    });
    batch(aisle, new T.BoxGeometry(0.051, 0.034, 0.84), m.gold, 84, (o, i) => {
      place(o, Math.floor(i / 2));
      o.position.x += i % 2 ? 0.84 : -0.84;
      o.position.y += 0.014;
    });
    batch(aisle, new T.CylinderGeometry(0.12, 0.14, 0.51, 20), m.trim, 42, (o, i) => {
      place(o, i);
      o.position.x += 0.95;
      o.position.y += 0.25;
    });
    batch(aisle, new T.SphereGeometry(0.048, 8, 6), m.led, 42, (o, i) => {
      place(o, i);
      o.position.x += 0.95;
      o.position.y += 0.59;
      o.scale.y = 2;
    });
    batch(aisle, new T.CylinderGeometry(0.4, 0.28, 0.32, 30), m.copper, 20, (o, i) =>
      o.position.set((i - 10) * 2.38, -0.69, 0),
    );
    foods.slice(0, 4).forEach((map, j) =>
      batch(
        aisle,
        new T.CircleGeometry(0.4, 28),
        new T.MeshStandardMaterial({ map }),
        5,
        (o, i) => {
          o.position.set((i * 4 + j - 10) * 2.38, -0.52, 0);
          o.rotation.x = -PI / 2;
        },
      ),
    );
    for (let i = 0; i < 12; i++) {
      const hoop = add(petals, new T.TorusGeometry(0.73, 0.012, 6, 54), m.led);
      hoop.rotation.x = PI / 2;
      hoop.position.set(2 * cos((i * PI) / 6), -0.765, 2 * sin((i * PI) / 6));
    }
  }
  const powder = group(scene);
  if (tour)
    for (const [i, color] of [0xff9418, 0xeb4218, 0xffda70].entries()) {
      const pos = [];
      for (let j = 0; j < 1800; j++) {
        const t = j * 0.006 + i * 2.1,
          r = 0.3 + t * 0.135 + Math.random() ** 3 * 0.83;
        pos.push(r * cos(t), r * sin(t), Math.random() * 2 - 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      powder.add(
        new T.Points(
          geo,
          new T.PointsMaterial({
            color,
            size: 0.045,
            transparent: true,
            opacity: 0.48,
            blending: T.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
    }
  const embers = group(scene);
  if (tour) {
    batch(
      embers,
      new T.SphereGeometry(0.028, 6, 4),
      new T.MeshBasicMaterial({
        color: 0xff923e,
        transparent: true,
        opacity: 0.56,
        blending: T.AdditiveBlending,
      }),
      180,
      (o, i, t) => {
        o.position.set(0.99 * cos(t), -0.92 + 0.06 * cos(t * 22), 0.99 * sin(t));
        o.scale.set(1, 2 + Math.abs(sin(t * 17)) * 5, 1);
        o.rotation.z = 0.21 * cos(t * 9);
      },
    );
  }
  const drape = group(scene);
  if (type === 'decor' || type === 'plan') {
    for (let i = 0; i < 3; i++) lightRing(drape, 2.65 + i * 0.43, 2.52 + i * 0.31, m.led, 0.028);
    batch(drape, new T.SphereGeometry(0.092, 8, 6), m.trim, 420, (o, i, t) =>
      o.position.set(4.3 * cos(t * 21), 2.9 - (i % 21) * 0.092, 4.3 * sin(t * 21)),
    );
  }
  let yaw = 0,
    lift = 0,
    selection = -1,
    variation = 0,
    magnify = 0,
    featured = 1;
  let settled = false;
  return (params, p, time, dt, x, y, staticFrame) => {
    const explorer = type === 'explorer',
      plan = type === 'plan',
      decor = type === 'decor';
    const ritual = params.ritual;
    const stage = ritual ? (params.manual ?? p) : 0;
    if (plan || decor) p = 6;
    const glide = smooth(p, 5, 5.57) * (1 - smooth(p, 5.57, 6.12));
    aisle.visible = tour && glide > 0.001;
    aisle.position.y = -3.4 * (1 - glide);
    petals.visible = tour && p > 4.4 && p < 5.5;
    petals.rotation.y = p * 1.4;
    petals.scale.setScalar(Math.max(0.001, smooth(p, 4.4, 5) * (1 - smooth(p, 5, 5.5))));
    powder.visible = p > 1.32 && p < 2.95;
    powder.rotation.z = p * 2.6;
    powder.scale.setScalar(0.02 + smooth(p, 1.32, 2.3) * 2.2);
    powder.children.forEach(
      (o) => (o.material.opacity = 0.57 * smooth(p, 1.32, 1.9) * (1 - smooth(p, 2.1, 2.85))),
    );
    embers.visible = tour && p > 2.6 && p < 4;
    embers.rotation.y = time * 0.84;
    embers.scale.setScalar(0.001 + smooth(p, 2.6, 3) * (1 - smooth(p, 3.38, 4)));
    embers.position.y = -1 + embers.scale.x;
    drape.visible = !!(ritual || plan);
    drape.rotation.y = stage * 0.4;
    drape.position.y = ritual ? -0.72 + 0.8 * cos(stage * PI) : 0.2;
    drape.scale.x = 1 + 0.14 * sin(stage * PI);

    if (explorer) p = 5;
    if (p > 5.05) venue();
    const smoothK = staticFrame ? 1 : 1 - Math.exp(-dt * 8);
    const focus = params.focus ?? -1;
    const selected = focus >= 0;
    variation = mix(variation, params.position || 0, smoothK);
    const travel = (params.position || 0) - variation;
    if (selection !== focus && selected) selection = focus;
    if (p < 0.5 && selected) featured = [1, 0, 3][focus] ?? 1;
    magnify = mix(magnify, p < 0.5 && selected ? 1 : 0, smoothK);
    lift = mix(lift, p > 6.5 && selected ? 1 : 0, smoothK);
    const gather = smooth(p, 1.95, 3.13),
      layersUp = smooth(p, 3.12, 3.94) * (1 - smooth(p, 4.02, 4.89)),
      overhead = smooth(p, 4.1, 5) * (1 - smooth(p, 5, 5.95));
    const serve = smooth(p, 5.93, 7),
      ballroom = smooth(p, 5.25, 6);
    const venueOrbit = ritual
      ? 0.23 * sin(stage * PI * 0.7)
      : decor
        ? params.angle || 0
        : plan
          ? 0.32 * sin((params.angle || 0) * 2)
          : 0;
    yaw = mix(yaw, venueOrbit, smoothK);
    const r =
      10 -
      5.6 * smooth(p, 0.06, 1.5) +
      1.6 * gather +
      layersUp * 1.9 +
      overhead * 4.8 +
      ballroom * 10.5 -
      serve * (6.65 + lift * 2.46);
    const d =
      (ritual
        ? 12.6 + 1.2 * cos(stage * PI)
        : tour
          ? r +
            (3.6 - 4.35 * (1 - smooth(camera.aspect, 0.5, 1))) * (1 - smooth(p, 0, 1)) +
            3 * smooth(p, 2.4, 3) * (1 - smooth(p, 5, 5.5)) -
            glide * 6
          : explorer
            ? 8.9
            : plan
              ? 15.6
              : decor
                ? 10.7
                : r) / Math.min(1, camera.aspect);
    const tilt = ritual
      ? 0.19
      : explorer
        ? 0.45
        : decor
          ? 0.42
          : plan
            ? 0.22
            : 0.264 +
              0.08 * gather +
              overhead * 1.07 -
              0.12 * ballroom +
              0.012 * serve +
              lift * 0.206;
    const a =
      0.043 * x +
      0.44 * sin(p * PI * 0.78) * sin((Math.min(p, 6) * PI) / 6) +
      0.35 * layersUp +
      0.16 * travel +
      glide * 1.3 +
      lift * 0.12 +
      (plan || decor ? yaw : 0);
    const centerX = (selection - 1) * lift * 1.91 + glide * (p - 5.53) * 25;
    if (tour) {
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[9] = 0.19 + 0.045 * (1 - smooth(p, 0, 0.6)) - 0.13 * glide;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }

    camera.position.set(
      centerX + d * cos(tilt) * sin(a),
      d * sin(tilt) + y * 0.15,
      d * cos(tilt) * cos(a),
    );
    camera.lookAt(centerX, 0.92 * ballroom - 1.04 * serve + 0.28 * layersUp, 0);
    ambient.material.uniforms.time.value = time;
    ambient.rotation.z = p * 0.21;
    ambient.visible = tour;
    hero.visible = p < 0.71;
    ledHalo.rotation.x = 0.51;
    ledHalo.position.y = -0.27;
    ledHalo.scale.z = 0.55;

    ledHalo.scale.setScalar(1.23 + smooth(p, 0, 0.7) * 1.8 + magnify * 0.085);
    ledHalo.rotation.y = 0.04 * sin(time * 0.54);
    const landing = 1 - smooth(p, 0.04, 0.49);
    const meal = smooth(p, 2.42, 3) * (1 - smooth(p, 5.2, 6.08));
    const palSize = landing + meal;
    base.visible = palSize > 0.01;
    base.scale.setScalar(Math.max(0.001, palSize * (explorer ? 0.98 : 1)));
    base.position.y = -1.03 - (1 - palSize) * 1.5 + 0.23 * overhead;
    ingredients.forEach((o, i) => {
      const u = i * 2.39996 + time * 0.028;
      const depth = i % 4;
      const path = smooth(p, 0, 1);
      const vanish = smooth(p, 2.25 + depth * 0.09, 2.94 + depth * 0.07);
      const dist = (1.14 + (i % 5) * 0.29 + 0.57 * sin(p * 3 + i)) * (1 - vanish);
      const big = i === 2 ? 1 - smooth(p, 1.03, 1.66) : 0;
      const a = u + p * 1.06;
      const lift = sin(vanish * PI);
      const before = i < 7;
      const angle = [0.48, 2.47, 1.93, 0.94, 2.89, 0.14, 1.21][i] || 0;
      o.visible = tour && p < 3.16 && (path > 0 || before);
      if (!o.visible) return;
      o.position.set(
        mix(2.74 * cos(angle), cos(a) * dist * (1 - big), path),
        mix(
          0.08 + 2.12 * sin(angle) + 0.09 * sin(time + i),
          sin(a) * dist * (1 - big) + lift * 0.55 - 0.25 * vanish,
          path,
        ),
        mix(
          0.4 * sin(u) + 0.25,
          (((i % 7) - 3) * 0.77 + (p - 1) * 2.95) * (1 - big) * (1 - vanish) + big * 1.72,
          path,
        ),
      );
      o.rotation.set(i + time * 0.11 + p, i * 0.735 - p * 0.72, i * 1.07 + p * 1.67 + time * 0.123);
      o.scale.setScalar(
        Math.max(0.001, mix(before ? 0.42 : 0, 0.84 + big * 1.85, path) * (1 - vanish)),
      );
    });
    orbit.visible = tour && p > 0.4 && p < 3.13;
    if (orbit.visible) {
      orbit.rotation.z = time * 0.06 + p * 1.45;
      orbit.scale.setScalar((0.4 + smooth(p, 0.49, 2.24)) * (1 - gather));
      orbit.position.z = (p - 1.5) * 2.05 * (1 - gather);
      orbit.position.y = -0.38 * gather;
    }
    const cooked = smooth(p, 2.25, 3) * (1 - smooth(p, 5, 5.98));
    const factor = explorer ? 0.04 : magnify * 1.34 + cooked * (1.32 - overhead * 0.68);
    cooking.base.visible = factor > 0.05;
    cooking.lid.visible = false;
    cooking.base.scale.setScalar(factor);
    cooking.base.position.y = explorer
      ? -2
      : -0.97 + 0.22 * overhead - 0.64 * layersUp + magnify * 0.16;
    cooking.base.rotation.y = p * 0.56 + magnify * 0.48;
    cooking.top.material.map = cooking.top.material.bumpMap = foods[p < 1 ? featured : 1];
    cooking.top.rotation.z = 0.06 * sin(time * 0.8) + p * 0.02;
    layers.visible = cooked > 0.02 && !explorer;
    layers.position.y = cooking.base.position.y + factor * 0.81;
    layers.scale.setScalar(factor);
    stack.forEach((l, i) => {
      l.position.y = i * 0.021 + layersUp * (0.43 + i * 0.53);
      l.rotation.y = p * 0.54 + i * layersUp;
    });
    spark.intensity = 4 * cooked * (1 - overhead) * (0.84 + 0.16 * sin(time * 7));
    vapor.visible = cooked > 0.05 || lift > 0.045 || magnify > 0.02;
    vapor.material.uniforms.time.value = time;
    vapor.material.uniforms.strength.value = lift || 0.92 * (cooked * (1 - overhead) + magnify);
    vapor.position.set(centerX, 1.14, -0.3);
    vapor.quaternion.copy(camera.quaternion);
    trays.visible = p > 4.06 && p < 6;
    trays.position.y = -0.78;
    const slots = explorer ? Math.min(params.total, 6) : 6;
    const origin = explorer ? Math.round(variation) : 0;
    trays.rotation.y = explorer ? (-variation * circle) / slots : p * 1.45;
    feast.forEach((mesh, i) => {
      if (!trays.visible) return;
      const th = (i * circle) / slots;
      const k = smooth(p, 4.07 + i * 0.08, 4.56 + i * 0.08) * (1 - smooth(p, 5.05, 5.48));
      const dist = 1.84 + (1 - k) * (p > 5 ? -1.7 : 2.34);
      const front = explorer ? Math.pow((cos(th + trays.rotation.y) + 1) * 0.5, 6) : 0;
      mesh.scale.setScalar((0.76 + front * 0.22) * k);
      mesh.position.set(
        dist * sin(th),
        (1 - k) * 1.24 + front * 0.19,
        dist * cos(th) + front * 0.18,
      );
      mesh.userData.pick = i;
      if (explorer) {
        const top = mesh.children[5];
        const delta = (((i - origin) % slots) + slots) % slots;
        const offset = delta > slots / 2 ? delta - slots : delta;
        mesh.userData.pick = offset;
        const id =
          params.textures[(((origin + offset) % params.total) + params.total) % params.total];
        top.visible = id != null;
        mesh.children[0].material = id == null ? m.trim : m.copper;
        top.material.map = top.material.bumpMap = foods[id ?? 0];
        mesh.visible = i < params.total;
      }
    });
    if (hall) {
      wedding.visible = p > 5.05;
      wedding.position.y = (1 - ballroom) * -3.45 - glide * 2;
      wedding.rotation.y = sin(ballroom * PI) * 0.3;
      wedding.scale.setScalar(Math.max(0.001, ballroom));
      station.aisle.visible = p > 5.97 || plan;
      station.aisle.position.set(-Math.tanh(travel) * 2.4, -3.8 * (1 - serve), 1.38);
      const stationView = (params.station || 0) % 3;
      if (tour) {
        m.jali.color.setHex([0x63aa91, 0xab4358, 0xffedd4][stationView]);
        m.marble.color.setHex([0xbce3da, 0xffbba4, 0xffffff][stationView]);
      }
      const finish = [m.marble, m.trim, m.jali][stationView];
      station.aisle.children[0].children[0].material = finish;
      hall.children.forEach((child) => {
        if (child.name === 'banquet') child.rotation.y = variation * 0.26 + stage * 0.55;
        if (child.name === 'chandelier') {
          child.visible = glide < 0.32;
          child.rotation.y = 0.4 * variation + p * 0.45;
          child.position.y = 3.9 + glide * 24 - (stationView === 2 ? 0.85 : 0.26) * serve;
        }
        if (child.name === 'facade')
          child.position.z = -4.55 + serve * (stationView === 1 ? 1.3 : 0);
        if (child.name === 'screen') {
          child.visible = !decor;
          child.material.color
            .setHex([0x88ac94, 0xac6758, 0xe2acbe][stationView])
            .multiplyScalar(1 - lift * 0.55);
        }
      });
      if (plan || (decor && !ritual)) {
        station.aisle.visible = !!(params.live || params.dessert);
        station.aisle.position.y = -0.2;
        if (decor) {
          station.aisle.visible = true;
          station.aisle.position.z = 0;
        }
        station.aisle.rotation.y = yaw;
        hall.children.forEach((child) => {
          if (child.name === 'facade') child.visible = !params.corporate && !decor;
          if (decor && child.name === 'chandelier') child.visible = false;
          if (child.name === 'chandelier') child.scale.y = params.corporate ? 0.24 : 1;
        });
      }
      if (ritual) {
        station.aisle.visible = true;
        station.aisle.position.set(sin(stage * PI) * 1.2, -0.4 + 0.36 * cos(stage * PI), 0.2);
        const shades = [0xffcf74, 0x509d73, 0x746ed0, 0xab3346, 0xffedad].map(
          (c) => new T.Color(c),
        );
        const j = Math.min(3, Math.floor(stage));
        m.jali.color.copy(shades[j]).lerp(shades[j + 1], stage - j);
        m.marble.color.copy(m.jali.color);
        m.trim.color.copy(m.jali.color);
        m.led.color.copy(m.jali.color);
        hall.children.forEach((o) => {
          if (o.name === 'screen') o.visible = false;
          if (o.name === 'facade') o.position.z += sin(stage * PI) * 1.4;
          if (o.name === 'chandelier') o.scale.y = 0.65 + 0.42 * cos(stage * PI);
        });
      }
      station.pots.forEach(({ base, lid, top }, i) => {
        const level = i === selection ? lift : 0;
        const f = decor ? (i + params.course) % 8 : params.dessert ? 3 : params.textures?.[i];
        lid.visible = !params.dessert && (!decor || i === params.course % 3);
        base.visible = !tour || i < (params.textures?.length || 3);
        top.visible = f !== null;
        top.material.map = top.material.bumpMap = foods[f ?? i];
        base.rotation.y = (i - 1) * 0.447 + level * 0.47;
        base.position.z = cos((i - 1) * 0.447) * 5 - 6 + level * 0.85;
        base.position.y = -0.42 + level * 0.34;
        lid.position.set(level * 0.52, 1.44 * level, -0.64 * level);
        lid.rotation.z = -level * 0.67;
        lid.rotation.y = level * 0.41;
      });
      if (lift) {
        spark.position.set(centerX, 1, 2.6);
        spark.intensity = lift * 2.3;
      } else spark.position.set(0.42, -0.3, 1.31);
      m.led.color.set(
        params.color || ['#fff1c7', '#ffc073', '#ffe3eb'][params.station % 3] || '#ffdeb2',
      );
    }
    settled =
      Math.abs(travel) +
        Math.abs(yaw - venueOrbit) +
        Math.abs(lift - (p > 6.5 && selected ? 1 : 0)) +
        Math.abs(magnify - (p < 0.5 && selected ? 1 : 0)) <
      0.002;
    return !settled;
  };
}
// A hinged leather board, gilded page block and a tessellated leaf. Integrate
// each strip's local bend angle to keep its arc length constant during a turn.
function binding({ scene, camera, m }) {
  const book = group(scene);
  const w = 2.44,
    h = 3.17;
  const back = add(book, new T.BoxGeometry(w + 0.08, h + 0.07, 0.074), m.leather);
  back.position.z = -0.17;
  const block = add(book, new T.BoxGeometry(w, h, 0.19), m.paper);
  block.position.z = -0.03;
  for (let i = 0; i < 6; i++) {
    const edge = add(book, new T.BoxGeometry(w + 0.007, h + 0.008, 0.006), m.gold);
    edge.position.z = -0.12 + i * 0.034;
  }
  const spine = add(book, new T.CylinderGeometry(0.155, 0.155, h + 0.07, 28), m.leather);
  spine.position.x = -w * 0.5;
  const hinge = group(book, -w * 0.5, 0, 0.1);
  const cover = add(hinge, new T.BoxGeometry(w + 0.07, h + 0.07, 0.069), m.leather);
  cover.position.x = w * 0.5;
  for (const offset of [0.105, 0.14]) {
    for (const s of [-1, 1]) {
      const vert = add(hinge, new T.BoxGeometry(0.009, h - 2 * offset, 0.008), m.gold);
      vert.position.set(w / 2 + s * (w / 2 - offset), 0, 0.04);
      const hor = add(hinge, new T.BoxGeometry(w - 2 * offset, 0.009, 0.008), m.gold);
      hor.position.set(w / 2, s * (h / 2 - offset), 0.04);
    }
  }
  const disc = add(hinge, new T.TorusGeometry(0.49, 0.009, 8, 72), m.gold);
  disc.position.set(w * 0.5, 0.24, 0.05);
  const seg = 48;
  const sheet = new T.PlaneGeometry(w, h, seg, 8);
  const page = add(
    book,
    sheet,
    new T.MeshStandardMaterial({ color: 0xffedd3, roughness: 0.97, side: T.DoubleSide }),
  );
  page.position.set(-w * 0.5, 0, 0.1);
  const coords = sheet.attributes.position;
  let t = 0,
    number = -1,
    turn = 1,
    forward = true;
  return (params, p, time, dt, x, y, still) => {
    if (params.page !== number) {
      forward = params.page > number;
      turn = number >= 0 && params.page >= 0 ? 0 : 1;
      number = params.page;
    }
    const k = still ? 1 : 1 - Math.exp(-dt * 7);
    const open = number === -1 ? 0 : 1;
    t = mix(t, open, k);
    turn = still ? 1 : Math.min(1, turn + dt * 1.48);
    page.visible = turn < 1;
    const phase = forward ? turn : 1 - turn;
    if (page.visible) {
      let px = 0,
        pz = 0;
      for (let c = 0; c <= seg; c++) {
        const a = PI * smooth(phase, 0, 1) + sin(PI * phase) * (c / seg - 0.5) * 1.38;
        if (c) {
          px += (w / seg) * cos(a);
          pz += (w / seg) * sin(a);
        }
        for (let row = 0; row <= 8; row++) {
          const idx = row * (seg + 1) + c;
          coords.setX(idx, px);
          coords.setZ(idx, pz);
        }
      }
      coords.needsUpdate = true;
      sheet.computeVertexNormals();
    }
    // The front board finishes edge-on, clear of the editorial copy.
    hinge.rotation.y = -4.52 * t;
    book.rotation.set(-0.09 + 0.07 * y, -0.16 + 0.07 * x, 0.018, 'YXZ');
    book.position.x = t * 0.06;
    camera.position.set(0, 0, 5.78);
    camera.lookAt(0, 0, 0);
    return turn < 1 || Math.abs(t - open) > 0.001;
  };
}

// A rotating exhibition of framed studies. The DOM list remains the source
// for captions, full-size viewing, filters, and visitor-uploaded photography.
const studies = ['story2', 'mood0', 'story1', 'mood1', 'mood2', 'mood3', 'story3'];
function salon({ scene, camera, m, texture }) {
  const ring = group(scene);
  for (const y of [-1.81, 1.81]) {
    rim(ring, 4.96, y, 0.022, m.gold);
    lightRing(ring, 4.92, y, m.led, 0.015);
  }
  const step = circle / studies.length;
  const frames = studies.map((file, i) => {
    const pivot = group(ring);
    pivot.rotation.y = step * i;
    const frame = group(pivot, 0, 0, 4.45);
    const mount = add(frame, new T.BoxGeometry(3.22, 3.22, 0.12), m.gold);
    mount.position.z = -0.068;
    const map = texture(file);
    const art = add(frame, new T.PlaneGeometry(3.16, 3.16), new T.MeshBasicMaterial({ map }));
    art.userData.pick = i;
    return art;
  });
  let position = 0;
  return (params, p, time, dt, x, y, still) => {
    position = !params.manual
      ? p
      : mix(position, params.position, still ? 1 : 1 - Math.exp(-8 * dt));
    ring.rotation.y = -step * position;
    frames.forEach((f, i) => f.material.color.setScalar(0.64 + 0.36 * cos((i - position) * step)));
    camera.position.set(0.38 * x, 0.25 * y, 4.45 + 5.7 / Math.min(camera.aspect, 1));
    camera.lookAt(0, 0, 4.45);
    return params.manual && Math.abs(position - params.position) > 0.001;
  };
}
function seal({ scene, camera, m }) {
  const coin = group(scene);
  const disc = add(coin, new T.CylinderGeometry(1.23, 1.23, 0.19, 64), m.gold);
  disc.rotation.x = PI / 2;
  const enamel = new T.MeshStandardMaterial({ color: 0x430c17, metalness: 0.16, roughness: 0.39 });
  add(coin, new T.CircleGeometry(1.18, 76), enamel).position.z = 0.096;
  for (const r of [1.19, 1.1, 1.04]) {
    const thread = add(coin, new T.TorusGeometry(r, 0.016, 6, 76), m.gold);
    thread.position.z = 0.11;
  }
  batch(coin, new T.OctahedronGeometry(0.08), m.gold, 24, (n, i, t) => {
    n.position.set(1.31 * cos(t), 1.31 * sin(t), 0.01);
    n.rotation.z = t;
    n.scale.x = 1.89;
  });
  batch(coin, new T.OctahedronGeometry(0.032), m.led, 24, (n, i, t) =>
    n.position.set(1.16 * cos(t), 1.16 * sin(t), 0.117),
  );
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 384;
  const ctx = stamp.getContext('2d');
  ctx.font = '600 220px Georgia,serif';
  ctx.fillStyle = '#fff5d4';
  ctx.textAlign = 'center';
  ctx.fillText('AC', 192, 268);
  const map = new T.CanvasTexture(stamp);
  const letter = add(
    coin,
    new T.PlaneGeometry(1.86, 1.86),
    new T.MeshStandardMaterial({
      map,
      bumpMap: map,
      bumpScale: 0.15,
      metalness: 0.54,
      roughness: 0.24,
      transparent: true,
      alphaTest: 0.2,
    }),
  );
  letter.position.z = 0.135;
  m.monogram = map;
  let rotation = -1.14;
  return (params, p, time, dt, x, y, still) => {
    rotation = mix(rotation, x * 0.47, still ? 1 : 1 - Math.exp(-dt * 5));
    coin.rotation.set(-y * 0.34, rotation, 0);
    camera.position.set(0, 0, 4.5);
    camera.lookAt(0, 0, 0);
    return Math.abs(rotation - x * 0.47) > 0.002;
  };
}

export function makeView(type, canvas, context, request, ready) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.05, 80);
  const loader = new T.TextureLoader(),
    assets = new Map();
  let pending = 0,
    stopped = false,
    started = false;
  function loaded() {
    if (!stopped) {
      pending--;
      request();
    }
  }
  function texture(url) {
    if (assets.has(url)) return assets.get(url);
    pending++;
    const tex = loader.load('/art/' + url + '.webp', loaded, undefined, loaded);
    tex.colorSpace = T.SRGBColorSpace;
    assets.set(url, tex);
    return tex;
  }
  const env = texture('palace-sm');
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 1.52;
  const led = new T.MeshBasicMaterial({ color: 0xffe7ae });
  const m = {
    gold: new T.MeshStandardMaterial({ color: 0xffd88b, metalness: 0.85, roughness: 0.22 }),
    led,
  };
  const light = new T.HemisphereLight(0xfff3df, 0x9c6445, 1.18);
  scene.add(light);
  const key = new T.DirectionalLight(0xffedce, 2.15);
  key.position.set(4, 7, 4);
  scene.add(key);
  const edge = new T.DirectionalLight(0xffb672, 2.95);
  edge.position.set(-4, 3, -3);
  scene.add(edge);
  let foods;
  if (type === 'book') {
    const map = texture('mat3');
    m.leather = new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.05, roughness: 0.66 });
    m.paper = new T.MeshBasicMaterial({ color: 0xfff4de, side: T.DoubleSide });
  } else if (type !== 'salon' && type !== 'seal') {
    const bumps = hammer();
    assets.set('bumps', bumps);
    const mar = texture('mat0'),
      trim = texture('mat1'),
      jali = texture('mat2');
    jali.wrapS = jali.wrapT = T.RepeatWrapping;
    trim.wrapS = T.RepeatWrapping;
    trim.repeat.x = 6;
    const metal = (map, color, roughness, bumpMap = map) =>
      new T.MeshStandardMaterial({
        map,
        color,
        roughness,
        bumpMap,
        bumpScale: 0.028,
        metalness: 0.64,
        side: T.DoubleSide,
      });
    m.trim = metal(trim, 0xf6c490, 0.44);
    m.copper = metal(texture('surface2'), 0xfdbf90, 0.41, bumps);
    m.brass = metal(trim, 0xffe5b3, 0.32);
    m.marble = new T.MeshStandardMaterial({
      map: mar,
      metalness: 0.17,
      roughness: 0.25,
      envMapIntensity: 0.36,
      side: T.DoubleSide,
    });
    m.jali = metal(jali, 0xb68f62, 0.53);
    foods = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => texture('food' + i));
  }
  const update = ({ book: binding, salon, seal }[type] || feastScene)({
    scene,
    camera,
    m,
    foods,
    texture,
    type,
  });
  const ray = new T.Raycaster();
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    request,
    point(a, b) {
      tx = a;
      ty = b;
      request();
    },
    pick(a, b) {
      ray.setFromCamera({ x: a, y: b }, camera);
      for (const hit of ray.intersectObjects(scene.children, true)) {
        let o = hit.object,
          id;
        while (o && o.visible) {
          id = o.userData.pick ?? id;
          o = o.parent;
        }
        if (!o && id != null) return id;
      }
    },
    draw(params, state, time, dt, ratio) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return false;
      const scale = Math.min(1.55, window.devicePixelRatio, 1080 / Math.max(w, h)) * ratio;
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const k = 1 - Math.exp(-dt * 8);
      x = mix(x, tx, k);
      y = mix(y, ty, k);
      key.position.x = 4 + x * 3;
      const p = params.fixed ?? state?.p ?? 0;
      const more = update(params, p, still ? 0 : time, dt, x, y, still);
      if (pending > 0 && !started) return false;
      renderer.render(scene, camera);
      if (!started) {
        started = true;
        ready();
      }
      return (
        more ||
        Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ||
        (!still && type === 'tour' && ratio > 0.78 && p < 5.1)
      );
    },
    dispose() {
      stopped = true;
      const resources = new Set([...assets.values(), ...Object.values(m)]);
      scene.traverse((node) => {
        if (node.geometry) resources.add(node.geometry);
        if (node.material) resources.add(node.material);
        if (node.isInstancedMesh) resources.add(node);
      });
      resources.forEach((r) => r.dispose());
      renderer.dispose();
    },
  };
}
