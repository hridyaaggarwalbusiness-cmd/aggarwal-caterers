export const eventTypes = [
  'Wedding',
  'Engagement',
  'Birthday',
  'Corporate event',
  'House party',
  'Religious function',
  'Other',
];

export const showcaseEvents = [
  {
    title: 'Weddings',
    tag: 'Celebration',
    text: 'From the first haldi breakfast to supper after the pheras, plan a different table for each gathering.',
    image: '/art/occasion0.webp',
  },
  {
    title: 'Corporate Dining',
    tag: 'Corporate',
    text: 'A working lunch for a small team or a conference break for a full room. We plan service around your agenda.',
    image: '/art/occasion1.webp',
  },
  {
    title: 'Private Celebrations',
    tag: 'Private',
    text: 'Choose favourite family dishes for a birthday, an engagement or a dinner at home.',
    image: '/art/occasion2.webp',
  },
];

export const defaultFaqs = [
  {
    question: 'Do you cater outside Rajasthan?',
    answer:
      'Yes, for larger events we travel beyond our core service area — share your location in the inquiry form and we will confirm feasibility and logistics.',
  },
  {
    question: 'Is there a minimum guest count?',
    answer:
      'Most packages work best from 50 guests upward, but we also plan smaller private gatherings — send your guest count and we will advise the right format.',
  },
  {
    question: 'Can I customize a menu package?',
    answer:
      'Absolutely. Every package can be adjusted — add or remove dishes, include live counters, or blend two packages together based on your preference.',
  },
  {
    question: 'How far in advance should I book?',
    answer:
      'We recommend booking at least 3-4 weeks ahead for weddings and large events, though we do accommodate shorter timelines when our calendar allows.',
  },
  {
    question: 'Do you accommodate Jain food or other dietary needs?',
    answer:
      'Yes, Jain food, no-onion-no-garlic, and other dietary preferences can be noted in the additional requirements field of your inquiry.',
  },
];

export const NONE_MENU_ID = '__none__';

export const defaultSiteSettings = {
  businessPhone: '+91 9929090002',
  businessEmail: 'pawanaggarwal17@gmail.com',
  serviceArea: 'Rajasthan',
  bookingStatus: 'Open',
  responseWindow: '24 hours',
  announcement: '',
  googleRating: '',
  googleReviewCount: '',
};

export function getDishItems(menuItems) {
  return (menuItems || []).filter((e) => e.type !== 'section');
}

export const moods = [
  ['Royal Indian', 'occasion0', '#ffcf7c'],
  ['Contemporary luxury', 'mood3', '#edd6b1'],
  ['Traditional elegance', 'mood1', '#86e1ac'],
  ['Minimal sophistication', 'occasion1', '#d9ecff'],
  ['Modern illuminated', 'mood2', '#b9acdf'],
  ['Floral celebration', 'mood0', '#ffb7b0'],
];
