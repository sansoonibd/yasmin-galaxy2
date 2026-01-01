import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import Core from './Core';
import UnifiedGalaxy from './UnifiedGalaxy';

const GalaxyScene = ({ data }) => {
    return (
        <Canvas camera={{ position: [0, 20, 40], fov: 60 }}>
            <color attach="background" args={['#000005']} />

            {/* Ambient light for base visibility */}
            <ambientLight intensity={0.2} />

            {/* Central light to simulate the core's glow */}
            <pointLight position={[0, 0, 0]} intensity={2} color="#ffaa00" distance={50} decay={2} />

            <group rotation={[Math.PI / 6, 0, 0]}> {/* Tilt the galaxy slightly */}
                <Core />
                <UnifiedGalaxy data={data} />
            </group>

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <OrbitControls enablePan={false} maxDistance={100} minDistance={5} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
    );
};

export default GalaxyScene;
