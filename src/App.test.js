import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import {
  createCateringInquiry,
  subscribeToMenus,
  subscribeToGallery,
  subscribeToTestimonials,
  submitPublicReview,
} from './firebase';

jest.mock('./firebase', () => ({
  subscribeToPublicSiteSettings: jest.fn(),
  subscribeToMenus: jest.fn(),
  subscribeToGallery: jest.fn(),
  subscribeToFaqs: jest.fn(),
  subscribeToTestimonials: jest.fn(),
  createCateringInquiry: jest.fn(),
  submitPublicReview: jest.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  window.scrollTo = jest.fn();
  window.history.replaceState(null, '', '/');
  window.matchMedia = () => ({ matches: true });
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };
  HTMLElement.prototype.scrollIntoView = jest.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const fill = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

test('opens the menu even without live data and offers the reduced-motion feast controls', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The Palaceof Flavours');
  expect(screen.queryByText('Skip intro')).not.toBeInTheDocument();
  click('Open menu book');
  expect(screen.getByText('Request this menu')).toHaveAttribute('href', '/plan');
  click('Next page');
  expect(screen.getByRole('heading', { name: 'Corporate Dining' })).toBeVisible();
  click('The pavilions');
  click('Reveal Saffron rice');
  expect(screen.getByText('Culinary concept')).toBeVisible();
});

test('shows only approved reviews and submits feedback', async () => {
  subscribeToTestimonials.mockImplementationOnce((cb) =>
    cb([
      { docId: 'one', text: 'Visible comment', status: 'Approved' },
      { docId: 'two', text: 'Hidden comment', status: 'Rejected' },
      { docId: 'three', text: 'Hidden comment', status: 'Pending' },
    ]),
  );
  render(<App />);
  expect(screen.getByText(/Visible comment/)).toBeVisible();
  expect(screen.queryByText(/Hidden comment/)).toBeNull();
  click('Write a Review');
  fill('Your name', 'Test');
  fill('Your review', 'Test review text');
  fireEvent.click(screen.getByRole('radio', { name: '3 stars' }));
  click(/Submit Review/);
  expect(await screen.findByRole('status')).toHaveTextContent(/Thank you/);
  expect(submitPublicReview).toHaveBeenCalledWith(expect.objectContaining({ rating: 3 }));
});

function completeForm() {
  if (screen.queryByLabelText('Event type')) {
    click('Continue');
    click('Continue');
    click('Continue');
  }
  fill('Number of guests', '50');
  fill('Start date', '2030-04-23');
  fill('Event location', 'Test venue');
  fill(/Estimated budget/, '10000');
  click('Continue');
  fill('Full name', 'Test guest');
  fill('Email address', 'test@example.com');
  fill('Phone number', '0000000000');
  click('Send Enquiry');
}
test('uses live package prices and sends the selected dishes, waiting for acknowledgement', async () => {
  subscribeToMenus.mockImplementationOnce((cb) =>
    cb([
      {
        docId: 'abc',
        name: 'Test package',
        pricePerPlate: '₹123',
        items: [{ type: 'section', name: 'Course A' }, { name: 'Dish A' }, { name: 'Dish B' }],
      },
    ]),
  );
  let resolve;
  createCateringInquiry.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  render(<App />);
  click('Open Menu');
  expect(screen.getByText(/₹123 \/ plate/)).toBeInTheDocument();
  click(/Customise 2 dishes/);
  const modal = within(screen.getByRole('dialog'));
  fireEvent.change(modal.getByLabelText('Search dishes'), { target: { value: 'Dish B' } });
  expect(modal.queryByText('Dish A')).toBeNull();
  fireEvent.click(modal.getByLabelText('Dish B'));
  click(/Done · 1 selected/);
  completeForm();
  expect(createCateringInquiry).toHaveBeenCalledWith(
    expect.objectContaining({
      guests: 50,
      budget: 10000,
      selectedMenuName: 'Test package',
      selectedItems: ['Dish A'],
    }),
  );
  expect(screen.queryByText('Enquiry received')).toBeNull();
  await act(async () => resolve({ id: 'AC-TEST', name: 'Test guest' }));
  expect(screen.getByText('Enquiry received')).toBeVisible();
  expect(localStorage.getItem('aggarwal_caterers_draft')).toBeNull();
});
test('validates the event, then retains a draft on a failed write', async () => {
  createCateringInquiry.mockRejectedValueOnce(new Error('Offline'));
  render(<App />);
  click('Continue');
  click('Continue');
  click('Continue');
  click('Continue');
  expect(screen.getByText('Add the event location.')).toBeVisible();
  fireEvent.change(screen.getByLabelText(/Event location/), { target: { value: 'Test venue' } });
  fireEvent.change(screen.getByLabelText(/Start date/), { target: { value: '2030-04-23' } });
  fireEvent.change(screen.getByLabelText(/Number of guests/), { target: { value: '50' } });
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    completeForm();
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t send/);
    expect(screen.queryByText('Enquiry received')).toBeNull();
    expect(localStorage.getItem('aggarwal_caterers_draft')).toContain('Test guest');
  } finally {
    log.mockRestore();
  }
});

