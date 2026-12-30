import * as THREE from 'three';

/**
 * Renders the user's EXACT uploaded PHONIXE logo bird (`/phonixe-bird.png`)
 * as a solid, thick, 3D-extruded metallic-gold emblem!
 *
 * Stacks 12 brushed antique-bronze extrusion slices between the crisp front &
 * back original gold logo faces so rotating 360° reveals real 3D thickness and
 * casts a pixel-accurate Phoenix silhouette shadow onto the studio floor.
 */
export function createPhoenix3D(maxAniso = 4) {
  const disposables = [];
  const track = (item) => {
    disposables.push(() => item.dispose());
    return item;
  };

  const group = new THREE.Group();
  const pivot = new THREE.Group();
  group.add(pivot);

  const loader = new THREE.TextureLoader();
  const logoTex = track(loader.load('/phonixe-bird.png'));
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.anisotropy = Math.min(8, maxAniso);

  // Aspect ratio matches exact cropped phonixe-bird.png (377 x 246 ≈ 1.5325:1)
  const w = 4.65;
  const h = w / (377 / 246);
  const planeGeo = track(new THREE.PlaneGeometry(w, h));

  // Solid 3D inner metallic-gold extrusion slices (real thickness on 360° spin!)
  const SLICE_COUNT = 12;
  const totalDepth = 0.22;

  const sideMatDark = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      color: 0x8a6116,
      alphaTest: 0.28,
      metalness: 0.9,
      roughness: 0.34,
      side: THREE.DoubleSide,
    })
  );
  const sideMatMid = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      color: 0xb68424,
      alphaTest: 0.28,
      metalness: 0.88,
      roughness: 0.28,
      side: THREE.DoubleSide,
    })
  );

  for (let i = 0; i < SLICE_COUNT; i++) {
    const t = i / (SLICE_COUNT - 1);
    const z = (t - 0.5) * (totalDepth * 0.88);
    const mesh = new THREE.Mesh(planeGeo, i % 2 === 0 ? sideMatDark : sideMatMid);
    mesh.position.z = z;
    pivot.add(mesh);
  }

  // Crisp front & back logo faces preserving the exact original gold shading & fierce eye
  const faceMat = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      alphaTest: 0.22,
      metalness: 0.28,
      roughness: 0.32,
      emissive: 0x5c410d,
      emissiveMap: logoTex,
      emissiveIntensity: 0.28,
      side: THREE.FrontSide,
    })
  );

  const frontFace = new THREE.Mesh(planeGeo, faceMat);
  frontFace.position.z = totalDepth * 0.5;
  frontFace.castShadow = true;
  frontFace.receiveShadow = false;
  pivot.add(frontFace);

  const backFace = new THREE.Mesh(planeGeo, faceMat);
  backFace.position.z = -totalDepth * 0.5;
  backFace.rotation.y = Math.PI;
  backFace.castShadow = true;
  pivot.add(backFace);

  return {
    group,
    update(elapsed, scrollT, reducedMotion = false) {
      if (reducedMotion) {
        pivot.rotation.set(0, 0, 0);
        pivot.scale.set(1, 1, 1);
        return;
      }
      // Subtle living metallic gleam sway & breathing wing stretch
      const breath = Math.sin(elapsed * 1.7 + scrollT * Math.PI * 2.5);
      pivot.rotation.z = Math.sin(elapsed * 0.9) * 0.025;
      pivot.scale.set(1 + breath * 0.018, 1 - breath * 0.012, 1);
    },
    dispose() {
      disposables.forEach((fn) => fn());
    },
  };
}
