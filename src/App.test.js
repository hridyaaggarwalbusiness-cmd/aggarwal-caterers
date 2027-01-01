import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import {
  createCateringInquiry,
  subscribeToMenus,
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
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'The Art ofCelebratingThrough Food.',
  );
  expect(screen.queryByText('Skip intro')).not.toBeInTheDocument();
  click('Open menu book');
  expect(screen.getByText('Request this menu')).toHaveAttribute('href', '#inquiry');
  click('Next page');
  expect(screen.getByRole('heading', { name: 'Corporate Dining' })).toBeVisible();
  click('The celebration');
  click('Lift lid');
  expect(screen.getByText('Your menu')).toBeVisible();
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
  fill('Number of guests', '50');
  fill('Start date', '2030-04-23');
  fill('Event location', 'Test venue');
  click('Continue');
  fill('Estimated budget (₹)', '10000');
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
