import { SelectedNote } from './Shortlist';
import { useState, useMemo, useEffect } from 'react';
import { createCateringInquiry } from './firebase';
import { moods, eventTypes, getDishItems, NONE_MENU_ID } from './content';
import { ArrowRight, ArrowLeft, Check, Phone } from 'lucide-react';
import { Modal, Label, WhatsApp } from './ui';
import { Viewport } from './Viewport';
import { displays } from './Journey';
import { DishList } from './Menus';

const STORAGE_KEY = 'aggarwal_caterers_inquiries';
const DRAFT_KEY = 'aggarwal_caterers_draft';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  eventType: 'Wedding',
  startDate: '',
  endDate: '',
  preferredTime: '',
  location: '',
  guests: '',
  budget: '',
  selectedMenuId: '',
  selectedItems: [],
  requirements: '',
  preferences: [],
};

function saveInquiry(inquiry) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const next = [inquiry, ...existing];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* Local storage may be unavailable. */
  }
  window.dispatchEvent(new CustomEvent('aggarwal:inquiry-created', { detail: inquiry }));
}

function createReferenceId() {
  const stamp = Date.now().toString(36).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AC-${stamp}-${suffix}`;
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveDraft(form) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  } catch {
    /* ignore quota errors */
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const ceremonies = ['Haldi', 'Mehendi', 'Sangeet', 'Wedding', 'Reception'];
export function useBooking(menus) {
  const [form, setForm] = useState(() => {
    const draft = loadDraft();
    return draft
      ? { ...initialForm, ...draft, selectedItems: draft.selectedItems || [] }
      : initialForm;
  });
  const [errors, setErrors] = useState({});
  const [submittedInquiry, setSubmittedInquiry] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [detailMenuId, setDetailMenuId] = useState(null);
  // When menus first load, pre-select the first real menu (unless a draft already set one)
  useEffect(() => {
    if (menus.length && !form.selectedMenuId) {
      const first = menus[0];
      setForm((current) => ({
        ...current,
        selectedMenuId: first.docId,
        selectedItems: getDishItems(first.items).map((item) => item.name),
      }));
    }
  }, [menus, form.selectedMenuId]);

  // Auto-save form draft to localStorage so a refresh doesn't lose progress
  useEffect(() => {
    if (submittedInquiry) return;
    const persist = () => saveDraft(form);
    const timeout = setTimeout(persist, 400);
    window.addEventListener('pagehide', persist);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('pagehide', persist);
    };
  }, [form, submittedInquiry]);

  const activeMenu = useMemo(
    () =>
      form.selectedMenuId === NONE_MENU_ID
        ? null
        : menus.find((m) => m.docId === form.selectedMenuId) || null,
    [menus, form.selectedMenuId],
  );

  const detailMenu = useMemo(
    () => menus.find((m) => m.docId === detailMenuId) || null,
    [menus, detailMenuId],
  );

  const selectedMenuName =
    form.selectedMenuId === NONE_MENU_ID
      ? 'To be decided'
      : activeMenu
        ? activeMenu.name
        : 'Not selected';

  const selectedItemsText = useMemo(() => {
    if (form.selectedMenuId === NONE_MENU_ID) return '—';
    if (!form.selectedItems.length) return 'None selected';
    const totalDishes = activeMenu ? getDishItems(activeMenu.items).length : 0;
    if (form.selectedItems.length === totalDishes) return 'Full menu';
    return `${form.selectedItems.length} of ${totalDishes} items`;
  }, [form.selectedItems, form.selectedMenuId, activeMenu]);

  const updateField = (field, value) => {
    setSubmittedInquiry(null);
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'eventType' && value !== 'Wedding'
        ? { preferences: current.preferences.filter((item) => !ceremonies.includes(item)) }
        : {}),
    }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setSubmitError('');
  };

  const selectMenu = (menuDocId) => {
    if (menuDocId === NONE_MENU_ID) {
      setForm((current) => ({
        ...current,
        selectedMenuId: NONE_MENU_ID,
        selectedItems: [],
      }));
      return;
    }
    const menu = menus.find((m) => m.docId === menuDocId);
    setForm((current) => ({
      ...current,
      selectedMenuId: menuDocId,
      selectedItems: getDishItems(menu?.items).map((item) => item.name),
    }));
    setSubmitError('');
  };

  const openDetail = (menuDocId) => {
    setSubmittedInquiry(null);
    // If opening a different menu than currently selected, switch selection first
    if (menuDocId !== form.selectedMenuId && menuDocId !== NONE_MENU_ID) {
      selectMenu(menuDocId);
    }
    setDetailMenuId(menuDocId);
  };

  const closeDetail = () => setDetailMenuId(null);

  const toggleItem = (itemName) => {
    setForm((current) => {
      const has = current.selectedItems.includes(itemName);
      return {
        ...current,
        selectedItems: has
          ? current.selectedItems.filter((n) => n !== itemName)
          : [...current.selectedItems, itemName],
      };
    });
  };

  const handleSelectAll = () => {
    if (!detailMenu) return;
    const dishes = getDishItems(detailMenu.items);
    const allSelected = dishes.every((d) => form.selectedItems.includes(d.name));
    setForm((current) => ({
      ...current,
      selectedItems: allSelected ? [] : dishes.map((d) => d.name),
    }));
  };

  const validateForm = (step) => {
    const nextErrors = {};
    const phoneDigits = form.phone.replace(/\D/g, '');

    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (phoneDigits.length < 10) nextErrors.phone = 'Enter a valid phone number.';
    if (!/^[^\s@]+@[^\s@]+[.][^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.startDate) nextErrors.startDate = 'Select the service start date.';
    else if (form.startDate < today()) nextErrors.startDate = 'Choose today or a future date.';
    if (form.endDate && form.startDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'End date cannot be before the start date.';
    }
    if (!form.location.trim()) nextErrors.location = 'Add the event location.';
    if (!form.guests || Number(form.guests) < 10 || !Number.isInteger(Number(form.guests))) {
      nextErrors.guests = 'Guest count should be at least 10.';
    }
    if (!form.budget || Number(form.budget) < 1000) {
      nextErrors.budget = 'Add an estimated budget.';
    }

    if (step < 4) {
      delete nextErrors.name;
      delete nextErrors.phone;
      delete nextErrors.email;
    }
    if (step < 3) return true;
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validateForm(step)) {
      requestAnimationFrame(() => event.target.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    if (step < 4) return go(step + 1);

    setIsSubmitting(true);
    setSubmitError('');

    const { preferences, ...details } = form;
    const inquiry = {
      id: createReferenceId(),
      status: 'New',
      createdAt: new Date().toISOString(),
      ...details,
      requirements: [preferences.join(', '), form.requirements].filter(Boolean).join('\n'),
      email: form.email.trim(),
      guests: Number(form.guests),
      budget: Number(form.budget),
      selectedMenuName: activeMenu?.name || 'To be decided',
      selectedMenuId: activeMenu?.docId || NONE_MENU_ID,
      selectedItems: activeMenu ? form.selectedItems : [],
    };

    try {
      const savedInquiry = await createCateringInquiry(inquiry);
      saveInquiry(savedInquiry);
      setSubmittedInquiry(savedInquiry);
      go(0);
      setForm(initialForm);
      setErrors({});
      clearDraft();
    } catch (error) {
      console.error('Firebase inquiry submission failed:', error);
      saveDraft(form);
      setSubmitError('We couldn’t send your enquiry. Please try again or contact us on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [step, setStep] = useState(0);
  function go(n, scroll = true) {
    setStep(n);
    setErrors({});
    setSubmitError('');
    if (scroll)
      requestAnimationFrame(() =>
        document.querySelector('#invitation')?.scrollIntoView({ block: 'start' }),
      );
  }
  return {
    selectMood(title) {
      const other = form.preferences.filter((pref) => !moods.some(([name]) => name === pref));
      updateField('preferences', form.preferences.includes(title) ? other : [...other, title]);
    },
    addPreference(value) {
      setSubmittedInquiry(null);
      setForm((current) => ({
        ...current,
        preferences: [...new Set([...current.preferences, value])],
      }));
    },
    form,
    step,
    go,
    updateField,
    errors,
    selectMenu,
    activeMenu,
    selectedMenuName,
    selectedItemsText,
    openDetail,
    detailMenu,
    closeDetail,
    toggleItem,
    handleSelectAll,
    handleSubmit,
    isSubmitting,
    submitError,
    submittedInquiry,
    setSubmittedInquiry,
  };
}

export function DishDialog({ booking }) {
  const { detailMenu, closeDetail, handleSelectAll, form, toggleItem } = booking;
  return (
    detailMenu && (
      <Modal close={closeDetail} title={detailMenu.name}>
        <Label>Personalise your menu</Label>
        <h3>{detailMenu.name}</h3>
        <button className="link" onClick={handleSelectAll}>
          {getDishItems(detailMenu.items).every((d) => form.selectedItems.includes(d.name))
            ? 'Deselect all'
            : 'Select all'}
        </button>
        <DishList menu={detailMenu} selected={form.selectedItems} toggle={toggleItem} />
        <button type="button" className="btn dark" onClick={closeDetail}>
          Done · {form.selectedItems.length} selected <Check size={16} />
        </button>
        <a className="link" href="/plan" onClick={closeDetail}>
          Continue to enquiry <ArrowRight size={16} />
        </a>
      </Modal>
    )
  );
}
export function Invitation({ booking, menus, settings, phone, wa }) {
  const {
    form,
    step,
    go,
    updateField,
    errors,
    selectMenu,
    activeMenu,
    selectedMenuName,
    selectedItemsText,
    openDetail,
    handleSubmit,
    isSubmitting,
    submitError,
    submittedInquiry,
    setSubmittedInquiry,
  } = booking;
  const event = eventTypes.indexOf(form.eventType);
  const colors = ['#ffcc82', '#ffb997', '#ffadc4', '#a8ded4', '#d4ee9e', '#ffd87e', '#ffe6c8'];
  const mood = moods.find(([name]) => form.preferences.includes(name));
  const featured = displays
    .filter(
      ([name]) =>
        form.preferences.includes('Ask about ' + name) || form.selectedItems.includes(name),
    )
    .map((row) => row[2]);
  const live = form.preferences.includes('Live counters');
  const summary = [
    form.eventType,
    form.guests && form.guests + ' guests',
    form.location,
    form.startDate,
    form.endDate && 'to ' + form.endDate,
    form.preferredTime,
    form.budget && 'Budget ₹' + form.budget,
    activeMenu && activeMenu.name,
    activeMenu && form.selectedItems.join(', '),
    form.preferences.join(', '),
    form.requirements,
  ]
    .filter(Boolean)
    .join(' · ');
  const draft =
    wa +
    '?text=' +
    encodeURIComponent(
      'Hello Aggarwal Caterers, could we discuss catering for this event? ' + summary,
    );
  const Heading = window.location.pathname.startsWith('/plan') ? 'h1' : 'h2';
  function field(name, label, type = 'text', props = {}) {
    const control = {
      maxLength: { name: 150, phone: 32, email: 254, requirements: 4700, location: 500 }[name],
      value: form[name],
      onChange: (e) => updateField(name, e.target.value),
      'aria-invalid': !!errors[name],
      ...props,
    };
    return (
      <label className={['location', 'email', 'requirements'].includes(name) ? 'wide' : ''}>
        {label}
        {type === 'textarea' ? <textarea {...control} /> : <input type={type} {...control} />}
        {errors[name] && (
          <span className="error" role="alert">
            {errors[name]}
          </span>
        )}
      </label>
    );
  }
  return (
    <section id="inquiry" className="invite studio">
      <div className="draft">
        <div
          className="draftImage"
          style={{
            backgroundImage:
              'linear-gradient(#08163118,#08163153),url(/art/' +
              (mood?.[1] ||
                (event === 3
                  ? 'occasion1'
                  : event > 1
                    ? 'occasion2'
                    : event === 0
                      ? 'occasion0'
                      : 'hall1')) +
              '.webp)',
            backgroundPosition: 45 + step * 5 + '% center',
            backgroundSize: 'cover',
          }}
        >
          {step > 0 && (
            <Viewport
              type="plan"
              settings={{
                angle: event * 0.41 + Math.min(1, Number(form.guests) / 900) * 0.36 + step * 0.14,
                color: mood?.[2] || colors[event],
                live: live || featured.length > 0 || Boolean(activeMenu),
                textures: featured,
                corporate: event === 3,
                dessert: form.preferences.includes('Desserts'),
              }}
            >
              <div className="alternate">
                <img
                  src={
                    '/art/' +
                    (live ? 'story2' : 'occasion' + (event === 3 ? 1 : event > 1 ? 2 : 0)) +
                    '.webp'
                  }
                  loading="lazy"
                  alt=""
                />
              </div>
            </Viewport>
          )}
          <div>
            <Label>Event enquiry</Label>
            <Heading>{form.eventType || 'Your event'}</Heading>
            <span>
              {form.guests ? form.guests + ' guests' : 'Styling concept'}
              {live ? ' · Live counters' : ''}
            </span>
            <p>{[mood?.[0], form.location, form.startDate].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <div className="draftContact">
          <p>
            Tell us what you have in mind. We’ll be in touch within {settings.responseWindow} to
            discuss your menu, service and timing.
          </p>
          <a href={phone}>
            <Phone size={18} />
            {settings.businessPhone}
          </a>
          <WhatsApp href={draft}>Chat on WhatsApp</WhatsApp>
          <small>Bookings · {settings.bookingStatus}</small>
        </div>
      </div>
      <div id="invitation" className="paper">
        {submittedInquiry ? (
          <div className="success" role="status">
            <Check size={42} />
            <h3>Enquiry received</h3>
            <p>
              Thank you, {submittedInquiry.name}. Your reference is {submittedInquiry.id}.
            </p>
            <button
              className="link"
              onClick={() => {
                setSubmittedInquiry(null);
                go(0);
              }}
            >
              Plan another event
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <ol>
              {['Occasion', 'Mood', 'Menu', 'Details', 'Review'].map((t, i) => (
                <li key={t} aria-current={step === i ? 'step' : undefined}>
                  {i < step ? (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      aria-label={'Edit ' + t}
                      onClick={() => go(i)}
                    >
                      <span>0{i + 1}</span>
                      {t}
                    </button>
                  ) : (
                    <>
                      <span>0{i + 1}</span> {t}
                    </>
                  )}
                </li>
              ))}
            </ol>
            <fieldset key={step} disabled={isSubmitting}>
              <legend>
                {
                  [
                    'What are we celebrating?',
                    'Choose an atmosphere',
                    'Shape the menu',
                    'When and where?',
                    'Your invitation',
                  ][step]
                }
              </legend>
              {step < 2 && <SelectedNote booking={booking} />}
              <div className="form-grid">
                {step === 0 && (
                  <>
                    <div className="wide eventPicks" role="group" aria-label="Event type">
                      {eventTypes.map((name, i) => (
                        <button
                          type="button"
                          key={name}
                          aria-pressed={event === i}
                          onClick={() => updateField('eventType', name)}
                        >
                          <img
                            src={
                              '/art/' +
                              [
                                'occasion0',
                                'mood3',
                                'course4',
                                'occasion1',
                                'occasion2',
                                'mood0',
                                'story3',
                              ][i] +
                              '.webp'
                            }
                            alt=""
                          />
                          {name}
                          {event === i && <Check size={16} />}
                        </button>
                      ))}
                    </div>
                    <div className="wide occasion-note">
                      <span>At the table</span>
                      <p>
                        {
                          [
                            'Which meal brings both families together? Tell us about that one first, then we can plan the functions around it.',
                            'Think about when the rings are exchanged. A welcome drink and a bite can keep guests comfortable during photographs.',
                            'Is there a favourite dish you always share on birthdays? We can start there and plan around the cake cutting.',
                            'How long is the break, and will everyone leave the room together? Those details help us plan the counters.',
                            'Think about where guests will gather and how much room you have for serving. A few well-chosen dishes can be just right.',
                            'Let us know about fasting, ingredients to avoid and the time of the ceremony before we discuss the meal.',
                            'Tell us what brings everyone together, when you would like to eat and the one dish you would love to serve.',
                          ][event]
                        }
                      </p>
                    </div>
                  </>
                )}
                {step === 1 && (
                  <>
                    <p className="wide">
                      Choose a look you like, or skip this step. We’ll confirm venue and décor
                      arrangements separately.
                    </p>
                    {moods.map(([title, id]) => (
                      <button
                        key={id}
                        type="button"
                        className="mood"
                        aria-pressed={mood?.[0] === title}
                        onClick={() => booking.selectMood(title)}
                      >
                        <img src={'/art/' + id + '.webp'} alt="" />
                        {title}
                      </button>
                    ))}
                  </>
                )}
                {step === 2 && (
                  <>
                    <label className="wide">
                      Menu package
                      <select
                        value={activeMenu?.docId || NONE_MENU_ID}
                        onChange={(e) => selectMenu(e.target.value)}
                      >
                        <option value={NONE_MENU_ID}>Decide later with our team</option>
                        {menus.map((m) => (
                          <option key={m.docId} value={m.docId}>
                            {m.name}
                            {m.pricePerPlate ? ' · ' + m.pricePerPlate + ' / plate' : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    {activeMenu && (
                      <button
                        type="button"
                        className="wide link"
                        onClick={() => openDetail(activeMenu.docId)}
                      >
                        Customise dishes · {selectedItemsText}
                      </button>
                    )}
                    <div className="wide preferences">
                      <span>What would you like to discuss?</span>
                      {[
                        ...(event === 0 ? ceremonies : []),
                        'Breakfast',
                        'Lunch',
                        'Dinner',
                        'Jain food',
                        'No onion or garlic',
                        'Live counters',
                        'Desserts',
                        ...form.preferences.filter((item) => item.startsWith('Ask about ')),
                      ].map((pref) => {
                        const on = form.preferences.includes(pref);
                        return (
                          <button
                            type="button"
                            key={pref}
                            aria-pressed={on}
                            onClick={() =>
                              updateField(
                                'preferences',
                                on
                                  ? form.preferences.filter((p) => p !== pref)
                                  : [...form.preferences, pref],
                              )
                            }
                          >
                            {pref}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    {' '}
                    {field('guests', 'Number of guests', 'number', { min: 10, placeholder: '250' })}
                    {field('startDate', 'Start date', 'date', { min: today() })}
                    {field('endDate', 'End date (optional)', 'date', { min: form.startDate })}
                    {field('location', 'Event location', 'text', {
                      placeholder: 'Venue, area, city',
                    })}
                    {field('budget', 'Estimated budget (₹)', 'number', {
                      min: 1000,
                      placeholder: '150000',
                    })}
                    {field('preferredTime', 'Service time (optional)', 'time')}
                    {field('requirements', 'Additional requirements (optional)', 'textarea', {
                      placeholder: 'Preferred cuisines, ingredients to avoid, service notes…',
                      rows: 3,
                    })}
                  </>
                )}
                {step === 4 && (
                  <>
                    {field('name', 'Full name', 'text', { autoComplete: 'name' })}
                    {field('phone', 'Phone number', 'tel', { autoComplete: 'tel' })}
                    {field('email', 'Email address', 'email', { autoComplete: 'email' })}
                    <aside className="wide summary" aria-label="Enquiry summary">
                      <h3>{form.name ? form.name + '’s ' : 'Your '}celebration</h3>
                      <strong>
                        {form.eventType} · {form.guests} guests · {form.location}
                      </strong>
                      <div>
                        {form.startDate}
                        {form.endDate && ' to ' + form.endDate} · ₹{form.budget}
                      </div>
                      <div>
                        {activeMenu
                          ? selectedMenuName + ' · ' + selectedItemsText
                          : 'Menu to be decided'}
                      </div>
                      <div>
                        {form.preferredTime} {form.preferences.join(' · ')}
                      </div>
                      {activeMenu && <div>{form.selectedItems.join(', ')}</div>}
                      <div>{form.requirements}</div>
                      <WhatsApp href={draft}>Discuss this plan on WhatsApp</WhatsApp>
                    </aside>
                  </>
                )}
              </div>
            </fieldset>
            <div className="actions">
              {step > 0 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => go(step - 1)}
                  className="circle"
                  aria-label="Previous step"
                >
                  <ArrowLeft />
                </button>
              )}
              <button className="btn dark" type="submit" disabled={isSubmitting}>
                {step < 4 ? 'Continue' : isSubmitting ? 'Sending…' : 'Send Enquiry'}
                <ArrowRight size={18} />
              </button>
            </div>
            {submitError && (
              <p className="error" role="alert">
                {submitError}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
