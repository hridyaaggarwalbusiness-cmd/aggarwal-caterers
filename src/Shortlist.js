import { useState } from 'react';
import { ArrowUpRight, Heart, Minus, Printer, Check } from 'lucide-react';
import { Crest, Modal, WhatsApp } from './ui';
import { displays } from './Journey';

export const dishArt = (id) =>
  '/art/' +
  (id == null ? 'story3' : id >= 6 ? 'food' + id : 'course' + [2, 0, 3, 5, 1, 4][id]) +
  '.webp';

const prefix = 'Ask about ';
export function savedDishes(booking) {
  return booking.form.preferences
    .filter((p) => p.startsWith(prefix))
    .map((p) => p.slice(prefix.length));
}
function remove(booking, name) {
  booking.updateField(
    'preferences',
    booking.form.preferences.filter((p) => p !== prefix + name),
  );
}
export function SaveDish({ booking, name }) {
  const chosen = savedDishes(booking).includes(name);
  return (
    <button
      type="button"
      className="keepDish"
      aria-label={(chosen ? 'Remove ' : 'Save ') + name}
      aria-pressed={chosen}
      onClick={() => (chosen ? remove(booking, name) : booking.addPreference(prefix + name))}
    >
      <Heart size={18} fill={chosen ? 'currentColor' : 'none'} />
      {chosen ? 'Saved' : 'Save dish'}
    </button>
  );
}
export function Shortlist({ booking, wa }) {
  const [open, set] = useState(false);
  const names = savedDishes(booking);
  const close = () => set(false);
  const message =
    'Hello Aggarwal Caterers, could we discuss availability and pricing for these dishes?\n\n' +
    names.map((name) => '• ' + name).join('\n');
  return (
    <>
      {names.length > 0 && (
        <button
          className="savedTrigger"
          aria-label={'Saved dishes, ' + names.length}
          onClick={() => set(true)}
        >
          <Heart size={19} fill="currentColor" />
          <span>{names.length}</span>
        </button>
      )}
      {open && (
        <Modal className="savedMenu" title="Saved dishes" close={close}>
          <div className="keepsake">
            <Crest />
            <small>Aggarwal Caterers</small>
            <h2>
              Your <em>menu.</em>
            </h2>
            <p>
              {names.length
                ? 'A shortlist for discussion. We’ll confirm dishes and pricing with you.'
                : 'Save dishes as you browse to put together your menu.'}
            </p>
            <ul>
              {names.map((name) => {
                const dish = displays.find(([title]) => title.toLowerCase() === name.toLowerCase());
                return (
                  <li key={name}>
                    <img src={dishArt(dish?.[2])} alt="" />
                    {name}
                    <button aria-label={'Discard ' + name} onClick={() => remove(booking, name)}>
                      <Minus size={18} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="savedActions">
            {names.length > 0 && (
              <>
                <a
                  href="/plan"
                  className="btn"
                  onClick={() => {
                    booking.go(0, false);
                    close();
                  }}
                >
                  Plan with these dishes <ArrowUpRight size={17} />
                </a>
                <WhatsApp href={wa + '?text=' + encodeURIComponent(message)}>
                  Discuss on WhatsApp
                </WhatsApp>
                <button onClick={() => window.print()}>
                  <Printer size={17} /> Print menu
                </button>
              </>
            )}
            <a href="/menu" onClick={close}>
              Browse dishes <ArrowUpRight size={16} />
            </a>
          </div>
        </Modal>
      )}
    </>
  );
}
export function SelectedNote({ booking }) {
  const names = savedDishes(booking);
  return names.length ? (
    <div className="savedNote">
      <Check size={16} />{' '}
      <span>
        {names.length} {names.length === 1 ? 'dish' : 'dishes'} included for discussion ·{' '}
        {names.join(', ')}
      </span>
    </div>
  ) : null;
}
