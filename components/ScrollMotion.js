'use client';

import { useEffect, useRef } from 'react';

// Adds scroll reveals only after JavaScript is ready, so content remains visible
// when scripts are unavailable or IntersectionObserver is unsupported.
export default function ScrollMotion({ children }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;

    const revealed = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealed.add(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -3% 0px' },
    );

    const watch = (element) => {
      if (element.matches?.('[data-reveal]') && !revealed.has(element)) {
        observer.observe(element);
      }
      element.querySelectorAll?.('[data-reveal]').forEach((child) => {
        if (!revealed.has(child)) observer.observe(child);
      });
    };

    root.classList.add('dw-motion-ready');
    watch(root);
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) watch(node);
      }));
    });
    mutationObserver.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      root.classList.remove('dw-motion-ready');
    };
  }, []);

  return <div ref={rootRef} className="dw-motion-root">{children}</div>;
}
