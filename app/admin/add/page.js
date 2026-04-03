'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Upload, Loader2, X } from 'lucide-react';
import imageCompression from 'browser-image-compression';

export default function AddArtwork() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    dimensions: '',
    medium: '',
    category: '',
    is_available: true
  });
  const [imageFiles, setImageFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) router.push('/admin');
    }
    checkUser();
  }, [router]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setPreviewUrls(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
    if (currentPreviewIndex >= previewUrls.length - 1) {
      setCurrentPreviewIndex(Math.max(0, previewUrls.length - 2));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let images_url = [];

      if (imageFiles.length > 0) {
        const compressionOptions = {
          maxSizeMB: 0.7,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
        };

        const uploadPromises = imageFiles.map(async (file) => {
          // Compress image before upload
          let fileToUpload = file;
          try {
            fileToUpload = await imageCompression(file, compressionOptions);
          } catch (compressionError) {
            console.error('Compression error:', compressionError);
            // Fallback to original file if compression fails
          }

          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('artwork-images')
            .upload(filePath, fileToUpload);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('artwork-images')
            .getPublicUrl(filePath);
          
          return publicUrl;
        });

        images_url = await Promise.all(uploadPromises);
      }

      const { error } = await supabase.from('artworks').insert([
        { 
          ...formData, 
          images_url, 
          image_url: images_url[0] || '', // Fallback for legacy code
          price: parseFloat(formData.price) || 0 
        }
      ]);

      if (error) throw error;

      router.push('/admin/dashboard');
    } catch (error) {
      console.error('Error saving artwork:', error);
      alert(`Error: ${error.message || 'Error desconocido'}\n${error.details || ''}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-page">
      <div className="container py-5">
        <button onClick={() => router.back()} className="btn-back">
          <ChevronLeft size={20} />
          Volver
        </button>

        <div className="form-container animate-fade">
          <h1>Agregar Nueva Obra</h1>
          
          <form onSubmit={handleSubmit} className="work-form">
            <div className="form-split">
              <div className="form-inputs">
                <div className="form-group">
                  <label>Título de la Obra</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                  />
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Precio ($)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={formData.price} 
                      onChange={e => setFormData({...formData, price: e.target.value})} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Categoría</label>
                    <select 
                      value={formData.category} 
                      onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="">Seleccionar...</option>
                      <option value="Pintura">Pintura</option>
                      <option value="Escultura">Escultura</option>
                      <option value="Dibujo">Dibujo</option>
                      <option value="Digital">Digital</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Dimensiones (ej: 80x100 cm)</label>
                    <input 
                      type="text" 
                      value={formData.dimensions} 
                      onChange={e => setFormData({...formData, dimensions: e.target.value})} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Técnica / Medio</label>
                    <input 
                      type="text" 
                      value={formData.medium} 
                      onChange={e => setFormData({...formData, medium: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Descripción</label>
                  <textarea 
                    rows="4" 
                    required
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  ></textarea>
                </div>
              </div>

              <div className="form-upload">
                <label>Imágenes de la Obra ({imageFiles.length})</label>
                <div className="upload-container">
                  <div className="upload-box" onClick={() => document.getElementById('image-input').click()}>
                    <div className="upload-placeholder">
                      <Upload size={30} />
                      <p>Agregar Imágenes</p>
                    </div>
                  </div>
                  
                  <div className="previews-grid">
                    {previewUrls.map((url, index) => (
                      <div key={index} className="preview-item">
                        <img src={url} alt={`Preview ${index}`} />
                        <button type="button" onClick={() => removeImage(index)} className="btn-remove">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <input 
                  id="image-input" 
                  type="file" 
                  hidden 
                  multiple
                  accept="image/*" 
                  onChange={handleImageChange} 
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-submit">
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" />
                  Guardando...
                </>
              ) : 'Guardar Obra'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .add-page {
          min-height: 100vh;
          background: #fafafa;
          color: #1a1a1a;
        }

        .add-page h1,
        .add-page label,
        .add-page input,
        .add-page select,
        .add-page textarea,
        .add-page button,
        .add-page p,
        .add-page span {
          color: #1a1a1a;
        }

        .py-5 { padding: 5rem 0; }

        .btn-back {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
          opacity: 0.6;
        }

        .btn-back:hover { opacity: 1; }

        .form-container {
          background: white;
          padding: 4rem;
          box-shadow: 0 10px 40px rgba(0,0,0,0.04);
        }

        h1 { margin-bottom: 3rem; font-size: 2.5rem; }

        .form-split {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 4rem;
          margin-bottom: 3rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .form-group { margin-bottom: 2rem; }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 700;
          margin-bottom: 0.8rem;
        }

        input, select, textarea {
          width: 100%;
          padding: 1rem;
          border: 1px solid var(--gray-light);
          background: #fdfdfd;
          font-family: inherit;
        }

        .upload-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .upload-box {
          height: 120px;
          border: 2px dashed var(--gray-light);
          background: #fbfbfb;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          transition: var(--transition);
        }

        .upload-box:hover {
          border-color: var(--foreground);
          background: #f5f5f5;
        }

        .previews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
          gap: 1rem;
        }

        .preview-item {
          position: relative;
          aspect-ratio: 1/1;
          border: 1px solid var(--gray-light);
          overflow: hidden;
        }

        .preview-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .btn-remove {
          position: absolute;
          top: 0.2rem;
          right: 0.2rem;
          background: rgba(255,255,255,0.9);
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #cf222e;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }

        .btn-remove:hover {
          background: #cf222e;
          color: white;
        }

        .btn-submit {
          background: var(--foreground);
          color: #ffffff !important;
          padding: 1.2rem 3rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          transition: background 0.3s;
        }

        .btn-submit:hover:not(:disabled) {
          background: #000;
        }

        .btn-submit:disabled { opacity: 0.5; }

        .spin { animation: rotate 1s linear infinite; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 900px) {
          .form-split { grid-template-columns: 1fr; }
          .form-container { padding: 2rem; }
        }
      `}</style>
    </div>
  );
}
