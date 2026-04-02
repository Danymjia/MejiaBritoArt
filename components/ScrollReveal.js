'use client';

import { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({ 
  children, 
  animation = 'reveal-up', 
  delay = '',
  threshold = 0.1 
}) {
  const domRef = useRef();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Optional: unobserve if you only want it to animate once
          observer.unobserve(entry.target);
        }
      });
    }, { threshold });

    const current = domRef.current;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [threshold]);

  return (
    <div
      ref={domRef}
      className={`reveal ${animation} ${delay} ${isVisible ? 'active' : ''}`}
    >
      {children}
    </div>
  );
}
