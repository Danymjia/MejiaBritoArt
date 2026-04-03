'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { ShoppingBag, Search, X, ChevronLeft, ChevronRight, ImageIcon, ImageOff } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import Image from 'next/image';
import { Lens } from '@/components/ui/lens';

function ArtworkCard({ art, onOpenDetails }) {
  const images = art.images_url && art.images_url.length > 0 ? art.images_url : [art.image_url];
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div 
      className="modern-card animate-fade"
      onClick={() => onOpenDetails(art)}
    >
      <div className="artwork-image-container">
        {!art.is_available && <div className="sold-badge">Vendido</div>}
        
        <div className="image-wrapper flex items-center justify-center relative bg-neutral-900 w-full h-full">
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 flex items-center justify-center text-neutral-600">
              <ImageIcon size={48} strokeWidth={1} />
            </div>
          )}
          {imgError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-500 bg-neutral-900 px-4 text-center">
              <ImageOff size={48} strokeWidth={1} className="mb-2" />
              <span className="text-xs">Error al cargar imagen</span>
            </div>
          ) : (
            <Image 
              src={images[0] || 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800'} 
              alt={art.title} 
              className={`fade-in object-cover transition-transform duration-700 ease-in-out ${imgLoaded ? 'opacity-100' : 'opacity-0'} modern-img`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority={art.index < 3}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgError(true)}
            />
          )}
        </div>

        <div className="card-overlay">
          <div className="overlay-top">
            <span className="overlay-category">{art.category}</span>
          </div>
          <div className="overlay-bottom">
            <span className="overlay-price">$ {art.price} USD</span>
            <h3 className="overlay-title">{art.title}</h3>
            <p className="overlay-desc">{art.description || 'Sin descripción disponible.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const ITEMS_PER_PAGE = 9;

export default function Gallery() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [modalImgLoaded, setModalImgLoaded] = useState(false);
  const [modalImgError, setModalImgError] = useState(false);

  const selectedArtworkImages = useMemo(() => {
    if (!selectedArtwork) return [];
    if (Array.isArray(selectedArtwork.images_url) && selectedArtwork.images_url.length > 0) return selectedArtwork.images_url;
    if (typeof selectedArtwork.images_url === 'string') {
      try {
        const parsed = JSON.parse(selectedArtwork.images_url);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch(e) {}
    }
    return selectedArtwork.image_url ? [selectedArtwork.image_url] : [];
  }, [selectedArtwork]);

  useEffect(() => {
    if (selectedArtwork) setCurrentIndex(0);
  }, [selectedArtwork]);

  useEffect(() => {
    setModalImgLoaded(false);
    setModalImgError(false);
  }, [selectedArtwork, currentIndex]);

  useEffect(() => {
    async function fetchArtworks() {
      setLoading(true);
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching artworks:', error);
      } else {
        setArtworks(data || []);
      }
      setLoading(false);
    }

    fetchArtworks();
  }, []);

  const categories = ['All', ...new Set(artworks.map(item => item.category))].filter(Boolean);

  const filteredArtworks = filter === 'All' 
    ? artworks 
    : artworks.filter(item => item.category === filter);

  // Pagination Logic
  const totalPages = Math.ceil(filteredArtworks.length / ITEMS_PER_PAGE);
  const paginatedArtworks = filteredArtworks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleFilterChange = (cat) => {
    setFilter(cat);
    setCurrentPage(1);
  };

  const getCategoryDescription = (cat) => {
    const descriptions = {
      'All': 'Explora una cuidadosa selección de obras que recorren diversas disciplinas y lenguajes artísticos, desde lo tradicional hasta lo contemporáneo.',
      'Pintura': 'La materialidad del pigmento y la fuerza del gesto se unen en composiciones que exploran la profundidad del color y la intención emocional.',
      'Dibujo': 'El dominio del claroscuro y la precisión del trazo revelan la esencia de la forma a través de narrativas sutiles en carboncillo y técnicas mixtas.',
      'Escultura': 'Manifestaciones de volumen y textura que dialogan con el espacio tridimensional, capturando el movimiento y la quietud en la materia.',
      'Digital': 'Nuevas fronteras visuales donde la creatividad trasciende los soportes físicos, fusionando la tecnología con la visión artística contemporánea.'
    };
    return descriptions[cat] || `Una exploración profunda de la expresión artística a través de la categoría ${cat}.`;
  };

  useEffect(() => {
    // Prevent background scrolling when modal is open
    if (selectedArtwork) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden'; // Lock :root as well
    } else {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    }
    
    // Cleanup on unmount or when modal closes
    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    };
  }, [selectedArtwork]);

  useEffect(() => {
    // Scroll to the top of the page when page or filter changes
    if (!loading) {
      window.scrollTo(0, 0);
    }
  }, [currentPage, filter]);

  return (
    <div className="gallery-page pt-nav">
      <section className="gallery-header">
        <div className="container">
          <ScrollReveal animation="reveal-up">
            <span className="subtitle">Colección Exclusiva</span>
          </ScrollReveal>
          <ScrollReveal animation="reveal-up" delay="delay-1">
            <h1>Galería de Obras</h1>
          </ScrollReveal>
          
          <div className="category-description-container">
            <ScrollReveal animation="reveal-left" delay="delay-2">
              <p className="category-description" key={filter}>
                {getCategoryDescription(filter)}
              </p>
            </ScrollReveal>
          </div>

          <ScrollReveal animation="reveal-up" delay="delay-3">
            <div className="gallery-controls">
              <div className="categories">
                {categories.map(cat => (
                  <button 
                    key={cat} 
                    className={`cat-btn ${filter === cat ? 'active' : ''}`}
                    onClick={() => handleFilterChange(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section id="gallery-grid" className="gallery-grid-section">
        <div className="container gallery-container">
          {loading ? (
            <div className="loading">Cargando obras...</div>
          ) : paginatedArtworks.length > 0 ? (
            <div className="artwork-grid-container">
              <div className="artwork-grid">
                {paginatedArtworks.map((art, idx) => (
                  <ArtworkCard 
                    key={art.id} 
                    art={{...art, index: (currentPage - 1) * ITEMS_PER_PAGE + idx}} 
                    onOpenDetails={setSelectedArtwork} 
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage(prev => prev - 1);
                    }}
                  >
                    Anterior
                  </button>
                  
                  <div className="page-numbers">
                    {[...Array(totalPages)].map((_, i) => (
                      <button 
                        key={i + 1}
                        className={`page-num ${currentPage === i + 1 ? 'active' : ''}`}
                        onClick={() => {
                          setCurrentPage(i + 1);
                        }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>

                  <button 
                    className="pagination-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage(prev => prev + 1);
                    }}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <p>Aún no hay obras disponibles en esta categoría.</p>
              {/* Temporary mock for visual purposes if database is empty */}
              <div className="mock-notice">
                <small>(Las obras aparecerán aquí una vez que las agregues en el panel de administrador)</small>
              </div>
            </div>
          )}
        </div>
      </section>

      {selectedArtwork && (
        <div className="modal-overlay modern-modal-overlay" onClick={() => setSelectedArtwork(null)} data-lenis-prevent>
          <div className="modal-content modern-dark animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <div className="modal-grid modern-modal-grid">
              <div className="modal-top-bar modern-modal-header">
                 <span className="modal-cat-badge">{selectedArtwork.category}</span>
                 <button className="back-link back-link-underlined" onClick={() => setSelectedArtwork(null)}>
                   REGRESAR
                 </button>
              </div>

              <div className="modal-image-container modern-modal-image">
                <div className="modal-image">
                  {!modalImgLoaded && !modalImgError && (
                    <div className="absolute inset-0 flex items-center justify-center text-neutral-600 z-10 w-full h-full">
                      <ImageIcon size={64} strokeWidth={1} />
                    </div>
                  )}
                  {modalImgError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-neutral-500 bg-[#1A160F] px-4 text-center z-10 w-full h-full">
                      <ImageOff size={64} strokeWidth={1} className="mb-4" />
                      <span className="text-sm">Error al cargar imagen</span>
                    </div>
                  ) : (
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <Lens lensSize={300} zoomFactor={1.5} lensColor="black">
                        <Image 
                          key={currentIndex}
                          src={selectedArtworkImages[currentIndex] || '/placeholder.png'} 
                          alt={selectedArtwork.title} 
                          className={`fade-in modal-artwork-img transition-opacity duration-300 ${modalImgLoaded ? 'opacity-100' : 'opacity-0'}`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 60vw"
                          priority
                          onLoad={() => setModalImgLoaded(true)}
                          onError={() => setModalImgError(true)}
                        />
                      </Lens>
                    </div>
                  )}
                </div>
                {selectedArtworkImages.length > 1 && (
                  <>
                    <button 
                      className="nav-btn prev dark-btn" 
                      style={{ zIndex: 100 }}
                      onClick={(e) => { e.stopPropagation(); setCurrentIndex(prev => (prev - 1 + selectedArtworkImages.length) % selectedArtworkImages.length); }}
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button 
                      className="nav-btn next dark-btn" 
                      style={{ zIndex: 100 }}
                      onClick={(e) => { e.stopPropagation(); setCurrentIndex(prev => (prev + 1) % selectedArtworkImages.length); }}
                    >
                      <ChevronRight size={24} />
                    </button>
                    <div className="modal-carousel-dots" style={{ zIndex: 100 }}>
                      {selectedArtworkImages.map((_, i) => (
                        <span 
                          key={i} 
                          className={`dot ${i === currentIndex ? 'active' : ''}`}
                          onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="modal-details modern-details-panel">
                <div className="modal-info-scroll">
                  <p className="modal-price-huge">$ {selectedArtwork.price} USD</p>
                  <h2 className="modal-title-huge">{selectedArtwork.title}</h2>
                  
                  <div className="modal-desc-huge">
                    <p>{selectedArtwork.description || 'Sin descripción disponible.'}</p>
                  </div>
                  
                  <button 
                    className="btn btn-buy modern-buy-btn" 
                    onClick={() => window.open(`https://wa.me/593992506124?text=Hola, estoy interesado en la obra "${selectedArtwork.title}"`, '_blank')}
                    disabled={!selectedArtwork.is_available}
                  >
                    {selectedArtwork.is_available ? 'CONSULTAR POR WHATSAPP' : 'OBRA NO DISPONIBLE'}
                  </button>

                  <div className="modal-specs">
                    <div className="spec-row">
                      <span className="spec-label">Dimensiones</span>
                      <span className="spec-val">{selectedArtwork.dimensions || 'N/A'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Técnica</span>
                      <span className="spec-val">{selectedArtwork.medium || 'N/A'}</span>
                    </div>
                    <div className="spec-row">
                      <span className="spec-label">Estado</span>
                      <span className="spec-val">{selectedArtwork.is_available ? 'Disponible' : 'Vendido'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .gallery-section {
          padding-top: 2rem;
          padding-bottom: 2rem;
        }

        .pt-nav {
          padding-top: calc(var(--nav-height) - 1rem);
        }

        .gallery-header {
          text-align: center;
          padding-top: 3.5rem;
          padding-bottom: 0;
        }

        h1 {
          font-size: 3.5rem;
          margin-bottom: 1rem;
        }

        .gallery-controls {
          display: flex;
          justify-content: center;
          margin-bottom: 0.5rem;
        }

        .gallery-grid-section {
          padding-top: 2rem;
        }

        .category-description-container {
          max-width: 700px;
          margin: 0.5rem auto 2rem;
          min-height: 4rem;
        }

        .category-description {
          font-size: 1.1rem;
          line-height: 1.7;
          opacity: 0.6;
          font-weight: 300;
          font-style: italic;
          letter-spacing: 0.01em;
        }

        .categories {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          justify-content: center;
        }

        @media (max-width: 768px) {
          .categories {
            flex-wrap: nowrap;
            justify-content: flex-start;
            overflow-x: auto;
            padding: 0.5rem 1rem 1rem;
            margin: 0 -1rem;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
          }
          .categories::-webkit-scrollbar { display: none; }
          .cat-btn {
            white-space: nowrap;
            flex-shrink: 0;
            padding: 8px 16px;
            font-size: 0.75rem;
          }
        }

        .cat-btn {
          font-size: 0.85rem;
          text-transform: uppercase;
          text-decoration: none;
          letter-spacing: 0.08em;
          padding: 10px 20px;
          border: 1px solid var(--dark-text);
          color: var(--dark-text);
          background: transparent;
          font-weight: 700;
          cursor: pointer;
          position: relative;
          transition: all 0.8s;
          overflow: hidden;
          display: inline-block;
        }

        .cat-btn:hover {
          color: var(--dark-bg);
        }

        .cat-btn::before {
          content: "";
          position: absolute;
          height: 100%;
          width: 0%;
          top: 0;
          left: -40px;
          transform: skewX(45deg);
          background-color: var(--dark-text);
          z-index: -1;
          transition: all 0.8s;
        }

        .cat-btn:hover::before {
          width: 160%;
        }

        .cat-btn.active {
          background: var(--dark-text);
          color: var(--dark-bg);
          border-color: var(--dark-text);
        }

        .gallery-container {
          max-width: 1400px;
        }

        .artwork-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        @media (max-width: 1024px) {
          .artwork-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .artwork-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .gallery-grid-section { padding-top: 1rem; }
          .category-description { font-size: 0.95rem; }
          .overlay-title { font-size: 1.25rem; }
          .card-overlay { padding: 1rem; opacity: 1; background: linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.8) 100%); }
        }

        .modern-card {
          position: relative;
          cursor: pointer;
          aspect-ratio: 1 / 1;
          overflow: hidden;
          background: #1A160F;
        }

        .artwork-image-container {
          position: relative;
          width: 100%;
          height: 100%;
        }

        .image-wrapper {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }

        .modern-img {
          transition: transform 0.8s cubic-bezier(0.19,1,0.22,1) !important;
        }

        .modern-card:hover .modern-img {
          transform: scale(1.05) !important;
        }

        .card-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.95) 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 1.5rem;
          opacity: 0;
          transition: opacity 0.5s ease;
        }

        .modern-card:hover .card-overlay {
          opacity: 1;
        }

        .overlay-category {
          font-family: var(--font-primary);
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: white;
          background: rgba(0, 0, 0, 0.6);
          padding: 0.4rem 0.8rem;
          border-radius: 2px;
          display: inline-block;
        }

        .overlay-price {
          font-family: var(--font-primary);
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: rgba(236, 229, 223, 0.9);
          display: block;
          margin-bottom: 0.5rem;
        }

        .overlay-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 300;
          color: var(--dark-text);
          margin-bottom: 0.5rem;
          line-height: 1.2; /* To match requested art layout margins */
        }

        .overlay-desc {
          font-size: 0.8rem;
          color: rgba(236, 229, 223, 0.6);
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .object-cover {
          object-fit: cover !important;
        }

        .object-contain {
          object-fit: contain !important;
        }

        .btn-buy {
          width: 100%;
          background: transparent;
          color: var(--foreground);
          border: 1px solid var(--foreground);
          padding: 1.8rem 2rem;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1.2rem;
          text-transform: uppercase;
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          transition: var(--transition);
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }

        .btn-buy:hover:not(:disabled) {
          background: var(--foreground);
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }

        .btn-buy:hover :global(svg) {
          transform: scale(1.1) rotate(-5deg);
        }

        .btn-buy :global(svg) {
          transition: transform 0.3s ease;
        }

        .btn-buy:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-card-details {
          width: 100%;
          border: 1px solid var(--foreground);
          padding: 1.1rem;
          display: flex;
          justify-content: center;
          align-items: center;
          text-transform: uppercase;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          transition: var(--transition);
        }

        .btn-card-details:hover {
          background: var(--foreground);
          color: white;
        }

        .sold-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #cf222e;
          color: white;
          padding: 0.4rem 0.8rem;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          z-index: 10;
          box-shadow: 0 4px 10px rgba(207, 34, 46, 0.3);
        }

        .btn-buy:hover {
          background: var(--foreground);
          color: var(--background);
        }

        .loading, .empty-state {
          text-align: center;
          padding: 10rem 0;
          opacity: 0.5;
        }

        @media (max-width: 768px) {
          .artwork-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Modern Modal Styles */
        .modern-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 2rem;
          backdrop-filter: blur(4px);
          overscroll-behavior: contain;
          touch-action: none;
        }
        .modern-dark {
          background: var(--dark-bg);
          color: var(--dark-text);
          width: 100%;
          max-width: 1200px;
          height: 85vh;
          position: relative;
          display: flex;
          box-shadow: 0 30px 60px rgba(0,0,0,0.6);
        }
        .modern-modal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-areas: 
            "image header"
            "image details";
          width: 100%;
          height: 100%;
        }
        .modern-modal-header {
          grid-area: header;
          padding: 3rem 3rem 1.5rem;
          height: fit-content;
        }
        .modern-modal-image {
          grid-area: image;
          position: relative;
          background: #1A160F;
          height: 100%;
          width: 100%;
          overflow: hidden;
        }
        .modal-image {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .modal-artwork-img {
          object-fit: contain !important;
        }
        .modern-details-panel {
          grid-area: details;
          padding: 0 3rem 3rem;
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow-y: auto;
          scrollbar-width: thin;
        }
        .modern-details-panel::-webkit-scrollbar {
          width: 6px;
        }
        .modern-details-panel::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
        }
        .modal-top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 1rem;
        }
        .back-link {
          font-size: 0.85rem;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--gray-medium);
          text-decoration: none;
          background: none;
          border: none;
          cursor: pointer;
          position: relative;
          padding: 0.45rem 0;
          transition: color 0.3s;
        }
        .back-link:hover {
          color: var(--dark-text);
        }
        .back-link::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: var(--dark-text);
          transition: width 0.35s cubic-bezier(0.19,1,0.22,1);
        }
        .back-link:hover::after {
          width: 100%;
        }
        .back-link-underlined::after {
          width: 100% !important;
        }
        .modal-cat-badge {
          background: rgba(255,255,255,0.1);
          padding: 0.3rem 0.8rem;
          font-size: 0.65rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .modal-info-scroll {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        .modal-price-huge {
          font-size: 0.85rem;
          letter-spacing: 0.1em;
          margin-bottom: 1rem;
          color: rgba(255,255,255,0.9);
        }
        .modal-title-huge {
          font-family: var(--font-display);
          font-size: clamp(2.5rem, 4vw, 4rem);
          font-weight: 300;
          line-height: 1;
          margin-bottom: 1.5rem;
          color: white;
        }
        .modal-desc-huge {
          font-size: 0.9rem;
          color: rgba(255,255,255,0.6);
          line-height: 1.6;
          margin-bottom: 2.5rem;
          max-width: 90%;
        }
        .modern-buy-btn {
          background: transparent;
          color: white;
          border: 1px solid white;
          padding: 1rem 2.5rem;
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.1em;
          font-size: 0.85rem;
          margin-bottom: 3.5rem;
          align-self: flex-start;
          transition: all 0.4s ease;
          cursor: pointer;
        }
        .modern-buy-btn:hover:not(:disabled) {
          background: white;
          color: var(--dark-bg);
        }
        .modern-buy-btn:disabled {
          border-color: rgba(255,255,255,0.2);
          color: rgba(255,255,255,0.5);
          cursor: not-allowed;
        }
        .modal-specs {
          margin-top: auto;
          border-top: 1px solid rgba(255,255,255,0.1);
        }
        .spec-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .spec-label {
          color: rgba(255,255,255,0.5);
          font-size: 0.95rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .spec-val {
          color: rgba(255,255,255,0.9);
          text-align: right;
          font-size: 1.1rem;
          font-weight: 500;
        }

        .dark-btn {
          background: rgba(0,0,0,0.5);
          color: white;
          border: 1px solid rgba(255,255,255,0.2);
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          border-radius: 50%;
          width: 44px;
          height: 44px;
          display: flex;
          justify-content: center;
          align-items: center;
          transition: var(--transition);
          z-index: 5;
        }
        .dark-btn.prev { left: 1rem; }
        .dark-btn.next { right: 1rem; }
        .dark-btn:hover { background: white; color: black; }

        .modal-carousel-dots {
          position: absolute;
          bottom: 1.5rem;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 0.8rem;
        }
        .modal-carousel-dots .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255,255,255,0.3);
          cursor: pointer;
        }
        .modal-carousel-dots .dot.active {
          background: white;
          transform: scale(1.2);
        }

        @media (max-width: 1024px) {
          .modern-dark {
            height: auto;
            max-height: 95vh;
            overflow-y: auto;
            flex-direction: column;
            display: block; /* Disable flex for block scrolling */
          }
          .modern-modal-grid {
            grid-template-columns: 1fr;
            grid-template-areas: 
              "header"
              "image"
              "details";
            height: auto;
          }
          .modern-modal-header {
            padding: 1.5rem;
            background: rgba(255, 255, 255, 0.05); /* Rectangle look */
            margin-bottom: 0;
            display: flex;
            justify-content: space-between;
          }
          .modern-modal-image {
            height: 45vh;
          }
          .modern-details-panel {
            padding: 2rem 1.5rem;
            height: auto;
            overflow: visible;
          }
        }


        .fade-in {
          animation: fadeIn 0.8s ease-in-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          margin-top: 6rem;
        }

        .pagination-btn {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 0.8rem 1.5rem;
          border: 1px solid rgba(236, 229, 223, 0.3);
          color: var(--dark-text);
          background: transparent;
          cursor: pointer;
          display: inline-block;
        }

        .pagination-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
          pointer-events: none;
        }

        .page-numbers {
          display: flex;
          gap: 0.5rem;
        }

        .page-num {
          width: 40px;
          height: 40px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 0.9rem;
          border: 1px solid rgba(236, 229, 223, 0.3);
          color: rgba(255, 255, 255, 0.8);
        }

        .page-num.active {
          border-color: white;
          color: white;
          background: rgba(255, 255, 255, 0.1);
          font-weight: 700;
        }

        @media (max-width: 768px) {
          .pagination {
            gap: 0.8rem;
            margin-top: 4rem;
          }
          .pagination-btn {
            padding: 0.6rem 1rem;
            font-size: 0.7rem;
            letter-spacing: 0.05em;
          }
          .page-num {
            width: 32px;
            height: 32px;
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}
