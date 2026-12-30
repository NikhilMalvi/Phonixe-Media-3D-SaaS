import * as THREE from 'three';

/**
 * Renders the exact PHONIXE logo bird (`/phonixe-bird.png`) as a solid
 * 3D-extruded metallic-gold emblem optimized to just 3 draw calls:
 * 1 instanced stack for 8 inner brushed-bronze slices + crisp front & back faces.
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
  logoTex.anisotropy = Math.min(4, maxAniso);

  // Aspect ratio matches cropped phonixe-bird.png (377 x 246 ≈ 1.5325:1)
  const w = 4.65;
  const h = w / (377 / 246);
  const planeGeo = track(new THREE.PlaneGeometry(w, h));

  // Single instanced draw call for 8 solid inner metallic-gold extrusion slices
  const SLICE_COUNT = 8;
  const totalDepth = 0.22;

  const sideMat = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      color: 0xa4741d,
      alphaTest: 0.28,
      metalness: 0.9,
      roughness: 0.3,
      side: THREE.DoubleSide,
    })
  );

  const slices = new THREE.InstancedMesh(planeGeo, sideMat, SLICE_COUNT);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < SLICE_COUNT; i++) {
    const t = i / (SLICE_COUNT - 1);
    dummy.position.set(0, 0, (t - 0.5) * (totalDepth * 0.88));
    dummy.updateMatrix();
    slices.setMatrixAt(i, dummy.matrix);
  }
  slices.instanceMatrix.needsUpdate = true;
  slices.castShadow = false;
  slices.receiveShadow = false;
  pivot.add(slices);

  // Crisp front & back logo faces preserving the original gold shading & silhouette shadow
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
  backFace.castShadow = false;
  pivot.add(backFace);

  return {
    group,
    setShadowEnabled(enabled) {
      frontFace.castShadow = Boolean(enabled);
    },
    update(elapsed, scrollT, reducedMotion = false) {
      if (reducedMotion) {
        pivot.rotation.set(0, 0, 0);
        pivot.scale.set(1, 1, 1);
        return;
      }
      const breath = Math.sin(elapsed * 1.7 + scrollT * Math.PI * 2.5);
      pivot.rotation.z = Math.sin(elapsed * 0.9) * 0.025;
      pivot.scale.set(1 + breath * 0.018, 1 - breath * 0.012, 1);
    },
    dispose() {
      disposables.forEach((fn) => fn());
    },
  };
}
