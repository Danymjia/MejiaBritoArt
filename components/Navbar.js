'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /* lock body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''} animate-fade`}>
      <div className="nav-inner">
        {/* logo — left */}
        <Link href="/" className="logo">
          MEJIA BRITO
        </Link>

        {/* centre links — desktop */}
        <div className="nav-centre">
          <Link href="/gallery" className={pathname === '/gallery' ? 'active' : ''}>Galería</Link>
          <Link href="/about" className={pathname === '/about' ? 'active' : ''}>Sobre Mí</Link>
          <Link href="/contact" className={pathname === '/contact' ? 'active' : ''}>Contacto</Link>
        </div>

        {/* right slot — reserved for future use (cart, CTA, etc.) */}
        <div className="nav-right" />

        {/* mobile toggle */}
        <button
          className="mobile-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </div>

      {/* ── mobile overlay ── */}
      <div className={`mobile-menu ${isOpen ? 'open' : ''}`}>
        <Link href="/gallery" className={pathname === '/gallery' ? 'active' : ''} onClick={() => setIsOpen(false)}>Galería</Link>
        <Link href="/about"   className={pathname === '/about' ? 'active' : ''} onClick={() => setIsOpen(false)}>Sobre Mí</Link>
        <Link href="/contact" className={pathname === '/contact' ? 'active' : ''} onClick={() => setIsOpen(false)}>Contacto</Link>
      </div>

      <style jsx>{`
        /* ── bar ── */
        .navbar {
          position: fixed;
          top: 0; left: 0; width: 100%;
          height: var(--nav-height);
          padding-top: 1rem;
          z-index: 1000;
          display: flex;
          align-items: center;
          transition: background 0.4s, height 0.3s, border-bottom 0.3s;
          background: transparent;
          color: var(--dark-text);
        }

        /* gradient veil behind the navbar so text is always readable */
        .navbar::before {
          content: '';
          position: absolute;
          top: 0; left: 0; width: 100%;
          height: 160px;
          background: linear-gradient(
            to bottom,
            rgba(39, 34, 24, 0.7) 0%,
            rgba(39, 34, 24, 0.35) 50%,
            transparent 100%
          );
          pointer-events: none;
          z-index: -1;
        }

        /* ── inner ── */
        .nav-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          max-width: var(--container-width);
          margin: 0 auto;
          padding: 0 2rem;
        }

        /* ── logo ── */
        .logo {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.25rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--dark-text);
          text-decoration: none;
          white-space: nowrap;
        }

        /* ── centre links ── */
        .nav-centre {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 2.8rem;
        }

        .nav-centre :global(a) {
          font-size: 0.85rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--gray-medium);
          text-decoration: none;
          position: relative;
          padding: 0.45rem 0;
          transition: color 0.3s;
        }

        .nav-centre :global(a:hover),
        .nav-centre :global(a.active) {
          color: var(--dark-text);
        }

        .nav-centre :global(a::after) {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: var(--dark-text);
          transition: width 0.35s cubic-bezier(0.19,1,0.22,1);
        }

        .nav-centre :global(a:hover::after),
        .nav-centre :global(a.active::after) {
          width: 100%;
        }

        /* ── right placeholder ── */
        .nav-right {
          width: 100px; /* balances the logo width */
        }

        /* ── mobile toggle ── */
        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          color: var(--dark-text);
          cursor: pointer;
          padding: 0;
          z-index: 1010;
        }

        /* ── mobile menu ── */
        .mobile-menu {
          position: fixed;
          inset: 0;
          background: rgba(39,34,24,0.98);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2.2rem;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
          z-index: 1005;
        }

        .mobile-menu.open {
          opacity: 1;
          pointer-events: auto;
        }

        .mobile-menu :global(a) {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--dark-text);
          text-decoration: none;
          opacity: 0.7;
          transition: opacity 0.3s;
        }

        .mobile-menu :global(a:hover),
        .mobile-menu :global(a.active) {
          opacity: 1;
        }

        /* ── responsive ── */
        @media (max-width: 768px) {
          .mobile-toggle { display: block; }
          .nav-centre    { display: none; }
          .nav-right     { display: none; }
        }
      `}</style>
    </nav>
  );
}
