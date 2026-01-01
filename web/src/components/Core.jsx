import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Core = () => {
    const pointsRef = useRef();

    // Create a dense cloud of particles at the center
    const particleCount = 2000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorInside = new THREE.Color('#fffdb3'); // Bright warm white
    const colorOutside = new THREE.Color('#ff8c00'); // Deep orange

    for (let i = 0; i < particleCount; i++) {
        // Gaussian distribution for a dense core
        const x = (Math.random() - 0.5) * 5;
        const y = (Math.random() - 0.5) * 2; // Flatter
        const z = (Math.random() - 0.5) * 5;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        // Color mixing based on distance from center
        const dist = Math.sqrt(x * x + y * y + z * z);
        const mixedColor = colorInside.clone().lerp(colorOutside, dist / 5);

        colors[i * 3] = mixedColor.r;
        colors[i * 3 + 1] = mixedColor.g;
        colors[i * 3 + 2] = mixedColor.b;
    }

    useFrame((state) => {
        if (pointsRef.current) {
            pointsRef.current.rotation.y += 0.002; // Slow rotation of the core
        }
    });

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={particleCount}
                    array={positions}
                    itemSize={3}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={particleCount}
                    array={colors}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.2}
                vertexColors
                transparent
                opacity={0.8}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </points>
    );
};

export default Core;
