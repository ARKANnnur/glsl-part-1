'use client';
import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Komponen untuk raycast dan detect UV
function UVDetector({ geometry, onUVDetected }) {
  const meshRef = useRef();
  const { camera, raycaster, pointer } = useThree();

  useFrame(() => {
    if (!meshRef.current) return;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObject(meshRef.current);

    if (intersects.length > 0) {
      const uv = intersects[0].uv;
      const point = intersects[0].point;
      if (uv) {
        onUVDetected({
          uv: { x: uv.x, y: uv.y },
          worldPos: { x: point.x, y: point.y, z: point.z },
          found: true,
        });
      }
    } else {
      onUVDetected({ found: false });
    }
  });

  return (
    <mesh ref={meshRef}>
      {geometry === 'plane' && <planeGeometry args={[2, 2, 32, 32]} />}
      {geometry === 'sphere' && <sphereGeometry args={[1, 64, 64]} />}
      {geometry === 'box' && <boxGeometry args={[1.5, 1.5, 1.5, 32, 32, 32]} />}
      {geometry === 'torus' && <torusGeometry args={[1, 0.4, 32, 64]} />}
      <meshBasicMaterial transparent opacity={0} />
    </mesh>
  );
}

// Komponen Shader Mesh
function ShaderMesh({ vertexShader, fragmentShader, geometry }) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uResolution: { value: new THREE.Vector2(800, 600) },
      },
      side: THREE.DoubleSide,
    });
  }, [vertexShader, fragmentShader]);

  useFrame((state) => {
    if (material.uniforms) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
      material.uniforms.uMouse.value.set(state.mouse.x, state.mouse.y);
    }
  });

  return (
    <mesh material={material}>
      {geometry === 'plane' && <planeGeometry args={[2, 2, 32, 32]} />}
      {geometry === 'sphere' && <sphereGeometry args={[1, 64, 64]} />}
      {geometry === 'box' && <boxGeometry args={[1.5, 1.5, 1.5, 32, 32, 32]} />}
      {geometry === 'torus' && <torusGeometry args={[1, 0.4, 32, 64]} />}
    </mesh>
  );
}

// Preset Shaders
const PRESETS = {
  debug: {
    name: '🐛 UV Debug Mode',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `varying vec2 vUv;

void main() {
  // Visualisasi UV dengan grid
  vec2 grid = fract(vUv * 10.0);
  float lines = step(0.95, grid.x) + step(0.95, grid.y);
  
  // Warna berdasarkan UV
  vec3 color = vec3(vUv.x, vUv.y, 0.5);
  color = mix(color, vec3(1.0), lines * 0.3);
  
  gl_FragColor = vec4(color, 1.0);
}`,
  },

  basic: {
    name: '1️⃣ Basic Color',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `varying vec2 vUv;

void main() {
  // UV coordinates dari 0.0 sampai 1.0
  vec3 color = vec3(vUv.x, vUv.y, 0.5);
  
  gl_FragColor = vec4(color, 1.0);
}`,
  },

  gradient: {
    name: '2️⃣ Animated Gradient',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `uniform float uTime;
varying vec2 vUv;

void main() {
  vec3 color1 = vec3(1.0, 0.0, 0.5);
  vec3 color2 = vec3(0.0, 0.5, 1.0);
  
  float mixValue = sin(vUv.x * 3.0 + uTime) * 0.5 + 0.5;
  vec3 color = mix(color1, color2, mixValue);
  
  gl_FragColor = vec4(color, 1.0);
}`,
  },

  wave: {
    name: '3️⃣ Wave Deformation',
    vertex: `uniform float uTime;
varying vec2 vUv;

void main() {
  vUv = uv;
  
  vec3 pos = position;
  float wave = sin(pos.x * 3.0 + uTime) * 0.3;
  pos.z += wave;
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`,
    fragment: `varying vec2 vUv;

void main() {
  vec3 color = vec3(vUv, 0.5);
  gl_FragColor = vec4(color, 1.0);
}`,
  },
};

