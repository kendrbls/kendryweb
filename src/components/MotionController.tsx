import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function MotionController() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    const progressBar = document.querySelector<HTMLElement>('.scroll-progress-bar');
    const navbar = document.getElementById('main-navbar');

    const sectionIds = ['como-funciona', 'servicios', 'ejemplos', 'planes', 'contacto'];
    const navLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')
    );
    const setActiveNav = (id: string) => {
      navLinks.forEach((el) => {
        el.classList.toggle('nav-link-active', el.dataset.navLink === id);
      });
    };

    const updateActiveSection = () => {
      const probeY = window.innerHeight * 0.42;
      let activeId = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY * 0.25) {
          activeId = id;
        }
      }
      // If near the very bottom of the page, highlight contacto
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        activeId = 'contacto';
      }
      setActiveNav(activeId);
    };

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const updateMaxScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };
    window.addEventListener('resize', updateMaxScroll, { passive: true });

    const updateChrome = (scrollY: number) => {
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress})`;
      }
      if (navbar) {
        navbar.classList.toggle('is-scrolled', scrollY > 40);
      }
      updateActiveSection();
    };

    let lenis: Lenis | null = null;
    const onNativeScroll = () => updateChrome(window.scrollY);
    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (!prefersReduced) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      lenis.on('scroll', (e: { scroll: number }) => {
        ScrollTrigger.update();
        updateChrome(e.scroll);
      });

      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
    } else {
      window.addEventListener('scroll', onNativeScroll, { passive: true });
    }

    updateChrome(window.scrollY);

    // Smooth anchor link navigation synced with Lenis
    const anchorLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    );
    const anchorHandlers = anchorLinks.map((link) => {
      const handler = (e: MouseEvent) => {
        const href = link.getAttribute('href');
        if (!href) return;
        if (href === '#') {
          e.preventDefault();
          if (lenis) {
            lenis.scrollTo(0, { duration: 1.0 });
          } else {
            window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
          }
          return;
        }
        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -72, duration: 1.0 });
        } else {
          target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        }
      };
      link.addEventListener('click', handler);
      return { link, handler };
    });

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Hero staggered entrance timeline
        const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-reveal]');
        if (heroItems.length) {
          gsap.from(heroItems, {
            y: 26,
            opacity: 0,
            duration: 0.85,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }

        // 2. Section headings / text reveal up
        gsap.utils.toArray<HTMLElement>('[data-reveal-up]').forEach((el) => {
          gsap.from(el, {
            y: 34,
            opacity: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });

        // 3. 3D perspective card reveals — desktop staggered reveal, mobile scroll-scrubbed 3D tilt + spotlight
        mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
          const reveal3DContainers = new Set<HTMLElement>();
          document.querySelectorAll<HTMLElement>('[data-reveal-3d]').forEach((el) => {
            if (el.parentElement) reveal3DContainers.add(el.parentElement);
          });

          reveal3DContainers.forEach((parent) => {
            const cards = Array.from(
              parent.querySelectorAll<HTMLElement>(':scope > [data-reveal-3d]')
            );
            if (!cards.length) return;
            gsap.from(cards, {
              y: 44,
              rotateX: 11,
              opacity: 0,
              transformPerspective: 1100,
              transformOrigin: 'center bottom',
              duration: 0.85,
              stagger: 0.12,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: parent,
                start: 'top 88%',
                once: true,
              },
            });
          });
        });

        mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
          gsap.utils.toArray<HTMLElement>('.tilt-3d-card').forEach((card, idx) => {
            const dir = idx % 2 === 0 ? 1 : -1;
            gsap.fromTo(
              card,
              {
                rotateX: 8,
                rotateY: dir * -3,
                scale: 0.965,
                y: 26,
                transformPerspective: 900,
              },
              {
                rotateX: -5,
                rotateY: dir * 2.5,
                scale: 1,
                y: -6,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 94%',
                  end: 'bottom 12%',
                  scrub: 0.55,
                  onUpdate: (self) => {
                    const p = self.progress;
                    card.style.setProperty('--mx', `${(18 + p * 64).toFixed(1)}%`);
                    card.style.setProperty('--my', `${(12 + p * 76).toFixed(1)}%`);
                  },
                },
              }
            );
          });
        });

        // 4. Footer CTA scale-in reveal
        gsap.utils.toArray<HTMLElement>('[data-reveal-scale]').forEach((el) => {
          gsap.from(el, {
            scale: 0.94,
            y: 28,
            opacity: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          });
        });

        // 5. Dedicated workflow section choreography ("¿Cómo trabajamos tu página?")
        const trackFill = document.querySelector<HTMLElement>('.workflow-track-fill');
        if (trackFill) {
          gsap.to(trackFill, {
            scaleX: 1,
            duration: 1.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: trackFill.closest('[data-workflow-grid]') || trackFill,
              start: 'top 84%',
              once: true,
            },
          });
        }

        const workflowCards = gsap.utils.toArray<HTMLElement>('.workflow-step-card');
        if (workflowCards.length) {
          mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
            gsap.from(workflowCards, {
              y: 36,
              rotateX: 14,
              scale: 0.95,
              opacity: 0,
              transformPerspective: 1000,
              transformOrigin: 'center bottom',
              duration: 0.8,
              stagger: 0.14,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: workflowCards[0].parentElement,
                start: 'top 86%',
                once: true,
              },
            });
          });

          mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
            workflowCards.forEach((card) => {
              ScrollTrigger.create({
                trigger: card,
                start: 'top 76%',
                end: 'bottom 24%',
                toggleClass: 'is-step-lit',
              });
            });
          });
        }
      });
    });

    // Interactive 3D tilt + lift + inner parallax + cursor spotlight + magnetic buttons using gsap.quickTo
    const cleanupHandlers: Array<() => void> = [];
    if (isFinePointer && !prefersReduced) {
      const tiltCards = Array.from(
        document.querySelectorAll<HTMLElement>('.tilt-3d-card')
      );
      tiltCards.forEach((card) => {
        gsap.set(card, { transformPerspective: 1000 });
        const rotateXTo = gsap.quickTo(card, 'rotateX', { duration: 0.3, ease: 'power2.out' });
        const rotateYTo = gsap.quickTo(card, 'rotateY', { duration: 0.3, ease: 'power2.out' });
        const yTo = gsap.quickTo(card, 'y', { duration: 0.32, ease: 'power2.out' });
        const scaleTo = gsap.quickTo(card, 'scale', { duration: 0.34, ease: 'power2.out' });

        const popEls = Array.from(card.querySelectorAll<HTMLElement>('.tilt-pop'));
        const popMovers = popEls.map((el) => ({
          xTo: gsap.quickTo(el, 'x', { duration: 0.32, ease: 'power2.out' }),
          yTo: gsap.quickTo(el, 'y', { duration: 0.32, ease: 'power2.out' }),
        }));

        const onEnter = () => {
          yTo(-6);
          scaleTo(1.018);
        };

        const onMove = (e: PointerEvent) => {
          const rect = card.getBoundingClientRect();
          const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
          const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);

          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);

          rotateYTo((px - 0.5) * 14);
          rotateXTo((0.5 - py) * 14);
          popMovers.forEach(({ xTo, yTo: pyTo }) => {
            xTo((px - 0.5) * 8);
            pyTo((py - 0.5) * 6);
          });
        };

        const onLeave = () => {
          gsap.to(card, {
            rotateX: 0,
            rotateY: 0,
            y: 0,
            scale: 1,
            duration: 0.65,
            ease: 'elastic.out(1, 0.52)',
            overwrite: 'auto',
          });
          popEls.forEach((el) => {
            gsap.to(el, {
              x: 0,
              y: 0,
              duration: 0.55,
              ease: 'elastic.out(1, 0.55)',
              overwrite: 'auto',
            });
          });
        };

        card.addEventListener('pointerenter', onEnter, { passive: true });
        card.addEventListener('pointermove', onMove, { passive: true });
        card.addEventListener('pointerleave', onLeave, { passive: true });
        cleanupHandlers.push(() => {
          card.removeEventListener('pointerenter', onEnter);
          card.removeEventListener('pointermove', onMove);
          card.removeEventListener('pointerleave', onLeave);
        });
      });

      const magButtons = Array.from(
        document.querySelectorAll<HTMLElement>('.magnetic-btn')
      );
      magButtons.forEach((btn) => {
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.28, ease: 'power2.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.28, ease: 'power2.out' });

        const onMove = (e: PointerEvent) => {
          const rect = btn.getBoundingClientRect();
          xTo((e.clientX - (rect.left + rect.width / 2)) * 0.16);
          yTo((e.clientY - (rect.top + rect.height / 2)) * 0.22);
        };

        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: 'elastic.out(1, 0.45)',
            overwrite: 'auto',
          });
        };

        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave, { passive: true });
        cleanupHandlers.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // Refresh ScrollTrigger once fonts and layout settle
    const refreshTimer = window.setTimeout(() => {
      updateMaxScroll();
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('resize', updateMaxScroll);
      if (lenis) {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      } else {
        window.removeEventListener('scroll', onNativeScroll);
      }
      anchorHandlers.forEach(({ link, handler }) =>
        link.removeEventListener('click', handler)
      );
      cleanupHandlers.forEach((fn) => fn());
      mm.revert();
      ctx.revert();
    };
  }, []);

  return null;
}
