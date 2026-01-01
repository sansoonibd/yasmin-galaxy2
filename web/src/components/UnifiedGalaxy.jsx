import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const UnifiedGalaxy = ({ data }) => {
    const pointsRef = useRef();
    const [hovered, setHovered] = useState(null);
    const [theme, setTheme] = useState('gold');
    const [menuOpen, setMenuOpen] = useState(false);

    const starTexture = useMemo(() => getStarTexture(), []);

    // Theme Configuration
    const palettes = {
        gold: {
            name: "Golden Hour (Classic)",
            stars: ["#ffd700", "#ffaa00", "#ffcc00"],
            special: ["#ff0066", "#ffffff"] // Pink/White for intense
        },
        natural: {
            name: "Starlight (Realistic)",
            stars: ["#c9d7ff", "#e3e9ff", "#f8f7ff", "#fff5f2", "#ffeddb"],
            special: ["#c9d7ff", "#ffffff"]
        },
        love: {
            name: "Romance (Pink/Red)",
            stars: ["#ff69b4", "#ff1493", "#db7093"],
            special: ["#ff0000", "#ffffff"]
        },
        neon: {
            name: "Cyberpunk (Neon)",
            stars: ["#00ffff", "#ff00ff", "#00ff00"],
            special: ["#ffffff", "#ffff00"]
        }
    };

    const { positions, colors, sizes, meta } = useMemo(() => {
        // ... (existing logic)
        const pointCount = data.length;
        const pos = new Float32Array(pointCount * 3);
        const col = new Float32Array(pointCount * 3);
        const siz = new Float32Array(pointCount);
        const metaData = [];

        // Aesthetic Config
        const spiralSpread = 0.5; // How tight the spiral is

        data.forEach((d, i) => {
            // Calculate Spiral Position
            // We use index 'i' to drive the spiral angle (chronological)
            // Adjust multiplier for density
            const angle = i * 0.1;
            const radius = i * 0.05 + 5; // Expand outward over time

            // Base Position
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);
            const y = (Math.random() - 0.5) * 2; // Vertical scatter

            pos[i * 3] = x;
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = z;

            // Dust (Laughs) - Keeping consistent for now, but could be themed too
            // Let's keep dust simple blue/purple for contrast unless theme is neon
            let r = 0.2, g = 0.5, b = 1.0, size;

            if (d.ilyCount > 0) {
                // Star logic in rendering, but we need size here
                size = 0.8 + (d.ilyCount * 0.4);
                if (size > 3) size = 3;
            } else {
                size = 0.2 + (Math.log(d.laughCount + 1) * 0.1);
            }

            // Set Dust colors (simplified for buffer)
            col[i * 3] = r;
            col[i * 3 + 1] = g;
            col[i * 3 + 2] = b;
            siz[i] = size;

            metaData.push(d);
        });

        return { positions: pos, colors: col, sizes: siz, meta: metaData };
    }, [data, theme]); // Re-calc if theme affects dust colors, otherwise just re-render is fine.

    return (
        <>
            {/* UI: Theme Picker Toggle (HUD) */}
            <Html fullscreen style={{ pointerEvents: 'none' }}>
                <div style={{ position: 'absolute', top: '20px', left: '20px', pointerEvents: 'auto' }}>
                    {!menuOpen ? (
                        <button
                            onClick={() => setMenuOpen(true)}
                            style={{
                                background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)',
                                padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', backdropFilter: 'blur(5px)',
                                fontSize: '14px', fontWeight: 'bold', pointerEvents: 'auto'
                            }}
                        >
                            🎨 Customize Galaxy
                        </button>
                    ) : (
                        <div style={{
                            display: 'flex', flexDirection: 'column', gap: '8px',
                            background: 'rgba(20,20,30,0.8)', padding: '16px', borderRadius: '12px',
                            backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)',
                            minWidth: '200px', pointerEvents: 'auto'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <strong style={{ color: '#fff', fontSize: '14px' }}>Star Palette</strong>
                                <button
                                    onClick={() => setMenuOpen(false)}
                                    style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '16px' }}
                                >
                                    ✕
                                </button>
                            </div>
                            {Object.keys(palettes).map(key => (
                                <button
                                    key={key}
                                    onClick={() => setTheme(key)}
                                    style={{
                                        background: theme === key ? 'rgba(255,255,255,0.2)' : 'transparent',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        color: theme === key ? '#fff' : '#ccc',
                                        padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                                        fontSize: '12px', textAlign: 'left', transition: 'all 0.2s',
                                        display: 'flex', alignItems: 'center', gap: '8px'
                                    }}
                                >
                                    <span style={{
                                        width: '10px', height: '10px', borderRadius: '50%',
                                        background: palettes[key].stars[0], display: 'inline-block'
                                    }}></span>
                                    {palettes[key].name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </Html>

            <points
                ref={pointsRef}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    const idx = e.index;
                    if (meta[idx]) {
                        setHovered({
                            ...meta[idx],
                            x: positions[idx * 3],
                            y: positions[idx * 3 + 1],
                            z: positions[idx * 3 + 2]
                        });
                    }
                }}
                onPointerOut={() => setHovered(null)}
            >
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={positions.length / 3}
                        array={positions}
                        itemSize={3}
                    />
                    <bufferAttribute
                        attach="attributes-color"
                        count={colors.length / 3}
                        array={colors}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.6} // Slightly larger for texture
                    map={starTexture}
                    vertexColors
                    transparent
                    alphaTest={0.5}
                    opacity={0.9}
                    sizeAttenuation
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </points>

            {/* Render stars/days */}
            {data.map((d, i) => {
                const idx = i;

                // If it's a significant day (ILYs), render a BIG 5-pointed star
                if (d.ilyCount > 0) {
                    const scale = 0.15 + (d.ilyCount * 0.05);

                    // Dynamic Theme Coloring
                    const p = palettes[theme];
                    let starColor;

                    if (d.ilyCount > 5) {
                        // Special intense stars
                        starColor = p.special[i % p.special.length];
                    } else {
                        // Regular stars
                        starColor = p.stars[i % p.stars.length];
                    }

                    return (
                        <TopStar
                            key={i}
                            position={[positions[idx * 3], positions[idx * 3 + 1], positions[idx * 3 + 2]]}
                            scale={scale}
                            color={starColor}
                        />
                    )
                }
                return null;
            })}

            {hovered && (
                <Html position={[hovered.x, hovered.y, hovered.z]} zIndexRange={[100, 0]}>
                    <div style={{
                        background: 'rgba(0,0,10,0.9)',
                        color: '#fff',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ffffff33',
                        backdropFilter: 'blur(5px)',
                        width: 'max-content'
                    }}>
                        <div style={{ fontSize: '14px', marginBottom: '4px', opacity: 0.7 }}>{hovered.date}</div>

                        {hovered.ilyCount > 0 && (
                            <div style={{ color: palettes[theme].stars[0], fontWeight: 'bold', fontSize: '16px' }}>
                                ★ {hovered.ilyCount} "I Love You"s
                            </div>
                        )}

                        {hovered.laughCount > 0 && (
                            <div style={{ color: '#aaaaff', fontSize: '14px' }}>
                                ☺ {hovered.laughCount} Laughs
                            </div>
                        )}
                    </div>
                </Html>
            )}
        </>
    );
};

