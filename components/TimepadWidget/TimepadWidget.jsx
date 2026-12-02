'use client';

import { Button } from '@/styles/ui';
import { useEffect, useId } from 'react';

export default function TimepadWidget({ eventId, handleClickConversion }) {
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const triggerId = `timepad_twf_register_${eventId}_${instanceId}`;

  useEffect(() => {
    if (!eventId) return;

    const script = document.createElement('script');
    script.async = true;
    script.charset = 'UTF-8';
    script.setAttribute('data-timepad-customized', '');
    script.setAttribute('data-timepad-widget-v2', 'event_register');
    script.src = 'https://timepad.ru/js/tpwf/loader/min/loader.js';
    script.textContent = `
      (function() {
        var triggerId = ${JSON.stringify(triggerId)};
        return {
          event: { id: ${JSON.stringify(String(eventId))} },
          hidePreloading: true,
          display: "popup",
          popup: { triggerSelector: "#" + triggerId },
          bindEvents: {
            preReady: function() {
              var openPopup = this.openSwitchToIframePopup;
              this.openSwitchToIframePopup = function(iframe, popup, onOpen, onClose) {
                var trigger = document.getElementById(triggerId);
                if (!trigger || trigger.dataset.timepadOpen === "true") return;
                trigger.dataset.timepadOpen = "true";
                try {
                  return openPopup.call(this, iframe, popup, onOpen, function() {
                    delete trigger.dataset.timepadOpen;
                    if (onClose) return onClose.apply(this, arguments);
                  });
                } catch (error) {
                  delete trigger.dataset.timepadOpen;
                  throw error;
                }
              };
            }
          }
        };
      })();
    `;

    // Defer initialization so React's development effect replay cannot create two widgets.
    const timer = window.setTimeout(() => document.body.appendChild(script), 0);
    return () => {
      window.clearTimeout(timer);
      script.remove();
    };
  }, [eventId, triggerId]);

  return (
    <Button
      green="true"
      style={{ width: '100%' }}
      id={triggerId}
      className="timepad-register-button"
      onClick={(event) => {
        event.preventDefault();
        if (event.currentTarget.dataset.timepadOpen !== 'true') {
          handleClickConversion();
        }
      }}
    >
      <p>
        <span>Зарегистрироваться</span>
        <span>Зарегистрироваться</span>
      </p>
    </Button>
  );
}
