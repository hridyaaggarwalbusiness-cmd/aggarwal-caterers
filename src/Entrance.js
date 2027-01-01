import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Menu, Phone, BookOpen } from 'lucide-react';
import { Brand, Crest, Label, Arrows, Modal, useSwipe, reduced } from './ui';

const slides = [
  [
    'feast',
    <>
      The Art of
      <br />
      Celebrating
      <br />
      <em>Through Food.</em>
    </>,
    'A brass serving bowl of saffron rice at a candlelit feast',
  ],
  [
    'buffet',
    <>
      A Feast for
      <br />
      Every
      <br />
      <em>Occasion.</em>
    </>,
    'A wedding buffet beneath palace arches',
  ],
  [
    'occasion2',
    <>
      Gather
      <br />
      Around
      <br />
      <em>Our Table.</em>
    </>,
    'An intimate garden dinner',
  ],
];
function firstVisit() {
  try {
    return !reduced() && !window.location.hash && !sessionStorage.getItem('ac-entered');
  } catch {
    return false;
  }
}
export function Entrance({ settings, phone, links }) {
  const [intro, setIntro] = useState(firstVisit);
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('home');
  const [solid, setSolid] = useState(false);
  const [index, setIndex] = useState(0);
  const hero = useRef();
  const move = (d) => setIndex((i) => (i + d + slides.length) % slides.length);
  const swipe = useSwipe(move);
  useEffect(() => {
    if (!intro) return;
    const skip = () => setIntro(false);
    try {
      sessionStorage.setItem('ac-entered', '1');
    } catch {}
    const timer = setTimeout(skip, 3100);
    window.addEventListener('keydown', skip);
    window.addEventListener('scroll', skip, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('scroll', skip);
    };
  }, [intro]);
  useEffect(() => {
    const el = hero.current;
    const offscreen = new IntersectionObserver(([entry]) =>
      el.classList.toggle('asleep', !entry.isIntersecting),
    );
    offscreen.observe(el);
    const targets = [...document.querySelectorAll('main > section[id]')];
    function scroll() {
      setSolid(window.scrollY > 50);
      if (!reduced() && window.scrollY < el.offsetHeight)
        el.style.setProperty('--drift', window.scrollY * 0.18 + 'px');
      setSection(targets.filter((t) => t.getBoundingClientRect().top < 150).pop()?.id || 'home');
    }
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      offscreen.disconnect();
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  function parallax(e) {
    if (reduced() || e.pointerType !== 'mouse') return;
    hero.current.style.setProperty('--dx', (e.clientX / window.innerWidth - 0.5) * -16 + 'px');
    hero.current.style.setProperty('--dy', (e.clientY / window.innerHeight - 0.5) * -12 + 'px');
  }
  const navigation = links.map(([id, title]) => (
    <a
      href={'#' + id}
      key={id}
      aria-current={section === id ? 'location' : undefined}
      onClick={() => setOpen(false)}
    >
      {title}
    </a>
  ));
  return (
    <>
      {intro && (
        <div className="entrance" style={{ '--doors': 'url(/art/doors.webp)' }}>
          <div className="door" />
          <div className="door right" />
          <div className="seal">
            <Crest />
            <span>Aggarwal Caterers</span>
          </div>
          <button type="button" onClick={() => setIntro(false)}>
            Skip intro <ArrowRight size={17} />
          </button>
        </div>
      )}
      <header className={'mast' + (solid ? ' solid' : '')}>
        <Brand />
        <nav aria-label="Main">{navigation}</nav>
        <a className="plan" href="#inquiry">
          Plan Your Event <ArrowUpRight size={17} />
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
        <Modal title="Navigation" close={() => setOpen(false)} className="navigation">
          <Crest />
          {navigation}
          <a href="#faq" onClick={() => setOpen(false)}>
            FAQs
          </a>
          <a href="#inquiry" onClick={() => setOpen(false)}>
            Plan Your Event
          </a>
          <a href={phone}>
            <Phone size={18} /> {settings.businessPhone}
          </a>
        </Modal>
      )}
      <section
        id="home"
        ref={hero}
        className={'hero slide' + index}
        onPointerMove={parallax}
        {...swipe}
      >
        <div className="camera">
          <div className="pan">
            <img
              key={index}
              alt={slides[index][2]}
              fetchPriority="high"
              srcSet={index === 0 ? '/art/feast-small.webp 960w, /art/feast.webp 1672w' : undefined}
              sizes="(max-width: 600px) 100svh, 100vw"
              src={'/art/' + slides[index][0] + '.webp'}
            />
            {index === 0 && (
              <div className="steam">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
        </div>
        <div className="hero-shade" />
        <div className="petals" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ '--n': i }} />
          ))}
        </div>
        <div className="headline">
          <Label>Premium Vegetarian Catering</Label>
          <h1 key={index} aria-live="polite">
            {slides[index][1]}
          </h1>
          <p>
            Bespoke menus and heartfelt hospitality for weddings, corporate events and private
            celebrations in {settings.serviceArea}.
          </p>
          <div className="actions">
            <a className="btn" href="#menus">
              <BookOpen size={19} />
              Explore Menus
            </a>
            <a className="btn outline" href="#inquiry">
              Plan Your Event <ArrowRight size={19} />
            </a>
          </div>
        </div>
        <div className="slide-controls">
          <Arrows move={move} what="scene" />
          <span>0{index + 1}</span>
          <div className="track">
            <i style={{ transform: 'translateX(' + index * 100 + '%)' }} />
          </div>
          <span>03</span>
        </div>
        <a className="discover" href="#about">
          Scroll to explore
          <ArrowDown size={19} />
        </a>
      </section>
    </>
  );
}
