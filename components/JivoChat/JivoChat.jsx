'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export default function JivoChatSimple() {
  const pathname = usePathname();
  const mountedRef = useRef(false);

  useEffect(() => {
    const isCabinet = pathname?.startsWith('/cabinet');

    console.log('JivoChatSimple: isCabinet =', isCabinet);

    if (!mountedRef.current) {

      window.jivo_onLoadCallback = function() {
        console.log('Jivo widget is ready');

        if (!window.location.pathname.startsWith('/cabinet') && window.jivo_destroy) {
          console.log('Destroying Jivo on initial load (not in cabinet)');
          window.jivo_destroy();
        }
      };

      mountedRef.current = true;
    }

    if (isCabinet) {

      const scriptExists = document.querySelector('script[src*="jivo.ru"]');

      if (!scriptExists) {

        const script = document.createElement('script');
        script.src = '//code.jivo.ru/widget/LcGOP2OXto';
        script.async = true;
        document.body.appendChild(script);
        console.log('Added Jivo script');
      } else if (window.jivo_init) {

        window.jivo_init();
        console.log('Called jivo_init()');
      }
    } else {

      if (window.jivo_destroy) {
        window.jivo_destroy();
        console.log('Called jivo_destroy()');
      }

      const script = document.querySelector('script[src*="jivo.ru"]');
      if (script) {
        script.remove();
        console.log('Removed Jivo script');
      }

      setTimeout(() => {
        const containers = ['jivo-iframe-container', 'jivo_container', 'jivo-widget-container'];
        containers.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.remove();
        });
      }, 50);
    }

  }, [pathname]);

  return null;
}