test('connects wedding choices, counter requests and the WhatsApp summary to the enquiry', async () => {
  window.history.replaceState(null, '', '/weddings');
  createCateringInquiry.mockResolvedValueOnce({ id: 'AC-PLAN', name: 'Test' });
  render(<App />);
  click('Mehendi');
  fireEvent.click(screen.getByRole('link', { name: 'Plan your Mehendi' }));
  click('Continue');
  click('Modern illuminated');
  click('Continue');
  expect(screen.getByRole('button', { name: 'Mehendi' })).toHaveAttribute('aria-pressed', 'true');
  click('Live counters');
  click('Jain food');
  click('Continue');
  fill('Number of guests', '200');
  fill('Start date', '2031-11-11');
  fill('Event location', 'Jaipur');
  fill('Estimated budget (₹)', '250000');
  fill('Additional requirements (optional)', 'Dinner after 7');
  click('Continue');
  const summary = within(screen.getByLabelText('Enquiry summary'));
  expect(decodeURIComponent(summary.getByRole('link').href)).toContain(
    'Mehendi, Modern illuminated, Live counters, Jain food',
  );
  fill('Full name', 'Test');
  fill('Phone number', '0000000000');
  fill('Email address', 'test@example.com');
  click('Send Enquiry');
  expect(await screen.findByText('Enquiry received')).toBeVisible();
  const submitted = createCateringInquiry.mock.calls[0][0];
  expect(submitted.requirements).toBe(
    'Mehendi, Modern illuminated, Live counters, Jain food\nDinner after 7',
  );
  expect(submitted).not.toHaveProperty('preferences');
});
test('filters live dishes across courses and opens the right package from /menu', () => {
  window.history.replaceState(null, '', '/menu');
  subscribeToMenus.mockImplementationOnce((cb) =>
    cb([
      {
        docId: 'abc',
        name: 'Sample',
        items: [
          { type: 'section', name: 'Course A' },
          { name: 'Starter' },
          { type: 'section', name: 'Course B' },
          { name: 'Main' },
        ],
      },
    ]),
  );
  render(<App />);
  click('Next dish');
  expect(screen.getByText('Main')).toBeInTheDocument();
  click('Browse all');
  fill('Filter by course', 'Course B');
  expect(screen.queryByText('Starter')).toBeNull();
  fill('Search all dishes', 'rice');
  expect(screen.getByText('No dishes match this search.')).toBeVisible();
  fill('Search all dishes', 'main');
  fireEvent.click(screen.getByText('Main'));
  click('Customise menu');
  expect(screen.getByRole('dialog', { name: 'Sample' })).toBeVisible();
});

test('a counter with published dishes reveals the correct course and price', () => {
  window.history.replaceState(null, '', '/counters');
  subscribeToMenus.mockImplementationOnce((cb) =>
    cb([
      {
        docId: 'abc',
        name: 'Sample',
        pricePerPlate: '₹900',
        items: [
          { type: 'section', name: 'First course' },
          { name: 'Dish A' },
          { type: 'section', name: 'Final course' },
          { name: 'Dish B' },
        ],
      },
    ]),
  );
  render(<App />);
  click('Final course');
  click('Reveal Dish B');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Dish B');
  expect(screen.getByText(/Final course · Sample · ₹900/)).toBeVisible();
  click('Close Dish B');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Final course');
});

test('visitors can remove a concept from a draft without sending an enquiry', () => {
  window.history.replaceState(null, '', '/menu');
  render(<App />);
  fireEvent.click(screen.getByRole('link', { name: 'Ask about Saffron rice' }));
  click('Continue');
  click('Continue');
  click('Ask about Saffron rice');
  click('Continue');
  fill('Number of guests', '50');
  fill('Start date', '2030-04-23');
  fill('Event location', 'Test venue');
  fill('Estimated budget (₹)', '14000');
  click('Continue');
  expect(screen.getByLabelText('Enquiry summary')).not.toHaveTextContent('Saffron rice');
  expect(createCateringInquiry).not.toHaveBeenCalled();
});

