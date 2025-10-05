penjelasan tentang vertes fragment

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

ini tentang konsep vUv dimana menunjukan paparan vuv
(0,1) ──────── (1,1)   ← Top
  │              │
  │    PLANE     │
  │              │
(0,0) ──────── (1,0)   ← Bottom
 ↑              ↑
Left          Right
