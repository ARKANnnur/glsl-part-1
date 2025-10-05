'use client';
import React, { useState } from 'react';

export default function GradientExplainer() {
  const [gridSize, setGridSize] = useState(8);
  const [hoveredPixel, setHoveredPixel] = useState(null);
  const [showRed, setShowRed] = useState(true);
  const [showGreen, setShowGreen] = useState(true);
  const [blueValue, setBlueValue] = useState(0.5);
  
  const pixels = [];
  
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const uvX = x / (gridSize - 1);
      const uvY = (gridSize - 1 - y) / (gridSize - 1); // Flip Y
      
      const r = showRed ? Math.round(uvX * 255) : 0;
      const g = showGreen ? Math.round(uvY * 255) : 0;
      const b = Math.round(blueValue * 255);
      
      pixels.push({
        x, y, uvX, uvY,
        r, g, b,
        color: `rgb(${r}, ${g}, ${b})`
      });
    }
  }
  
  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      padding: '40px 20px',
      fontFamily: 'system-ui, sans-serif',
      color: 'white'
    }}>
      <h1 style={{ textAlign: 'center', marginBottom: '10px', fontSize: '32px' }}>
        🎨 Kenapa Jadi Gradient?
      </h1>
      <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '40px', fontSize: '16px' }}>
        Hover pixel untuk lihat detail UV → RGB conversion!
      </p>
      
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px'
      }}>
        {/* Left: Grid Visualization */}
        <div>
          <h2 style={{ color: '#60a5fa', marginBottom: '20px' }}>
            📊 Pixel Grid ({gridSize}×{gridSize})
          </h2>
          
          <div style={{
            background: 'rgba(0,0,0,0.3)',
            padding: '30px',
            borderRadius: '16px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
              gap: '4px',
              marginBottom: '20px'
            }}>
              {pixels.map((pixel, i) => (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredPixel(pixel)}
                  onMouseLeave={() => setHoveredPixel(null)}
                  style={{
                    aspectRatio: '1',
                    background: pixel.color,
                    border: hoveredPixel === pixel ? '3px solid #fbbf24' : '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    transform: hoveredPixel === pixel ? 'scale(1.15)' : 'scale(1)',
                    boxShadow: hoveredPixel === pixel ? '0 0 20px rgba(251,191,36,0.5)' : 'none'
                  }}
                />
              ))}
            </div>

            {/* Controls */}
            <div style={{
              background: 'rgba(59,130,246,0.1)',
              padding: '15px',
              borderRadius: '8px',
              border: '1px solid rgba(59,130,246,0.3)'
            }}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
                  Grid Size: {gridSize}×{gridSize}
                </label>
                <input
                  type="range"
                  min="4"
                  max="16"
                  value={gridSize}
                  onChange={(e) => setGridSize(parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <button
                  onClick={() => setShowRed(!showRed)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: showRed ? '#ef4444' : '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 'bold'
                  }}
                >
                  {showRed ? '🔴 Red ON' : '⚫ Red OFF'}
                </button>
                <button
                  onClick={() => setShowGreen(!showGreen)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: showGreen ? '#22c55e' : '#374151',
                    border: 'none',
                    borderRadius: '6px',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 'bold'
                  }}
                >
                  {showGreen ? '🟢 Green ON' : '⚫ Green OFF'}
                </button>
              </div>

              <div>
                <label style={{ fontSize: '13px', color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
                  🔵 Blue Value: {blueValue.toFixed(2)}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={blueValue}
                  onChange={(e) => setBlueValue(parseFloat(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Explanation */}
        <div>
          <h2 style={{ color: '#ec4899', marginBottom: '20px' }}>
            📖 Penjelasan
          </h2>
          
          {/* Current Code */}
          <div style={{
            background: 'rgba(0,0,0,0.5)',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '20px',
            border: '2px solid #ec4899'
          }}>
            <div style={{ fontSize: '14px', color: '#ec4899', marginBottom: '10px', fontWeight: 'bold' }}>
              Fragment Shader Code:
            </div>
            <pre style={{
              background: 'rgba(0,0,0,0.5)',
              padding: '15px',
              borderRadius: '8px',
              fontSize: '13px',
              margin: 0,
              lineHeight: '1.6',
              color: '#e0e0e0',
              fontFamily: 'monospace'
            }}>
{`vec3 color = vec3(
  ${showRed ? 'vUv.x' : '0.0'},    // Red
  ${showGreen ? 'vUv.y' : '0.0'},    // Green
  ${blueValue.toFixed(2)}     // Blue
);`}
            </pre>
          </div>

          {/* Key Concept */}
          <div style={{
            background: 'rgba(34,197,94,0.1)',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '20px',
            border: '2px solid #22c55e'
          }}>
            <h3 style={{ color: '#4ade80', marginTop: 0, fontSize: '18px' }}>
              🔑 Konsep Kunci
            </h3>
            <div style={{ fontSize: '15px', lineHeight: '1.8' }}>
              <p>
                <strong>Setiap pixel punya nilai UV yang BERBEDA!</strong>
              </p>
              <ul style={{ marginLeft: '20px' }}>
                <li>Pixel kiri: vUv.x = 0.0 → Red = 0 (gelap)</li>
                <li>Pixel tengah: vUv.x = 0.5 → Red = 128</li>
                <li>Pixel kanan: vUv.x = 1.0 → Red = 255 (terang)</li>
              </ul>
              <p style={{
                background: 'rgba(34,197,94,0.2)',
                padding: '15px',
                borderRadius: '8px',
                marginTop: '15px'
              }}>
                <strong>Gradient = Perubahan warna bertahap dari pixel ke pixel!</strong>
              </p>
            </div>
          </div>

          {/* How It Works */}
          <div style={{
            background: 'rgba(59,130,246,0.1)',
            padding: '20px',
            borderRadius: '12px',
            border: '1px solid rgba(59,130,246,0.3)'
          }}>
            <h3 style={{ color: '#60a5fa', marginTop: 0, fontSize: '16px' }}>
              ⚙️ Cara Kerja:
            </h3>
            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              <div style={{ marginBottom: '15px' }}>
                <strong style={{ color: '#ef4444' }}>1. Red Channel (vUv.x):</strong>
                <div style={{ marginLeft: '15px', marginTop: '5px' }}>
                  → Horizontal gradient<br/>
                  → Kiri (0.0) = hitam<br/>
                  → Kanan (1.0) = merah penuh
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <strong style={{ color: '#22c55e' }}>2. Green Channel (vUv.y):</strong>
                <div style={{ marginLeft: '15px', marginTop: '5px' }}>
                  → Vertical gradient<br/>
                  → Bawah (0.0) = hitam<br/>
                  → Atas (1.0) = hijau penuh
                </div>
              </div>

              <div>
                <strong style={{ color: '#3b82f6' }}>3. Blue Channel ({blueValue.toFixed(2)}):</strong>
                <div style={{ marginLeft: '15px', marginTop: '5px' }}>
                  → Tetap di semua pixel<br/>
                  → Memberikan "base color"
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Info */}
      {hoveredPixel && (
        <>
          <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            padding: '25px 35px',
            borderRadius: '16px',
            boxShadow: '0 20px 60px rgba(251,191,36,0.4)',
            minWidth: '500px',
            color: '#1a1a2e',
            zIndex: 1000
          }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '15px' }}>
              🔍 Pixel yang Dipilih
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px',
              marginBottom: '15px'
            }}>
              <div style={{
                background: 'rgba(26,26,46,0.2)',
                padding: '15px',
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '8px' }}>📍 UV Position:</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  ({hoveredPixel.uvX.toFixed(3)}, {hoveredPixel.uvY.toFixed(3)})
                </div>
              </div>
              
              <div style={{
                background: 'rgba(26,26,46,0.2)',
                padding: '15px',
                borderRadius: '8px'
              }}>
                <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '8px' }}>🎨 RGB Values:</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                  ({hoveredPixel.r}, {hoveredPixel.g}, {hoveredPixel.b})
                </div>
              </div>
            </div>

            <div style={{
              background: 'rgba(26,26,46,0.2)',
              padding: '15px',
              borderRadius: '8px',
              fontSize: '14px',
              lineHeight: '1.8'
            }}>
              <strong>Proses Konversi:</strong><br/>
              1. vUv.x = {hoveredPixel.uvX.toFixed(3)} × 255 = <span style={{ color: '#ef4444', fontWeight: 'bold' }}>Red {hoveredPixel.r}</span><br/>
              2. vUv.y = {hoveredPixel.uvY.toFixed(3)} × 255 = <span style={{ color: '#22c55e', fontWeight: 'bold' }}>Green {hoveredPixel.g}</span><br/>
              3. Blue = {blueValue.toFixed(2)} × 255 = <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>Blue {hoveredPixel.b}</span>
            </div>

            <div style={{
              marginTop: '15px',
              height: '50px',
              background: hoveredPixel.color,
              borderRadius: '8px',
              border: '3px solid rgba(26,26,46,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              fontWeight: 'bold',
              color: hoveredPixel.r + hoveredPixel.g > 300 ? '#000' : '#fff'
            }}>
              Final Color
            </div>
          </div>
        </>
      )}
    </div>
  );
}