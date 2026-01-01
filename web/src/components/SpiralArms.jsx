import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const SpiralArms = ({ data }) => {
    const pointsRef = useRef();
    const [hovered, setHovered] = useState(null);

    const { positions, colors } = useMemo(() => {
        const pointCount = data.length;
        const pos = new Float32Array(pointCount * 3);
        const col = new Float32Array(pointCount * 3);

        // Spiral Parameters
        const a = 0.5; // Spiral tightness
        const b = 0.2; // Spiral expansion rate

        data.forEach((d, i) => {
            // Find index of this date relative to start in the list to determine 't' (time/angle)
            // Since data is sorted (or we assume roughly chronological), we can use index.
            // A better way would be actual date arithmetic if we had start date.
            // Let's rely on index for simplicity of visual flow.

            // Map index to angle 'theta'
            // We want multiple rotations, say 4 full turns for 2 years
            const theta = 5 + (i / pointCount) * 20; // Start at offset 5 to leave room for core

            // Logarithmic spiral: r = a * e^(b * theta)
            // Adjusting for better visual fit:
            // Let's use a simpler arithmetic spiral or golden spiral approximation for dust lanes
            const r = theta * 1.5;

            // Add some "arm" variance (e.g. 2 arms)
            // We can offset theta by PI for half the points to create a second arm?
            // Or just one continuous stream representing time.
            // Let's do one continuous stream of time.

            const x = r * Math.cos(theta);
            const z = r * Math.sin(theta);

            // Random Y offset for depth (the disk thickness)
            // Thicker at center, thinner at edges? Or uniform?
            const y = (Math.random() - 0.5) * 2;

            // Apply some noise strictly along the arm width
            const armWidth = 1 + (r * 0.1);
            const randomOffset = (Math.random() - 0.5) * armWidth;

            // Store
            pos[i * 3] = x + (Math.cos(theta) * randomOffset);
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = z + (Math.sin(theta) * randomOffset);

            // Colors: Blue, Cyan, Purple, Silver
            const palette = [
                new THREE.Color('#4287f5'), // Blue
                new THREE.Color('#a442f5'), // Purple
                new THREE.Color('#42f5e9'), // Cyan
                new THREE.Color('#cccccc'), // Silver
            ];

            // Color choice can be random or based on intensity (count)
            const color = palette[Math.floor(Math.random() * palette.length)];

            // Make higher laugh counts brighter??
            if (d.count > 10) {
                color.addScalar(0.2);
            }

            col[i * 3] = color.r;
            col[i * 3 + 1] = color.g;
            col[i * 3 + 2] = color.b;
        });

        return { positions: pos, colors: col };
    }, [data]);

    useFrame(() => {
        if (pointsRef.current) {
            // Rotate slightly slower than core or same?
            // pointsRef.current.rotation.y += 0.001;
        }
    });

    return (
        <>
            <points
                ref={pointsRef}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    // e.index gives us the index in the buffer
                    const pointData = data[e.index];
                    if (pointData) {
                        setHovered({ ...pointData, x: e.point.x, y: e.point.y, z: e.point.z });
                    }
                }}
                onPointerOut={() => setHovered(null)}
            >
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={data.length}
                        array={positions}
                        itemSize={3}
                    />
                    <bufferAttribute
                        attach="attributes-color"
                        count={data.length}
                        array={colors}
                        itemSize={3}
                    />
                </bufferGeometry>
                <pointsMaterial
                    size={0.2} // Slightly larger for easier hovering
                    vertexColors
                    transparent
                    opacity={0.6}
                    sizeAttenuation
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                />
            </points>

            {hovered && (
                <Html position={[hovered.x, hovered.y, hovered.z]} zIndexRange={[100, 0]}>
                    <div style={{
                        background: 'rgba(0,0,20,1)',
                        color: '#ffffff',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '2px solid #4287f5',
                        fontSize: '16px',
                        pointerEvents: 'none',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 0 10px #4287f5'
                    }}>
                        <strong style={{ fontSize: '18px' }}>{hovered.date}</strong><br />
                        Laughs: <span style={{ color: '#42f5e9', fontWeight: 'bold' }}>{hovered.count}</span>
                    </div>
                </Html>
            )}
        </>
    );
};

export default SpiralArms;
