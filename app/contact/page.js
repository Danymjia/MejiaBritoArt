'use client';

import { Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';
import ScrollReveal from '@/components/ScrollReveal';
import { useState } from 'react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });



  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `Hola, mi nombre es ${formData.name}. %0AEmail: ${formData.email} %0AMensaje: ${formData.message}`;
    const whatsappUrl = `https://wa.me/593992506124?text=${text}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="contact-page pt-nav">
      <section className="contact-hero">
        <div className="container">
          <div className="contact-header">
            <ScrollReveal animation="reveal-up">
              <span className="subtitle">Ponte en contacto</span>
            </ScrollReveal>
            <ScrollReveal animation="reveal-up" delay="delay-1">
              <h1>Hablemos de Arte</h1>
            </ScrollReveal>
            <ScrollReveal animation="reveal-left" delay="delay-2">
              <p>¿Interesado en una obra o una comisión especial? Estoy a tu disposición.</p>
            </ScrollReveal>
          </div>

          <div className="contact-top-info">
            <ScrollReveal animation="reveal-up">
              <div className="info-item">
                <div className="icon-box"><Mail /></div>
                <div>
                  <h4>Email</h4>
                  <p>contacto@mejiabrito.com</p>
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="reveal-up" delay="delay-1">
              <div className="info-item">
                <div className="icon-box"><Phone /></div>
                <div>
                  <h4>Teléfono / WhatsApp</h4>
                  <p>+593 99 250 6124</p>
                </div>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="reveal-up" delay="delay-2">
              <div className="info-item">
                <div className="icon-box"><MapPin /></div>
                <div>
                  <h4>Ubicación</h4>
                  <p>Alangasí, Quito, Ecuador</p>
                </div>
              </div>
            </ScrollReveal>
          </div>

          <div className="contact-form-container">
            <ScrollReveal animation="reveal-up">
              <form className="contact-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label>Nombre</label>
                    <input 
                      type="text" 
                      name="name"
                      required
                      placeholder="Tu nombre" 
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input 
                      type="email" 
                      name="email"
                      required
                      placeholder="tu@email.com" 
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Mensaje</label>
                    <textarea 
                      name="message"
                      required
                      rows="5" 
                      placeholder="¿En qué puedo ayudarte?"
                      value={formData.message}
                      onChange={handleChange}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-submit">Enviar Mensaje</button>
                </form>
              </ScrollReveal>
            </div>
          </div>
        </section>

      <section className="custom-orders-section">
        <div className="container">
          <ScrollReveal animation="reveal-up">
            <div className="custom-orders-content">
              <span className="subtitle co-subtitle">Servicio Exclusivo</span>
              <h2 className="co-title">Obras bajo Pedido</h2>
              
              <div className="custom-orders-image">
                <img src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800" alt="Artist working" />
              </div>

              <div className="custom-orders-body">
                <p>
                  ¿Tienes una idea específica en mente? Realizo obras personalizadas adaptadas a tus espacios y preferencias. 
                  Desde retratos hasta composiciones abstractas, podemos trabajar juntos para crear la pieza perfecta para ti.
                </p>
                <div className="custom-features">
                  <div className="feature">
                    <strong>Personalización Total</strong>
                    <span>Tú eliges el tema, colores y dimensiones.</span>
                  </div>
                  <div className="feature">
                    <strong>Asesoría Artística</strong>
                    <span>Te ayudo a definir la mejor opción para tu espacio.</span>
                  </div>
                </div>
                <button 
                  className="btn btn-commission"
                  onClick={() => window.open(`https://wa.me/593992506124?text=Hola, me gustaría solicitar información para una obra bajo pedido`, '_blank')}
                >
                  <ShoppingBag size={20} />
                  Solicitar Cotización por WhatsApp
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <style jsx>{`
        .pt-nav {
          padding-top: var(--nav-height);
        }

        .contact-hero {
          padding-top: 3.5rem !important;
        }

        .contact-header {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 5rem;
        }

        h1 {
          font-size: 3.5rem;
          margin-bottom: 1.5rem;
        }

        .contact-header p {
          font-size: 1.2rem;
          opacity: 0.6;
        }

        .contact-top-info {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 2rem;
          margin-bottom: 4rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid var(--gray-light);
        }

        .contact-form-container {
          max-width: 600px;
          margin: 0 auto;
        }

        .contact-form {
          display: grid;
          gap: 2rem;
        }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 0.8rem;
          font-weight: 600;
        }

        input, textarea {
          width: 100%;
          padding: 1rem;
          border: 1px solid #d1d1d1;
          background: transparent;
          font-family: inherit;
          font-size: 1rem;
          transition: var(--transition);
        }

        input:focus, textarea:focus {
          outline: none;
          border-color: var(--dark-text);
        }

        .btn-submit {
          padding: 1.2rem;
          margin-top: 1rem;
          width: 100%;
        }



        /* Custom Orders Section */
        .custom-orders-section {
          padding: 8rem 0;
          background: transparent;
        }

        .custom-orders-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-areas: 
            "subtitle image"
            "title image"
            "body image";
          gap: 1.5rem 6rem;
          align-items: center;
        }

        .co-subtitle { grid-area: subtitle; align-self: end; margin-bottom: 0 !important; }
        .co-title { grid-area: title; font-size: 3rem; margin-bottom: 1.5rem; }
        .custom-orders-image { grid-area: image; }
        .custom-orders-body { grid-area: body; align-self: start; }

        .custom-orders-body p {
          font-size: 1.2rem;
          line-height: 1.6;
          opacity: 0.8;
          margin-bottom: 3rem;
        }

        .custom-features {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .feature strong {
          display: block;
          font-size: 1rem;
          margin-bottom: 0.5rem;
        }

        .feature span {
          font-size: 0.9rem;
          opacity: 0.6;
        }

        .btn-commission {
          padding: 1.2rem 2.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .custom-orders-image img {
          width: 100%;
          height: 600px;
          object-fit: cover;
          box-shadow: 0 30px 60px rgba(0,0,0,0.1);
        }

        @media (max-width: 900px) {
          .custom-orders-section { padding: 4rem 0; }
          .custom-orders-content {
            grid-template-columns: 1fr;
            grid-template-areas: 
              "subtitle"
              "title"
              "image"
              "body";
            gap: 1.5rem;
          }
          .custom-orders-image img {
            height: 400px;
          }
          .co-title {
            font-size: 2.5rem;
            margin-bottom: 0.5rem;
          }
          .custom-features {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .contact-hero { padding-top: 1rem !important; }
          .contact-header { margin-bottom: 3rem; }
          h1 { font-size: 2.8rem; margin-bottom: 1rem; }
          .contact-header p { font-size: 1rem; }
          .contact-top-info {
            flex-direction: column;
            gap: 1.5rem;
            align-items: center;
            text-align: center;
            margin-bottom: 3rem;
          }
          .info-item {
            flex-direction: column;
            align-items: center;
            gap: 0.5rem;
          }
          .co-title { font-size: 2.2rem; }
          .custom-orders-body p { font-size: 1.1rem; margin-bottom: 2rem; }
          .btn-commission { width: 100%; justify-content: center; }
          .contact-form { gap: 1.2rem; }
        }

        @media (max-width: 480px) {
          h1 { font-size: 2.4rem; }
          .custom-orders-image img { height: 300px; }
        }

        /* Social Media Icons (Uiverse) */
        .social-card-wrapper {
          margin-top: 2rem;
          display: flex;
        }

        .social-card-wrapper.justify-center {
          justify-content: center;
        }

        .social-card {
          width: fit-content;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .socialContainer {
          width: 48px;
          height: 48px;
          background-color: #000;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          transition-duration: .3s;
          border-radius: 8px;
        }

        .containerFB:hover { background-color: #1877F2; }
        .containerIG:hover { background-color: #d62976; }
        .containerPin:hover { background-color: #E60023; }
        .containerWA:hover { background-color: #128C7E; }

        .socialContainer:active {
          transform: scale(0.9);
        }

        .socialSvg {
          width: 20px;
        }

        .socialSvg path {
          fill: white;
        }

        .socialContainer:hover .socialSvg {
          animation: slide-in-top 0.3s both;
        }

        @keyframes slide-in-top {
          0% { transform: translateY(-30px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
