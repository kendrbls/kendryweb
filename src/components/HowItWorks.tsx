import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import OrbitScene from "./three/OrbitScene";

gsap.registerPlugin(ScrollTrigger);

interface Step {
  num: string;
  title: string;
  desc: string;
  badge: string;
  accent: string;
}

const STEPS: Step[] = [
  {
    num: "01",
    title: "Diseñamos tu página",
    desc: "Creamos una web moderna, rápida y pensada para que tus clientes entiendan lo que ofreces y te escriban con un toque.",
    badge: "Imagen única",
    accent: "#c4f041",
  },
  {
    num: "02",
    title: "Instalas tu app en el celular",
    desc: "Te entregamos una aplicación privada en tu Android o iPhone, sencilla y sin menús complicados.",
    badge: "En tu bolsillo",
    accent: "#7dd3fc",
  },
  {
    num: "03",
    title: "Cambias todo en segundos",
    desc: "Subes fotos nuevas, cambias precios o ajustas horarios desde tu celular y se refleja al instante.",
    badge: "Sin esperas",
    accent: "#fb923c",
  },
];

const ORBIT_TAGS = [
  "Textos",
  "Galería",
  "Horarios",
  "Precios",
  "WhatsApp",
  "Promos",
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [activeStep, setActiveStep] = useState(0);

  // Smooth elliptical 3D orbit for the 6 Liquid Glass capsules (paused when off-screen or tab hidden)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let startTime = performance.now();
    let isVisible = false;
    let isTabActive = !document.hidden;

    const positionPills = (elapsedSec: number) => {
      const compact = window.innerWidth < 480;
      const rx = compact ? 102 : 132;
      const ry = compact ? 74 : 92;
      const p = progressRef.current;

      pillRefs.current.forEach((el, i) => {
        if (!el) return;
        const base = (i * Math.PI * 2) / ORBIT_TAGS.length;
        const angle = base + elapsedSec * 0.28 + p * Math.PI * 1.15;
        const x = Math.cos(angle) * rx;
        const y = Math.sin(angle) * ry;
        const depth = (Math.sin(angle) + 1) * 0.5; // 0 = back, 1 = front
        const scale = 0.8 + depth * 0.24;
        const opacity = 0.58 + depth * 0.42;

        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = depth > 0.48 ? "30" : "5";
      });
    };

    positionPills(0);
    if (prefersReduced) return;

    const tick = (now: number) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }
      positionPills((now - startTime) * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!rafId && isVisible && isTabActive) {
        rafId = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVis = () => {
      isTabActive = !document.hidden;
      if (isTabActive) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVis);

    const section = sectionRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) start();
        else stop();
      },
      { rootMargin: "150px" }
    );
    if (section) observer.observe(section);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      observer.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top top+=68",
            end: "+=960",
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              const progress = self.progress;
              progressRef.current = progress;
              const next = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
              setActiveStep(next);

              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleY: progress });
              }
            },
          });
        }
      );

      // Mobile / tablet scroll-driven orbit acceleration + automatic active step highlight
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          ScrollTrigger.create({
            trigger: sectionRef.current,
            start: "top 85%",
            end: "bottom 20%",
            scrub: 0.5,
            onUpdate: (self) => {
              progressRef.current = self.progress;
              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleY: Math.max(0.15, self.progress) });
              }
            },
          });

          const stepCards = gsap.utils.toArray<HTMLElement>("[data-step-card]");
          stepCards.forEach((card, idx) => {
            ScrollTrigger.create({
              trigger: card,
              start: "top 68%",
              end: "bottom 32%",
              onEnter: () => setActiveStep(idx),
              onEnterBack: () => setActiveStep(idx),
            });
          });
        }
      );

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const stepProgressFraction = (activeStep + 1) / STEPS.length;

  return (
    <section
      id="como-funciona"
      ref={sectionRef}
      className="relative scroll-mt-24 py-8 lg:py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          data-reveal-up
          className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
        >
          <h2 className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.2rem]">
            Tu web siempre viva,{" "}
            <span className="font-['Caveat'] text-3xl font-bold text-[#7dd3fc] sm:text-4xl lg:text-[2.7rem]">
              en 3 pasos
            </span>
          </h2>
          <p className="max-w-sm text-xs text-[#b8c0cc] sm:text-sm">
            Sin esperar días para cambiar un teléfono, una foto o una promoción.
          </p>
        </div>

        <div className="blueprint-frame liquid-glass-surface relative grid items-center gap-6 overflow-hidden rounded-[2rem] p-5 sm:p-6 lg:grid-cols-12 lg:gap-8">
          <span className="blueprint-corner blueprint-corner--tl corner-pulse" aria-hidden="true" />
          <span className="blueprint-corner blueprint-corner--tr corner-pulse" aria-hidden="true" />
          <span className="blueprint-corner blueprint-corner--bl corner-pulse" aria-hidden="true" />
          <span className="blueprint-corner blueprint-corner--br corner-pulse" aria-hidden="true" />

          {/* Soft dynamic refraction aura behind the glass */}
          <div
            className="pointer-events-none absolute -top-20 left-10 h-64 w-64 rounded-full opacity-22 blur-3xl transition-colors duration-500"
            style={{ backgroundColor: STEPS[activeStep].accent }}
            aria-hidden="true"
          />

          {/* Left: 3D Liquid Glass Orbit */}
          <div className="relative flex h-[280px] items-center justify-center sm:h-[310px] lg:col-span-5 lg:h-[340px]">
            <OrbitScene activeStep={activeStep} progressRef={progressRef} />

            {/* Floating Liquid Glass satellite pills orbiting in 3D depth */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {ORBIT_TAGS.map((tag, i) => (
                <span
                  key={tag}
                  ref={(el) => {
                    pillRefs.current[i] = el;
                  }}
                  className="liquid-glass-pill absolute top-1/2 left-1/2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide text-white"
                  style={{ willChange: "transform, opacity" }}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Crisp center step label over the 3D Liquid Glass orb */}
            <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-center">
              <span className="block font-['Space_Grotesk'] text-[10px] font-bold tracking-[0.18em] text-[#090a0f]/80 uppercase">
                Paso {STEPS[activeStep].num}
              </span>
              <span className="block font-['Space_Grotesk'] text-xs leading-tight font-bold text-[#090a0f] sm:text-sm">
                {STEPS[activeStep].badge}
              </span>
            </div>
          </div>

          {/* Right: Compact Liquid Glass 3 Steps + Vertical Progress Track */}
          <div className="relative z-10 flex flex-col gap-3 pl-5 lg:col-span-7">
            <div
              className="absolute top-2 bottom-2 left-0 w-[3px] overflow-hidden rounded-full bg-white/10"
              aria-hidden="true"
            >
              <div
                ref={progressFillRef}
                className="h-full w-full origin-top rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: STEPS[activeStep].accent,
                  transform: `scaleY(${stepProgressFraction})`,
                }}
              />
            </div>

            {STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.num}
                  data-step-card
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    progressRef.current = idx === 0 ? 0 : idx === 1 ? 0.5 : 1;
                  }}
                  aria-pressed={isActive}
                  className={`btn-step-card group rounded-2xl border p-3.5 text-left transition-all duration-300 sm:p-4 ${
                    isActive
                      ? "translate-x-1 scale-[1.01] border-white/30 bg-white/[0.085] shadow-[inset_0_1px_1px_rgba(255,255,255,0.28),0_14px_34px_rgba(0,0,0,0.42)] backdrop-blur-xl"
                      : "border-white/10 bg-white/[0.025] opacity-75 backdrop-blur-md hover:border-white/20 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-['Space_Grotesk'] text-xs font-bold transition-transform duration-300 group-hover:scale-105"
                      style={{
                        backgroundColor: isActive ? step.accent : "rgba(255,255,255,0.08)",
                        color: isActive ? "#090a0f" : "#e4e4e7",
                        boxShadow: isActive ? `0 0 20px ${step.accent}55` : "none",
                      }}
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-['Space_Grotesk'] text-base font-bold text-white sm:text-lg">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#b8c0cc] sm:text-sm">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
