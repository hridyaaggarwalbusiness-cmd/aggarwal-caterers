import { lazy, Suspense, useState, useEffect } from 'react';
import { ArrowUp, Phone, Plus } from 'lucide-react';
import { defaultFaqs, defaultSiteSettings } from './content';
import { Entrance } from './Entrance';
import { About, Services, Gallery } from './Portfolio';
import { Menus } from './Menus';
import { Journey } from './Journey';
import { Invitation, useBooking } from './Booking';
import { ReviewSystem } from './Reviews';
import { Label, WhatsApp, Brand } from './ui';
import {
  subscribeToPublicSiteSettings,
  subscribeToFaqs,
  subscribeToGallery,
  subscribeToMenus,
  subscribeToTestimonials,
} from './firebase';
import './App.css';

const AdminApp = lazy(() => import('./AdminApp'));
const links = [
  ['home', 'Home'],
  ['about', 'Our Story'],
  ['services', 'Services'],
  ['menus', 'Menus'],
  ['gallery', 'Gallery'],
  ['reviews', 'Reviews'],
];

function useCollection(subscribe) {
  const [data, setData] = useState([]);
  useEffect(() => subscribe(setData, () => {}), [subscribe]);
  return data;
}
function PublicSite() {
  const [settings, setSettings] = useState(defaultSiteSettings);
  const menus = useCollection(subscribeToMenus);
  const gallery = useCollection(subscribeToGallery);
  const reviews = useCollection(subscribeToTestimonials);
  const faqs = useCollection(subscribeToFaqs);
  const booking = useBooking(menus);
  const phone = 'tel:' + settings.businessPhone.replace(/[^\d+]/g, '');
  const wa = 'https://wa.me/' + settings.businessPhone.replace(/\D/g, '');
  useEffect(
    () =>
      subscribeToPublicSiteSettings(
        (snap) => {
          if (snap.exists()) setSettings({ ...defaultSiteSettings, ...snap.data() });
        },
        () => {},
      ),
    [],
  );
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('seen');
            observer.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -5%' },
    );
    document.querySelectorAll('.section').forEach((el) => observer.observe(el));
    if (window.location.hash)
      document
        .getElementById(window.location.hash.slice(1))
        ?.scrollIntoView({ behavior: 'instant' });
    return () => observer.disconnect();
  }, []);
  return (
    <div className="site">
      <main>
        <Entrance {...{ settings, links, phone }} />
        <About />
        <Services choose={(type) => booking.updateField('eventType', type)} />
        <Journey menus={menus} />
        <Menus {...{ menus, booking, wa }} />
        <Gallery images={gallery} />
        <ReviewSystem
          reviews={reviews}
          googleRating={settings.googleRating}
          googleReviewCount={settings.googleReviewCount}
        />
        <section className="section split faq" id="faq">
          <div>
            <Label>FAQs</Label>
            <h2>
              Before you <em>book.</em>
            </h2>
          </div>
          <div>
            {[
              ...faqs,
              ...defaultFaqs.filter(
                (d) =>
                  !faqs.some(
                    (f) => f.question.replace(/\?/g, '') === d.question.replace(/\?/g, ''),
                  ),
              ),
            ].map((f) => (
              <details key={f.question} name="faq">
                <summary>
                  {f.question}
                  <Plus size={18} />
                </summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <Invitation {...{ booking, menus, settings, phone, wa }} />
      </main>
      <footer>
        <div>
          <Brand />
          <p>Vegetarian catering · {settings.serviceArea}</p>
        </div>
        <nav>
          {[...links, ['faq', 'FAQs'], ['inquiry', 'Plan Your Event']].map(([id, title]) => (
            <a href={'#' + id} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <div>
          <a href={phone}>{settings.businessPhone}</a>
          <a href={'mailto:' + settings.businessEmail}>{settings.businessEmail}</a>
          <WhatsApp href={wa}>WhatsApp</WhatsApp>
        </div>
        <a href="#home" className="circle" aria-label="Back to top">
          <ArrowUp />
        </a>
      </footer>
      <div className="quick">
        <a className="call" href={phone} aria-label="Call Aggarwal Caterers">
          <Phone size={19} />
        </a>
        <WhatsApp href={wa} />
      </div>
    </div>
  );
}
export default function App() {
  return window.location.pathname.startsWith('/admin') ? (
    <Suspense fallback={<div>Loading admin console…</div>}>
      <AdminApp />
    </Suspense>
  ) : (
    <PublicSite />
  );
}
