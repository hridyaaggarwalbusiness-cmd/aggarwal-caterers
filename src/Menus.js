import { SaveDish, dishArt } from './Shortlist';
import { choices, displays } from './Journey';
import { Viewport } from './Viewport';
import { useRef, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { Label, Crest, Arrows, useSwipe } from './ui';
import { showcaseEvents, getDishItems } from './content';

export function DishList({ menu, selected, toggle }) {
  const [query, setQuery] = useState('');
  const [section, setSection] = useState('');
  const items = menu.items || [];
  const sections = items.filter((d) => d.type === 'section');
  let category = '';
  const filtered = items.filter((d) => {
    if (d.type === 'section') category = d.name;
    return (
      (!section || section === category) &&
      d.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!query || d.type !== 'section')
    );
  });
  return (
    <>
      <div className="search">
        <Search size={18} />
        <input
          aria-label="Search dishes"
          placeholder="Search dishes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {sections.length > 0 && (
          <select
            aria-label="Category"
            value={section}
            onChange={(e) => setSection(e.target.value)}
          >
            <option value="">All courses</option>
            {sections.map((s, i) => (
              <option key={i}>{s.name}</option>
            ))}
          </select>
        )}
      </div>
      <div className="dishes" key={section}>
        {filtered.map((d, i) =>
          d.type === 'section' ? (
            <h4 key={i}>{d.name}</h4>
          ) : toggle ? (
            <label key={i}>
              <input
                type="checkbox"
                checked={selected.includes(d.name)}
                onChange={() => toggle(d.name)}
              />
              {d.name}
            </label>
          ) : (
            <div key={i}>{d.name}</div>
          ),
        )}
        {!filtered.length && (
          <p>
            {query ? 'No dishes match your search.' : 'Ask us about the dishes in this package.'}
          </p>
        )}
      </div>
    </>
  );
}

