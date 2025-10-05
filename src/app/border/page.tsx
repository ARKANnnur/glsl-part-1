'use client';
import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function BorderBox({ borderWidth = 0.1 }) {
  const material = useMemo(() => {
    const vertexShader = `
      varying vec2 vUv;
      
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform float uBorderWidth;
      
      void main() {
        // Cek apakah pixel di tepi atau tidak
        // vUv.x < 0.1 → tepi kiri
        // vUv.x > 0.9 → tepi kanan
        // vUv.y < 0.1 → tepi bawah
        // vUv.y > 0.9 → tepi atas
        
        float border = uBorderWidth;
        
        // Logika: kalau di tepi → true (1.0), kalau di tengah → false (0.0)
        float isBorder = 0.0;
        
        if (vUv.x < border || vUv.x > 1.0 - border ||
            vUv.y < border || vUv.y > 1.0 - border) {
          isBorder = 1.0;
        }
        
        // Hitam (0,0,0) untuk border, Putih (1,1,1) untuk tengah
        vec3 borderColor = vec3(0.0, 0.0, 0.0); // Hitam
        vec3 fillColor = vec3(1.0, 1.0, 1.0);   // Putih
        
        // Mix antara dua warna berdasarkan isBorder
        vec3 color = mix(fillColor, borderColor, isBorder);
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uBorderWidth: { value: borderWidth },
      },
      side: THREE.DoubleSide,
    });
  }, [borderWidth]);

  return (
    <mesh material={material}>
      <planeGeometry args={[2, 2, 32, 32]} />
    </mesh>
  );
}

function SmoothBorderBox({ borderWidth = 0.1 }) {
  const material = useMemo(() => {
    const vertexShader = `
      varying vec2 vUv;
      
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform float uBorderWidth;
      
      void main() {
        float border = uBorderWidth;
        
        // Smoothstep untuk edge yang halus
        float edgeLeft = smoothstep(0.0, border, vUv.x);
        float edgeRight = smoothstep(1.0, 1.0 - border, vUv.x);
        float edgeBottom = smoothstep(0.0, border, vUv.y);
        float edgeTop = smoothstep(1.0, 1.0 - border, vUv.y);
        
        // Combine semua edge (multiply = AND logic)
        float center = edgeLeft * edgeRight * edgeBottom * edgeTop;
        
        vec3 borderColor = vec3(0.0, 0.0, 0.0);
        vec3 fillColor = vec3(1.0, 1.0, 1.0);
        
        vec3 color = mix(borderColor, fillColor, center);
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uBorderWidth: { value: borderWidth },
      },
      side: THREE.DoubleSide,
    });
  }, [borderWidth]);

  return (
    <mesh material={material} position={[0, 0, 0.01]}>
      <planeGeometry args={[2, 2, 32, 32]} />
    </mesh>
  );
}

