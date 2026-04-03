'use client';

import Link from 'next/link';
import { useState } from 'react';
import ScrollReveal from '@/components/ScrollReveal';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) { setSent(true); setEmail(''); }
  };

  return (
    <footer className="footer">

      {/* ── Top columns ── */}
      <ScrollReveal animation="reveal-up">
        <div className="footer-top">

          {/* Col 1 – Brand nav */}
          <div className="fcol">
            <span className="fcol-heading">Mejia Brito</span>
            <Link href="/gallery">Galería</Link>
            <Link href="/about">Sobre Mí</Link>
            <Link href="/contact">Contacto</Link>
          </div>

          {/* Col 2 – Arte */}
          <div className="fcol">
            <span className="fcol-heading">Arte</span>
            <Link href="/gallery">Pinturas al Óleo</Link>
            <Link href="/gallery">Técnica Mixta</Link>
            <Link href="/gallery">Acuarelas</Link>
            <Link href="/gallery">Obras Originales</Link>
          </div>

          {/* Col 3 – Social */}
          <div className="fcol">
            <span className="fcol-heading">Síguenos en redes</span>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a
              href="https://wa.me/593992506124"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          </div>

          {/* Col 4 – Newsletter */}
          <div className="fcol fcol-wide">
            <span className="fcol-heading">¿Quieres estar al tanto?</span>
            <p className="newsletter-desc">
              Recibe noticias sobre nuevas obras, exhibiciones y proyectos exclusivos directamente en tu correo.
            </p>
            {sent ? (
              <p className="newsletter-thanks">¡Gracias! Te mantendremos informado.</p>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubmit}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu correo electrónico"
                  required
                  className="newsletter-input"
                />
                <button type="submit" className="newsletter-btn">Enviar</button>
              </form>
            )}
          </div>

        </div>
      </ScrollReveal>

      {/* ── Big wordmark ── */}
      <div className="footer-wordmark" aria-hidden="true">
        <span>MEJIA BRITO</span>
      </div>

      {/* ── Bottom bar ── */}
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Pablo Vinicio Mejia Brito. Todos los derechos reservados.</p>
      </div>

      <style jsx>{`
        .footer {
          background: var(--dark-bg);
          color: var(--dark-text);
          text-transform: uppercase;
          overflow: hidden;
          padding-top: 5rem;
          border-top: 1px solid rgba(232, 226, 217, 0.3);
        }

        /* ── Top grid ── */
        .footer-top {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1.6fr;
          gap: 3rem;
          max-width: var(--container-width);
          margin: 0 auto;
          padding: 0 2rem 1rem;
        }

        /* Column */
        .fcol {
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }

        .fcol-wide {
          gap: 0.9rem;
        }

        .fcol-heading {
          font-size: 0.68rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2em;
          color: var(--dark-text);
          margin-bottom: 0.4rem;
        }

        .fcol :global(a),
        .fcol a {
          font-size: 0.82rem;
          color: var(--gray-medium);
          text-decoration: none;
          transition: color 0.25s;
          letter-spacing: 0.02em;
        }

        .fcol :global(a:hover),
        .fcol a:hover {
          color: var(--dark-text);
        }

        /* Newsletter */
        .newsletter-desc {
          font-size: 0.82rem;
          line-height: 1.65;
          color: rgba(232, 226, 217, 0.45);
          margin-bottom: 0.4rem;
        }

        .newsletter-form {
          display: flex;
          gap: 0;
          margin-top: 0.3rem;
        }

        .newsletter-input {
          flex: 1;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.15);
          border-right: none;
          color: var(--dark-text);
          padding: 0.7rem 1rem;
          font-size: 0.8rem;
          font-family: inherit;
          outline: none;
          transition: border-color 0.25s;
          min-width: 0;
        }

        .newsletter-input::placeholder {
          color: rgba(232, 226, 217, 0.3);
        }

        .newsletter-input:focus {
          border-color: rgba(255,255,255,0.4);
        }

        .newsletter-btn {
          background: var(--dark-text);
          color: var(--dark-bg);
          border: none;
          padding: 0.7rem 1.2rem;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          cursor: pointer;
          white-space: nowrap;
          transition: opacity 0.25s;
          font-family: inherit;
        }

        .newsletter-btn:hover {
          opacity: 0.85;
        }

        .newsletter-thanks {
          font-size: 0.82rem;
          color: rgba(232, 226, 217, 0.6);
          font-style: italic;
        }

        /* ── Giant wordmark ── */
        .footer-wordmark {
          width: 100%;
          overflow: hidden;
          padding: 1rem 0 0;
          line-height: 0.85;
        }

        .footer-wordmark span {
          display: block;
          font-family: var(--font-footer);
          font-size: clamp(4rem, 14vw, 13rem);
          font-weight: 800;
          letter-spacing: -0.04em;
          color: transparent;
          -webkit-text-stroke: 1px var(--accent);
          white-space: nowrap;
          text-align: center;
          user-select: none;
          line-height: 1;
        }

        /* ── Bottom bar ── */
        .footer-bottom {
          text-align: center;
          padding: 1.2rem 2rem 2rem;
          font-size: 0.68rem;
          color: rgba(232, 226, 217, 0.25);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .footer-top {
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
          }
        }

        @media (max-width: 640px) {
          .footer-top {
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
          }
          .fcol-wide {
            grid-column: 1 / -1;
          }
          .footer-wordmark span {
            font-size: clamp(3rem, 16vw, 5rem);
            margin-top: 1rem;
          }
        }
      `}</style>
    </footer>
  );
}