export function Menus({ menus, booking, wa, full }) {
  const live = menus.length > 0;
  const pages = live ? menus : showcaseEvents;
  const [page, setPage] = useState(-1);
  const [back, setBack] = useState(false);
  const [mode, setMode] = useState(full ? 0 : 1);
  const Heading = full ? 'h1' : 'h2';
  const index = Math.min(page, pages.length - 1);
  const current = pages[Math.max(0, index)];
  const flip = (n) => {
    setBack(n < index);
    setPage(Math.min(pages.length - 1, Math.max(-1, n)));
  };
  const move = (d) => flip(index + d);
  const swipe = useSwipe(move);
  function choose(m) {
    if (live) booking.openDetail(m.docId);
    else
      booking.updateField(
        'eventType',
        ['Wedding', 'Corporate event', 'House party'][showcaseEvents.indexOf(m)],
      );
  }
  const details = (m) => (
    <div className="menu-description" key={m.docId || m.title}>
      {!live && <img className="menu-photo" src={m.image} alt="" loading="lazy" />}
      <small>
        {m.tag || 'Menu'}
        {m.pricePerPlate && ' · ' + m.pricePerPlate + ' / plate'}
      </small>
      <h3>{m.name || m.title}</h3>
      <p>{m.description || m.text}</p>
      {live ? (
        <>
          <DishList menu={m} />
          <button className="link" onClick={() => choose(m)}>
            Customise {getDishItems(m.items).length} dishes <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <a className="link" href="/plan" onClick={() => choose(m)}>
          Request this menu <ArrowRight size={16} />
        </a>
      )}
    </div>
  );
  return (
    <section id="menus" className={'folio carte mode-' + mode}>
      <div className="spreadTitle">
        <div>
          <Label>Vegetarian dining</Label>
          <Heading>
            The <em>menu.</em>
          </Heading>
        </div>
        <div className="modes">
          {['By dish', 'Menu Book', 'Browse all'].map((text, i) => (
            <button key={text} aria-pressed={mode === i} onClick={() => setMode(i)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <div className="carteBody">
        <div className="carteNote">
          <p>
            {live
              ? 'Choose a menu to see its dishes and pricing. You can adjust your selection before sending an enquiry.'
              : mode === 1
                ? 'Turn the pages to explore different occasions. Ask us for a personalised dish list and pricing.'
                : 'Explore culinary concepts for inspiration. Contact us for current dishes, availability and pricing.'}
          </p>
          {mode === 1 && (
            <button className="btn dark" onClick={() => flip(index < 0 ? 0 : -1)}>
              <BookOpen size={18} />
              {index < 0 ? 'Open Menu' : 'Close Menu'}
            </button>
          )}
          <a
            className="link"
            href={
              wa +
              '?text=' +
              encodeURIComponent('Hello, could you please share your vegetarian catering menus?')
            }
            target="_blank"
            rel="noreferrer"
          >
            Request menus on WhatsApp <ArrowRight size={16} />
          </a>
        </div>
        {mode !== 1 ? (
          <Explore {...{ menus, booking, mode }} />
        ) : (
          <div className="book-stage" aria-label="Menu pages" role="group" tabIndex={0} {...swipe}>
            <div className="book">
              <Viewport type="book" settings={{ page: index }} />
              <div className="page" aria-hidden={index < 0} inert={index < 0}>
                {index >= 0 && details(current)}
                {index >= 0 && <div key={index} className={'leaf ' + (back ? 'back' : '')} />}
              </div>
              <button
                className={'cover' + (index >= 0 ? ' opened' : '')}
                aria-label="Open menu book"
                disabled={index >= 0}
                onClick={(e) => {
                  flip(0);
                  e.currentTarget.closest('.book-stage').focus({ preventScroll: true });
                }}
              >
                <Crest />
                <span>Aggarwal Caterers</span>
                <small>Vegetarian Menus</small>
              </button>
            </div>
            <div className="book-nav">
              <select
                aria-label="Go to menu page"
                value={index}
                onChange={(e) => flip(Number(e.target.value))}
              >
                <option value={-1}>Cover</option>
                {pages.map((m, i) => (
                  <option value={i} key={i}>
                    {i + 1} · {m.name || m.title}
                  </option>
                ))}
              </select>
              <Arrows move={move} first={index < 0} last={index === pages.length - 1} what="page" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Explore({ menus, booking, mode }) {
  const rows = choices(menus);
  const [model, toggleModel] = useState(false);
  const items = rows.length
    ? rows
    : menus.map((m) => [
        m.name,
        [m.description, m.pricePerPlate && m.pricePerPlate + ' / plate']
          .filter(Boolean)
          .join(' · '),
        null,
        m.docId,
        'Packages',
      ]);
  const live = items.length > 0;
  const catalogue = live
    ? items
    : displays.map(([title, text, id], i) => [
        title,
        text,
        id,
        null,
        ['Rice', 'Mains', 'Sweets', 'Mains', 'Chaat', 'Sweets', 'Mains', 'Sweets'][i],
      ]);
  const [category, setCategory] = useState('');
  const [diet, setDiet] = useState('');
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState(0);
  const start = useRef();
  const categories = [...new Set(catalogue.map((row) => row[4]))];
  const diets = [...new Set(catalogue.flatMap((row) => row[5] || []))];
  const visible = catalogue.filter(
    (row) =>
      (!diets.includes(diet) || row[5]?.includes(diet)) &&
      (!categories.includes(category) || row[4] === category) &&
      (!search || row.join(' ').toLowerCase().includes(search.trim().toLowerCase())),
  );
  const total = visible.length;
  const current = ((position % total) + total) % total;
  const move = (d) => setPosition((p) => p + d);
  const swipe = useSwipe(move);
  const item = visible[current];
  const action = (row) =>
    row[3] ? (
      <button className="link" onClick={() => booking.openDetail(row[3])}>
        Customise menu <ArrowRight size={16} />
      </button>
    ) : (
      <a
        className="link"
        href="/plan"
        onClick={() => {
          booking.addPreference('Ask about ' + row[0]);
          booking.go(0, false);
        }}
      >
        Ask about {row[0]} <ArrowRight size={16} />
      </a>
    );
  return (
    <div className="catalogue">
      <div className="search">
        {mode === 2 && (
          <>
            <Search size={18} />
            <input
              aria-label="Search all dishes"
              placeholder="Search dishes"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPosition(0);
              }}
            />
          </>
        )}
        {diets.length > 0 && (
          <select
            aria-label="Dietary preferences"
            value={diets.includes(diet) ? diet : ''}
            onChange={(e) => {
              setDiet(e.target.value);
              setPosition(0);
            }}
          >
            <option value="">All dietary options</option>
            {diets.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        )}
        <select
          value={categories.includes(category) ? category : ''}
          aria-label="Filter by course"
          onChange={(e) => {
            setCategory(e.target.value);
            setPosition(0);
          }}
        >
          <option value="">All courses</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {!total ? (
        <p>No dishes match this search.</p>
      ) : mode === 2 ? (
        <div className="index-list">
          {visible.map((row, i) => (
            <details key={row[0] + i}>
              <summary>
                {row[2] != null && <img loading="lazy" alt="" src={dishArt(row[2])} />}
                {row[0]}
                <span>+</span>
              </summary>
              <p>{row[1]}</p>
              <div className="courseActions">
                <SaveDish booking={booking} name={row[0]} />
                {action(row)}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div
          className="dishShow"
          tabIndex={0}
          role="group"
          aria-label="Rotate dishes"
          {...swipe}
          onPointerCancel={() => {
            start.current = null;
          }}
          onPointerDown={(e) => {
            start.current = e.pointerType === 'mouse' ? e.clientX : null;
          }}
          onPointerUp={(e) => {
            if (typeof start.current === 'number' && Math.abs(e.clientX - start.current) > 35) {
              move(Math.sign(start.current - e.clientX));
              e.preventDefault();
              start.current = 'drag';
            } else start.current = null;
          }}
        >
          <div className="dishImage">
            {!model ? (
              <img key={current} src={dishArt(item[2])} alt="" />
            ) : (
              <Viewport
                type="explorer"
                settings={{ position, total, textures: visible.map((row) => row[2]) }}
                onPick={(offset) => {
                  if (start.current !== 'drag') move(offset);
                }}
              >
                <div className="alternate">
                  <img
                    alt=""
                    src={'/art/' + (item[2] != null ? 'food' + item[2] : 'story2') + '.webp'}
                  />
                </div>
              </Viewport>
            )}
            <button onClick={() => toggleModel(!model)}>
              {model ? 'View illustration' : 'Explore in 3D'}
            </button>
          </div>
          <div className="dishNotes">
            {total > 1 && <Arrows move={move} what="dish" />}
            <div key={item[0] + current} aria-live="polite">
              <small>
                {current + 1} / {total} · {item[4]}
                {!live ? ' · Concept' : ''}
              </small>
              <h3>{item[0]}</h3>
              <p>{item[1]}</p>
              <div className="courseActions">
                <SaveDish booking={booking} name={item[0]} />
                {action(item)}
              </div>
            </div>
            {!live && (
              <div className="contactSheet">
                {visible.map(([name, , id], i) => (
                  <button
                    aria-pressed={i === current}
                    key={name}
                    aria-label={'Show ' + name}
                    onClick={() => setPosition(i)}
                  >
                    <img src={dishArt(id)} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