function ColoredBorderBox({ borderWidth = 0.1 }) {
  const material = useMemo(() => {
    const vertexShader = `
      varying vec2 vUv;
      
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      uniform float uBorderWidth;
      uniform float uTime;
      
      void main() {
        float border = uBorderWidth;
        
        float edgeLeft = smoothstep(0.0, border, vUv.x);
        float edgeRight = smoothstep(1.0, 1.0 - border, vUv.x);
        float edgeBottom = smoothstep(0.0, border, vUv.y);
        float edgeTop = smoothstep(1.0, 1.0 - border, vUv.y);
        
        float center = edgeLeft * edgeRight * edgeBottom * edgeTop;
        
        // Border warna gradient
        vec3 borderColor = vec3(
          sin(uTime + vUv.x * 3.14) * 0.5 + 0.5,
          cos(uTime + vUv.y * 3.14) * 0.5 + 0.5,
          0.8
        );
        
        // Fill warna dari UV
        vec3 fillColor = vec3(vUv.x, vUv.y, 0.5);
        
        vec3 color = mix(borderColor, fillColor, center);
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uBorderWidth: { value: borderWidth },
        uTime: { value: 0 },
      },
      side: THREE.DoubleSide,
    });
  }, [borderWidth]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh material={material} position={[0, 0, 0.02]}>
      <planeGeometry args={[2, 2, 32, 32]} />
    </mesh>
  );
}

export default function App() {
  const [mode, setMode] = React.useState('hard');
  const [borderWidth, setBorderWidth] = React.useState(0.1);

  return (
    <div style={{ width: '100%', height: '100vh', background: '#0a0a0a' }}>
      {/* Controls */}
      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          zIndex: 10,
          background: 'rgba(0,0,0,0.8)',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          fontFamily: 'monospace',
          minWidth: '300px',
        }}
      >
        <h3 style={{ margin: '0 0 15px 0', color: '#4ade80' }}>
          🎨 Border Box Modes
        </h3>

        {/* Mode Selection */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{ marginBottom: '10px', fontSize: '14px', color: '#94a3b8' }}
          >
            Mode:
          </div>
          {['hard', 'smooth', 'colored'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '8px 16px',
                marginRight: '8px',
                marginBottom: '8px',
                background: mode === m ? '#3b82f6' : '#2a2a2a',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '13px',
                textTransform: 'capitalize',
              }}
            >
              {m === 'hard' && '1️⃣ Hard Edge'}
              {m === 'smooth' && '2️⃣ Smooth Edge'}
              {m === 'colored' && '3️⃣ Colored'}
            </button>
          ))}
        </div>

        {/* Border Width Slider */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              marginBottom: '8px',
              fontSize: '14px',
              color: '#94a3b8',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>Border Width:</span>
            <span style={{ color: '#fbbf24' }}>{borderWidth.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.01"
            max="0.3"
            step="0.01"
            value={borderWidth}
            onChange={(e) => setBorderWidth(parseFloat(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Explanation */}
        <div
          style={{
            background: 'rgba(59,130,246,0.1)',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '12px',
            lineHeight: '1.6',
            border: '1px solid rgba(59,130,246,0.3)',
          }}
        >
          <strong style={{ color: '#60a5fa' }}>💡 Konsep:</strong>
          <br />
          {mode === 'hard' && (
            <>
              UV dipakai untuk LOGIKA:
              <br />• if (vUv.x {'<'} {borderWidth}) → border
              <br />
              • else → fill
              <br />
              <br />
              RGB = warna hitam/putih
            </>
          )}
          {mode === 'smooth' && (
            <>
              UV + smoothstep untuk edge halus:
              <br />• smoothstep(0, {borderWidth}, vUv.x)
              <br />
              • Transisi smooth 0→1
              <br />
              <br />
              RGB = interpolasi hitam→putih
            </>
          )}
          {mode === 'colored' && (
            <>
              Border = animated gradient
              <br />
              Fill = UV sebagai warna
              <br />
              <br />
              Lihat: UV untuk LOGIKA & WARNA!
            </>
          )}
        </div>
      </div>

      {/* Code Display */}
      <div
        style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          right: '20px',
          zIndex: 10,
          background: 'rgba(0,0,0,0.9)',
          padding: '15px',
          borderRadius: '12px',
          color: 'white',
          fontFamily: 'monospace',
          fontSize: '12px',
          maxHeight: '200px',
          overflowY: 'auto',
        }}
      >
        <div
          style={{ color: '#4ade80', marginBottom: '10px', fontWeight: 'bold' }}
        >
          📝 Fragment Shader Code:
        </div>
        <pre style={{ margin: 0, lineHeight: '1.5', color: '#e0e0e0' }}>
          {mode === 'hard' &&
            `float border = ${borderWidth.toFixed(2)};

// Cek apakah di tepi
float isBorder = 0.0;
if (vUv.x < border || vUv.x > 1.0 - border ||
    vUv.y < border || vUv.y > 1.0 - border) {
  isBorder = 1.0;
}

vec3 borderColor = vec3(0.0); // Hitam
vec3 fillColor = vec3(1.0);   // Putih

vec3 color = mix(fillColor, borderColor, isBorder);`}
          {mode === 'smooth' &&
            `float border = ${borderWidth.toFixed(2)};

// Smooth transition di setiap edge
float edgeLeft = smoothstep(0.0, border, vUv.x);
float edgeRight = smoothstep(1.0, 1.0 - border, vUv.x);
float edgeBottom = smoothstep(0.0, border, vUv.y);
float edgeTop = smoothstep(1.0, 1.0 - border, vUv.y);

// Multiply = AND logic
float center = edgeLeft * edgeRight * edgeBottom * edgeTop;

vec3 color = mix(vec3(0.0), vec3(1.0), center);`}
          {mode === 'colored' &&
            `float border = ${borderWidth.toFixed(2)};

float center = edgeLeft * edgeRight * edgeBottom * edgeTop;

// Border = gradient animasi
vec3 borderColor = vec3(
  sin(uTime + vUv.x * 3.14) * 0.5 + 0.5,
  cos(uTime + vUv.y * 3.14) * 0.5 + 0.5,
  0.8
);

// Fill = UV jadi warna
vec3 fillColor = vec3(vUv.x, vUv.y, 0.5);

vec3 color = mix(borderColor, fillColor, center);`}
        </pre>
      </div>

      {/* Canvas */}
      <Canvas camera={{ position: [0, 0, 3] }}>
        {mode === 'hard' && <BorderBox borderWidth={borderWidth} />}
        {mode === 'smooth' && <SmoothBorderBox borderWidth={borderWidth} />}
        {mode === 'colored' && <ColoredBorderBox borderWidth={borderWidth} />}
        <OrbitControls enableDamping />
        <gridHelper args={[10, 10, '#333', '#1a1a1a']} />
      </Canvas>
    </div>
  );
}
