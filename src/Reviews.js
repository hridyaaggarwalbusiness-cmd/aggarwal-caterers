import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { submitPublicReview } from './firebase';
import { eventTypes } from './content';
import { Label, Modal, Arrows, useSwipe } from './ui';

const initialReviewForm = {
  name: '',
  eventType: '',
  rating: 5,
  text: '',
};

function StarRatingInput({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-rating-input" role="radiogroup" aria-label="Rating">
      {stars.map((s) => {
        const filled = hovered ? s <= hovered : s <= value;
        return (
          <button
            type="button"
            key={s}
            className={`star-input-btn ${filled ? 'filled' : ''}`}
            onClick={() => onChange(s)}
            onMouseEnter={() => setHovered(s)}
            onMouseLeave={() => setHovered(0)}
            aria-label={`${s} star${s > 1 ? 's' : ''}`}
            aria-checked={value === s}
            role="radio"
          >
            <Star size={24} fill={filled ? 'currentColor' : 'none'} />
          </button>
        );
      })}
    </div>
  );
}

export function ReviewSystem({ reviews, googleRating, googleReviewCount }) {
  const [form, setForm] = useState(initialReviewForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.text.trim() || form.text.trim().length < 10) {
      nextErrors.text = 'Please share a few words about your experience (min. 10 characters).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      await submitPublicReview(form);
      setSubmitted(true);
      setForm(initialReviewForm);
      setErrors({});
    } catch (error) {
      console.error('Review submission failed:', error);
      setSubmitError('We could not submit your review right now. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const approved = reviews.filter((r) => r.status === 'Approved');
  const count = approved.length;
  const item = approved[index % count];
  const move = (d) => setIndex((i) => (i + d + count) % count);
  const swipe = useSwipe((d) => {
    if (count > 1) move(d);
  });
  useEffect(() => {
    if (
      open ||
      paused ||
      count < 2 ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(timer);
  }, [open, paused, count]);
  return (
    <section id="reviews" className="section reviews" {...swipe}>
      <img className="reviewImage" src="/art/story0.webp" loading="lazy" alt="" />
      <div className="guestbook">
        <Label>Guest reviews</Label>
        {item ? (
          <article className="paper" key={item.docId}>
            <blockquote>“{item.text}”</blockquote>
            <strong>
              {item.name}
              {item.eventType && ' · ' + item.eventType}
            </strong>
            {item.rating > 0 && <small>{item.rating} / 5</small>}
          </article>
        ) : (
          <h2>
            How was <em>your celebration?</em>
          </h2>
        )}
        {count > 1 && (
          <>
            <Arrows what="review" move={move} />
            <button className="link" onClick={() => setPaused(!paused)}>
              {paused ? 'Play' : 'Pause'}
            </button>
          </>
        )}
        {googleRating && (
          <p>
            Google rating · {googleRating} / 5{' '}
            {googleReviewCount && ' · ' + googleReviewCount + ' reviews'}
          </p>
        )}
        <button
          className="btn dark"
          onClick={() => {
            setOpen(true);
            setSubmitted(false);
          }}
        >
          Write a Review
        </button>
      </div>
      {open && (
        <Modal title="Write a review" close={() => setOpen(false)}>
          <h3>Share your experience</h3>
          {submitted ? (
            <div className="review-thanks" role="status">
              <strong>✓ Thank you for your feedback!</strong>
              <span>Your review has been submitted.</span>
            </div>
          ) : (
            <form className="review-form" onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <label>
                  Your name
                  <input
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Your name"
                  />
                  {errors.name && <span className="error">{errors.name}</span>}
                </label>

                <label>
                  Event type (optional)
                  <select
                    value={form.eventType}
                    onChange={(e) => updateField('eventType', e.target.value)}
                  >
                    <option value="">Select event type</option>
                    {eventTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="review-rating-label">
                Your rating
                <StarRatingInput value={form.rating} onChange={(v) => updateField('rating', v)} />
              </label>

              <label>
                Your review
                <textarea
                  value={form.text}
                  onChange={(e) => updateField('text', e.target.value)}
                  placeholder="Tell us about your event, the food, and the service..."
                  rows="4"
                />
                {errors.text && <span className="error">{errors.text}</span>}
              </label>

              <button className="btn dark" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting…' : 'Submit Review →'}
              </button>
              {submitError && (
                <p className="submit-error" role="alert">
                  {submitError}
                </p>
              )}
            </form>
          )}
        </Modal>
      )}
    </section>
  );
}
