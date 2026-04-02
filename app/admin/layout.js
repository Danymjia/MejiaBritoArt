'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      // Allow unrestricted access to the login page itself
      if (pathname === '/admin') {
        setLoading(false);
        setIsAuthenticated(true);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          router.push('/admin');
        } else {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        router.push('/admin');
      } finally {
        setLoading(false);
      }
    }

    checkAuth();

    // Listen for sign-out events globally
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT' || !session) {
          if (pathname !== '/admin') {
             router.push('/admin');
             setIsAuthenticated(false);
          }
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, [pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[#f4f7f6]">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-800 mb-4" />
        <p className="text-neutral-500 font-medium text-sm tracking-wide uppercase">Verificando sesión segura...</p>
      </div>
    );
  }

  if (!isAuthenticated && pathname !== '/admin') {
    return null; // Prevent rendering while Next.js executes the redirect
  }

  return children;
}
