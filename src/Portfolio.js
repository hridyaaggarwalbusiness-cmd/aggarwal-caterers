import { moods } from './content';
import { useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import { Viewport, useSceneClock } from './Viewport';
import { Label, Arrows, Modal, useSwipe, reduced } from './ui';

const inspiration = [
  { url: '/art/buffet.webp', title: 'Banquet service', category: 'Tables' },
  { url: '/art/occasion0.webp', title: 'Wedding flowers', category: 'Occasions' },
  { url: '/art/occasion3.webp', title: 'Finishing touches', category: 'Food' },
  { url: '/art/feast.webp', title: 'The feast', category: 'Food' },
  { url: '/art/occasion2.webp', title: 'An evening outdoors', category: 'Tables' },
];
function Exhibition({ items, open }) {
  const [position, set] = useState(0);
  const root = useRef();
  const manual = reduced();
  const clock = useSceneClock(root, items.length - 1, set, !manual);
  const move = (amount) => {
    if (manual) return set((p) => p + amount);
    const el = root.current,
      next = (position + amount + items.length) % items.length;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        (next * (el.offsetHeight - el.firstElementChild.offsetHeight)) / (items.length - 1),
    });
  };
  const swipe = useSwipe(move);
  const count = items.length;
  const active = ((position % count) + count) % count;
  const show = (i) => {
    if (active === i) open(items[i]);
    else move(((i - active + count + 3) % count) - 3);
  };
  return (
    <div className={manual ? 'walk manual' : 'walk'} ref={root}>
      <div className="exhibition" role="group" aria-label="Styling studies" tabIndex={0} {...swipe}>
        <Viewport type="salon" clock={clock} settings={{ position, manual }} onPick={show}>
          <div className="alternate">
            <img src={items[active].url} alt="" />
          </div>
        </Viewport>
        <div className="actions">
          <button className="link" onClick={() => show(active)}>
            {items[active].title} · Concept <Expand size={16} />
          </button>
          <a href="#grid" className="link">
            Grid view
          </a>
          <Arrows what="study" move={move} />
        </div>
      </div>
    </div>
  );
}
export function Gallery({ images, standalone, booking }) {
  const Heading = standalone ? 'h1' : 'h2';
  const collection = [
    ...inspiration,
    ...['story2', 'mood0', 'story1', 'mood1', 'mood2', 'mood3', 'story3'].map((id, i) => ({
      url: '/art/' + id + '.webp',
      title: [
        'The counter',
        'Haldi tones',
        'Tempering spices',
        'Mehendi greens',
        'Sangeet lights',
        'Reception',
        'Table details',
      ][i],
      category: i === 2 ? 'Food' : i % 3 === 0 ? 'Tables' : 'Occasions',
    })),
  ];
  const [tour, setTour] = useState(false);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [failed, setFailed] = useState([]);
  const all = [
    ...images
      .filter((i) => i.url && !failed.includes(i.url))
      .map((i) => ({ ...i, category: 'Gallery' })),
    ...collection,
  ];
  const hasPhotos = all.length > collection.length;
  const categories = ['All', ...new Set(all.map((i) => i.category))];
  const items =
    filter === 'All' || !categories.includes(filter)
      ? all
      : all.filter((i) => i.category === filter);
  // New event photographs can arrive while a concept is open.
  const index = selected
    ? items.findIndex((photo) => photo.url === selected.url && photo.title === selected.title)
    : -1;
  const item = items[index];
  const look = moods.find(([, file]) => item?.url === '/art/' + file + '.webp');
  const chosen = look && booking.form.preferences.includes(look[0]);
  const move = (d) => setSelected(items[(index + items.length + d) % items.length]);
  const swipe = useSwipe(move);
  return (
    <section id="gallery" className="folio album">
      <div className="spreadTitle">
        <div>
          <Label>Gallery</Label>
          <Heading>
            The <em>album.</em>
          </Heading>
        </div>
        <div>
          <p>
            {hasPhotos
              ? 'Event photographs and illustrated concepts.'
              : 'Illustrated ideas for your celebration.'}
          </p>
          {standalone && (
            <button
              className="link"
              aria-pressed={tour}
              onClick={() => {
                setFilter('All');
                setTour(!tour);
              }}
            >
              {tour ? 'Close 3D tour' : 'Take a 3D tour'} <Expand size={16} />
            </button>
          )}
        </div>
      </div>
      {tour && filter === 'All' && (
        <Exhibition items={collection.slice(inspiration.length)} open={setSelected} />
      )}
      <div id="grid" className="albumTabs">
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={categories.includes(filter) ? filter === c : c === 'All'}
            onClick={() => {
              setTour(false);
              setFilter(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="prints">
        {(standalone ? items : items.slice(0, 5)).map((image, i) => (
          <button key={image.url + image.title + i} onClick={() => setSelected(image)}>
            <img
              src={image.url}
              loading="lazy"
              alt={image.title || image.caption || 'Catering gallery'}
              onError={() => setFailed((f) => [...f, image.url])}
            />
            <span>
              {image.title || image.caption}
              {image.category !== 'Gallery' && <small>Concept</small>}
            </span>{' '}
            <Expand size={22} />
          </button>
        ))}
      </div>
      {!standalone && (
        <a className="link album-link" href="/gallery">
          Explore the full gallery <Expand size={16} />
        </a>
      )}
      {item && (
        <Modal
          className="lightbox lookbook"
          title="Gallery"
          close={() => setSelected(null)}
          {...swipe}
        >
          <img key={item.url} src={item.url} alt={item.title || 'Catering gallery'} />
          <section className="lookInfo">
            <Label>
              {item.category === 'Gallery' ? 'Event photograph' : 'Illustrated concept'} ·{' '}
              {index + 1} / {items.length}
            </Label>
            <h3>{item.title || item.caption || 'Celebration'}</h3>
            {item.title && item.caption && <p>{item.caption}</p>}
            {look && (
              <>
                <p>
                  Choose this look as a starting point for your event. You can change it in the
                  planner.
                </p>
                <button
                  className="keepDish"
                  aria-pressed={chosen}
                  onClick={() => booking.selectMood(look[0])}
                >
                  {chosen ? '✓ Look selected' : 'Use this look'}
                </button>
                {chosen && (
                  <a href="/plan" className="link" onClick={() => booking.go(0, false)}>
                    Continue planning ↗
                  </a>
                )}
              </>
            )}
            {items.length > 1 && <Arrows move={move} what="image" />}
          </section>
        </Modal>
      )}
    </section>
  );
}
