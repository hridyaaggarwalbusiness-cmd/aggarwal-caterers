import * as T from 'three';

const PI = Math.PI;

// All measurements are relative to the radius of the serving bowl.
function add(parent, geometry, material, y = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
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
  const base = new T.Group(),
    lid = new T.Group();
  base.add(lid);
  materials.model.traverse((node) => {
    if (!node.isMesh) return;
    const cover = /^(Cover|Finial)/.test(node.name);
    if (cover && !covered) return;
    const part = node.clone();
    part.material = /^(Body|Cover$)/.test(node.name)
      ? materials.copper
      : /Band|Collar/.test(node.name)
        ? materials.trim
        : materials.gold;
    (cover ? lid : base).add(part);
  });
  // Shallow displacement keeps the food surface uneven at grazing angles.
  const surface = new T.RingGeometry(0.0001, 0.91, 48, 12);
  const points = surface.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i);
    const mound = 1 - (x * x + y * y) / (0.91 * 0.91);
    points.setZ(
      i,
      (covered ? 0.074 : 0.12) * mound + 0.014 * mound * Math.sin(31 * x) * Math.cos(21 * y),
    );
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
  base.userData.surface = top;
  return { base, lid, top };
}
function spices(scene, texture) {
  return Array.from({ length: 21 }, (_, i) => {
    const spice = new T.Sprite(
      new T.SpriteMaterial({
        map: texture('layer' + (i % 2)),
        depthWrite: false,
        transparent: true,
      }),
    );
    scene.add(spice);
    return spice;
  });
}
export { add, rim, shadow, bowl, spices, hammer };
