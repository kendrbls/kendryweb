import { useState } from "react";

interface AppScreen {
  id: string;
  label: string;
  image: string;
  title: string;
  desc: string;
  accent: string;
}

const APP_SCREENS: AppScreen[] = [
  {
    id: "inicio",
    label: "Inicio",
    image: "/images/examples/app-inicio.png",
    title: "Tu negocio de un vistazo",
    desc: "Mira tus servicios activos, fotos publicadas y abre tu web en vivo con un solo toque.",
    accent: "#c4f041",
  },
  {
    id: "textos",
    label: "Textos",
    image: "/images/examples/app-textos.png",
    title: "Textos, horario y WhatsApp",
    desc: "Actualiza tu título, mensaje de bienvenida, horario y número sin esperar a nadie.",
    accent: "#7dd3fc",
  },
  {
    id: "precios",
    label: "Precios",
    image: "/images/examples/app-servicios.png",
    title: "Servicios y promociones",
    desc: "Edita precios, agrega servicios nuevos o pausa una promo con un simple interruptor.",
    accent: "#86efac",
  },
  {
    id: "galeria",
    label: "Galería",
    image: "/images/examples/app-galeria.png",
    title: "Fotos directo del celular",
    desc: "Sube tus trabajos más recientes; la app las optimiza solas para que tu web cargue rápido.",
    accent: "#fb923c",
  },
];

const WEB_VIEWS = [
  {
    id: "hero",
    label: "Portada",
    image: "/images/examples/shirle-hero.png",
    alt: "Portada en vivo de Shirle Nails Studio",
  },
  {
    id: "precios",
    label: "Precios",
    image: "/images/examples/shirle-precios.png",
    alt: "Lista de precios real de Shirle Nails Studio",
  },
];

const whatsappUrl =
  "https://wa.me/50684531250?text=" +
  encodeURIComponent(
    "Hola Kendry, vi el ejemplo de Shirle Nails Studio y quiero una web con app para mi negocio."
  );

