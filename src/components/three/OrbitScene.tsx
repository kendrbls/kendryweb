import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';

const STEP_COLORS = [
  new THREE.Color('#c4f041'), // Paso 01
  new THREE.Color('#7dd3fc'), // Paso 02
  new THREE.Color('#fb923c'), // Paso 03
];

interface OrbitRigProps {
  activeStep: number;
  progressRef: React.RefObject<number>;
  reducedMotion: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
}

function OrbitRig({ activeStep, progressRef, reducedMotion, pointerRef }: OrbitRigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<Array<THREE.Mesh | null>>([]);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const targetColor = useRef(new THREE.Color('#c4f041'));

  useFrame((state, delta) => {
    targetColor.current.copy(STEP_COLORS[activeStep] ?? STEP_COLORS[0]);

    if (innerCoreRef.current) {
      const mat = innerCoreRef.current.material as THREE.MeshStandardMaterial;
      mat.color.lerp(targetColor.current, 0.08);
      mat.emissive.lerp(targetColor.current, 0.08);
      if (!reducedMotion) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.06;
        innerCoreRef.current.scale.setScalar(pulse);
      }
    }

    if (coreLightRef.current) {
      coreLightRef.current.color.lerp(targetColor.current, 0.08);
    }

    if (reducedMotion) return;

    const p = progressRef.current ?? 0;
    const t = state.clock.elapsedTime;

    if (rigRef.current) {
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        pointerRef.current.x * 0.25 + p * 0.8,
        0.06
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        pointerRef.current.y * 0.16 + 0.12,
        0.06
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.3;
      ring1Ref.current.rotation.x = 1.18 + Math.sin(t * 0.4) * 0.08 + p * 0.35;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.24;
      ring2Ref.current.rotation.y = 0.65 + p * 0.55;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += delta * 0.2;
      ring3Ref.current.rotation.z = -0.5 + p * 0.65;
    }

    // 6 orbiting glass spheres synchronized with the orbital ring feel
    satellitesRef.current.forEach((sat, i) => {
      if (!sat) return;
      const speed = 0.45 + (i % 3) * 0.1;
      const angle = (i * Math.PI * 2) / 6 + t * speed * 0.42 + p * Math.PI * 1.1;
      const rx = 2.05 + (i % 2) * 0.22;
      const ry = 0.85 + (i % 3) * 0.26;
      const rz = 1.45;
      sat.position.set(
        Math.cos(angle) * rx,
        Math.sin(angle * (i % 2 === 0 ? 1 : -1)) * ry,
        Math.sin(angle) * rz
      );
      const scale = 0.8 + ((Math.sin(angle) + 1) * 0.5) * 0.45;
      sat.scale.setScalar(scale);
    });
  });

  const satColors = ['#c4f041', '#7dd3fc', '#fb923c', '#86efac', '#e0f2fe', '#c4f041'];

  return (
    <group ref={rigRef}>
      <pointLight ref={coreLightRef} position={[0, 0, 0]} intensity={14} distance={9} decay={2} color="#c4f041" />

      {/* Central Liquid Glass 3D Sphere */}
      <Float
        speed={reducedMotion ? 0 : 1.8}
        rotationIntensity={reducedMotion ? 0 : 0.2}
        floatIntensity={reducedMotion ? 0 : 0.25}
      >
        <group>
          {/* Glowing inner core */}
          <mesh ref={innerCoreRef}>
            <icosahedronGeometry args={[0.72, 2]} />
            <meshStandardMaterial
              color="#c4f041"
              emissive="#c4f041"
              emissiveIntensity={1.35}
              roughness={0.2}
              metalness={0.15}
            />
          </mesh>

          {/* Outer Liquid Glass shell (using clearcoat + iridescence + opacity to avoid double FBO cost across 3 canvases) */}
          <mesh>
            <sphereGeometry args={[1.18, 48, 48]} />
            <meshPhysicalMaterial
              color="#e0f2fe"
              transparent
              opacity={0.22}
              roughness={0.06}
              metalness={0.08}
              ior={1.45}
              clearcoat={1}
              clearcoatRoughness={0.05}
              iridescence={0.9}
              iridescenceIOR={1.32}
              iridescenceThicknessMinimum={140}
              iridescenceThicknessMaximum={420}
              reflectivity={1}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>

      {/* 3 inclined 3D orbital rings */}
      <mesh ref={ring1Ref} rotation={[1.18, 0.25, 0]}>
        <torusGeometry args={[2.05, 0.022, 16, 110]} />
        <meshPhysicalMaterial
          color="#c4f041"
          emissive="#c4f041"
          emissiveIntensity={0.95}
          roughness={0.15}
          metalness={0.5}
          transparent
          opacity={0.72}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-0.85, 0.65, 0.2]}>
        <torusGeometry args={[2.28, 0.018, 16, 110]} />
        <meshPhysicalMaterial
          color="#7dd3fc"
          emissive="#7dd3fc"
          emissiveIntensity={0.9}
          roughness={0.15}
          metalness={0.5}
          transparent
          opacity={0.62}
        />
      </mesh>
      <mesh ref={ring3Ref} rotation={[0.45, -0.5, -0.5]}>
        <torusGeometry args={[1.82, 0.014, 16, 100]} />
        <meshPhysicalMaterial
          color="#fb923c"
          emissive="#fb923c"
          emissiveIntensity={0.75}
          roughness={0.15}
          metalness={0.45}
          transparent
          opacity={0.52}
        />
      </mesh>

      {/* 6 Liquid Glass satellite spheres */}
      {satColors.map((col, i) => (
        <mesh
          key={i}
          ref={(el) => {
            satellitesRef.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshPhysicalMaterial
            color={col}
            emissive={col}
            emissiveIntensity={0.85}
            roughness={0.08}
            metalness={0.2}
            clearcoat={1}
            iridescence={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

class OrbitErrorBoundary extends React.Component<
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
        <div className="flex h-full w-full items-center justify-center">
          <div className="h-32 w-32 rounded-full bg-[#c4f041] shadow-[0_0_55px_rgba(196,240,65,0.45)]" />
        </div>
      );
    }
    return this.props.children;
  }
}

export default function OrbitScene({
  activeStep,
  progressRef,
}: {
  activeStep: number;
  progressRef: React.RefObject<number>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [dpr, setDpr] = useState(1.25);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const onMove = (e: PointerEvent) => {
      if (mq.matches) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const el = wrapRef.current;
    let observer: IntersectionObserver | null = null;
    if (el) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => setInView(entry.isIntersecting));
        },
        { rootMargin: '180px' }
      );
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('pointermove', onMove);
      observer?.disconnect();
    };
  }, []);

  const frameloop = reducedMotion || !inView ? 'demand' : 'always';

  return (
    <div ref={wrapRef} className="relative h-full w-full" aria-hidden="true">
      <OrbitErrorBoundary>
        <Canvas
          dpr={dpr}
          frameloop={frameloop}
          camera={{ position: [0, 0, 5.6], fov: 44 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <PerformanceMonitor
            onIncline={() => setDpr(1.5)}
            onDecline={() => setDpr(1)}
          />
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 5, 5]} intensity={1.7} color="#e0f2fe" />
          <pointLight position={[-4, -2, 3]} intensity={9} color="#7dd3fc" distance={12} decay={2} />

          <Environment resolution={128}>
            <Lightformer form="rect" intensity={3.5} color="#7dd3fc" scale={[6, 2, 1]} position={[0, 4, -3]} />
            <Lightformer form="rect" intensity={4} color="#c4f041" scale={[5, 1.5, 1]} position={[-4, 0, 2]} rotation={[0, Math.PI / 2, 0]} />
            <Lightformer form="ring" intensity={2.5} color="#fb923c" scale={2.5} position={[4, -2, 2]} rotation={[0, -Math.PI / 2, 0]} />
          </Environment>

          <OrbitRig
            activeStep={activeStep}
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
          />
        </Canvas>
      </OrbitErrorBoundary>
    </div>
  );
}
