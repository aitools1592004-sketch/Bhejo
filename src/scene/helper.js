import * as THREE from 'three';
import { M, box, carton, bake } from './kit.js';

// Placeholder loading helper. Replaced by the full figure.
export function buildHelper() {
  const g = new THREE.Group();
  g.add(box(0.36, 1.5, 0.24, M.trim, 0, 0.75, 0, 0.08));
  const held = carton(0.4, 0.3, 0.32);
  held.position.set(0.3, 0.95, 0);
  g.add(held);
  bake(g);
  return { group: g, size: { length: 0.9, width: 0.6, height: 1.7 }, setCarry: (t) => { held.visible = t > 0.5; } };
}