test('reduced-motion tasting controls add a removable preference to the planner', () => {
  render(<App />);
  click('Next kitchen scene');
  expect(screen.getByText('Listen for the crackle.')).toBeVisible();
  click('Next tasting');
  click('Rotate dish ↻');
  click('Ask about Dahi papdi chaat');
  click('Continue');
  click('Continue');
  const controls = within(document.querySelector('#invitation'));
  const chip = controls.getByRole('button', { name: 'Ask about Dahi papdi chaat' });
  fireEvent.click(chip);
  expect(chip).not.toBeInTheDocument();
  expect(createCateringInquiry).not.toHaveBeenCalled();
});

test('the kitchen and wedding sequences expose one shot on forward and reverse navigation', () => {
  render(<App />);
  for (const [selector, control] of [
    ['.kitchen', 'kitchen scene'],
    ['.wedding-tour', 'function'],
  ]) {
    const frames = document.querySelector(selector).querySelectorAll('.scene-window');
    const visible = () =>
      Array.from(frames).filter((node) => node.getAttribute('aria-hidden') === 'false');
    expect(visible()).toEqual([frames[0]]);
    click('Next ' + control);
    expect(visible()).toEqual([frames[1]]);
    click('Previous ' + control);
    expect(visible()).toEqual([frames[0]]);
  }
});

test('the opening table reveals each dish and returns to the home title', () => {
  render(<App />);
  for (const name of ['Paneer', 'Gulab jamun', 'Saffron rice']) {
    click('Explore ' + name);
    expect(
      within(document.getElementById('home')).getByRole('heading', { level: 2, name }),
    ).toBeInTheDocument();
    click('Back to feast');
    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
  }
});

test('selecting a private gathering carries the event into the visual planner', () => {
  window.history.replaceState(null, '', '/private');
  render(<App />);
  click('A birthday');
  fireEvent.click(screen.getByRole('link', { name: 'Plan this event' }));
  expect(screen.getByRole('button', { name: 'Birthday' })).toHaveAttribute('aria-pressed', 'true');
  click('Engagement');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Engagement');
  expect(createCateringInquiry).not.toHaveBeenCalled();
});

test('the album opens in grid view and filters the illustrated collection after a tour', () => {
  window.history.replaceState(null, '', '/gallery');
  render(<App />);
  expect(screen.queryByLabelText('Next study')).toBeNull();
  click('Take a 3D tour');
  click('Next study');
  click('Food');
  expect(screen.queryByLabelText('Next study')).toBeNull();
  expect(screen.getByAltText('The feast')).toBeVisible();
  expect(screen.queryByAltText('Wedding flowers')).toBeNull();
});

test('a tasting shortlist stays editable, carries through to the enquiry and is not a counter request', () => {
  render(<App />);
  click('Save Saffron rice');
  click('Next tasting');
  click('Save Dahi papdi chaat');
  click('Saved dishes, 2');
  const card = within(screen.getByRole('dialog', { name: 'Saved dishes' }));
  expect(decodeURIComponent(card.getByRole('link', { name: 'Chat on WhatsApp' }).href)).toContain(
    'Dahi papdi chaat',
  );
  click('Discard Saffron rice');
  fireEvent.click(card.getByText('Plan with these dishes'));
  expect(screen.queryByText(/Live counters/)).toBeNull();
  click('Continue');
  click('Continue');
  expect(screen.getByText('Ask about Dahi papdi chaat')).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByText('Ask about Saffron rice')).toBeNull();
  click('Edit Occasion');
  expect(screen.getByLabelText('Event type')).toBeVisible();
});

test('a gallery look is carried into the event planner', () => {
  window.history.replaceState(null, '', '/gallery');
  render(<App />);
  fireEvent.click(screen.getByAltText('Wedding flowers'));
  click('Use this look');
  fireEvent.click(screen.getByText(/Continue planning/));
  click('Continue');
  expect(screen.getByRole('button', { name: 'Royal Indian' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('a suggested wedding pairing can be saved together', () => {
  window.history.replaceState(null, '', '/weddings');
  render(<App />);
  click('Mehendi');
  click('+ Save pairing');
  click('Saved dishes, 2');
  const card = screen.getByRole('dialog', { name: 'Saved dishes' });
  expect(card).toHaveTextContent('Saffron rice');
  expect(card).toHaveTextContent('Paneer');
});

test('a late gallery update keeps the selected image open', () => {
  window.history.replaceState(null, '', '/gallery');
  let publish;
  subscribeToGallery.mockImplementationOnce((cb) => {
    publish = cb;
  });
  render(<App />);
  fireEvent.click(screen.getByAltText('Wedding flowers'));
  act(() => publish([{ url: '/photo.webp', title: 'New event' }]));
  expect(
    within(screen.getByRole('dialog', { name: 'Gallery' })).getByAltText('Wedding flowers'),
  ).toBeVisible();
});
