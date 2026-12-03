'use client';

import { useEffect, useRef, useState } from 'react';

export default function Reveal({ children, className = '', style = {}, delay = 0 }) {
  const elementRef = useRef(null);
  const [state, setState] = useState('visible');

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setState('visible');
        observer.disconnect();
      } else {
        setState('hidden');
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -3% 0px' });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`dw-reveal ${className}`.trim()}
      style={{ ...style, '--dw-reveal-delay': `${delay}ms` }}
      data-reveal-state={state}
    >
      {children}
    </div>
  );
}
