'use client';

import Link from 'next/link';
import Image from 'next/image';
import ScrollReveal from '@/components/ScrollReveal';

import img1 from '../../assets/hero-painter.png';
import img2 from '../../assets/about-portrait.png';
import img3 from '../../assets/carousel-portrait.png';

export default function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-grid">
          
          {/* LEFT: Image masonry */}
          <div className="about-media">
            <div className="img-wrap img-1">
              <ScrollReveal animation="reveal-up">
                 <Image src={img1} alt="Artist painting" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 100vw, 50vw" />
              </ScrollReveal>
            </div>
            <div className="img-wrap img-2">
              <ScrollReveal animation="reveal-up" delay="delay-1">
                 <Image src={img2} alt="Artist hands" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 50vw, 25vw" />
              </ScrollReveal>
            </div>
            <div className="img-wrap img-3">
              <ScrollReveal animation="reveal-up" delay="delay-2">
                 <Image src={img3} alt="Artist sitting" fill style={{objectFit: 'cover'}} sizes="(max-width: 768px) 50vw, 25vw" />
              </ScrollReveal>
            </div>
          </div>

          {/* RIGHT: Text content */}
          <div className="about-content">
            <ScrollReveal animation="reveal-up">
              <h1 className="about-title">TODO COMIENZA<br/>CON UN SUEÑO.</h1>
            </ScrollReveal>

            <ScrollReveal animation="reveal-up" delay="delay-1">
              <p className="about-desc">
                Con una trayectoria dedicada a las artes plásticas, el artista ha desarrollado un lenguaje visual propio que fusiona la técnica clásica con una sensibilidad contemporánea. Cada pintura es tratada como un documento único del momento, una exploración profunda del color, la emoción y la forma.
              </p>
            </ScrollReveal>

            <ScrollReveal animation="reveal-up" delay="delay-2">
              <div className="about-actions">
                <Link href="/contact" className="btn">CONTACTO</Link>
                <Link href="/gallery" className="btn">OBRAS</Link>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="reveal-up" delay="delay-3">
              <div className="about-features">
                <div className="feat-col">
                  <h4>Alta calidad</h4>
                  <p>Piezas hermosas y<br/>duraderas.</p>
                </div>
                <div className="feat-col">
                  <h4>Hecho a mano</h4>
                  <p>Artesanía original y<br/>real.</p>
                </div>
                <div className="feat-col">
                  <h4>Pasión real</h4>
                  <p>Por nuestro<br/>oficio.</p>
                </div>
              </div>
            </ScrollReveal>
          </div>

        </div>
      </section>

      <style jsx>{`
        .about-page {
          background: var(--dark-bg);
          padding-top: var(--nav-height);
          padding-bottom: 10rem;
          min-height: 100vh;
          color: var(--dark-text);
        }
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        .about-grid {
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 6rem;
          align-items: start;
        }

        /* MEDIA MASONRY */
        .about-media {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          grid-auto-rows: 320px;
          gap: 1.5rem;
          position: relative;
        }
        .img-wrap {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        .img-wrap :global(.reveal) {
          position: absolute;
          width: 100%;
          height: 100%;
        }
        .img-1 {
          grid-column: 1 / 2;
          grid-row: 1 / 3;
        }
        .img-2 {
          grid-column: 2 / 3;
          grid-row: 1 / 2;
        }
        .img-3 {
          grid-column: 2 / 3;
          grid-row: 2 / 3;
        }

        /* TEXT CONTENT */
        .about-title {
          font-family: var(--font-display);
          font-size: clamp(3rem, 6vw, 6rem);
          font-weight: 300;
          line-height: 1.1;
          color: var(--dark-text);
          letter-spacing: -0.02em;
          margin-top: 0;
          margin-bottom: 2.5rem;
        }
        
        .about-desc {
          font-size: 1.1rem;
          line-height: 1.8;
          color: rgba(232, 226, 217, 0.75);
          margin-bottom: 1.5rem;
          max-width: 600px;
        }

        .about-actions {
          display: flex;
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }

        /* FEATURES ROW */
        .about-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          border-top: 1px solid rgba(232, 226, 217, 0.1);
          padding-top: 2rem;
        }
        .feat-col h4 {
          font-family: var(--font-display);
          font-size: 1.25rem;
          font-weight: 500;
          margin-bottom: 0.8rem;
          color: var(--dark-text);
        }
        .feat-col p {
          font-size: 0.95rem;
          color: rgba(232, 226, 217, 0.6);
          line-height: 1.6;
        }

        /* RESPONSIVE */
        @media (max-width: 1024px) {
          .about-grid {
             grid-template-columns: 1fr;
             gap: 4rem;
          }
          .about-media {
             grid-auto-rows: 250px;
             max-width: 600px;
             margin: 0 auto;
          }
        }
        
        @media (max-width: 600px) {
          .about-title { font-size: 2.5rem; line-height: 1.2; margin-bottom: 1.5rem; }
          .about-page { padding-bottom: 5rem; }
          .about-media {
             grid-template-columns: 1fr;
             grid-auto-rows: 250px;
          }
          .img-1, .img-2, .img-3 {
             grid-column: 1 / 2;
          }
          .img-1 { grid-row: 1 / 2; }
          .img-2 { grid-row: 2 / 3; }
          .img-3 { grid-row: 3 / 4; }

          .about-features {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          .about-actions {
            flex-direction: column;
            gap: 1rem;
          }
          .about-actions :global(.btn) {
            width: 100%;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}
