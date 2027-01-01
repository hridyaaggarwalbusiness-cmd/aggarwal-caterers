import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

export function Crest() {
  return (
    <svg className="crest" viewBox="-50 -50 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <path d="M-9 -32 Q-9 -39 0 -48 Q9 -39 9 -32 M-5 -33 Q-5 -36 0 -42 Q5 -36 5 -33" />
            <circle cx="11" cy="-40" r="1.4" fill="currentColor" />
          </g>
        ))}
        <circle r="33" />
        <circle r="30" strokeWidth=".65" />
      </g>
      <text textAnchor="middle" y="10" x="-1" fontSize="32" fontWeight="600" fill="currentColor">
        AC
      </text>
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Aggarwal Caterers home">
      <Crest />
      <span>
        Aggarwal<small>Caterers</small>
      </span>
    </a>
  );
}
export function Label({ children }) {
  return (
    <div className="label">
      <i />
      {children}
      <i />
    </div>
  );
}
export function WhatsApp({ href, children }) {
  return (
    <a href={href} aria-label="Chat on WhatsApp" className="wa" target="_blank" rel="noreferrer">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.44 1.32 4.94L2 22l5.29-1.39a9.9 9.9 0 0 0 4.75 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.13c-.24.68-1.4 1.32-1.93 1.36-.5.05-1.02.24-3.43-.72-2.9-1.16-4.76-4.13-4.9-4.33-.14-.19-1.16-1.55-1.16-2.96 0-1.4.73-2.09 1-2.38.24-.27.53-.34.71-.34h.5c.16 0 .38-.06.59.45.24.57.79 1.98.86 2.13.07.14.11.31.02.5-.09.19-.14.31-.28.47-.14.16-.29.36-.42.48-.14.14-.28.28-.12.55.16.27.71 1.17 1.53 1.9 1.05.94 1.94 1.23 2.21 1.37.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.22.6-.13.24.09 1.53.72 1.79.85.27.14.44.2.51.31.07.11.07.63-.17 1.31z" />
      </svg>
      {children}
    </a>
  );
}
export function Modal({ title, close, children, className = '', ...props }) {
  const dialog = useRef();
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      {...props}
      ref={dialog}
      aria-label={title}
      className={className}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="modal-inner">
        <button type="button" className="circle close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Arrows({ move, what, first = false, last = false }) {
  return (
    <div className="arrows">
      <button
        type="button"
        className="circle"
        disabled={first}
        onClick={() => move(-1)}
        aria-label={'Previous ' + what}
      >
        <ArrowLeft />
      </button>
      <button
        type="button"
        className="circle"
        disabled={last}
        onClick={() => move(1)}
        aria-label={'Next ' + what}
      >
        <ArrowRight />
      </button>
    </div>
  );
}
export function useSwipe(move) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => (start.current = e.touches[0]),
    onTouchEnd: (e) => {
      if (!start.current) return;
      const { clientX, clientY } = e.changedTouches[0];
      const dx = start.current.clientX - clientX;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(start.current.clientY - clientY) * 1.6)
        move(Math.sign(dx));
      start.current = null;
    },
    onKeyDown: (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') move(e.key === 'ArrowLeft' ? -1 : 1);
    },
  };
}
export const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
