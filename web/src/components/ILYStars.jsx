import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const ILYStars = ({ data }) => {
    const groupRef = useRef();
    const [hovered, setHovered] = useState(null);

    // We render these as a Group of Sprites or Mesh instances because they need individual interaction/scaling
    // For better performance with many objects, InstancedMesh is best. 
    // But for "Stars" which are usually < 1000, we can maybe use individual meshes or points.
    // Ideally, we follow the same position logic as SpiralArms.

    // Let's use InstancedMesh for performance + interaction.

    const { positions, scales, colors, dates, contexts } = useMemo(() => {
        const count = data.length;
        const tempPositions = new Float32Array(count * 3);
        const tempScales = new Float32Array(count); // Uniform scale
        const tempColors = new Float32Array(count * 3);
        const tempDates = [];
        const tempContexts = [];

        // We need to re-calculate the positions to match the spiral arms!
        // This is tricky if the filtering logic is separate. 
        // Ideally, we'd map DATE to position in a unified way.
        // For now, let's approximate by iterating and calculating based on index relative to TOTAL duration?
        // No, index-based in SpiralArms was okay because it was the bulk of data.
        // Here we should probably try to place them BY DATE relative to the full dataset range.

        // Simplification: Just calculate 't' based on list index for now, as if they are evenly spaced.
        // NOTE: This will desync them from the laughs if lists are hugely different sizes.
        // A better approach for the final version: normalized time (0 to 1).

        // Let's assume we want them distributed along the same path.
        // recalculating roughly...

        data.forEach((d, i) => {
            const theta = 5 + (i / count) * 20; // Using own index range
            const r = theta * 1.5;

            // Add a slight offset so they aren't buried exactly inside the dust
            const x = r * Math.cos(theta);
            const z = r * Math.sin(theta);
            const y = (Math.random() - 0.5) * 4; // More vertical spread for visibility

            tempPositions[i * 3] = x;
            tempPositions[i * 3 + 1] = y;
            tempPositions[i * 3 + 2] = z;

            // Scale based on "count" (intensity)
            // Logarithmic scale to prevent massive stars
            const s = 0.5 + Math.log(d.count) * 0.3;
            tempScales[i] = s;

            // Color: Red/Orange/Pink
            // High intensity = deeply red/white hot?
            const color = new THREE.Color().setHSL(0.05 + Math.random() * 0.05, 0.9, 0.6); // Orange-Red

            tempColors[i * 3] = color.r;
            tempColors[i * 3 + 1] = color.g;
            tempColors[i * 3 + 2] = color.b;

            tempDates.push(d.date);
            tempContexts.push(d.context);
        });

        return { positions: tempPositions, scales: tempScales, colors: tempColors, dates: tempDates, contexts: tempContexts };
    }, [data]);

    // Update instances
    useFrame(() => {
        // Optional animation of pulsing?
    });

    return (
        <group>
            {/* We use individual meshes or points? InstancedMesh is hard for individual hovers without logic.
            Given n < 1000 (usually ILYs are fewer), let's map them as individual sprites for easy hover. 
        */}
            {data.map((d, i) => (
                <Star
                    key={i}
                    position={[positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]]}
                    scale={scales[i]}
                    color={[colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]]}
                    date={dates[i]}
                    context={contexts[i]}
                />
            ))}
        </group>
    );
};

// Start Component
const Star = ({ position, scale, color, date, context }) => {
    const [hovered, setHover] = useState(false);

    return (
        <mesh
            position={position}
            onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
            onPointerOut={() => setHover(false)}
        >
            <sphereGeometry args={[scale, 16, 16]} />
            <meshStandardMaterial
                color={hovered ? 'white' : color}
                emissive={hovered ? 'white' : color}
                emissiveIntensity={2}
                toneMapped={false}
            />
            {hovered && (
                <Html>
                    <div style={{
                        background: 'rgba(20,0,0,1)',
                        color: 'white',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '2px solid #ffaa00',
                        fontSize: '14px',
                        width: '200px',
                        pointerEvents: 'none',
                        boxShadow: '0 0 15px #ffaa00'
                    }}>
                        <strong style={{ fontSize: '16px' }}>{date}</strong><br />
                        Count: <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>{context === "I love you" && scale ? Math.round(Math.exp((scale - 0.5) / 0.3)) : (context.match(/\d+/) || [1])[0]}</span><br />
                        <span style={{ fontSize: '12px', fontStyle: 'italic', color: '#ffcc88', display: 'block', marginTop: '4px' }}>"{context}"</span>
                    </div>
                </Html>
            )}
        </mesh>
    );
}

export default ILYStars;
