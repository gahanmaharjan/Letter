import * as THREE from 'three';

export interface RosePalette {
  baseHex: string;
  midHex: string;
  tipHex: string;
  sheenHex: string;
  emissiveHex: string;
}

const ROSE_PALETTES: RosePalette[] = [
  // Deep velvet crimson (classic red rose)
  {
    baseHex: '#35030d',
    midHex: '#8d0e27',
    tipHex: '#cc2242',
    sheenHex: '#ff8da3',
    emissiveHex: '#180105',
  },
  // Rich romantic ruby red
  {
    baseHex: '#430512',
    midHex: '#a51430',
    tipHex: '#df3858',
    sheenHex: '#ffa8ba',
    emissiveHex: '#1b0207',
  },
  // Soft garden blush pink
  {
    baseHex: '#7d2a42',
    midHex: '#d96c89',
    tipHex: '#f8c4d2',
    sheenHex: '#ffe9f0',
    emissiveHex: '#1a080e',
  },
  // Warm champagne cream ivory
  {
    baseHex: '#a8896f',
    midHex: '#ebd6c3',
    tipHex: '#fff8f0',
    sheenHex: '#fffdf7',
    emissiveHex: '#160f09',
  },
];

function seededRand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates a delicate matte florist cotton-linen canvas texture.
 */
function createWrapPaperTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      ctx.fillStyle =
        y % 6 === 0 ? 'rgba(138, 114, 86, 0.04)' : 'rgba(255, 253, 248, 0.07)';
      ctx.fillRect(0, y, size, 1);
    }
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle =
        x % 8 === 0 ? 'rgba(132, 108, 82, 0.035)' : 'rgba(255, 253, 248, 0.05)';
      ctx.fillRect(x, 0, 1, size);
    }
    const rand = seededRand(4419);
    for (let i = 0; i < 420; i += 1) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(176, 152, 124, 0.06)' : 'rgba(255, 255, 255, 0.09)';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Builds a properly cupped 3D rose petal facing +Z (toward rose center).
 * Because the petal sits at z = -radius facing +Z:
 *   - Belly curves OUTWARD (-Z), side edges hug INWARD (+Z) around the bud.
 *   - Upper lip peels gently OUTWARD (-Z) like a velvety garden rose.
 */
