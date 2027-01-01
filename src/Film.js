import { SaveDish, dishArt, savedDishes } from './Shortlist';
import { ArrowUpRight, Rotate3D } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSceneClock, Viewport, SceneFrames } from './Viewport';
import { Arrows, Label, reduced, useSwipe } from './ui';
import { displays } from './Journey';

function useTrack(last) {
  const ref = useRef();
  const [index, set] = useState(0);
  const [manual] = useState(
    () =>
      window.location.pathname === '/' ||
      reduced() ||
      window.matchMedia?.('(max-height: 700px), (max-width: 740px)').matches,
  );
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
export function Kitchen() {
  const { index, track, manual, swipe, arrows, move } = useTrack(2);
  const frames = [
    ['storyboard0', 'Seasoning a copper pan'],
    ['storyboard1', 'Spices sizzling in hot ghee'],
    ['storyboard2', 'Freshly steamed rice'],
  ];
  return (
    <section className="kitchen" {...track}>
      <div className="folio chef" {...swipe}>
        <div className="chefShot">
          <SceneFrames index={index} manual={manual} frames={frames} />
        </div>
        <div className="chefText">
          <Label>Kitchen notes · 0{index + 1} / 03</Label>
          <h2>{kitchen[index][0]}</h2>
          <p>{kitchen[index][1]}</p>
          <div className="contactSheet">
            {frames.map(([file, title], i) => (
              <button key={file} aria-pressed={index === i} onClick={() => move(i - index)}>
                <img loading="lazy" src={'/art/' + file + '.webp'} alt={title} />
              </button>
            ))}
          </div>
          <Arrows {...arrows} what="kitchen scene" />
        </div>
      </div>
    </section>
  );
}
const studies = [displays[0], displays[4], displays[1], displays[3], displays[5], displays[2]];
export function Tasting({ booking }) {
  const [index, set] = useState(0);
  const [angle, rotate] = useState(0);
  const [name, description, id] = studies[index];
  const count = studies.length;
  const partner = [3, 4, 0, 2, 5, 4][index];
  const move = (d) => {
    set((i) => (i + d + count) % count);
    rotate(0);
  };
  const swipe = useSwipe(move);
  const saved = savedDishes(booking);
  return (
    <section id="tasting" className="salonTasting" aria-label="Tasting room" {...swipe}>
      <div className="salonHead">
        <div>
          <Label>Menu ideas</Label>
          <h2>
            The tasting <em>room.</em>
          </h2>
        </div>
        <a href="/menu">
          Full menu <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="tastingLayout">
        <div className="courseIndex">
          {studies.map(([title, , image], i) => (
            <button
              key={title}
              aria-label={'Taste ' + title}
              aria-pressed={i === index}
              onClick={() => move(i - index)}
            >
              <small>0{i + 1}</small>
              <img src={dishArt(image)} loading="lazy" alt="" />
              <span>{title}</span>
              {saved.includes(title) && <b aria-hidden="true">♥</b>}
            </button>
          ))}
        </div>
        <div className="plating">
          <div className="platingFrame">
            {angle ? (
              <Viewport
                type="explorer"
                settings={{
                  showcase: true,
                  position: index,
                  angle,
                  total: count,
                  textures: studies.map((d) => d[2]),
                }}
                onPick={(delta) => (delta ? move(delta) : rotate((n) => n + 1))}
              >
                <div className="alternate">
                  <img
                    style={{ transform: 'rotate(' + angle * 90 + 'deg)' }}
                    alt={name}
                    src={'/art/food' + id + '.webp'}
                  />
                </div>
              </Viewport>
            ) : (
              studies.map(([title, , image], i) => (
                <img
                  key={title}
                  aria-hidden={i !== index}
                  alt={title}
                  src={dishArt(image)}
                  loading="lazy"
                />
              ))
            )}
          </div>
          {angle > 0 && (
            <button className="exitModel" onClick={() => rotate(0)}>
              View illustration
            </button>
          )}
        </div>
        <div className="tastingDetails">
          <div className="plateCounter">
            <span>0{index + 1} ／ 06</span>
            <Arrows move={move} what="tasting" />
          </div>
          <div aria-live="polite" key={name}>
            <h3>{name}</h3>
            <p>{description}</p>
          </div>
          <div className="serving">
            <small>Pair with</small>
            <button onClick={() => move(partner - index)}>
              {studies[partner][0]} <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="tasteTools">
            <SaveDish name={name} booking={booking} />
            <button onClick={() => rotate((n) => n + 1)}>
              <Rotate3D size={18} /> Rotate dish ↻
            </button>
          </div>
          <button
            className="askCourse"
            onClick={() => {
              booking.addPreference('Ask about ' + name);
              booking.go(0);
            }}
          >
            Ask about {name} <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
