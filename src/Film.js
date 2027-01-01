import { useRef, useState } from 'react';
import { useSceneClock, Viewport, SceneFrames } from './Viewport';
import { Arrows, Label, reduced, useSwipe } from './ui';
import { displays } from './Journey';

function useTrack(last) {
  const ref = useRef();
  const [index, set] = useState(0);
  const [manual] = useState(() => reduced() || window.matchMedia?.('(max-height: 580px)').matches);
  const clock = useSceneClock(ref, last, set, !manual);
  function move(delta) {
    const next = Math.min(last, Math.max(0, index + delta));
    if (manual) return set(next);
    const el = ref.current;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        ((el.offsetHeight - el.firstElementChild.offsetHeight) * next) / last,
      behavior: 'smooth',
    });
  }
  const swipe = useSwipe(move);
  return {
    index,
    clock,
    manual,
    swipe,
    move,
    track: {
      ref,
      style: manual ? { '--progress': index, height: 'auto' } : { height: 100 + last * 64 + 'svh' },
    },
    arrows: { move, first: index === 0, last: index === last },
  };
}
const kitchen = [
  [
    'A pinch at a time.',
    'Rub a little kasuri methi between your palms before it goes into the gravy. The leaves crumble, and the kitchen fills with their scent.',
  ],
  [
    'Listen for the crackle.',
    'When cumin hits hot ghee, the seeds dance for a few seconds. Catch them just as they darken and pour the tadka over the dal.',
  ],
  [
    'Under the lid.',
    'Lift the lid and let the first cloud of steam clear. A gentle turn with a broad spoon keeps the long grains of rice intact.',
  ],
];
const table = [
  [
    'The first to arrive.',
    'Who will arrive before the rest of the family? A cool drink and a seat in the shade can mean a great deal after a long journey.',
  ],
  [
    'A seat for everyone.',
    'Leave a clear path from the mandap to the dining area. Keep a few tables close to the counters for guests who find it difficult to stand.',
  ],
  [
    'The last to sit down.',
    'The couple often reach the table long after their guests. Tell us when the photographs finish so we can plan a hot meal for them, too.',
  ],
];
function Sequence({ dining = false }) {
  const { index, track, swipe, arrows, manual, clock } = useTrack(2);
  const [title, copy] = (dining ? table : kitchen)[index];
  return (
    <section {...track} className={'reel ' + (dining ? 'dining' : 'kitchen')}>
      <div className="film night" {...swipe}>
        {dining ? (
          <img
            className="tablescape"
            loading="lazy"
            src="/art/hall0.webp"
            alt="A long flower-lined wedding table"
          />
        ) : (
          <>
            <SceneFrames
              index={index}
              manual={manual}
              frames={[
                ['storyboard0', 'Seasoning a copper pan'],
                ['storyboard1', 'Spices sizzling in hot ghee'],
                ['storyboard2', 'Freshly steamed rice'],
              ]}
            />
            {!manual && (
              <Viewport type="reflection" className="reflection" clock={clock} settings={{}} />
            )}
          </>
        )}
        <div className="film-copy">
          <Label>
            {dining ? 'At the table' : 'Kitchen illustrations'} · 0{index + 1} / 03
          </Label>
          <div key={title} className="scene-caption">
            <h2>{title}</h2>
            <p>{copy}</p>
          </div>
          <Arrows {...arrows} what={dining ? 'place setting' : 'kitchen scene'} />
        </div>
      </div>
    </section>
  );
}
export function Kitchen() {
  return <Sequence />;
}
export function Dining() {
  return <Sequence dining />;
}

const studies = [displays[0], displays[4], displays[1], displays[3], displays[5], displays[2]];
export function Tasting({ booking }) {
  const { index, track, clock, manual, swipe, arrows, move } = useTrack(studies.length - 1);
  const [name, description, id] = studies[index];
  const [angle, rotate] = useState(0);
  return (
    <section className="reel tasting" {...track}>
      <div className="film" {...swipe}>
        <Viewport
          type="explorer"
          clock={clock}
          settings={{
            showcase: true,
            position: index,
            follow: !manual,
            angle,
            total: studies.length,
            textures: studies.map((row) => row[2]),
          }}
          onPick={(delta) => (delta ? move(delta) : rotate((n) => n + 1))}
        >
          <div className="alternate">
            <img
              style={{ transform: 'rotate(' + angle * 90 + 'deg)' }}
              loading="lazy"
              alt={name}
              src={'/art/food' + id + '.webp'}
            />
          </div>
        </Viewport>
        <div className="film-copy">
          <Label>Menu ideas · 0{index + 1} / 06</Label>
          <h2>{name}</h2>
          <p>{description}</p>
          <div className="taste-controls">
            <Arrows {...arrows} what="tasting" />
            <button className="link" onClick={() => rotate((n) => n + 1)}>
              Rotate dish ↻
            </button>
          </div>
          <button
            className="btn"
            onClick={() => {
              booking.addPreference('Ask about ' + name);
              booking.go(0);
            }}
          >
            Ask about {name}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Service() {
  return (
    <section className="film service-still night">
      <img
        loading="lazy"
        src="/art/storyboard3.webp"
        alt="Illustration of chaat being served at a wedding"
      />
      <div className="film-copy">
        <Label>Service illustration</Label>
        <h2>One plate, two ways.</h2>
        <p>
          Extra imli for one guest, no green chutney for the next. At a chaat counter, half the
          pleasure is in asking for it just the way you like it.
        </p>
        <a href="/counters" className="btn">
          Visit the counters
        </a>
      </div>
    </section>
  );
}
