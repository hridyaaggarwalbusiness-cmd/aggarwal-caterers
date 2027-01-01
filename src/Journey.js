import { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Label, Arrows, reduced, useSwipe } from './ui';
import { getDishItems } from './content';
import './Journey.css';

const chapters = [
  [
    'The ingredients',
    'The warmth of cinnamon, the fragrance of cardamom, a little heat. A feast begins with the smallest details.',
    'food1',
  ],
  [
    'The craft',
    'We tailor each course to your guests, from Jain preparations to dishes without onion or garlic.',
    'occasion3',
  ],
  [
    'The thali',
    'A little of everything, served together. Choose the dishes that belong at your table.',
    'feast',
  ],
  ['The celebration', 'Explore the buffet. Select a serving dish to lift its lid.', 'buffet'],
];
const counters = [
  ['Your menu', 'Build a vegetarian spread around your family’s favourites.', 0],
  ['Live counters', 'Choose the stations and serving times with our team.', 1],
  ['Dietary needs', 'Let us know about Jain food or other dietary preferences.', 2],
];
// Carry the circular brass lid into the matching crest on the closed book.
// Both endpoints use viewport coordinates so the motion also works in reverse.
function landOnBook(wrapper, stage, surface) {
  const remaining = wrapper.getBoundingClientRect().bottom / stage.offsetHeight;
  const crest =
    remaining < 1 && window.innerWidth > 960
      ? document.querySelector('.cover:not(.opened) .crest')
      : null;
  if (!crest) {
    surface.style.transform = '';
    surface.style.opacity = '';
    stage.style.removeProperty('--handoff');
    return 0;
  }
  const from = surface.parentElement.getBoundingClientRect();
  const to = crest.getBoundingClientRect();
  const t = Math.min(1, Math.max(0, (1 - remaining) / 0.82));
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  const scale = 1 + t * ((to.width * 1.8) / Math.min(from.width, from.height) - 1);
  surface.style.transform = `translate(${x * t}px,${y * t}px) scale(${scale})`;
  surface.style.opacity = Math.min(1, (1 - t) * 6);
  stage.style.setProperty('--handoff', t);
  return t;
}

export function Journey({ menus }) {
  const root = useRef(),
    stage = useRef(),
    canvas = useRef(),
    engine = useRef();
  const [chapter, setChapter] = useState(0);
  const [available, setAvailable] = useState(false);
  const [manual] = useState(reduced);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(0);
  const options = menus.length
    ? menus.map((m, i) => [
        m.name,
        getDishItems(m.items)
          .slice(0, 4)
          .map((d) => d.name)
          .join(' · ') || m.description,
        i % 4,
      ])
    : counters;
  const index = ((position % options.length) + options.length) % options.length;
  const food = options[index][2];
  const move = (d) => {
    setPosition((n) => n + d);
    setOpen(false);
  };
  const swipe = useSwipe(move);
  useEffect(() => {
    const wrapper = root.current,
      el = stage.current,
      surface = canvas.current;
    let disposed = false,
      visible = false,
      frame,
      previous = 0,
      target = 0,
      progress = 0;
    function draw(now) {
      frame = null;
      if (!visible || disposed) return;
      if (manual) return;
      const gap = target - progress;
      const dt = Math.min((now - previous) / 1000, 0.08);
      progress = Math.abs(gap) < 0.001 ? target : progress + gap * (1 - Math.exp(-16 * dt));
      previous = now;
      setChapter(Math.round(progress));
      el.style.setProperty('--reveal', Math.max(0, (progress - 2.25) / 0.75));
      const handoff = engine.current ? landOnBook(wrapper, el, surface) : 0;
      const moving = engine.current?.render(progress, dt, handoff);
      if (moving || progress !== target) request();
    }
    function request() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function scroll() {
      if (!visible || manual) return;
      target =
        3 *
        Math.max(
          0,
          Math.min(
            1,
            -wrapper.getBoundingClientRect().top / (wrapper.offsetHeight - el.offsetHeight),
          ),
        );
      request();
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scroll();
      request();
    });
    visibility.observe(wrapper);
    const prepare = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || manual) return;
        prepare.disconnect();
        try {
          if (!surface.getContext('webgl2', { alpha: true, antialias: true })) return;
          const { makeFeast } = await import('./feast');
          if (disposed) return;
          engine.current = makeFeast(surface, request);
          setAvailable(true);
          request();
        } catch {
          // Keep the illustrated chapters and their scroll positions if loading fails.
          if (!disposed) setAvailable(false);
        }
      },
      { rootMargin: '800px' },
    );
    prepare.observe(wrapper);
    const fallback = () => {
      setAvailable(false);
      engine.current?.dispose();
      engine.current = null;
    };
    surface.addEventListener('webglcontextlost', fallback);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    return () => {
      disposed = true;
      prepare.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      surface.removeEventListener('webglcontextlost', fallback);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [manual]);
  useEffect(() => {
    engine.current?.select(position, open, food);
  }, [position, open, available, food]);
  useEffect(() => {
    if (chapter !== 3) setOpen(false);
  }, [chapter]);
  const jump = (i) => {
    if (manual) {
      setChapter(i);
      return;
    }
    const node = root.current;
    window.scrollTo({
      top:
        window.scrollY +
        node.getBoundingClientRect().top +
        ((node.offsetHeight - stage.current.offsetHeight) * i) / 3,
      behavior: 'smooth',
    });
  };
  return (
    <section id="journey" ref={root} className={'journey' + (manual ? ' manual' : '')}>
      <div className="stage" ref={stage}>
        <img className="banquet" alt="" loading="lazy" src="/art/buffet.webp" />
        <div className="narration">
          <Label>Journey of a feast</Label>
          <div key={chapter}>
            <h2>
              {chapters[chapter][0]}
              <em>.</em>
            </h2>
            <p>
              {chapter === 3 && open ? (
                <>
                  <strong>{options[index][0]}</strong>
                  <br />
                  {options[index][1]}
                </>
              ) : (
                chapters[chapter][1]
              )}
            </p>
          </div>
          <div className="chapters">
            {chapters.map(([title], i) => (
              <button
                key={title}
                onClick={() => jump(i)}
                aria-label={title}
                aria-current={chapter === i ? 'step' : undefined}
              >
                0{i + 1}
              </button>
            ))}
          </div>
          <a className="link" href="#menus">
            Explore Menus <ArrowRight size={17} />
          </a>
        </div>
        <div className="render" {...(chapter === 3 ? swipe : {})}>
          {!available && (
            <img
              alt=""
              className="still"
              loading="lazy"
              src={
                '/art/' +
                (chapter === 3 && open ? 'food' + options[index][2] : chapters[chapter][2]) +
                '.webp'
              }
            />
          )}
          <canvas ref={canvas} aria-hidden="true" />
          {(chapter === 1 || open) && (
            <div className="steam">
              <i />
              <i />
              <i />
            </div>
          )}
          {chapter === 3 && (
            <div className="counter-nav">
              <button className="lid" aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? 'Close lid' : 'Lift lid'}
              </button>
              {options.length > 1 && <Arrows what="serving dish" move={move} />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
