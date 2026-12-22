import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';

const SECTION_COLORS = [
  new THREE.Color('#c4f041'), // Hero: electric lime
  new THREE.Color('#7dd3fc'), // How It Works: cyan glow
  new THREE.Color('#fb923c'), // Services: warm coral
  new THREE.Color('#c4f041'), // Pricing: electric lime
  new THREE.Color('#86efac'), // Footer CTA: soft mint
];

function AmbientGeometry({
  reducedMotion,
  pointerRef,
  scrollProgressRef,
}: {
  reducedMotion: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  scrollProgressRef: React.RefObject<number>;
}) {
  const viewportWidth = useThree((state) => state.viewport.width);
  const spread = Math.min(4.6, Math.max(1.55, viewportWidth * 0.36));
  const isCompact = viewportWidth < 6.5;
  const geomScale = isCompact ? 0.72 : 1;

  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const octaRef = useRef<THREE.Mesh>(null);
  const icoRef = useRef<THREE.Mesh>(null);
  const torusKnotRef = useRef<THREE.Mesh>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const secondaryLightRef = useRef<THREE.PointLight>(null);
  const targetColor = useRef(new THREE.Color('#c4f041'));

  const particles = useMemo(() => {
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rx = 5.5 + (i % 7) * 1.1;
      const ry = 8.5 + (i % 5) * 1.4;
      const rz = 4.5 + (i % 4) * 1.1;
      arr[i * 3] = rx * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = (t - 0.5) * ry * 1.6;
      arr[i * 3 + 2] = rz * Math.cos(phi) - 3.5;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const scrollProgress = scrollProgressRef.current ?? 0;

    // Smooth color shift based on scroll section
    const scaled = scrollProgress * (SECTION_COLORS.length - 1);
    const idx = Math.floor(scaled);
    const nextIdx = Math.min(idx + 1, SECTION_COLORS.length - 1);
    const frac = scaled - idx;
    targetColor.current.copy(SECTION_COLORS[idx]).lerp(SECTION_COLORS[nextIdx], frac);

    if (accentLightRef.current) {
      accentLightRef.current.color.lerp(targetColor.current, 0.08);
      accentLightRef.current.position.y = THREE.MathUtils.lerp(
        accentLightRef.current.position.y,
        3.5 - scrollProgress * 7,
        0.06
      );
      accentLightRef.current.position.x = THREE.MathUtils.lerp(
        accentLightRef.current.position.x,
        -4 + pointerRef.current.x * 2.5,
        0.05
      );
    }

    if (secondaryLightRef.current) {
      secondaryLightRef.current.position.x = THREE.MathUtils.lerp(
        secondaryLightRef.current.position.x,
        4 - pointerRef.current.x * 1.5,
        0.04
      );
    }

    if (reducedMotion) return;

    if (groupRef.current) {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        scrollProgress * 5.2 - 1.2 + Math.sin(t * 0.55) * 0.22,
        0.06
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        scrollProgress * Math.PI * 0.75 + pointerRef.current.x * 0.12 + Math.sin(t * 0.35) * 0.15,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        pointerRef.current.y * 0.06 + Math.cos(t * 0.4) * 0.06,
        0.05
      );
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.09;
      ringARef.current.rotation.x = 1.15 + scrollProgress * 0.8;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.z -= delta * 0.07;
      ringBRef.current.rotation.y = -0.45 + scrollProgress * 1.1;
    }

    if (octaRef.current) {
      octaRef.current.rotation.x += delta * 0.18;
      octaRef.current.rotation.y += delta * 0.24;
    }

    if (icoRef.current) {
      icoRef.current.rotation.x -= delta * 0.14;
      icoRef.current.rotation.z += delta * 0.2;
    }

    if (torusKnotRef.current) {
      const t = state.clock.elapsedTime;
      torusKnotRef.current.rotation.y += delta * 0.15;
      torusKnotRef.current.rotation.x = Math.sin(t * 0.3) * 0.25 + scrollProgress * 1.4;
    }
  });

  return (
    <>
      <ambientLight intensity={0.22} />
      <pointLight
        ref={accentLightRef}
        position={[-4, 3.5, 2]}
        intensity={18}
        distance={22}
        decay={2}
        color="#c4f041"
      />
      <pointLight
        ref={secondaryLightRef}
        position={[4.5, -2.5, 1]}
        intensity={12}
        distance={20}
        decay={2}
        color="#7dd3fc"
      />

      <group ref={groupRef}>
        {/* Far atmospheric starfield */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particles, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.042}
            color="#d4f3ff"
            transparent
            opacity={0.34}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        {/* Left upper luminous ring */}
        <mesh ref={ringARef} position={[-spread, 1.4, -3.5]} rotation={[1.15, 0.25, 0]} scale={geomScale}>
          <torusGeometry args={[1.9, 0.022, 12, 96]} />
          <meshStandardMaterial
            color="#c4f041"
            emissive="#c4f041"
            emissiveIntensity={1.05}
            transparent
            opacity={isCompact ? 0.42 : 0.3}
          />
        </mesh>

        {/* Right middle cyan ring */}
        <mesh ref={ringBRef} position={[spread, -1.9, -4.2]} rotation={[0.7, -0.45, 0.2]} scale={geomScale}>
          <torusGeometry args={[2.35, 0.02, 12, 96]} />
          <meshStandardMaterial
            color="#7dd3fc"
            emissive="#7dd3fc"
            emissiveIntensity={0.95}
            transparent
            opacity={isCompact ? 0.38 : 0.28}
          />
        </mesh>

        {/* Sculpted metallic-dark floating solids distributed across scroll height */}
        <Float speed={reducedMotion ? 0 : 1.1} floatIntensity={reducedMotion ? 0 : 0.45}>
          <mesh ref={octaRef} position={[-spread * 0.88, -2.4, -2.2]} scale={geomScale}>
            <octahedronGeometry args={[0.72, 0]} />
            <meshPhysicalMaterial
              color="#121726"
              emissive="#7dd3fc"
              emissiveIntensity={0.28}
              metalness={0.75}
              roughness={0.18}
              wireframe={false}
              transparent
              opacity={0.76}
            />
          </mesh>
        </Float>

        <Float speed={reducedMotion ? 0 : 1.3} floatIntensity={reducedMotion ? 0 : 0.5}>
          <mesh ref={icoRef} position={[spread * 0.92, 2.2, -3.2]} scale={geomScale}>
            <icosahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#fb923c"
              emissiveIntensity={0.45}
              wireframe
              transparent
              opacity={isCompact ? 0.45 : 0.32}
            />
          </mesh>
        </Float>

        <Float speed={reducedMotion ? 0 : 0.9} floatIntensity={reducedMotion ? 0 : 0.4}>
          <mesh ref={torusKnotRef} position={[spread * 0.82, -5.0, -3.4]} scale={geomScale}>
            <torusKnotGeometry args={[0.78, 0.16, 72, 12]} />
            <meshPhysicalMaterial
              color="#0f172a"
              emissive="#86efac"
              emissiveIntensity={0.32}
              metalness={0.8}
              roughness={0.22}
              transparent
              opacity={0.62}
            />
          </mesh>
        </Float>
      </group>
    </>
  );
}

class AmbientErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function AmbientStage() {
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);
  const maxScrollRef = useRef(1);
  const [dpr, setDpr] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const updateMaxScroll = () => {
      maxScrollRef.current = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = THREE.MathUtils.clamp(
        window.scrollY / maxScrollRef.current,
        0,
        1
      );
    };
    const onScroll = () => {
      scrollProgressRef.current = THREE.MathUtils.clamp(
        window.scrollY / maxScrollRef.current,
        0,
        1
      );
    };
    updateMaxScroll();
    window.addEventListener('resize', updateMaxScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const onMove = (e: PointerEvent) => {
      if (mq.matches) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      mq.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', updateMaxScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const frameloop = reducedMotion || !pageVisible ? 'demand' : 'always';

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_15%,rgba(196,240,65,0.06),transparent_48%),radial-gradient(ellipse_at_85%_55%,rgba(125,211,252,0.06),transparent_50%),radial-gradient(ellipse_at_50%_95%,rgba(251,146,60,0.05),transparent_45%)]" />
      <AmbientErrorBoundary>
        <Canvas
          dpr={dpr}
          frameloop={frameloop}
          camera={{ position: [0, 0, 7.5], fov: 48 }}
          gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        >
          <PerformanceMonitor
            onIncline={() => setDpr(1.25)}
            onDecline={() => setDpr(0.85)}
          />
          <AmbientGeometry
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
          />
        </Canvas>
      </AmbientErrorBoundary>
    </div>
  );
}
