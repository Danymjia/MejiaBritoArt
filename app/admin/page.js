'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      router.push('/admin/dashboard');
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-container animate-fade">
        <div className="login-box">
          <span className="subtitle">Acceso Privado</span>
          <h1>Panel Admin</h1>
          <p>Ingresa tus credenciales para administrar la galería.</p>

          <form onSubmit={handleLogin} className="login-form">
            {error && <div className="error-msg">{error}</div>}
            
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
                placeholder="admin@ejemplo.com"
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-login">
              {loading ? 'Verificando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: var(--dark-bg);
          color: var(--dark-text);
        }

        .login-box {
          background: var(--dark-bg-deep);
          padding: 4rem;
          width: 100%;
          max-width: 500px;
          border: 1px solid rgba(255,255,255,0.05);
          box-shadow: 0 30px 60px rgba(0,0,0,0.5);
          text-align: center;
        }

        h1 {
          margin-bottom: 1rem;
          color: white;
        }

        .subtitle {
          text-transform: uppercase;
          letter-spacing: 0.2em;
          font-size: 0.8rem;
          color: var(--gray-medium);
          margin-bottom: 2rem;
          display: block;
        }

        p {
          opacity: 0.6;
          margin-bottom: 3rem;
          color: var(--dark-text);
        }

        .login-form {
          text-align: left;
        }

        .error-msg {
          background: rgba(191, 97, 106, 0.1);
          color: #bf616a;
          padding: 1rem;
          font-size: 0.9rem;
          margin-bottom: 2rem;
          border-left: 4px solid #bf616a;
        }

        .form-group {
          margin-bottom: 2rem;
        }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 700;
          margin-bottom: 0.8rem;
          color: rgba(255,255,255,0.7);
        }

        input {
          width: 100%;
          padding: 1rem;
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(255,255,255,0.1);
          color: white;
          font-family: inherit;
        }

        input:focus {
          outline: none;
          background: rgba(0,0,0,0.4);
          border-color: rgba(255,255,255,0.3);
        }

        .btn-login {
          width: 100%;
          background: transparent;
          color: white;
          border: 1px solid rgba(255,255,255,0.5);
          padding: 1.2rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-top: 1rem;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .btn-login:hover:not(:disabled) {
          background: white;
          color: black;
          border-color: white;
        }

        .btn-login:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