export default function ExamplesShowcase() {
  const [webView, setWebView] = useState(WEB_VIEWS[0].id);
  const [appTab, setAppTab] = useState(APP_SCREENS[0].id);

  const currentWeb = WEB_VIEWS.find((v) => v.id === webView) ?? WEB_VIEWS[0];
  const currentApp = APP_SCREENS.find((s) => s.id === appTab) ?? APP_SCREENS[0];

  return (
    <section id="ejemplos" className="relative scroll-mt-24 py-16 lg:py-22">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div data-reveal-up className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Trabajos reales.{" "}
            <span className="whitespace-nowrap font-['Caveat'] text-4xl font-bold text-[#c4f041] sm:text-6xl">
              En vivo hoy.
            </span>
          </h2>
          <p className="mt-3 text-sm text-[#b8c0cc] sm:text-base">
            Así lucen y funcionan una página publicada y su app cuando las entregamos listas para usar.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Card 1: Real Live Website (Shirle Nails Studio) */}
          <article
            data-reveal-3d
            className="tilt-3d-card liquid-glass-surface group relative flex flex-col justify-between overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:col-span-7"
            style={{
              ["--spotlight-color" as string]: "rgba(232, 167, 177, 0.2)",
              ["--card-accent" as string]: "rgba(232, 167, 177, 0.58)",
            }}
          >
            <div
              className="pointer-events-none absolute -top-24 -right-16 h-60 w-60 rounded-full bg-[#e8a7b1]/16 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
              aria-hidden="true"
            />

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold tracking-wide text-[#e8a7b1] uppercase">
                    Web publicada
                  </span>
                  <h3 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-white sm:text-[1.75rem]">
                    Shirle Nails Studio
                  </h3>
                </div>

                {/* Preview view toggle */}
                <div className="inline-flex rounded-full border border-white/15 bg-black/35 p-1 backdrop-blur-md">
                  {WEB_VIEWS.map((view) => {
                    const active = view.id === webView;
                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => setWebView(view.id)}
                        className={`example-tab-btn rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                          active
                            ? "bg-[#e8a7b1] text-[#171115]"
                            : "text-[#c2c9d4] hover:text-white"
                        }`}
                      >
                        {view.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Liquid Glass Browser Frame */}
              <div className="tilt-pop mt-5 overflow-hidden rounded-2xl border border-white/15 bg-[#0e1017] shadow-[0_20px_50px_rgba(0,0,0,0.48)]">
                <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/18" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/12" aria-hidden="true" />
                  <span className="ml-2 truncate rounded-full bg-black/35 px-3 py-0.5 text-[11px] font-medium text-[#c2c9d4]">
                    shirle.kendryweb.dev
                  </span>
                </div>
                <div className="relative aspect-[2.16/1] overflow-hidden bg-[#faf6f0]">
                  <img
                    key={currentWeb.id}
                    src={currentWeb.image}
                    alt={currentWeb.alt}
                    loading="lazy"
                    className="animate-panel-swap h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#c2c9d4] sm:text-base">
                Página elegante hecha a medida para un estudio de manicura: lista de precios editable,
                galería de trabajos reales, mapa de ubicación y botón directo para agendar por WhatsApp.
              </p>

              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#e4e4e7]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e8a7b1]" aria-hidden="true" />
                  Lista de precios en vivo
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e8a7b1]" aria-hidden="true" />
                  Galería con zoom
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e8a7b1]" aria-hidden="true" />
                  Mapa y WhatsApp
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="https://shirle.kendryweb.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-animated magnetic-btn inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#090a0f] hover:bg-[#f2f4f7]"
              >
                Ver página en vivo
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 14 14 6M8 6h6v6" />
                </svg>
              </a>
              <span className="text-xs text-[#a8b1bf]">
                Conectada en tiempo real a la app
              </span>
            </div>
          </article>

          {/* Card 2: Interactive Mobile App Walkthrough (KendryWeb Control) */}
          <article
            data-reveal-3d
            className="tilt-3d-card liquid-glass-lime group relative flex flex-col justify-between overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:col-span-5"
            style={{
              ["--spotlight-color" as string]: "rgba(196, 240, 65, 0.24)",
              ["--card-accent" as string]: "rgba(196, 240, 65, 0.72)",
            }}
          >
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-[#c4f041]/20 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
              aria-hidden="true"
            />

            <div>
              <span className="text-xs font-bold tracking-wide text-[#c4f041] uppercase">
                Android y iPhone
              </span>
              <h3 className="mt-1 font-['Space_Grotesk'] text-2xl font-bold text-white">
                Así usas tu app
              </h3>

              {/* Interactive App Tab Switcher */}
              <div
                className="mt-4 grid grid-cols-4 gap-1.5 rounded-2xl border border-[#c4f041]/25 bg-black/30 p-1.5 backdrop-blur-md"
                role="tablist"
                aria-label="Pantallas de la aplicación"
              >
                {APP_SCREENS.map((screen) => {
                  const active = screen.id === appTab;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setAppTab(screen.id)}
                      className={`example-tab-btn rounded-xl px-2 py-2 text-[11px] font-bold sm:text-xs ${
                        active
                          ? "bg-[#c4f041] text-[#090a0f] shadow-[0_6px_18px_rgba(196,240,65,0.35)]"
                          : "text-[#e5f4bd]/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {screen.label}
                    </button>
                  );
                })}
              </div>

              {/* Phone Mockup Frame */}
              <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
                <div className="tilt-pop mx-auto w-[166px] shrink-0 overflow-hidden rounded-[2rem] border-2 border-white/25 bg-[#07080d] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.62)] sm:w-[172px]">
                  <div className="overflow-hidden rounded-[1.6rem] bg-[#07080d]">
                    <img
                      key={currentApp.id}
                      src={currentApp.image}
                      alt={`Pantalla ${currentApp.label} de KendryWeb Control`}
                      loading="lazy"
                      className="animate-panel-swap aspect-[9/20] w-full object-cover object-top"
                    />
                  </div>
                </div>

                <div
                  key={currentApp.id}
                  className="animate-panel-swap min-w-0 text-center sm:text-left lg:text-center xl:text-left"
                >
                  <p
                    className="font-['Space_Grotesk'] text-lg font-bold text-white"
                    style={{ textShadow: `0 0 22px ${currentApp.accent}55` }}
                  >
                    {currentApp.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#e8f7c0]">
                    {currentApp.desc}
                  </p>
                  <p className="mt-3 text-xs font-medium text-[#d4eab0]">
                    Cada cambio que guardas aparece al instante en tu página web.
                  </p>
                </div>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-animated magnetic-btn mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c4f041] px-6 py-3 text-sm font-bold text-[#090a0f] shadow-[0_12px_28px_rgba(196,240,65,0.3)] hover:bg-[#d2f565]"
            >
              Quiero esto para mi negocio
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 14 14 6M8 6h6v6" />
              </svg>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
