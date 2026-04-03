'use client';

import Link from 'next/link';
import ScrollReveal from '@/components/ScrollReveal';
import Image from 'next/image';
import { useRef } from 'react';
import { useRouter } from 'next/navigation';

import img1 from '../assets/hero-painter.png';
import img2 from '../assets/about-portrait.png';
import img3 from '../assets/carousel-portrait.png';
import img4 from '../assets/carousel-landscape.png';
import img5 from '../assets/about-canvas.png';
import img6 from '../assets/about-palette.png';
import img7 from '../assets/grid-abstract.png';
import img8 from '../assets/grid-commission.png';

/* marquee images — 5 images for the infinite scroll */
const MARQUEE = [img1, img2, img3, img4, img5];

/* collections grid images */
const COLLECTIONS = [
  { id: 1, title: 'RETRATOS', img: img3, desc: 'Exploración profunda del alma a través de miradas y gestos de luz.' },
  { id: 2, title: 'PAISAJES', img: img4, desc: 'Atmósferas vibrantes que capturan la vastedad de la naturaleza.' },
  { id: 3, title: 'ABSTRACTO', img: img7, desc: 'Juego de color y materia que evoca emociones sin ataduras formales.' },
  { id: 4, title: 'COMISIONES', img: img8, desc: 'Proyectos personalizados con la huella inconfundible del artista.' }
];

/* floating images — positioned around the hero edges */
const FLOATS = [
  { src: img1, w: 180, h: 230, top: '2%',  left: '0%',   rot: -2  },
  { src: img2, w: 150, h: 190, top: '5%',  left: '15%',  rot: 1   },
  { src: img3, w: 160, h: 140, top: '0%',  left: '35%',  rot: -1  },
  { src: img4, w: 170, h: 130, top: '3%',  right: '22%', rot: 2   },
  { src: img5, w: 190, h: 210, top: '0%',  right: '0%',  rot: -3  },
  { src: img6, w: 200, h: 260, top: '35%', left: '0%',   rot: 1   },
  { src: img7, w: 180, h: 200, top: '40%', right: '0%',  rot: -2  },
  { src: img8, w: 160, h: 140, bottom: '0%', left: '0%',  rot: 2  },
  { src: img3, w: 170, h: 150, bottom: '0%', left: '18%', rot: -1 },
  { src: img5, w: 200, h: 160, bottom: '0%', right: '18%', rot: 1 },
  { src: img1, w: 180, h: 200, bottom: '0%', right: '0%', rot: -2 },
];

/* stats (trayectoria) */
const STATS = [
  { num: '15+', label: 'AÑOS DE EXPERIENCIA' },
  { num: '+100', label: 'OBRAS ORIGINALES' },
  { num: '10',  label: 'EXHIBICIONES' },
  { num: '3',   label: 'PAÍSES' },
];