function createRosePetalGeometry(
  halfWidth: number,
  height: number,
  cupDepth: number,
  lipCurlOut: number,
  palette: RosePalette,
  seed: number,
): THREE.BufferGeometry {
  const uSegs = 14;
  const vSegs = 14;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(palette.baseHex);
  const cMid = new THREE.Color(palette.midHex);
  const cTip = new THREE.Color(palette.tipHex);
  const tmpColor = new THREE.Color();
  const phase = (seed % 19) * 0.53;

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs; // 0 = base attached at calyx, 1 = outer rim
    // Smooth plump rounded rose-petal silhouette (narrow claw base, broad pillowy rim)
    const widthProfile =
      Math.pow(Math.sin(Math.min(1, v * 0.94 + 0.06) * Math.PI * 0.9), 0.65) *
      (0.28 + 0.88 * Math.pow(v, 0.36));

    // Velvet color shading: rich deep wine at base -> luminous rose at rim
    if (v < 0.42) {
      tmpColor.lerpColors(cBase, cMid, v / 0.42);
    } else {
      tmpColor.lerpColors(cMid, cTip, Math.pow((v - 0.42) / 0.58, 0.78));
    }

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const u = iu / uSegs;
      const su = u * 2 - 1; // -1..1

      // Soft rounded upper shoulders with subtle heart dip at center top
      const roundedTop = Math.sqrt(Math.max(0.0, 1 - su * su * 0.28));
      const heartDip = Math.exp(-su * su * 9) * 0.018 * Math.pow(v, 3);
      const x = su * widthProfile * halfWidth;
      const y = v * height * (0.88 + 0.12 * roundedTop) - heartDip;

      // TRUE CUPPING: center belly pushes OUTWARD (-Z), edges curve INWARD (+Z)
      const verticalBelly = Math.sin(v * Math.PI * 0.95);
      const cup = -(1 - su * su) * cupDepth * verticalBelly;

      // Reflexed velvety top lip curling gracefully OUTWARD (-Z)
      const lipT = Math.max(0, (v - 0.5) / 0.5);
      const lipOut =
        -Math.pow(lipT, 1.95) * lipCurlOut * (0.58 + 0.42 * (1 - su * su));

      // Delicate upper-corner roll (iconic hybrid tea rose point!)
      const cornerRoll =
        -Math.pow(Math.abs(su), 2.1) * Math.pow(lipT, 1.35) * (lipCurlOut * 0.62);

      // Gentle organic wave along the rim so no two layers look stiff
      const ruffle =
        Math.sin(su * Math.PI * 1.6 + phase) * 0.011 * Math.pow(v, 2.2);

      const z = cup + lipOut + cornerRoll + ruffle;

      positions.push(x, y, z);
      uvs.push(u, v);

      // Subtle crevice darkening near base center for rich sculptural separation
      const ao = 0.76 + 0.24 * (0.58 * v + 0.42 * Math.abs(su));
      colors.push(tmpColor.r * ao, tmpColor.g * ao, tmpColor.b * ao);
    }
  }

  for (let iv = 0; iv < vSegs; iv += 1) {
    for (let iu = 0; iu < uSegs; iu += 1) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single graceful rose leaf blade with midrib fold and slight arch.
 */
function createRoseLeafGeometry(): THREE.BufferGeometry {
  const uSegs = 8;
  const vSegs = 12;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color('#19331e');
  const cMid = new THREE.Color('#274c2c');
  const cTip = new THREE.Color('#3e693c');
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs;
    const width = Math.sin(Math.pow(v, 0.76) * Math.PI) * 0.21;
    const serrate = v > 0.16 && v < 0.92 ? 0.012 * Math.sin(v * Math.PI * 10) : 0;

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const su = (iu / uSegs) * 2 - 1;
      const x = su * (width + Math.abs(su) * serrate);
      const y = v * 0.56;
      const crease = Math.abs(su) * 0.032 * Math.sin(v * Math.PI);
      const arch = -Math.pow(v, 1.75) * 0.16;
      const z = crease + arch;

      positions.push(x, y, z);

      tmp.lerpColors(cBase, cMid, v);
      if (Math.abs(su) > 0.66) tmp.lerp(cTip, 0.42);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  for (let iv = 0; iv < vSegs; iv += 1) {
    for (let iu = 0; iu < uSegs; iu += 1) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a flat ribbon strip along a 3D CatmullRomCurve3 so the satin bow
 * looks like real silky ribbon instead of a round tube.
 */
function createFlatRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  halfWidth: number,
  segments = 28,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(segments);
  const upHint = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const normal = new THREE.Vector3();

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    curve.getTangent(t, tangent);
    side.crossVectors(tangent, upHint);
    if (side.lengthSq() < 0.0001) {
      side.set(1, 0, 0);
    } else {
      side.normalize();
    }
    // Slight natural outward pinch near bow knot (ends) and wider fullness in middle
    const widthMod = 0.52 + 0.48 * Math.sin(t * Math.PI);
    const hw = halfWidth * widthMod;

    // Gentle soft cross-section curve across ribbon width
    normal.crossVectors(side, tangent).normalize();
    const p = points[i];
    positions.push(
      p.x - side.x * hw,
      p.y - side.y * hw,
      p.z - side.z * hw,
    );
    positions.push(
      p.x + normal.x * 0.012,
      p.y + normal.y * 0.012,
      p.z + normal.z * 0.012,
    );
    positions.push(
      p.x + side.x * hw,
      p.y + side.y * hw,
      p.z + side.z * hw,
    );

    uvs.push(0, t, 0.5, t, 1, t);
  }

  for (let i = 0; i < segments; i += 1) {
    const row = i * 3;
    const next = row + 3;
    // Left half strip
    indices.push(row, row + 1, next + 1);
    indices.push(row, next + 1, next);
    // Right half strip
    indices.push(row + 1, row + 2, next + 2);
    indices.push(row + 1, next + 2, next + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds one lush, high-craft blooming 3D garden rose head (34 tightly spiraled petals).
 */
function createRoseHead(
  palette: RosePalette,
  materialCache: Map<string, THREE.MeshPhysicalMaterial>,
  petalGeoSets: Map<string, THREE.BufferGeometry[]>,
  calyxGeo: THREE.LatheGeometry,
  calyxMat: THREE.MeshStandardMaterial,
  seed: number,
  bloomScale = 1,
): THREE.Group {
  const group = new THREE.Group();
  const rand = seededRand(seed);

  let mat = materialCache.get(palette.midHex);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.62,
      metalness: 0.0,
      sheen: 0.95,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(palette.sheenHex),
      emissive: new THREE.Color(palette.emissiveHex),
      emissiveIntensity: 0.65,
    });
    materialCache.set(palette.midHex, mat);
  }

  let geos = petalGeoSets.get(palette.midHex);
  if (!geos) {
    geos = [
      // Tight cupped inner swirl core
      createRosePetalGeometry(0.115, 0.22, 0.075, 0.025, palette, seed + 1),
      // Mid pillowy layer
      createRosePetalGeometry(0.175, 0.26, 0.088, 0.072, palette, seed + 2),
      // Lush flared outer guard petals
      createRosePetalGeometry(0.245, 0.30, 0.076, 0.125, palette, seed + 3),
    ];
    petalGeoSets.set(palette.midHex, geos);
  }

  const goldenAngle = 2.39996323;
  const totalPetals = 34;

  for (let i = 0; i < totalPetals; i += 1) {
    const t = i / (totalPetals - 1);
    const angle = i * goldenAngle + (rand() - 0.5) * 0.08;
    // Snug spiraling radius progression — NO hollow center gap!
    const radius = 0.01 + Math.pow(t, 1.2) * 0.145;
    const yOffset = (1 - t) * 0.07 - t * 0.022;

    const geoIdx = i < 9 ? 0 : i < 20 ? 1 : 2;
    const petalMesh = new THREE.Mesh(geos[geoIdx], mat);

    const holder = new THREE.Group();
    holder.rotation.y = angle;

    petalMesh.position.set(0, yOffset, -radius);
    // Negative X rotation tilts top edge outward (-Z); inner core stays tight & tall
    const openTilt = -0.10 - Math.pow(t, 1.18) * 1.14 + (rand() - 0.5) * 0.04;
    petalMesh.rotation.x = openTilt;
    petalMesh.rotation.z = (rand() - 0.5) * 0.06;

    const s = (0.86 + t * 0.38 + (rand() - 0.5) * 0.04) * bloomScale;
    petalMesh.scale.set(s, s * (1.02 - t * 0.06), s);
    petalMesh.castShadow = i > 18;
    petalMesh.receiveShadow = true;

    holder.add(petalMesh);
    group.add(holder);
  }

  // Smooth green calyx tucked cleanly right beneath the rose base
  const calyx = new THREE.Mesh(calyxGeo, calyxMat);
  calyx.position.y = -0.05;
  group.add(calyx);

  return group;
}

/**
 * Builds a clean, continuous tapered florist paper collar cone without jagged gaps.
 */
function createSeamlessCollarGeometry(
  topY: number,
  waistY: number,
  bottomY: number,
  topR: number,
  waistR: number,
  bottomR: number,
  scallopCount: number,
  scallopHeight: number,
  scallopDepth: number,
  arcStart = 0,
  arcSpan = Math.PI * 2,
): THREE.BufferGeometry {
  const uSegs = 48;
  const vSegs = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv += 1) {
    const v = iv / vSegs; // 0 bottom -> 1 top collar
    const waistV = (waistY - bottomY) / (topY - bottomY);

    let y: number;
    let r: number;
    if (v <= waistV) {
      const lt = (waistV - v) / waistV;
      y = waistY - lt * (waistY - bottomY);
      r = waistR + Math.pow(lt, 1.15) * (bottomR - waistR);
    } else {
      const ut = (v - waistV) / (1 - waistV);
      y = waistY + ut * (topY - waistY);
      r = waistR + Math.pow(ut, 1.06) * (topR - waistR);
    }

    const upperFactor = Math.max(0, (v - waistV) / (1 - waistV));

    for (let iu = 0; iu <= uSegs; iu += 1) {
      const u = iu / uSegs;
      const theta = arcStart + u * arcSpan;
      const wave =
        scallopCount > 0 ? Math.sin(u * Math.PI * 2 * scallopCount) : 0;
      const rr = r + wave * scallopDepth * Math.pow(upperFactor, 1.5);
      const yy = y + wave * scallopHeight * Math.pow(upperFactor, 1.8);

      positions.push(Math.sin(theta) * rr, yy, Math.cos(theta) * rr);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv += 1) {
    for (let iu = 0; iu < uSegs; iu += 1) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface DriftingPetalState {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  y: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  phase: number;
}

export interface RoseBouquetBundle {
  root: THREE.Group;
  driftingPetals: DriftingPetalState[];
  dustPoints: THREE.Points;
  dispose: () => void;
}

export function createRoseBouquet(): RoseBouquetBundle {
  const root = new THREE.Group();
  const rand = seededRand(20270519);

  const materialCache = new Map<string, THREE.MeshPhysicalMaterial>();
  const petalGeoSets = new Map<string, THREE.BufferGeometry[]>();
  const ownedGeometries: THREE.BufferGeometry[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const ownedTextures: THREE.Texture[] = [];

  const stemMat = new THREE.MeshStandardMaterial({
    color: '#2c502e',
    roughness: 0.62,
    metalness: 0.0,
  });
  const calyxMat = new THREE.MeshStandardMaterial({
    color: '#28492a',
    roughness: 0.56,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const leafMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.24,
    clearcoatRoughness: 0.5,
  });
  ownedMaterials.push(stemMat, calyxMat, leafMat);

  const calyxPoints = [
    new THREE.Vector2(0.032, -0.20),
    new THREE.Vector2(0.052, -0.12),
    new THREE.Vector2(0.105, -0.04),
    new THREE.Vector2(0.128, 0.02),
    new THREE.Vector2(0.055, 0.04),
  ];
  const calyxGeo = new THREE.LatheGeometry(calyxPoints, 12);
  const leafGeo = createRoseLeafGeometry();
  ownedGeometries.push(calyxGeo, leafGeo);

  const bouquetGroup = new THREE.Group();
  root.add(bouquetGroup);

  // Spherical dome geometry helper so every rose faces cleanly outward from the dome center
  const domeCenter = new THREE.Vector3(0, 0.56, 0);
  const domeRadius = 0.72;

  // Boutique 7-rose arrangement: 1 crimson hero crown + 6 gracefully spaced blooms
  const rosePlacements: Array<{
    phi: number; // polar angle from straight up (radians)
    theta: number; // azimuth around Y
    paletteIdx: number;
    scale: number;
  }> = [
    // Center crown classic deep crimson hero rose
    {phi: 0.0, theta: 0.0, paletteIdx: 0, scale: 1.24},

    // Surrounding ring of 6 roses alternating ruby, blush pink, and warm champagne ivory
    ...Array.from({length: 6}, (_, i) => ({
      phi: 0.68,
      theta: (i / 6) * Math.PI * 2 + 0.28,
      paletteIdx: [1, 2, 3, 0, 2, 1][i],
      scale: 1.08 + (i % 2) * 0.04,
    })),
  ];

  const tempPos = new THREE.Vector3();
  const tempNormal = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();

  rosePlacements.forEach((p, idx) => {
    // Compute exact point and outward normal on the florist dome
    tempNormal.set(
      Math.sin(p.phi) * Math.sin(p.theta),
      Math.cos(p.phi),
      Math.sin(p.phi) * Math.cos(p.theta),
    );
    tempPos.copy(domeCenter).addScaledVector(tempNormal, domeRadius);

    const palette = ROSE_PALETTES[p.paletteIdx % ROSE_PALETTES.length];
    const rose = createRoseHead(
      palette,
      materialCache,
      petalGeoSets,
      calyxGeo,
      calyxMat,
      200 + idx * 41,
      p.scale,
    );
    rose.position.copy(tempPos);
    quat.setFromUnitVectors(upVec, tempNormal);
    rose.quaternion.copy(quat);
    // Gentle organic spin around stem axis so spirals don't line up identically
    rose.rotateY(rand() * Math.PI * 2);
    bouquetGroup.add(rose);
  });

  // Compact 7-stem bundle cleanly enclosed inside the paper handle cone
  const stemCount = 7;
  for (let i = 0; i < stemCount; i += 1) {
    const angle = (i / stemCount) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const topSpread = i === 0 ? 0.04 : 0.22;
    const botSpread = i === 0 ? 0.02 : 0.075 + (i % 2) * 0.03;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.sin(angle) * topSpread, 0.58, Math.cos(angle) * topSpread),
      new THREE.Vector3(Math.sin(angle) * 0.07, -0.35, Math.cos(angle) * 0.07),
      new THREE.Vector3(Math.sin(angle) * botSpread, -1.46 - rand() * 0.08, Math.cos(angle) * botSpread),
    ]);
    const stemGeo = new THREE.TubeGeometry(curve, 10, 0.032, 6, false);
    ownedGeometries.push(stemGeo);
    const stem = new THREE.Mesh(stemGeo, stemMat);
    bouquetGroup.add(stem);
  }

  // Sculpted dark-green rose leaves tucked neatly around the 7-rose collar
  const leafCount = 12;
  for (let i = 0; i < leafCount; i += 1) {
    const angle = (i / leafCount) * Math.PI * 2 + 0.22;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const r = 0.58 + (i % 2) * 0.07;
    leaf.position.set(Math.sin(angle) * r, 0.78 + (i % 2) * 0.05, Math.cos(angle) * r);
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = angle;
    leaf.rotation.x = 1.04 + (rand() - 0.5) * 0.12;
    leaf.scale.setScalar(0.86 + rand() * 0.14);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    bouquetGroup.add(leaf);
  }

  // Delicate ivory baby's breath clusters tucked gracefully between the 7 roses
  const babyGeo = new THREE.IcosahedronGeometry(0.03, 1);
  const babyMat = new THREE.MeshStandardMaterial({
    color: '#fffaf0',
    roughness: 0.74,
    metalness: 0.0,
    emissive: '#3d3122',
    emissiveIntensity: 0.25,
  });
  ownedGeometries.push(babyGeo);
  ownedMaterials.push(babyMat);

  const babyCount = 52;
  const babyMesh = new THREE.InstancedMesh(babyGeo, babyMat, babyCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < babyCount; i += 1) {
    const phi = 0.28 + rand() * 0.58;
    const theta = rand() * Math.PI * 2;
    const r = domeRadius + 0.12 + (rand() - 0.5) * 0.04;
    dummy.position.set(
      Math.sin(phi) * Math.sin(theta) * r,
      domeCenter.y + Math.cos(phi) * r,
      Math.sin(phi) * Math.cos(theta) * r,
    );
    dummy.scale.setScalar(0.6 + rand() * 0.6);
    dummy.updateMatrix();
    babyMesh.setMatrixAt(i, dummy.matrix);
  }
  babyMesh.instanceMatrix.needsUpdate = true;
  babyMesh.computeBoundingSphere();
  bouquetGroup.add(babyMesh);

  // Seamless, snug florist wrapping paper collar hugging BELOW the 7-rose dome
  const paperTex = createWrapPaperTexture();
  ownedTextures.push(paperTex);

  const outerWrapMat = new THREE.MeshPhysicalMaterial({
    color: '#f2e8d7',
    map: paperTex,
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.32,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color('#fffaf0'),
    side: THREE.DoubleSide,
  });
  const blushTissueMat = new THREE.MeshStandardMaterial({
    color: '#f3d4dc',
    roughness: 0.90,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  ownedMaterials.push(outerWrapMat, blushTissueMat);

  // Soft blush inner tissue ruffle peeking delicately beneath the leaves
  const innerTissueGeo = createSeamlessCollarGeometry(
    0.84,
    -0.36,
    -0.94,
    0.96,
    0.27,
    0.39,
    9,
    0.042,
    0.036,
  );
  ownedGeometries.push(innerTissueGeo);
  const innerTissue = new THREE.Mesh(innerTissueGeo, blushTissueMat);
  innerTissue.receiveShadow = true;
  bouquetGroup.add(innerTissue);

  // Crisp continuous cream linen outer cone wrapping snugly below the roses
  const outerCollarGeo = createSeamlessCollarGeometry(
    0.76,
    -0.36,
    -1.20,
    1.0,
    0.29,
    0.43,
    6,
    0.044,
    0.032,
  );
  ownedGeometries.push(outerCollarGeo);
  const outerCollar = new THREE.Mesh(outerCollarGeo, outerWrapMat);
  outerCollar.castShadow = true;
  outerCollar.receiveShadow = true;
  bouquetGroup.add(outerCollar);

  // Graceful sculpted back parchment wings framing the 7 roses cleanly from behind
  const backWingGeo = createSeamlessCollarGeometry(
    1.28,
    -0.36,
    -1.16,
    1.18,
    0.305,
    0.44,
    2,
    0.075,
    0.038,
    Math.PI * 0.56,
    Math.PI * 0.88,
  );
  ownedGeometries.push(backWingGeo);
  const backWing = new THREE.Mesh(backWingGeo, outerWrapMat);
  backWing.castShadow = true;
  backWing.receiveShadow = true;
  bouquetGroup.add(backWing);

  // Champagne-gold flat satin ribbon wrap + flat sculpted double bow & cascading tails
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: '#e2c278',
    roughness: 0.28,
    metalness: 0.34,
    sheen: 0.96,
    sheenRoughness: 0.32,
    sheenColor: new THREE.Color('#fff5d9'),
    clearcoat: 0.32,
    clearcoatRoughness: 0.26,
    side: THREE.DoubleSide,
  });
  ownedMaterials.push(ribbonMat);

  const bandGeo = new THREE.CylinderGeometry(0.324, 0.334, 0.16, 40, 1, true);
  ownedGeometries.push(bandGeo);
  const band = new THREE.Mesh(bandGeo, ribbonMat);
  band.position.y = -0.36;
  bouquetGroup.add(band);

  // Center ribbon wrap knot
  const knotGeo = new THREE.SphereGeometry(0.084, 16, 12);
  knotGeo.scale(1.12, 0.92, 0.62);
  ownedGeometries.push(knotGeo);
  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.set(0, -0.36, 0.348);
  bouquetGroup.add(knot);

  // Wide silky flat bow loops
  const makeBowLoop = (dir: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.02, -0.36, 0.348),
      new THREE.Vector3(dir * 0.25, -0.20, 0.435),
      new THREE.Vector3(dir * 0.44, -0.30, 0.375),
      new THREE.Vector3(dir * 0.26, -0.49, 0.358),
      new THREE.Vector3(dir * 0.02, -0.36, 0.348),
    ]);
    const geo = createFlatRibbonGeometry(curve, 0.068, 24);
    ownedGeometries.push(geo);
    const mesh = new THREE.Mesh(geo, ribbonMat);
    mesh.castShadow = true;
    return mesh;
  };
  bouquetGroup.add(makeBowLoop(1));
  bouquetGroup.add(makeBowLoop(-1));

  // Two gracefully draped flat satin ribbon tails
  const makeRibbonTail = (dir: number, lengthMod: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.04, -0.38, 0.352),
      new THREE.Vector3(dir * 0.15, -0.68, 0.435),
      new THREE.Vector3(dir * 0.13, -1.02 * lengthMod, 0.495),
      new THREE.Vector3(dir * 0.24, -1.34 * lengthMod, 0.475),
    ]);
    const geo = createFlatRibbonGeometry(curve, 0.056, 20);
    ownedGeometries.push(geo);
    const mesh = new THREE.Mesh(geo, ribbonMat);
    mesh.castShadow = true;
    return mesh;
  };
  bouquetGroup.add(makeRibbonTail(1, 1.0));
  bouquetGroup.add(makeRibbonTail(-1, 0.9));

  // Floating ambient 3D rose petals tumbling gently around the bouquet
  const driftingPetals: DriftingPetalState[] = [];
  const driftPetalGeo = createRosePetalGeometry(
    0.15,
    0.20,
    0.055,
    0.05,
    ROSE_PALETTES[1],
    919,
  );
  ownedGeometries.push(driftPetalGeo);

  const driftMats = [ROSE_PALETTES[0], ROSE_PALETTES[1], ROSE_PALETTES[2]].map(
    (pal) => {
      const m = new THREE.MeshPhysicalMaterial({
        color: pal.tipHex,
        roughness: 0.56,
        metalness: 0.0,
        sheen: 0.85,
        sheenColor: new THREE.Color(pal.sheenHex),
        side: THREE.DoubleSide,
      });
      ownedMaterials.push(m);
      return m;
    },
  );

  for (let i = 0; i < 16; i += 1) {
    const mesh = new THREE.Mesh(driftPetalGeo, driftMats[i % driftMats.length]);
    const angle = (i / 16) * Math.PI * 2 + rand() * 0.25;
    const dist = 1.65 + rand() * 1.1;
    const y = -1.6 + rand() * 3.6;
    const bx = Math.sin(angle) * dist;
    const bz = Math.cos(angle) * dist;
    mesh.position.set(bx, y, bz);
    mesh.scale.setScalar(0.62 + rand() * 0.42);
    mesh.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    root.add(mesh);

    driftingPetals.push({
      mesh,
      baseX: bx,
      baseZ: bz,
      y,
      speedY: 0.14 + rand() * 0.14,
      swayAmp: 0.14 + rand() * 0.16,
      swaySpeed: 0.8 + rand() * 0.6,
      rotSpeedX: (rand() - 0.5) * 0.9,
      rotSpeedY: (rand() - 0.5) * 0.9,
      rotSpeedZ: (rand() - 0.5) * 0.7,
      phase: rand() * Math.PI * 2,
    });
  }

  // Subtle shimmering champagne stardust motes around the bouquet
  const dustCount = 90;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = 1.25 + rand() * 2.2;
    dustPositions[i * 3] = Math.sin(angle) * dist;
    dustPositions[i * 3 + 1] = -1.8 + rand() * 4.2;
    dustPositions[i * 3 + 2] = Math.cos(angle) * dist;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#f5d996',
    size: 0.044,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ownedGeometries.push(dustGeo);
  ownedMaterials.push(dustMat);
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  bouquetGroup.position.y = 0.08;

  const dispose = () => {
    ownedGeometries.forEach((g) => g.dispose());
    petalGeoSets.forEach((arr) => arr.forEach((g) => g.dispose()));
    ownedMaterials.forEach((m) => m.dispose());
    materialCache.forEach((m) => m.dispose());
    ownedTextures.forEach((t) => t.dispose());
  };

  return {root, driftingPetals, dustPoints, dispose};
}