// Helper to create a star texture for the particles
function getStarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');

    // Draw a star shape
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const cx = 16, cy = 16, spikes = 5, outerRadius = 15, innerRadius = 7;
    let rot = Math.PI / 2 * 3;
    let x = cx, y = cy;
    const step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
}

// Custom 5-Pointed Star Shape
const TopStar = ({ position, scale, color }) => {
    const meshRef = useRef();

    const shape = useMemo(() => {
        const s = new THREE.Shape();
        const points = 5;
        const outerRadius = 1;
        const innerRadius = 0.5;

        for (let i = 0; i < points * 2; i++) {
            const angle = (i * Math.PI) / points;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
        }
        s.closePath();
        return s;
    }, []);

    const extrudeSettings = useMemo(() => ({
        steps: 1,
        depth: 0.2, // Thickness
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 2
    }), []);

    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.z -= delta * 0.5; // Rotate flat like a wheel
            meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2; // Gentle wobble
        }
    });

    return (
        <mesh ref={meshRef} position={position} scale={[scale, scale, scale]}>
            <extrudeGeometry args={[shape, extrudeSettings]} />
            <meshStandardMaterial
                color={color || "#ffd700"}
                emissive={color || "#ffaa00"}
                emissiveIntensity={0.8}
                roughness={0.2}
                metalness={1}
            />
        </mesh>
    );
};

export default UnifiedGalaxy;
