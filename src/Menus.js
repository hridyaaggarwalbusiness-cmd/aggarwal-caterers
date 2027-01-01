import { useState } from 'react';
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

export function Menus({ menus, booking, wa }) {
  const live = menus.length > 0;
  const pages = live ? menus : showcaseEvents;
  const [page, setPage] = useState(-1);
  const [back, setBack] = useState(false);
  const [list, setList] = useState(false);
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
        <a className="link" href="#inquiry" onClick={() => choose(m)}>
          Request this menu <ArrowRight size={16} />
        </a>
      )}
    </div>
  );
  return (
    <section id="menus" className="section split menus">
      <div>
        <Label>Our menus</Label>
        <h2>
          The Royal <em>Menu.</em>
        </h2>
        <p>
          {live
            ? 'Explore our packages, then select the dishes you’d like to serve.'
            : 'Explore menus by occasion. We’ll share the full dish list and pricing with you directly.'}
        </p>
        <div className="actions">
          <button
            className="btn dark"
            onClick={() => {
              setList(false);
              flip(index < 0 ? 0 : -1);
            }}
          >
            <BookOpen size={18} />
            {index < 0 ? 'Open Menu' : 'Close Menu'}
          </button>
          <button className="link" onClick={() => setList(!list)}>
            {list ? 'Book view' : 'Browse all'}
          </button>
        </div>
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
      {list ? (
        <div className="catalog paper">{pages.map(details)}</div>
      ) : (
        <div className="book-stage" aria-label="Menu pages" role="group" tabIndex={0} {...swipe}>
          <div className="book">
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
    </section>
  );
}
