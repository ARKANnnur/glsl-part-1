'use client';
import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// Komponen Shader Mesh
function ShaderMesh({ vertexShader, fragmentShader, geometry }) {
  const meshRef = useRef();

  // Recreate material setiap kali shader berubah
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
    <mesh ref={meshRef} material={material}>
      {geometry === 'plane' && <planeGeometry args={[2, 2, 32, 32]} />}
      {geometry === 'sphere' && <sphereGeometry args={[1, 64, 64]} />}
      {geometry === 'box' && <boxGeometry args={[1.5, 1.5, 1.5, 32, 32, 32]} />}
      {geometry === 'torus' && <torusGeometry args={[1, 0.4, 32, 64]} />}
    </mesh>
  );
}

// Preset Shaders
const PRESETS = {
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
  // Gradient yang bergerak dengan waktu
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
  
  // Buat gelombang di vertex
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

  circle: {
    name: '4️⃣ Circle Shape',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `varying vec2 vUv;

void main() {
  // Centered coordinates (-0.5 to 0.5)
  vec2 center = vUv - 0.5;
  
  // Distance dari center
  float dist = length(center);
  
  // Buat circle dengan smoothstep
  float circle = smoothstep(0.3, 0.25, dist);
  
  vec3 color = vec3(circle);
  gl_FragColor = vec4(color, 1.0);
}`,
  },

  noise: {
    name: '5️⃣ Simple Noise',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `uniform float uTime;
varying vec2 vUv;

// Simple noise function
float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

void main() {
  vec2 st = vUv * 10.0;
  st += uTime * 0.5;
  
  float noise = random(floor(st));
  
  vec3 color = vec3(noise);
  gl_FragColor = vec4(color, 1.0);
}`,
  },

  mouse: {
    name: '6️⃣ Mouse Interaction',
    vertex: `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragment: `uniform vec2 uMouse;
varying vec2 vUv;

void main() {
  // Mouse coordinates dari -1 to 1
  vec2 mouse = uMouse * 0.5 + 0.5;
  
  float dist = distance(vUv, mouse);
  float circle = smoothstep(0.3, 0.0, dist);
  
  vec3 color = vec3(vUv.x, vUv.y, circle);
  gl_FragColor = vec4(color, 1.0);
}`,
  },
};

export default function GLSLPlayground() {
  const [preset, setPreset] = useState('basic');
  const [vertexCode, setVertexCode] = useState(PRESETS.basic.vertex);
  const [fragmentCode, setFragmentCode] = useState(PRESETS.basic.fragment);
  const [geometry, setGeometry] = useState('plane');
  const [showHints, setShowHints] = useState(true);
  const [error, setError] = useState('');

  const loadPreset = (presetName) => {
    setPreset(presetName);
    setVertexCode(PRESETS[presetName].vertex);
    setFragmentCode(PRESETS[presetName].fragment);
    setError('');
  };

  // Debounced update untuk prevent terlalu banyak re-render
  const handleVertexChange = (e) => {
    setVertexCode(e.target.value);
    setError('');
  };

  const handleFragmentChange = (e) => {
    setFragmentCode(e.target.value);
    setError('');
  };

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

        {/* Live Indicator */}
        <div
          style={{
            background: '#22c55e',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '12px',
            marginBottom: '20px',
            textAlign: 'center',
            fontWeight: 'bold',
          }}
        >
          ✨ LIVE EDITING MODE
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
                transition: 'all 0.2s',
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
              <div style={{ color: '#4ade80', marginBottom: '5px' }}>
                • Vertex Shader:
              </div>
              <div style={{ marginBottom: '10px', fontSize: '11px' }}>
                Ubah posisi geometry
                <br />
                Built-in: position, uv, normal
              </div>

              <div style={{ color: '#ec4899', marginBottom: '5px' }}>
                • Fragment Shader:
              </div>
              <div style={{ marginBottom: '10px', fontSize: '11px' }}>
                Tentukan warna per pixel
                <br />
                Output: gl_FragColor
              </div>

              <div style={{ color: '#fbbf24', marginBottom: '5px' }}>
                • Uniforms:
              </div>
              <div style={{ fontSize: '11px' }}>
                uTime - waktu elapsed
                <br />
                uMouse - posisi mouse
                <br />
                uResolution - ukuran layar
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
            <OrbitControls enableDamping />
            <gridHelper args={[10, 10, '#333', '#1a1a1a']} />
          </Canvas>

          <div
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'rgba(0,0,0,0.7)',
              padding: '8px 12px',
              borderRadius: '6px',
              color: '#4ade80',
              fontSize: '12px',
            }}
          >
            🖱️ Drag to rotate
          </div>

          {error && (
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                right: '10px',
                background: 'rgba(239,68,68,0.9)',
                padding: '10px',
                borderRadius: '6px',
                color: 'white',
                fontSize: '12px',
              }}
            >
              ⚠️ Shader Error: {error}
            </div>
          )}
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
              onChange={handleVertexChange}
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
              placeholder="Edit vertex shader here..."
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
              onChange={handleFragmentChange}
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
              placeholder="Edit fragment shader here..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
