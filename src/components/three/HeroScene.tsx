import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer, PerformanceMonitor, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface SceneContentProps {
  reducedMotion: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  scrollRatioRef: React.RefObject<number>;
}

function ParticleField({ count = 140, reducedMotion }: { count?: number; reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const phi = Math.acos(1 - 2 * t);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 3.2 + (i % 5) * 0.55;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
      arr[i * 3 + 2] = r * Math.cos(phi) - 0.5;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.045;
    pointsRef.current.rotation.x += delta * 0.015;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.032}
        color="#a5f3fc"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function SyncPulses({ reducedMotion }: { reducedMotion: boolean }) {
  const orb1Ref = useRef<THREE.Mesh>(null);
  const orb2Ref = useRef<THREE.Mesh>(null);
  const orb3Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (orb1Ref.current) {
      const a = t * 1.15;
      orb1Ref.current.position.set(
        0.1 + Math.cos(a) * 2.35,
        Math.sin(a) * 2.35 * 0.35,
        -0.15 + Math.sin(a) * 2.35 * 0.9
      );
    }

    if (orb2Ref.current) {
      const b = -t * 0.85 + Math.PI * 0.7;
      orb2Ref.current.position.set(
        0.1 + Math.cos(b) * 2.65,
        Math.sin(b) * 2.65 * 0.55,
        -0.15 + Math.sin(b) * 2.65 * 0.75
      );
    }

    if (orb3Ref.current) {
      const c = t * 1.45 + Math.PI * 1.4;
      const p = (Math.sin(c) + 1) * 0.5;
      // Travels back and forth between the Android phone and the web slab
      orb3Ref.current.position.set(
        THREE.MathUtils.lerp(1.45, -0.25, p),
        THREE.MathUtils.lerp(-0.2, 0.28, p) + Math.sin(p * Math.PI) * 0.55,
        THREE.MathUtils.lerp(0.85, 0.16, p)
      );
      const s = 0.75 + Math.sin(p * Math.PI) * 0.55;
      orb3Ref.current.scale.setScalar(s);
    }
  });

  return (
    <>
      <mesh ref={orb1Ref} position={[2.45, 0, -0.15]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={2.6} />
      </mesh>
      <mesh ref={orb2Ref} position={[-2.4, 0.5, 0.2]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={2.4} />
      </mesh>
      <mesh ref={orb3Ref} position={[0.6, 0.25, 0.55]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={2.5} />
      </mesh>
    </>
  );
}

function WebAndMobileSculpture({ reducedMotion, pointerRef, scrollRatioRef }: SceneContentProps) {
  const viewportWidth = useThree((state) => state.viewport.width);
  const sculptureScale = viewportWidth < 4.4 ? 0.76 : viewportWidth < 5.2 ? 0.86 : 1;

  const rigRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (cursorLightRef.current) {
      cursorLightRef.current.position.x = THREE.MathUtils.lerp(
        cursorLightRef.current.position.x,
        pointerRef.current.x * 3.4 + (reducedMotion ? 0 : Math.sin(t * 0.8) * 1.4),
        0.09
      );
      cursorLightRef.current.position.y = THREE.MathUtils.lerp(
        cursorLightRef.current.position.y,
        -pointerRef.current.y * 2.2 + (reducedMotion ? 0 : Math.cos(t * 0.65) * 0.9),
        0.09
      );
    }

    if (reducedMotion) return;

    const scrollRatio = scrollRatioRef.current ?? 0;
    // Organic continuous sway so mobile/touch users see lively 3D motion without a mouse
    const swayX = Math.sin(t * 0.65) * 0.085;
    const swayY = Math.cos(t * 0.45) * 0.16;
    const targetX = pointerRef.current.y * 0.22 + scrollRatio * 0.28 + swayX;
    const targetY = -0.25 + pointerRef.current.x * 0.35 + scrollRatio * 0.42 + swayY;

    if (rigRef.current) {
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetX, 0.06);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetY, 0.06);
      rigRef.current.position.y = THREE.MathUtils.lerp(
        rigRef.current.position.y,
        0.05 + scrollRatio * 0.45,
        0.06
      );
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.28;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.18;
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.09;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  return (
    <>
      {/* Cursor-tracking specular highlight light */}
      <pointLight
        ref={cursorLightRef}
        position={[0, 0, 2.8]}
        intensity={10}
        distance={9}
        decay={2}
        color="#f0f9ff"
      />

      <group ref={rigRef} position={[-0.1, 0.05, 0]} rotation={[0.08, -0.25, 0]} scale={sculptureScale}>
        {/* Main floating dark-glass website slab */}
        <Float
          speed={reducedMotion ? 0 : 1.6}
          rotationIntensity={reducedMotion ? 0 : 0.18}
          floatIntensity={reducedMotion ? 0 : 0.35}
        >
          <group position={[-0.25, 0.1, 0]}>
            {/* Outer frame */}
            <RoundedBox args={[3.15, 2.05, 0.14]} radius={0.12} smoothness={4}>
              <meshPhysicalMaterial
                color="#121828"
                metalness={0.35}
                roughness={0.1}
                clearcoat={1}
                clearcoatRoughness={0.07}
                iridescence={0.55}
                iridescenceIOR={1.3}
                iridescenceThicknessMinimum={120}
                iridescenceThicknessMaximum={360}
                reflectivity={1}
              />
            </RoundedBox>

            {/* Top browser bar accent */}
            <RoundedBox args={[2.75, 0.16, 0.04]} radius={0.04} position={[0, 0.78, 0.08]}>
              <meshStandardMaterial color="#1d2233" metalness={0.25} roughness={0.35} />
            </RoundedBox>
            {/* Traffic dots */}
            <mesh position={[-1.18, 0.78, 0.11]}>
              <sphereGeometry args={[0.036, 16, 16]} />
              <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[-1.06, 0.78, 0.11]}>
              <sphereGeometry args={[0.036, 16, 16]} />
              <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={1.4} />
            </mesh>
            <mesh position={[-0.94, 0.78, 0.11]}>
              <sphereGeometry args={[0.036, 16, 16]} />
              <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={1.4} />
            </mesh>

            {/* Editable content blocks floating in front of the web canvas */}
            <RoundedBox args={[1.55, 0.86, 0.08]} radius={0.08} position={[-0.55, 0.14, 0.13]}>
              <meshPhysicalMaterial
                color="#1a2135"
                metalness={0.3}
                roughness={0.18}
                clearcoat={0.85}
              />
            </RoundedBox>
            {/* Lime glowing headline bar */}
            <RoundedBox args={[1.18, 0.14, 0.05]} radius={0.03} position={[-0.6, 0.34, 0.19]}>
              <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={1.55} roughness={0.22} />
            </RoundedBox>
            <RoundedBox args={[0.85, 0.09, 0.05]} radius={0.025} position={[-0.76, 0.14, 0.19]}>
              <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.95} roughness={0.28} />
            </RoundedBox>

            {/* Right gallery block + layered floating card with extra Z depth */}
            <RoundedBox args={[0.92, 0.86, 0.09]} radius={0.08} position={[0.86, 0.14, 0.15]}>
              <meshPhysicalMaterial
                color="#fb923c"
                emissive="#fb923c"
                emissiveIntensity={0.38}
                metalness={0.18}
                roughness={0.2}
                clearcoat={0.95}
              />
            </RoundedBox>
            <RoundedBox args={[0.58, 0.24, 0.05]} radius={0.05} position={[0.86, 0.14, 0.28]}>
              <meshPhysicalMaterial
                color="#fff7ed"
                emissive="#fb923c"
                emissiveIntensity={0.25}
                metalness={0.1}
                roughness={0.25}
                clearcoat={0.9}
              />
            </RoundedBox>

            {/* Bottom modular cards */}
            <RoundedBox args={[0.82, 0.44, 0.07]} radius={0.06} position={[-0.92, -0.62, 0.12]}>
              <meshStandardMaterial color="#86efac" emissive="#86efac" emissiveIntensity={0.28} roughness={0.26} />
            </RoundedBox>
            <RoundedBox args={[0.82, 0.44, 0.07]} radius={0.06} position={[0, -0.62, 0.12]}>
              <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.32} roughness={0.26} />
            </RoundedBox>
            <RoundedBox args={[0.82, 0.44, 0.07]} radius={0.06} position={[0.92, -0.62, 0.12]}>
              <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={0.32} roughness={0.26} />
            </RoundedBox>
          </group>
        </Float>

        {/* Foreground Mobile App Controller ("Edit from Android") */}
        <Float
          speed={reducedMotion ? 0 : 2.1}
          rotationIntensity={reducedMotion ? 0 : 0.25}
          floatIntensity={reducedMotion ? 0 : 0.45}
        >
          <group position={[1.45, -0.45, 0.85]} rotation={[-0.08, -0.35, 0.08]}>
            {/* Subtle metallic glowing rim shell behind phone */}
            <RoundedBox args={[0.99, 1.85, 0.08]} radius={0.13} smoothness={4} position={[0, 0, -0.02]}>
              <meshStandardMaterial color="#1f2937" emissive="#c4f041" emissiveIntensity={0.22} metalness={0.85} roughness={0.2} />
            </RoundedBox>
            <RoundedBox args={[0.96, 1.82, 0.11]} radius={0.12} smoothness={4}>
              <meshPhysicalMaterial
                color="#101524"
                metalness={0.55}
                roughness={0.09}
                clearcoat={1}
                clearcoatRoughness={0.06}
                iridescence={0.6}
                iridescenceIOR={1.32}
                iridescenceThicknessMinimum={120}
                iridescenceThicknessMaximum={380}
              />
            </RoundedBox>
            {/* Phone screen */}
            <RoundedBox args={[0.82, 1.64, 0.03]} radius={0.08} position={[0, 0, 0.055]}>
              <meshStandardMaterial color="#151926" roughness={0.28} metalness={0.12} />
            </RoundedBox>
            {/* Edit toggle pill inside phone */}
            <RoundedBox args={[0.62, 0.22, 0.03]} radius={0.05} position={[0, 0.46, 0.08]}>
              <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={1.45} />
            </RoundedBox>
            {/* Gallery preview tiles inside phone */}
            <RoundedBox args={[0.28, 0.28, 0.03]} radius={0.04} position={[-0.17, 0.08, 0.08]}>
              <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.75} />
            </RoundedBox>
            <RoundedBox args={[0.28, 0.28, 0.03]} radius={0.04} position={[0.17, 0.08, 0.08]}>
              <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={0.75} />
            </RoundedBox>
            {/* Save pulse button */}
            <mesh ref={pulseRef} position={[0, -0.45, 0.09]}>
              <torusGeometry args={[0.14, 0.028, 16, 48]} />
              <meshStandardMaterial color="#86efac" emissive="#86efac" emissiveIntensity={1.5} />
            </mesh>
          </group>
        </Float>

        {/* Luminous orbital connection rings */}
        <mesh ref={ringRef} rotation={[1.25, 0.35, 0]} position={[0.1, 0, -0.15]}>
          <torusGeometry args={[2.35, 0.016, 16, 120]} />
          <meshStandardMaterial color="#c4f041" emissive="#c4f041" emissiveIntensity={1.6} transparent opacity={0.78} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-0.95, 0.45, 0.3]} position={[0.1, 0, -0.15]}>
          <torusGeometry args={[2.65, 0.012, 16, 120]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={1.35} transparent opacity={0.58} />
        </mesh>

        {/* Live traveling sync orbs */}
        <SyncPulses reducedMotion={reducedMotion} />

        {/* Floating geometric accent primitives */}
        <Float speed={reducedMotion ? 0 : 2.6} floatIntensity={reducedMotion ? 0 : 0.6}>
          <mesh position={[-2.1, 1.05, 0.45]} rotation={[0.5, 0.6, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#7dd3fc" emissiveIntensity={0.95} metalness={0.35} roughness={0.18} />
          </mesh>
        </Float>
        <Float speed={reducedMotion ? 0 : 2.2} floatIntensity={reducedMotion ? 0 : 0.55}>
          <mesh position={[-1.95, -1.0, 0.7]} rotation={[0.2, 0.4, 0.8]}>
            <icosahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={0.9} metalness={0.28} roughness={0.22} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

class CanvasErrorBoundary extends React.Component<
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
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center rounded-3xl border border-white/10 bg-[#11131b]/70">
          <div className="h-44 w-44 rounded-full bg-gradient-to-tr from-[#c4f041]/30 via-[#7dd3fc]/25 to-[#fb923c]/30 blur-2xl" />
        </div>
      );
    }
    return this.props.children;
  }
}

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollRatioRef = useRef(0);
  const [dpr, setDpr] = useState(1.25);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener('change', updateMotion);

    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    const onScroll = () => {
      scrollRatioRef.current = THREE.MathUtils.clamp(window.scrollY / 900, 0, 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const handleMove = (e: PointerEvent) => {
      if (mq.matches) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', handleMove, { passive: true });

    const node = containerRef.current;
    let observer: IntersectionObserver | null = null;
    const handleVisibility = (e: Event) => {
      const ce = e as Event & { skipped?: boolean };
      if (typeof ce.skipped === 'boolean') {
        setInView(!ce.skipped);
      }
    };

    if (node) {
      node.addEventListener('contentvisibilityautostatechange', handleVisibility);
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => setInView(entry.isIntersecting));
        },
        { rootMargin: '150px' }
      );
      observer.observe(node);
    }

    return () => {
      mq.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', handleMove);
      if (node) node.removeEventListener('contentvisibilityautostatechange', handleVisibility);
      observer?.disconnect();
    };
  }, []);

  const frameloop = reducedMotion || !inView || !pageVisible ? 'demand' : 'always';

  return (
    <div
      ref={containerRef}
      className="heavy-3d-stage relative h-full w-full select-none"
      aria-hidden="true"
    >
      {/* Ambient studio radial glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_62%_45%,rgba(196,240,65,0.14),rgba(125,211,252,0.09)_35%,transparent_72%)]" />

      <CanvasErrorBoundary>
        <Canvas
          dpr={dpr}
          frameloop={frameloop}
          camera={{ position: [0, 0.1, 7.2], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <PerformanceMonitor
            onIncline={() => setDpr(1.5)}
            onDecline={() => setDpr(1)}
          />

          {/* 3-point studio lighting */}
          <ambientLight intensity={0.48} />
          <directionalLight position={[5, 6, 5]} intensity={1.9} color="#e0f2fe" />
          <pointLight position={[-4, 3, 4]} intensity={13} color="#c4f041" distance={14} decay={2} />
          <pointLight position={[4, -3, 3]} intensity={11} color="#7dd3fc" distance={14} decay={2} />
          <pointLight position={[0, -4, -2]} intensity={8} color="#fb923c" distance={12} decay={2} />

          {/* Procedural studio reflections without external HDR fetches */}
          <Environment resolution={128}>
            <group rotation={[-Math.PI / 4, 0, 0]}>
              <Lightformer
                form="rect"
                intensity={3.8}
                color="#7dd3fc"
                scale={[8, 2, 1]}
                position={[0, 4, -4]}
              />
              <Lightformer
                form="rect"
                intensity={4.2}
                color="#c4f041"
                scale={[6, 1.5, 1]}
                position={[-5, 1, 2]}
                rotation={[0, Math.PI / 2, 0]}
              />
              <Lightformer
                form="ring"
                intensity={2.8}
                color="#fb923c"
                scale={3}
                position={[5, -2, 2]}
                rotation={[0, -Math.PI / 2, 0]}
              />
            </group>
          </Environment>

          <ParticleField reducedMotion={reducedMotion} />
          <WebAndMobileSculpture
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
            scrollRatioRef={scrollRatioRef}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
