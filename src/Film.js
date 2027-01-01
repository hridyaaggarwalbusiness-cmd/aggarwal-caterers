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
  const { index, track, clock, manual, swipe, arrows, move } = useTrack(studies.length - 1);
  const [name, description, id] = studies[index];
  const [angle, rotate] = useState(0);
  return (
    <section className="tasting" {...track}>
      <div className="folio plates" {...swipe}>
        <div className="platePhoto">
          {!angle ? (
            <div className="courseSlides">
              {studies.map(([title], i) => (
                <img
                  key={title}
                  src={'/art/course' + i + '.webp'}
                  alt={title}
                  aria-hidden={index !== i}
                  loading="lazy"
                />
              ))}
            </div>
          ) : (
            <>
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
              <button className="photoReturn" onClick={() => rotate(0)}>
                View illustration
              </button>
            </>
          )}
        </div>
        <div className="plateInfo">
          <div className="contactSheet">
            {studies.map(([title], i) => (
              <button
                key={title}
                aria-pressed={index === i}
                aria-label={'Taste ' + title}
                onClick={() => move(i - index)}
              >
                <img loading="lazy" alt="" src={'/art/course' + i + '.webp'} />
              </button>
            ))}
          </div>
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
