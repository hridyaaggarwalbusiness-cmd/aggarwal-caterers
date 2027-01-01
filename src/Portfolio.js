import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Expand } from 'lucide-react';
import { Label, Arrows, Modal, useSwipe, reduced } from './ui';
import { showcaseEvents } from './content';

function Counter({ end }) {
  const el = useRef();
  useEffect(() => {
    if (reduced()) return;
    const node = el.current;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / 1450);
        node.textContent = Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('en-IN');
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end]);
  return <span ref={el}>{end.toLocaleString('en-IN')}</span>;
}
export function About() {
  return (
    <section id="about" className="section split about">
      <div className="portrait">
        <img
          loading="lazy"
          alt="Fresh herbs scattered over a steaming brass handi"
          src="/art/occasion3.webp"
        />
        <img loading="lazy" alt="" src="/art/food1.webp" />
      </div>
      <div>
        <Label>Our Story</Label>
        <h2>
          Hospitality in
          <br />
          <em>every detail.</em>
        </h2>
        <p>
          At Aggarwal Caterers, we start with the people around your table. A family’s food
          traditions, a guest’s dietary needs, the moment the wedding party arrives — each shapes
          what we serve and when.
        </p>
        <p>
          From the first tasting to the last guest, we plan the menu, live counters and service
          together with you.
        </p>
        <div className="stats">
          <div>
            <Counter end={15} />+<small>Years of hospitality</small>
          </div>
          <div>
            <Counter end={1200} />+<small>Events served</small>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Services({ choose }) {
  const [event, setEvent] = useState(null);
  return (
    <section id="services" className="section services">
      <Label>Our Services</Label>
      <h2>
        For every <em>occasion.</em>
      </h2>
      <div className="arches">
        {showcaseEvents.map((item) => (
          <button key={item.title} onClick={() => setEvent(item)}>
            <span className="arch">
              <img loading="lazy" alt="" src={item.image} />
            </span>
            <span>
              {item.title} <ArrowUpRight size={20} />
            </span>
          </button>
        ))}
      </div>
      {event && (
        <Modal title={event.title} close={() => setEvent(null)} className="service-detail">
          <img src={event.image} alt="" />
          <h3>{event.title}</h3>
          <p>{event.text}</p>
          <a
            className="btn dark"
            href="#inquiry"
            onClick={() => {
              choose(['Wedding', 'Corporate event', 'House party'][showcaseEvents.indexOf(event)]);
              setEvent(null);
            }}
          >
            Plan Your Event <ArrowRight size={18} />
          </a>
        </Modal>
      )}
    </section>
  );
}

const inspiration = [
  { url: '/art/buffet.webp', title: 'Banquet service', category: 'Tables' },
  { url: '/art/occasion0.webp', title: 'Wedding flowers', category: 'Occasions' },
  { url: '/art/occasion3.webp', title: 'Finishing touches', category: 'Food' },
  { url: '/art/feast.webp', title: 'The feast', category: 'Food' },
  { url: '/art/occasion2.webp', title: 'An evening outdoors', category: 'Tables' },
];
export function Gallery({ images }) {
  const [filter, setFilter] = useState('All');
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState([]);
  const all = [
    ...images
      .filter((i) => i.url && !failed.includes(i.url))
      .map((i) => ({ ...i, category: 'Gallery' })),
    ...inspiration,
  ];
  const hasPhotos = all.length > inspiration.length;
  const categories = ['All', ...new Set(all.map((i) => i.category))];
  const items =
    filter === 'All' || !categories.includes(filter)
      ? all
      : all.filter((i) => i.category === filter);
  const item = items[index];
  const move = (d) => setIndex((i) => (i + items.length + d) % items.length);
  const swipe = useSwipe(move);
  return (
    <section id="gallery" className="section gallery">
      <Label>Gallery</Label>
      <h2>
        Celebration <em>inspiration.</em>
      </h2>
      <p>
        {hasPhotos
          ? 'Explore our gallery and styling concepts.'
          : 'Concept images illustrating our approach to food and event styling.'}
      </p>
      <div className="filters">
        {categories.map((c) => (
          <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="mosaic">
        {items.map((image, i) => (
          <button key={image.url + image.title + i} onClick={() => setIndex(i)}>
            <img
              src={image.url}
              loading="lazy"
              alt={image.title || image.caption || 'Catering gallery'}
              onError={() => setFailed((f) => [...f, image.url])}
            />
            <Expand size={22} />
          </button>
        ))}
      </div>
      {item && (
        <Modal className="lightbox" title="Gallery" close={() => setIndex(null)} {...swipe}>
          <img key={item.url} src={item.url} alt={item.title || 'Catering gallery'} />
          <div>
            <span>
              {item.title} {item.caption} {item.category !== 'Gallery' && ' · Concept image'}
            </span>
            {items.length > 1 && <Arrows move={move} what="image" />}
          </div>
        </Modal>
      )}
    </section>
  );
}
