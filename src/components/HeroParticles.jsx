import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Points, PointMaterial } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { TYPE_COLORS } from "../lib/constants";

function ParticleCloud({ activeType }) {
  const ref = useRef();
  const color = TYPE_COLORS[activeType] || TYPE_COLORS.electric;
  const positions = useMemo(() => {
    const total = 1200;
    const data = new Float32Array(total * 3);
    for (let index = 0; index < total; index += 1) {
      const radius = 1.6 + Math.random() * 4.6;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 3.4;
      data[index * 3] = Math.cos(angle) * radius;
      data[index * 3 + 1] = height;
      data[index * 3 + 2] = Math.sin(angle) * radius;
    }
    return data;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.08;
    ref.current.rotation.x = Math.sin(clock.elapsedTime * 0.18) * 0.1;
  });

  return (
    <Float speed={1.8} floatIntensity={0.8}>
      <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color={color}
          size={0.035}
          sizeAttenuation
          depthWrite={false}
          opacity={0.7}
        />
      </Points>
    </Float>
  );
}

export default function HeroParticles({ activeType }) {
  return (
    <div className="particle-stage" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 7], fov: 55 }} dpr={[1, 1.6]}>
        <ambientLight intensity={0.9} />
        <ParticleCloud activeType={activeType} />
      </Canvas>
    </div>
  );
}