export default function GLSLPlayground() {
  const [preset, setPreset] = useState('debug');
  const [vertexCode, setVertexCode] = useState(PRESETS.debug.vertex);
  const [fragmentCode, setFragmentCode] = useState(PRESETS.debug.fragment);
  const [geometry, setGeometry] = useState('plane');
  const [showHints, setShowHints] = useState(true);
  const [uvDebug, setUvDebug] = useState({ found: false });
  const [showUVInfo, setShowUVInfo] = useState(true);

  const loadPreset = (presetName) => {
    setPreset(presetName);
    setVertexCode(PRESETS[presetName].vertex);
    setFragmentCode(PRESETS[presetName].fragment);
  };

  // Hitung RGB dari UV
  const getRGBFromUV = (uv) => {
    if (!uv) return { r: 0, g: 0, b: 128 };
    return {
      r: Math.round(uv.x * 255),
      g: Math.round(uv.y * 255),
      b: 128,
    };
  };

  const rgb = getRGBFromUV(uvDebug.uv);

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        display: 'flex',
        background: '#0a0a0a',
        fontFamily: 'monospace',
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: '300px',
          background: '#1a1a1a',
          borderRight: '1px solid #333',
          overflowY: 'auto',
          padding: '20px',
        }}
      >
        <h2
          style={{ color: '#4ade80', margin: '0 0 20px 0', fontSize: '18px' }}
        >
          🎨 GLSL Playground
        </h2>

        {/* UV Debug Toggle */}
        <div
          style={{
            background: uvDebug.found ? '#22c55e' : '#ef4444',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            marginBottom: '20px',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          {uvDebug.found ? '✨ Hover on model!' : '👆 Point mouse to model'}
        </div>

        {/* Presets */}
        <div style={{ marginBottom: '20px' }}>
          <h3
            style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '10px' }}
          >
            📚 Lessons:
          </h3>
          {Object.keys(PRESETS).map((key) => (
            <button
              key={key}
              onClick={() => loadPreset(key)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '8px',
                background: preset === key ? '#3b82f6' : '#2a2a2a',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '13px',
              }}
            >
              {PRESETS[key].name}
            </button>
          ))}
        </div>

        {/* Geometry Selector */}
        <div style={{ marginBottom: '20px' }}>
          <h3
            style={{ color: '#60a5fa', fontSize: '14px', marginBottom: '10px' }}
          >
            🔷 Geometry:
          </h3>
          {['plane', 'sphere', 'box', 'torus'].map((geo) => (
            <button
              key={geo}
              onClick={() => setGeometry(geo)}
              style={{
                padding: '8px 12px',
                margin: '0 5px 5px 0',
                background: geometry === geo ? '#ec4899' : '#2a2a2a',
                border: 'none',
                borderRadius: '4px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '12px',
                textTransform: 'capitalize',
              }}
            >
              {geo}
            </button>
          ))}
        </div>

        {/* UV Info Toggle */}
        <button
          onClick={() => setShowUVInfo(!showUVInfo)}
          style={{
            width: '100%',
            padding: '10px',
            marginBottom: '20px',
            background: '#fbbf24',
            border: 'none',
            borderRadius: '6px',
            color: '#1a1a1a',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
          }}
        >
          {showUVInfo ? '👁️ Hide UV Info' : '👁️ Show UV Info'}
        </button>

        {/* Hints */}
        <div
          style={{
            background: '#2a2a2a',
            padding: '15px',
            borderRadius: '8px',
            fontSize: '12px',
            lineHeight: '1.6',
            color: '#a0a0a0',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <strong style={{ color: '#4ade80' }}>💡 Tips:</strong>
            <button
              onClick={() => setShowHints(!showHints)}
              style={{
                background: 'none',
                border: 'none',
                color: '#60a5fa',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              {showHints ? '▼' : '▶'}
            </button>
          </div>

          {showHints && (
            <>
              <div style={{ color: '#fbbf24', marginBottom: '5px' }}>
                • vUv Default:
              </div>
              <div style={{ marginBottom: '10px', fontSize: '11px' }}>
                Nilai UV otomatis dari geometry!
                <br />
                Plane: 0-1 dari pojok ke pojok
                <br />
                Sphere: wrapped around surface
              </div>

              <div style={{ color: '#4ade80', marginBottom: '5px' }}>
                • Vertex Shader:
              </div>
              <div style={{ marginBottom: '10px', fontSize: '11px' }}>
                Kirim vUv dari uv attribute
              </div>

              <div style={{ color: '#ec4899', marginBottom: '5px' }}>
                • Fragment Shader:
              </div>
              <div style={{ fontSize: '11px' }}>
                Terima vUv, pakai untuk warna
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Canvas */}
        <div style={{ height: '50%', position: 'relative' }}>
          <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
            <ShaderMesh
              vertexShader={vertexCode}
              fragmentShader={fragmentCode}
              geometry={geometry}
            />
            <UVDetector geometry={geometry} onUVDetected={setUvDebug} />
            <OrbitControls enableDamping />
            <gridHelper args={[10, 10, '#333', '#1a1a1a']} />
          </Canvas>

          {/* UV Debug Panel */}
          {showUVInfo && uvDebug.found && (
            <div
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'rgba(0,0,0,0.9)',
                padding: '20px',
                borderRadius: '12px',
                minWidth: '280px',
                border: '2px solid #fbbf24',
                boxShadow: '0 10px 40px rgba(251,191,36,0.3)',
              }}
            >
              <h3
                style={{
                  color: '#fbbf24',
                  margin: '0 0 15px 0',
                  fontSize: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                🎯 Real-Time UV Debug
              </h3>

              {/* UV Coordinates */}
              <div
                style={{
                  background: 'rgba(59,130,246,0.1)',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  border: '1px solid rgba(59,130,246,0.3)',
                }}
              >
                <div
                  style={{
                    color: '#60a5fa',
                    fontSize: '12px',
                    marginBottom: '8px',
                  }}
                >
                  📍 UV Coordinates:
                </div>
                <div
                  style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: 'white',
                    fontFamily: 'monospace',
                  }}
                >
                  ({uvDebug.uv.x.toFixed(3)}, {uvDebug.uv.y.toFixed(3)})
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#94a3b8',
                    marginTop: '5px',
                  }}
                >
                  x: {(uvDebug.uv.x * 100).toFixed(1)}% | y:{' '}
                  {(uvDebug.uv.y * 100).toFixed(1)}%
                </div>
              </div>

              {/* RGB Values */}
              <div
                style={{
                  background: 'rgba(236,72,153,0.1)',
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  border: '1px solid rgba(236,72,153,0.3)',
                }}
              >
                <div
                  style={{
                    color: '#ec4899',
                    fontSize: '12px',
                    marginBottom: '8px',
                  }}
                >
                  🎨 RGB dari vec3(vUv.x, vUv.y, 0.5):
                </div>
                <div
                  style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}
                >
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ color: '#ef4444', fontSize: '11px' }}>
                      Red
                    </div>
                    <div
                      style={{
                        background: `rgb(${rgb.r}, 0, 0)`,
                        padding: '8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        fontSize: '14px',
                      }}
                    >
                      {rgb.r}
                    </div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ color: '#22c55e', fontSize: '11px' }}>
                      Green
                    </div>
                    <div
                      style={{
                        background: `rgb(0, ${rgb.g}, 0)`,
                        padding: '8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        fontSize: '14px',
                      }}
                    >
                      {rgb.g}
                    </div>
                  </div>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ color: '#3b82f6', fontSize: '11px' }}>
                      Blue
                    </div>
                    <div
                      style={{
                        background: `rgb(0, 0, ${rgb.b})`,
                        padding: '8px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        fontSize: '14px',
                      }}
                    >
                      {rgb.b}
                    </div>
                  </div>
                </div>

                {/* Color Preview */}
                <div
                  style={{
                    background: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
                    height: '40px',
                    borderRadius: '6px',
                    border: '2px solid rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '12px',
                    color: rgb.r + rgb.g > 300 ? '#000' : '#fff',
                  }}
                >
                  Final Color
                </div>
              </div>

              {/* Code Preview */}
              <div
                style={{
                  background: 'rgba(34,197,94,0.1)',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid rgba(34,197,94,0.3)',
                  fontSize: '11px',
                  lineHeight: '1.6',
                  color: '#a0a0a0',
                }}
              >
                <code style={{ color: '#4ade80' }}>
                  vec3 color = vec3(
                  <br />
                  &nbsp;&nbsp;
                  <span style={{ color: '#ef4444' }}>
                    {uvDebug.uv.x.toFixed(3)}
                  </span>
                  ,
                  <span style={{ color: '#22c55e' }}>
                    {' '}
                    {uvDebug.uv.y.toFixed(3)}
                  </span>
                  ,<span style={{ color: '#3b82f6' }}> 0.5</span>
                  <br />
                  );
                </code>
              </div>
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '10px',
              background: 'rgba(0,0,0,0.7)',
              padding: '8px 12px',
              borderRadius: '6px',
              color: '#4ade80',
              fontSize: '12px',
            }}
          >
            🖱️ Drag to rotate • Hover to see UV
          </div>
        </div>

        {/* Code Editors */}
        <div style={{ height: '50%', display: 'flex' }}>
          {/* Vertex Shader */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              borderRight: '1px solid #333',
            }}
          >
            <div
              style={{
                background: '#2563eb',
                padding: '10px 15px',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>🔷 Vertex Shader</span>
              <span style={{ fontSize: '11px', opacity: 0.8 }}>
                Live Edit ✏️
              </span>
            </div>
            <textarea
              value={vertexCode}
              onChange={(e) => setVertexCode(e.target.value)}
              style={{
                flex: 1,
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: 'none',
                padding: '15px',
                fontSize: '13px',
                fontFamily: 'monospace',
                resize: 'none',
                outline: 'none',
                lineHeight: '1.5',
              }}
              spellCheck={false}
            />
          </div>

          {/* Fragment Shader */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                background: '#ec4899',
                padding: '10px 15px',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>🎨 Fragment Shader</span>
              <span style={{ fontSize: '11px', opacity: 0.8 }}>
                Live Edit ✏️
              </span>
            </div>
            <textarea
              value={fragmentCode}
              onChange={(e) => setFragmentCode(e.target.value)}
              style={{
                flex: 1,
                background: '#1a1a1a',
                color: '#e0e0e0',
                border: 'none',
                padding: '15px',
                fontSize: '13px',
                fontFamily: 'monospace',
                resize: 'none',
                outline: 'none',
                lineHeight: '1.5',
              }}
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
