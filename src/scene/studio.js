import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Renderer, studio lighting and a shadow-only floor, so vehicles sit directly on the page. */
export function createStudio(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.62;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8ba, 0.55));
  const key = new THREE.DirectionalLight(0xfff6ea, 1.75);
  key.position.set(4, 16, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 50 });
  key.shadow.bias = -0.0002;
  key.shadow.blurSamples = 16;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 7;
  scene.add(key, key.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.16 }),
  );
  floor.receiveShadow = true;
  scene.add(floor);
  return { renderer, scene };
}
