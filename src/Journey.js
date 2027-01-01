import { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Play,
  Pause,
  Plus,
  ChevronRight,
  X,
} from 'lucide-react';
import { Arrows, Label, reduced, useSwipe } from './ui';
import { Viewport, useSceneClock } from './Viewport';

export const chapters = [
  ['The royal thali', ''],
  [
    'The spice garden',
    'Break open a green cardamom pod. The first fragrance is bright and almost citrusy. The warmth comes a moment later.',
  ],
  [
    'A burst of flavour',
    'Follow the pepper, chilli and cinnamon through the arch. Each opens up differently when it meets heat.',
  ],
  [
    'The first sizzle',
    'A spoonful of hot fat carries the scent of spices through a whole pot. The brief crackle of a tadka is the sound of that exchange.',
  ],
  [
    'Layer by layer',
    'Rice, vegetables, herbs and saffron come together in this study of a festive handi. Watch the layers settle as you scroll.',
  ],
  [
    'A table in bloom',
    'One dish becomes a circle of contrasting textures. Think of a crisp bite beside something soft, a cool spoonful after a little heat.',
  ],
  [
    'The celebration',
    'The table is only the beginning. We plan where guests gather, how the counters open and when the next course should arrive.',
  ],
  ['The pavilions', ''],
];
export const displays = [
  [
    'Saffron rice',
    'Fragrant grains, a few nuts for crunch and mint to finish. Ask about a centrepiece for your menu.',
    1,
  ],
  [
    'Paneer',
    'A rich gravy with a fresh garnish. Tell us how mild or spicy your guests prefer their food.',
    0,
  ],
  [
    'Gulab jamun',
    'Warm syrup and a sprinkling of nuts. Discuss how you’d like to end the meal.',
    3,
  ],
  [
    'Dal',
    'Slow-cooked lentils with a final swirl of seasoning. Tell us about any ingredient restrictions.',
    2,
  ],
  [
    'Dahi papdi chaat',
    'The final spoonful of chilled yoghurt meets the crunch of papdi. Ask how to time this for arriving guests.',
    4,
  ],
  [
    'Pista kulfi',
    'Pistachio, rose and a slow melt. Mention any nut allergies before choosing a dessert.',
    5,
  ],
  [
    'Chole',
    'Ginger and green chilli cut through the richness of chickpeas. Discuss heat levels and accompaniments.',
    6,
  ],
  [
    'Jalebi',
    'Spirals with a crisp shell and a syrup centre. Ask about serving a warm finish alongside something cold.',
    7,
  ],
];
const stations = [
  [
    'The live counter',
    'Choose a dish to discuss for live preparation. We’ll plan the timing around your gathering.',
    [0, 4, 7],
  ],
  [
    'The main table',
    'Consider how the centrepiece, accompaniments and breads will reach guests together.',
    [3, 6, 1],
  ],
  [
    'The final course',
    'Think about the pause before dessert and where guests will gather after the main meal.',
    [2, 5, 7],
  ],
];
export function choices(menus) {
  return menus.flatMap((m) => {
    let category = m.name;
    return (m.items || []).flatMap((item) => {
      if (item.type === 'section') {
        category = item.name;
        return [];
      }
      const i = displays.findIndex(
        ([name]) => item.name.toLowerCase().trim() === name.toLowerCase(),
      );
      return [
        [
          item.name,
          [
            item.description,
            item.dietary,
            category,
            m.name,
            m.pricePerPlate && m.pricePerPlate + ' / plate',
          ]
            .filter(Boolean)
            .filter((v, i, a) => a.indexOf(v) === i)
            .join(' · '),
          i === -1 ? null : displays[i][2],
          m.docId,
          category,
          Array.isArray(item.dietary) ? item.dietary : item.dietary ? [item.dietary] : [],
        ],
      ];
    });
  });
}
const photos = ['thali', 'surface3', 'story1', 'story1', 'occasion3', 'thali', 'palace', 'story2'];
export function Journey({ settings, menus, standalone = false }) {
  const root = useRef();
  const [manual] = useState(() => standalone || reduced());
  const [chapter, setChapter] = useState(standalone ? 7 : 0);
  const [position, setPosition] = useState(0);
  const [dish, setDish] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [focus, setFocus] = useState(-1);
  const clock = useSceneClock(root, 7, setChapter, !manual);
  const items = choices(menus);
  const groups = [...new Set(items.map((x) => x[4]))];
  const stationList = groups.length
    ? groups.map((name) => [
        name,
        'Select a vessel to see the dish and package details.',
        items.filter((d) => d[4] === name),
      ])
    : stations.map(([name, desc, order]) => [name, desc, order.map((i) => displays[i])]);
  const index = ((position % stationList.length) + stationList.length) % stationList.length;
  const [name, info, food] = stationList[index];
  const current = dish >= 0 ? food[dish] : null;
  const go = (n) => {
    setPlaying(false);
    setFocus(-1);
    setDish(-1);
    const node = root.current;
    n = Math.max(0, Math.min(7, n));
    if (manual) {
      setChapter(n);
      return;
    }
    window.scrollTo({
      top:
        window.scrollY +
        node.getBoundingClientRect().top +
        ((node.offsetHeight - node.firstElementChild.offsetHeight) * n) / 7,
      behavior: 'smooth',
    });
  };
  const stationMove = (d) => {
    if (stationList.length > 1) {
      setDish(-1);
      setPosition((n) => n + d);
    }
  };
  const drag = useRef(null);
  const swipe = useSwipe(chapter === 7 ? stationMove : (d) => go(chapter + d));
  useEffect(() => {
    if (!playing) return;
    let frame, started;
    const node = root.current;
    const y = window.scrollY + node.getBoundingClientRect().top;
    const distance = node.offsetHeight - node.firstElementChild.offsetHeight;
    function run(t) {
      if (!started) started = t;
      const u = (t - started) / 24000;
      window.scrollTo({ top: y + Math.min(1, u) * distance, behavior: 'instant' });
      if (u < 1) frame = requestAnimationFrame(run);
      else setPlaying(false);
    }
    frame = requestAnimationFrame(run);
    const stop = (e) => {
      if (!e.target.closest?.('.pausing')) setPlaying(false);
    };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      events.forEach((e) => window.removeEventListener(e, stop));
      cancelAnimationFrame(frame);
    };
  }, [playing]);
  useEffect(() => {
    setFocus(-1);
    setDish(-1);
  }, [chapter]);
  const chooseDish = (i) => setDish(dish === i ? -1 : i);
  const shown = chapter === 0 ? focus : chapter === 7 ? dish : -1;
  const active = chapter === 7 ? current : chapter === 0 ? displays[focus] : null;
  const ring = chapter === 7;
  return (
    <section
      ref={root}
      id={standalone ? 'counters' : 'home'}
      className={'tour' + (manual ? ' still-tour' : '') + ' frame-' + chapter}
      style={manual ? { '--progress': chapter, '--depart': Math.min(chapter, 1) } : undefined}
    >
      <div
        className="theatre"
        {...swipe}
        onPointerDown={(e) => {
          drag.current = e.pointerType === 'mouse' ? e.clientX : null;
        }}
        onPointerUp={(e) => {
          if (ring && drag.current !== null && Math.abs(e.clientX - drag.current) > 55)
            stationMove(Math.sign(drag.current - e.clientX));
        }}
        onPointerMove={(e) => {
          if (chapter !== 0 || e.pointerType !== 'mouse' || reduced()) return;
          e.currentTarget.style.setProperty(
            '--look',
            (e.clientX / window.innerWidth - 0.5) * 12 + 'px',
          );
        }}
        onPointerLeave={(e) => e.currentTarget.style.setProperty('--look', '0px')}
      >
        <div className="backcloth">
          <img src="/art/lake.webp" alt="" fetchPriority="high" />
        </div>
        <div className="haze" />
        <div className="filament" />
        <div className="sculpture">
          <Viewport
            type="tour"
            clock={clock}
            settings={{
              fixed: manual ? chapter : null,
              position,
              focus: shown,
              textures: food.map((d) => d[2]),
              station: index,
            }}
            onPick={(i) => ring && chooseDish(i)}
          >
            <div className="alternate">
              <img
                alt=""
                src={
                  '/art/' +
                  (shown >= 0 && active?.[2] != null ? 'food' + active[2] : photos[chapter]) +
                  '.webp'
                }
              />
            </div>
          </Viewport>
          {chapter === 0 && (
            <div className={'platter' + (focus >= 0 ? ' inspecting' : '')}>
              <div className="vapour">
                <i />
                <i />
                <i />
              </div>
              <img
                fetchPriority="high"
                src="/art/thali.webp"
                srcSet="/art/thali-sm.webp 760w, /art/thali.webp 1250w"
                sizes="(max-width: 760px) 90vw, 52vw"
                alt="Illustrative royal vegetarian thali"
              />
              {displays.slice(0, 3).map(([title], i) => (
                <button
                  key={title}
                  className={'spot spot' + i}
                  onClick={() => setFocus(i)}
                  aria-label={'Explore ' + title}
                >
                  <Plus size={16} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div
          className={'narrative' + (active ? ' detail' : '')}
          key={chapter + '-' + (active?.[0] || name)}
        >
          {chapter === 0 && !active ? (
            <>
              <Label>Vegetarian catering · {settings.serviceArea}</Label>
              <h1>
                The Palace
                <br />
                <em>of Flavours</em>
              </h1>
              <p>
                Indian wedding feasts, intimate gatherings and corporate dining, tailored to your
                guests.
              </p>
              <div className="actions">
                <a href="/menu" className="btn">
                  Explore Menus <ArrowUpRight size={18} />
                </a>
                <button className="play" onClick={() => (manual ? go(1) : setPlaying(true))}>
                  <span>
                    <Play size={15} fill="currentColor" />
                  </span>
                  {manual ? 'Start Journey' : 'Play Journey'}
                </button>
              </div>
            </>
          ) : (
            <>
              <Label>
                {active
                  ? active[3]
                    ? 'On the menu'
                    : 'Culinary concept'
                  : ring
                    ? groups.length
                      ? 'Food counters'
                      : 'Counter concepts'
                    : 'Journey of a feast'}
              </Label>
              {standalone ? (
                <h1>{active?.[0] || name}</h1>
              ) : (
                <h2>{active?.[0] || (ring ? name : chapters[chapter][0])}</h2>
              )}
              <p>{active?.[1] || (ring ? info : chapters[chapter][1])}</p>
              {active ? (
                <div className="actions">
                  <a className="link" href="/menu">
                    View menus <ArrowRight size={17} />
                  </a>
                  {ring && food.length > 1 && (
                    <button
                      className="close-dish"
                      onClick={() => chooseDish((dish + 1) % Math.min(3, food.length))}
                    >
                      Next dish <ArrowRight size={16} />
                    </button>
                  )}
                  <button
                    className="close-dish"
                    onClick={() => {
                      setDish(-1);
                      setFocus(-1);
                    }}
                  >
                    <X size={15} /> {ring ? 'Close lid' : 'Back to feast'}
                  </button>
                </div>
              ) : ring ? (
                <div className="station-tabs">
                  {stationList.map(([title], i) => (
                    <button
                      key={title}
                      aria-pressed={index === i}
                      onClick={() => stationMove(i - index)}
                    >
                      {title}
                    </button>
                  ))}
                </div>
              ) : (
                <button className="link" onClick={() => go(chapter + 1)}>
                  {chapters[chapter + 1][0]} <ChevronRight size={16} />
                </button>
              )}
            </>
          )}
        </div>
        {ring && (
          <div className="vessels" aria-label="Select a vessel">
            {food.slice(0, 3).map(([title], i) => (
              <button
                key={i}
                aria-label={current && dish === i ? 'Close ' + title : 'Reveal ' + title}
                aria-pressed={dish === i}
                onClick={() => chooseDish(i)}
              >
                {title}
              </button>
            ))}
            {food.length > 3 && <a href="/menu">All dishes ↗</a>}
          </div>
        )}
        <div className="tour-nav">
          {!standalone && (
            <div className="timeline">
              <span>0{chapter + 1}</span>
              <div>
                {chapters.map(([label], i) => (
                  <button
                    key={label}
                    title={label}
                    aria-label={label}
                    aria-current={chapter === i ? 'step' : undefined}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
              <span>08</span>
            </div>
          )}
          {playing ? (
            <button className="cue pausing" onClick={() => setPlaying(false)}>
              <Pause size={14} /> Pause
            </button>
          ) : (
            !standalone && (
              <button
                className="cue"
                onClick={() => {
                  if (!ring) go(chapter + 1);
                  else document.querySelector('#menus')?.scrollIntoView();
                }}
              >
                <ArrowDown size={17} />
                {ring ? 'To the menu' : manual ? 'Next scene' : 'Scroll to explore'}
              </button>
            )
          )}
          {ring ? (
            <>
              {stationList.length > 1 && <Arrows what="station" move={stationMove} />}
              {!standalone && (
                <button className="restart" onClick={() => go(0)}>
                  Back to feast
                </button>
              )}
              {!standalone && (
                <a href="/counters" className="link">
                  All counters
                </a>
              )}
            </>
          ) : (
            <Arrows what="scene" move={(d) => go((chapter + d + 8) % 8)} />
          )}
        </div>
      </div>
    </section>
  );
}