export default function Home() {
  const nextRef = useRef(null);
  const router = useRouter();

  return (
    <div className="home-page">

      {/* ═══════════════════════════════════════════
          HERO — Imperfecto-style collage
      ═══════════════════════════════════════════ */}
      <section className="hero">

        {/* floating images */}
        {FLOATS.map((f, i) => (
          <div
            key={i}
            className="float-img"
            style={{
              width: f.w,
              height: f.h,
              top: f.top ?? 'auto',
              bottom: f.bottom ?? 'auto',
              left: f.left ?? 'auto',
              right: f.right ?? 'auto',
              transform: `rotate(${f.rot}deg)`,
            }}
          >
            <Image
              src={f.src}
              alt=""
              fill
              style={{ objectFit: 'cover' }}
              sizes="200px"
              priority={i < 4}
            />
          </div>
        ))}

        {/* centred text */}
        <div className="hero-text">
          <p className="hero-sub animate-fade-up" style={{ animationDelay: '0.2s' }}>Pablo Vinicio Mejia Brito</p>
          <h1 className="hero-title">
            <span className="hero-title-thin animate-fade-up" style={{ animationDelay: '0.6s' }}>La Esencia del</span>
            <span className="hero-title-bold animate-fade-up" style={{ animationDelay: '1.0s' }}>ARTE EN CADA TRAZO</span>
          </h1>
          <div className="animate-fade-up" style={{ animationDelay: '1.4s', marginTop: '3.5rem', pointerEvents: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
            <button
              className="hero-scroll"
              onClick={() => nextRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Continúa scrolleando
            </button>
            <Link href="/gallery" className="btn">EXPLORAR OBRAS</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          VISIÓN ARTÍSTICA
      ═══════════════════════════════════════════ */}
      <section className="vision" ref={nextRef}>
        <div className="vision-inner">
          <ScrollReveal animation="reveal-up">
            <span className="eyebrow">VISIÓN ARTÍSTICA</span>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-1">
            <h2 className="vision-title">Color, Emoción &amp; Forma</h2>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-2">
            <p className="vision-body">
              Cada pintura nace del encuentro entre emoción y materia.
              Color, textura y composición se funden para construir
              mundos propios — desde paisajes cargados de atmósfera
              hasta retratos que revelan la complejidad del alma humana.
            </p>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-3">
            <Link href="/about" className="btn">Saber Más</Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          MARQUEE — infinite auto-scroll carousel
      ═══════════════════════════════════════════ */}
      <section className="marquee-section">
        <div className="marquee-track">
          {/* duplicate the set twice for seamless loop */}
          {[...MARQUEE, ...MARQUEE].map((img, i) => (
            <div key={i} className="marquee-card">
              <Image
                src={img}
                alt=""
                fill
                style={{ objectFit: 'cover' }}
                sizes="(max-width:768px) 70vw, 35vw"
              />
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          COLECCIONES
      ═══════════════════════════════════════════ */}
      <section className="collections-section">
        <div className="col-container">
          <ScrollReveal animation="reveal-up">
            <span className="eyebrow">COLECCIONES</span>
            <h2 className="col-heading">Exploramos diferentes<br/>series &amp; técnicas</h2>
          </ScrollReveal>

          <div className="col-grid">
            {COLLECTIONS.map((c, i) => (
              <ScrollReveal key={c.id} animation="reveal-up" delay={`delay-${i}`}>
                <div 
                  className="col-card"
                  onClick={() => router.push('/gallery')}
                >
                  <Image
                    src={c.img}
                    alt={c.title}
                    fill
                    style={{ objectFit: 'cover' }}
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                  <div className="col-overlay">
                    <h3 className="col-title">{c.title}</h3>
                    <div className="col-desc-wrapper">
                      <p className="col-desc">{c.desc}</p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TRAYECTORIA (Stats)
      ═══════════════════════════════════════════ */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid-wrapper">
            <div className="stats-left">
              <ScrollReveal animation="reveal-up">
                <span className="eyebrow">TRAYECTORIA</span>
                <h2 className="stats-heading">Exhibiciones &amp;<br/>Reconocimiento</h2>
                <p className="stats-desc">
                  A lo largo de los años, las piezas han sido presentadas en prestigiosas
                  galerías y exposiciones tanto a nivel nacional como internacional.
                </p>
                <Link href="/about" className="btn btn-light" style={{ marginTop: '2.5rem' }}>Leer Biografía Completa</Link>
              </ScrollReveal>
            </div>
            
            <div className="stats-right">
              {STATS.map((s, i) => (
                <ScrollReveal key={i} animation="reveal-up" threshold={0.05}>
                  <div className="stat-card">
                    <h3 className="stat-num">{s.num}</h3>
                    <span className="stat-label">{s.label}</span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CUSTOM PIECE (CTA)
      ═══════════════════════════════════════════ */}
      <section className="cta-section">
        <div className="container">
          <ScrollReveal animation="reveal-up">
            <h2 className="cta-heading">Obtén una obra personalizada</h2>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-1">
            <p className="cta-desc">
              Si buscas una pieza única que complemente tu visión y espacio, 
              trabajaremos de la mano para crear algo verdaderamente extraordinario.
            </p>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-2">
            <Link href="/contact" className="btn">¡Contáctanos!</Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ═══════════════════════  STYLES  ═══════════════════════ */}
      <style jsx>{`

  /* ── VISION ── */
  .vision {
    background: var(--dark-bg);
    padding: 6rem 0 3rem;
    text-align: center;
  }
  .vision-inner {
    max-width: 720px;
    margin: 0 auto;
    padding: 0 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .vision-title {
    font-family: var(--font-display);
    font-size: clamp(2rem, 4vw, 3.2rem);
    font-weight: 800;
    line-height: 1.1;
    color: var(--dark-text);
    margin-bottom: 1.5rem;
  }
  .vision-body {
    font-size: 1.05rem;
    line-height: 1.85;
    opacity: 0.6;
    color: var(--dark-text);
    margin-bottom: 2.5rem;
  }

  /* ── MARQUEE ── */
  .marquee-section {
    background: var(--dark-bg);
    padding: 2rem 0 5rem;
    overflow: hidden;
    width: 100%;
  }
  .marquee-track {
    display: flex;
    gap: 2rem;
    width: max-content;
    animation: marquee 50s linear infinite;
  }
  .marquee-card {
    position: relative;
    width: 320px;
    aspect-ratio: 4 / 5;
    flex-shrink: 0;
  }
  @keyframes marquee {
    0% { transform: translateX(0); }
    100% { transform: translateX(calc(-50% - 1rem)); }
  }

  /* ── COLLECTIONS ── */
  .collections-section {
    background: var(--dark-bg);
    padding: 6rem 0 8rem;
  }
  .col-container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 2rem;
  }
  .col-heading {
    font-family: var(--font-display);
    font-size: clamp(2rem, 4.5vw, 3rem);
    font-weight: 800;
    line-height: 1.1;
    color: var(--dark-text);
    margin-bottom: 4rem;
  }
  .col-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.5rem;
  }
  .col-card {
    display: block;
    position: relative;
    aspect-ratio: 3/4;
    overflow: hidden;
    cursor: pointer;
  }
  .col-card :global(img) {
    transition: transform 0.6s cubic-bezier(0.19,1,0.22,1) !important;
  }
  .col-card:hover :global(img) {
    transform: scale(1.1) !important;
  }
  .col-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to top,
      var(--dark-bg) 0%,
      rgba(39, 34, 23, 0.9) 20%,
      rgba(39, 34, 23, 0.5) 60%,
      transparent 100%
    );
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: flex-start;
    padding: 2.5rem 2rem;
    text-align: left;
  }
  .col-title {
    font-family: var(--font-primary);
    font-size: clamp(1.5rem, 2vw, 2.2rem);
    font-weight: 500;
    color: var(--dark-text);
    line-height: 1.2;
    text-transform: uppercase;
    margin: 0;
  }
  .col-desc-wrapper {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.5s cubic-bezier(0.19,1,0.22,1);
  }
  .col-card:hover .col-desc-wrapper {
    grid-template-rows: 1fr;
  }
  .col-desc {
    font-size: 0.88rem;
    color: rgba(232, 226, 217, 0.75);
    line-height: 1.5;
    margin: 0;
    padding-top: 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity 0.3s ease-out, padding-top 0.5s cubic-bezier(0.19,1,0.22,1);
  }
  .col-card:hover .col-desc {
    opacity: 1;
    padding-top: 0.8rem;
    transition-delay: 0.1s;
  }

  /* ── HERO ── */
  .hero {
    position: relative;
    width: 100%;
    height: 100vh;
    min-height: 650px;
    background: var(--dark-bg);
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* floating collage images */
  .float-img {
    position: absolute;
    overflow: hidden;
    z-index: 1;
    box-shadow: 0 8px 30px rgba(0,0,0,0.35);
    transition: transform 0.5s cubic-bezier(0.19,1,0.22,1);
    filter: blur(2px) brightness(0.55);
  }
  .float-img:hover {
    z-index: 5;
    transform: rotate(0deg) scale(1.05) !important;
  }

  @media (hover: none) {
    .float-img:hover { transform: none !important; }
  }

  /* centre text */
  .hero-text {
    position: relative;
    z-index: 10;
    text-align: center;
    color: var(--dark-text);
    padding: 0 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    pointer-events: none;
  }

  .hero-sub {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.45em;
    opacity: 0.45;
    margin-bottom: 1.4rem;
  }

  .hero-title {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
    margin: 0;
  }

  .hero-title-thin {
    font-family: var(--font-display);
    font-size: clamp(1.6rem, 3.8vw, 3.2rem);
    font-weight: 300;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--gray-medium);
    line-height: 1.3;
  }

  .hero-title-bold {
    font-family: var(--font-display);
    font-size: clamp(3.2rem, 10vw, 10.5rem);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 0.92;
    color: var(--dark-text);
    margin-top: -0.1em;
  }

  .hero-scroll {
    background: none;
    border: none;
    color: var(--gray-medium);
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.4em;
    cursor: pointer;
    font-family: inherit;
    pointer-events: auto;
    transition: color 0.3s;
    padding: 0;
  }
  .hero-scroll:hover { color: var(--dark-text); }

  /* ── STATS / TRAYECTORIA ── */
  .stats-section {
    background: var(--dark-bg);
    padding: 3rem 0 8rem;
  }
  .stats-grid-wrapper {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6rem;
    align-items: center;
  }
  .stats-heading {
    font-family: var(--font-display);
    font-size: clamp(2.5rem, 5vw, 3.5rem);
    font-weight: 800;
    color: var(--dark-text);
    line-height: 1.1;
    margin-bottom: 1.5rem;
  }
  .stats-desc {
    font-size: 1.15rem;
    line-height: 1.8;
    color: rgba(232, 226, 217, 0.75);
  }
  .stats-right {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem 2rem;
  }
  .stat-card {
    border-left: 2px solid var(--accent);
    padding-left: 1.5rem;
  }
  .stat-num {
    font-family: var(--font-display);
    font-size: clamp(3rem, 6vw, 4.5rem);
    font-weight: 800;
    color: var(--dark-text);
    line-height: 1;
    margin-bottom: 0.8rem;
  }
  .stat-label {
    display: block;
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--gray-medium);
    text-transform: uppercase;
  }

  /* ── CTA / CUSTOM PIECE ── */
  .cta-section {
    background: var(--dark-bg);
    padding: 8rem 0;
    text-align: center;
  }
  .cta-heading {
    font-family: var(--font-display);
    font-size: clamp(2.5rem, 6vw, 4rem);
    font-weight: 800;
    color: var(--dark-text);
    line-height: 1.1;
    margin-bottom: 1.5rem;
    text-transform: uppercase;
  }
  .cta-desc {
    font-size: 1.15rem;
    line-height: 1.8;
    color: rgba(232, 226, 217, 0.75);
    max-width: 650px;
    margin: 0 auto 3rem;
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 1024px) {
    .stats-grid-wrapper {
      grid-template-columns: 1fr;
      gap: 4rem;
    }
  }

  @media (max-width: 768px) {
    .hero {
      height: auto;
      padding: 120px 0 80px;
      min-height: 100svh;
    }
    .hero-text { pointer-events: auto; }
    .hero-title-thin { font-size: 1.4rem; letter-spacing: 0.1em; }
    .hero-title-bold { font-size: clamp(2.5rem, 12vw, 4.5rem); margin-top: 0.2rem; }
    .hero-sub { font-size: 0.65rem; letter-spacing: 0.3em; margin-bottom: 1rem; }

    /* ── FLOAT IMGS: marco fijo, sin solapamientos ── */
    .float-img {
      opacity: 0.45;
      filter: blur(1.5px) brightness(0.55);
      pointer-events: none;
      width: 85px !important;
      height: 100px !important;
      transform: none !important;
    }

    /* Fila superior */
    .float-img:nth-child(1) {
      top: 6px !important; left: 2px !important;
      right: auto !important; bottom: auto !important;
    }
    .float-img:nth-child(2) {
      top: 6px !important;
      left: 50% !important; right: auto !important;
      transform: translateX(-50%) !important;
      bottom: auto !important;
    }
    .float-img:nth-child(3) {
      top: 6px !important; right: 2px !important;
      left: auto !important; bottom: auto !important;
    }

    /* Columna izquierda */
    .float-img:nth-child(4) {
      top: 28% !important; left: 2px !important;
      right: auto !important; bottom: auto !important;
      height: 95px !important;
    }
    .float-img:nth-child(5) {
      top: 50% !important; left: 2px !important;
      right: auto !important; bottom: auto !important;
      height: 95px !important;
    }

    /* Columna derecha */
    .float-img:nth-child(6) {
      top: 28% !important; right: 2px !important;
      left: auto !important; bottom: auto !important;
      height: 95px !important;
    }
    .float-img:nth-child(7) {
      top: 50% !important; right: 2px !important;
      left: auto !important; bottom: auto !important;
      height: 95px !important;
    }

    /* Fila inferior */
    .float-img:nth-child(8) {
      bottom: 6px !important; left: 2px !important;
      top: auto !important; right: auto !important;
    }
    .float-img:nth-child(9) {
      bottom: 6px !important;
      left: 50% !important; right: auto !important;
      transform: translateX(-50%) !important;
      top: auto !important;
    }
    .float-img:nth-child(10) {
      bottom: 6px !important; right: 2px !important;
      top: auto !important; left: auto !important;
    }

    /* img 11 oculta en mobile */
    .float-img:nth-child(11) { display: none !important; }

    .col-grid { grid-template-columns: 1fr; gap: 2rem; }
    .col-card { aspect-ratio: 4 / 3; }

    .marquee-card { width: 170px; }
    .marquee-track { gap: 0.4rem; }
    .marquee-section { padding: 1rem 0 1.5rem; }

    .collections-section { padding: 3rem 0 4rem; }
    .col-heading { margin-bottom: 2.5rem; }

    .stats-section { padding: 2.5rem 0 4rem; }
    .stats-heading { font-size: 2rem; margin-bottom: 1rem; }
    .stats-desc { font-size: 1rem; line-height: 1.6; }
    .stats-right {
      grid-template-columns: 1fr 1fr;
      gap: 2rem 1.5rem;
    }

    .vision { padding: 3rem 0 1rem; }
    .cta-section { padding: 4rem 0; }
    .cta-heading { font-size: 1.9rem; margin-bottom: 1rem; }
  }

  @media (max-width: 480px) {
    .hero-title-bold { font-size: 2.8rem; }
    .stats-right { grid-template-columns: 1fr; }
    .col-container { padding: 0 1.5rem; }
    .about-actions { flex-direction: column; width: 100%; }
  }
`}</style>
    </div>
  );
}
