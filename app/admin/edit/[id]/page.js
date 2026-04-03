'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import { ChevronLeft, Upload, Loader2, X, Trash2 } from 'lucide-react';
import imageCompression from 'browser-image-compression';

export default function EditArtwork() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    dimensions: '',
    medium: '',
    category: '',
    is_available: true
  });
  
  // Images already stored in DB
  const [existingImages, setExistingImages] = useState([]);
  // New files selected by user
  const [newImageFiles, setNewImageFiles] = useState([]);
  // Previews for new files
  const [newPreviewUrls, setNewPreviewUrls] = useState([]);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/admin');
        return;
      }
      fetchArtwork();
    }
    init();
  }, [id]);

  async function fetchArtwork() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('artworks')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) {
        setFormData({
          title: data.title || '',
          description: data.description || '',
          price: data.price ? data.price.toString() : '',
          dimensions: data.dimensions || '',
          medium: data.medium || '',
          category: data.category || '',
          is_available: data.is_available ?? true
        });
        setExistingImages(data.images_url || (data.image_url ? [data.image_url] : []));
      }
    } catch (error) {
      console.error('Error fetching artwork:', error);
      alert('Error al cargar la obra');
      router.push('/admin/dashboard');
    } finally {
      setLoading(false);
    }
  }

  const handleNewImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setNewImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setNewPreviewUrls(prev => [...prev, ...newPreviews]);
    }
  };

  const removeExistingImage = (index) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImageFiles(prev => prev.filter((_, i) => i !== index));
    setNewPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let finalImagesUrl = [...existingImages];

      // Upload new images if any
      if (newImageFiles.length > 0) {
        const compressionOptions = {
          maxSizeMB: 0.7,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
        };

        const uploadPromises = newImageFiles.map(async (file) => {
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

        const uploadedUrls = await Promise.all(uploadPromises);
        finalImagesUrl = [...finalImagesUrl, ...uploadedUrls];
      }

      const { error } = await supabase
        .from('artworks')
        .update({ 
          ...formData, 
          images_url: finalImagesUrl, 
          image_url: finalImagesUrl[0] || '', 
          price: parseFloat(formData.price) || 0 
        })
        .eq('id', id);

      if (error) throw error;

      router.push('/admin/dashboard');
    } catch (error) {
      console.error('Error updating artwork:', error);
      alert(`Error al guardar: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="admin-loading">
      <Loader2 size={40} className="spin" />
      <p>Cargando detalles de la obra...</p>
    </div>
  );

  return (
    <div className="edit-page">
      <div className="container py-5">
        <button onClick={() => router.back()} className="btn-back">
          <ChevronLeft size={20} />
          Volver al Panel
        </button>

        <div className="form-container animate-fade">
          <div className="form-header">
             <h1>Editar Obra</h1>
             <span className="artwork-id">ID: {id}</span>
          </div>
          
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
                  <label>Disponibilidad</label>
                  <div className="toggle-group">
                    <button 
                      type="button"
                      className={`toggle-btn ${formData.is_available ? 'active' : ''}`}
                      onClick={() => setFormData({...formData, is_available: true})}
                    >
                      Disponible
                    </button>
                    <button 
                      type="button"
                      className={`toggle-btn ${!formData.is_available ? 'active sold' : ''}`}
                      onClick={() => setFormData({...formData, is_available: false})}
                    >
                      Vendido
                    </button>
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
                <label>Gestión de Imágenes</label>
                
                {/* Existing Images */}
                {existingImages.length > 0 && (
                  <div className="image-section">
                    <p className="section-label">Imágenes Actuales</p>
                    <div className="previews-grid">
                      {existingImages.map((url, index) => (
                        <div key={`existing-${index}`} className="preview-item">
                          <img src={url} alt={`Existing ${index}`} />
                          <button type="button" onClick={() => removeExistingImage(index)} className="btn-remove" title="Eliminar imagen">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* New Images */}
                <div className="image-section">
                  <p className="section-label">Añadir Nuevas Fotos</p>
                  <div className="upload-container">
                    <div className="upload-box" onClick={() => document.getElementById('image-input').click()}>
                      <div className="upload-placeholder">
                        <Upload size={24} />
                        <p>Subir archivos</p>
                      </div>
                    </div>
                    
                    <div className="previews-grid">
                      {newPreviewUrls.map((url, index) => (
                        <div key={`new-${index}`} className="preview-item new">
                          <img src={url} alt={`New Preview ${index}`} />
                          <button type="button" onClick={() => removeNewImage(index)} className="btn-remove">
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <input 
                  id="image-input" 
                  type="file" 
                  hidden 
                  multiple
                  accept="image/*" 
                  onChange={handleNewImageChange} 
                />
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                onClick={() => router.push('/admin/dashboard')} 
                className="btn-cancel"
                disabled={saving}
              >
                Cancelar
              </button>
              <button type="submit" disabled={saving} className="btn-submit">
                {saving ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    Actualizando...
                  </>
                ) : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .edit-page {
          min-height: 100vh;
          background: #f4f7f6;
          color: #1a1a1a;
        }

        .edit-page input,
        .edit-page select,
        .edit-page textarea {
          color: #1a1a1a;
        }

        .py-5 { padding: 4rem 0; }

        .btn-back {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
          color: #666;
          font-weight: 500;
          transition: 0.2s;
        }

        .btn-back:hover { color: #000; }

        .form-container {
          background: white;
          padding: 3rem;
          border-radius: 20px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.02);
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 3rem;
          border-bottom: 1px solid #f0f0f0;
          padding-bottom: 1.5rem;
        }

        h1 { font-size: 2rem; font-weight: 800; color: #1a1a1a; margin: 0; }
        
        .artwork-id {
          font-family: monospace;
          color: #999;
          font-size: 0.8rem;
        }

        .form-split {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 4rem;
          margin-bottom: 3rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .form-group { margin-bottom: 1.5rem; }

        .form-group label {
          display: block;
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 700;
          margin-bottom: 0.6rem;
          color: #555;
        }

        input, select, textarea {
          width: 100%;
          padding: 0.8rem 1rem;
          border: 1px solid #eee;
          background: #fafafa;
          font-family: inherit;
          border-radius: 8px;
          transition: 0.2s;
        }

        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: #000;
          background: white;
          box-shadow: 0 0 0 3px rgba(0,0,0,0.05);
        }

        /* Toggle Availability */
        .toggle-group {
          display: flex;
          gap: 1rem;
        }

        .toggle-btn {
          flex: 1;
          padding: 0.8rem;
          border: 1px solid #eee;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          transition: 0.2s;
          background: white;
        }

        .toggle-btn.active {
          background: #e6ffed;
          border-color: #22863a;
          color: #22863a;
        }

        .toggle-btn.active.sold {
          background: #ffeef0;
          border-color: #cf222e;
          color: #cf222e;
        }

        /* Images */
        .image-section { margin-bottom: 2rem; }
        .section-label { font-size: 0.8rem; font-weight: 600; margin-bottom: 1rem; color: #888; }

        .upload-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .upload-box {
          height: 100px;
          border: 2px dashed #eee;
          background: #fafafa;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          border-radius: 12px;
          transition: 0.2s;
        }

        .upload-box:hover {
          border-color: #000;
          background: #f5f5f5;
        }

        .upload-placeholder { text-align: center; color: #999; }
        .upload-placeholder p { font-size: 0.8rem; margin-top: 0.5rem; }

        .previews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
          gap: 1rem;
        }

        .preview-item {
          position: relative;
          aspect-ratio: 1/1;
          border: 1px solid #eee;
          border-radius: 8px;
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
          background: rgba(0,0,0,0.7);
          border-radius: 4px;
          width: 20px;
          height: 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          color: white;
          opacity: 0;
          transition: 0.2s;
        }

        .preview-item:hover .btn-remove { opacity: 1; }

        .btn-submit {
          background: #000;
          color: white;
          padding: 1.2rem 4rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          transition: 0.3s;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 15px 40px rgba(0,0,0,0.2);
        }

        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .btn-cancel {
          padding: 1.2rem 2.5rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-radius: 12px;
          border: 1px solid #ddd;
          background: white;
          color: #666;
          transition: 0.2s;
        }

        .btn-cancel:hover:not(:disabled) {
          background: #f5f5f5;
          color: #000;
          border-color: #999;
        }

        .form-actions {
          display: flex;
          gap: 1.5rem;
          justify-content: flex-end;
          margin-top: 2rem;
        }

        .admin-loading {
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          color: #999;
        }

        .spin { animation: rotate 1s linear infinite; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 1100px) {
          .form-split { grid-template-columns: 1fr; gap: 2rem; }
          .form-container { padding: 2rem; }
        }

        @media (max-width: 768px) {
          .py-5 { padding: 2rem 0; }
          .form-container { padding: 1.5rem; border-radius: 0; }
          .form-header { margin-bottom: 2rem; }
          h1 { font-size: 1.5rem; }
          
          .form-actions {
            flex-direction: column-reverse;
            gap: 0.75rem;
          }
          
          .btn-submit, .btn-cancel {
            width: 100%;
            padding: 0.8rem 1.5rem;
            font-size: 0.8rem;
            letter-spacing: 0.05em;
            border-radius: 10px;
          }
          
          .btn-submit { margin-top: 0.5rem; }
        }
      `}</style>
    </div>
  );
}
