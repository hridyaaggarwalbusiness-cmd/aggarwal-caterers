import { Shortlist } from './Shortlist';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Phone, Menu, ArrowRight, ChevronDown } from 'lucide-react';
import { Brand, Crest, Modal } from './ui';

export const links = [
  ['/', 'Home'],
  ['/about', 'Our Story'],
  ['/services', 'Services'],
  ['/menu', 'Menus'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
];
export const destinations = [
  ['/weddings', 'Weddings'],
  ['/counters', 'Food Counters'],
  ['/corporate', 'Corporate Catering'],
  ['/private', 'Private Celebrations'],
  ['/plan', 'Plan Your Event'],
];

export function Arrival({ skip }) {
  useEffect(() => {
    try {
      sessionStorage.setItem('ac-palace-v2', 'entered');
    } catch {}
    const timer = setTimeout(skip, 3500);
    window.addEventListener('keydown', skip);
    window.addEventListener('scroll', skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('scroll', skip);
    };
  }, [skip]);
  return (
    <div className="arrival" style={{ '--doors': 'url(/art/doors.webp)' }}>
      {Array.from({ length: 19 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 73) % 100) + '%',
            animationDelay: 1.55 + (i % 7) * 0.08 + 's',
            transform: 'rotate(' + i * 149 + 'deg)',
          }}
        />
      ))}
      <div className="gate">
        <div />
        <div />
      </div>
      <div className="illuminate" />
      <div className="insignia">
        <Crest />
        <span>Aggarwal Caterers</span>
      </div>
      <button onClick={skip}>
        Skip intro <ArrowRight size={16} />
      </button>
    </div>
  );
}

export function Header({ settings, phone, page, booking, wa }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const measure = () => setSolid(window.scrollY > 64);
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    return () => window.removeEventListener('scroll', measure);
  }, []);
  function link([url, text]) {
    return (
      <a
        key={url}
        href={url}
        aria-current={page === url ? 'page' : undefined}
        onClick={() => setOpen(false)}
      >
        {text}
      </a>
    );
  }
  return (
    <>
      <header className={'mast' + (solid ? ' solid' : '')}>
        <Brand />
        <nav aria-label="Main">
          {links.map((l) =>
            l[0] !== '/services' ? (
              link(l)
            ) : (
              <div className="submenu" key={l[0]}>
                {link(l)}
                <ChevronDown size={14} />
                <div>{destinations.slice(0, 4).map(link)}</div>
              </div>
            ),
          )}
        </nav>
        <Shortlist booking={booking} wa={wa} />
        <a href="/plan" className="plan">
          Plan Your Event
          <ArrowUpRight size={17} />
        </a>
        <button className="hamburger" aria-label="Open navigation" onClick={() => setOpen(true)}>
          <Menu />
        </button>
        {settings.announcement && (
          <div className="announcement">
            {settings.bookingStatus} · {settings.announcement}
          </div>
        )}
      </header>
      {open && (
        <Modal className="navigation" title="Navigation" close={() => setOpen(false)}>
          <Crest />
          {[...links, ...destinations].map(link)}
          <a href={phone}>
            <Phone size={16} /> {settings.businessPhone}
          </a>
        </Modal>
      )}
    </>
  );
}
