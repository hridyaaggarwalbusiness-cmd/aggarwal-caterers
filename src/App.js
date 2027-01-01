import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { ArrowUp, Phone, Plus } from 'lucide-react';
import { defaultFaqs, defaultSiteSettings } from './content';
import { Arrival, Header, links, destinations } from './Entrance';
import { Gallery } from './Portfolio';
import { Menus } from './Menus';
import { Journey } from './Journey';
import { Invitation, useBooking, DishDialog } from './Booking';
import { ReviewSystem } from './Reviews';
import { Label, WhatsApp, Brand, reduced } from './ui';
import {
  Gathering,
  AboutPage,
  Occasions,
  Wedding,
  Process,
  Contact,
  CounterGuide,
  Story,
  Closing,
} from './Destinations';
import {
  subscribeToPublicSiteSettings,
  subscribeToFaqs,
  subscribeToGallery,
  subscribeToMenus,
  subscribeToTestimonials,
} from './firebase';
import './App.css';
import './Journey.css';
import './Palace.css';
import { Kitchen, Tasting } from './Film';
import './Lake.css';
import './Film.css';
import './Atelier.css';
import './Interiors.css';
import './Signature.css';

const AdminApp = lazy(() => import('./AdminApp'));
const paths = [...links, ...destinations];
const route = () => window.location.pathname.replace(/\/$/, '') || '/';
function useCollection(subscribe) {
  const [data, setData] = useState([]);
  useEffect(() => subscribe(setData, () => {}), [subscribe]);
  return data;
}
function firstVisit() {
  try {
    return (
      route() === '/' &&
      !reduced() &&
      !window.location.hash &&
      !sessionStorage.getItem('ac-palace-v2')
    );
  } catch {
    return false;
  }
}
function PublicSite() {
  const [settings, setSettings] = useState(defaultSiteSettings);
  const menus = useCollection(subscribeToMenus),
    gallery = useCollection(subscribeToGallery),
    reviews = useCollection(subscribeToTestimonials),
    faqs = useCollection(subscribeToFaqs);
  const booking = useBooking(menus);
  const [page, setPage] = useState(route);
  const [intro, setIntro] = useState(firstVisit);
  const skip = useCallback(() => setIntro(false), []);
  const phone = 'tel:' + settings.businessPhone.replace(/[^\d+]/g, '');
  const wa = 'https://wa.me/' + settings.businessPhone.replace(/\D/g, '');
  const props = { booking, settings, phone, wa, menus };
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
    function pop() {
      setPage(route());
      skip();
    }
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, [skip]);
  useEffect(() => {
    document.title = (paths.find((l) => l[0] === page)?.[1] || 'Catering') + ' | Aggarwal Caterers';
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('seen');
          observer.unobserve(e.target);
        }
      });
    });
    document.querySelectorAll('.section').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [page]);
  function navigate(e) {
    const anchor = e.target.closest('a');
    if (
      !anchor ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      anchor.target
    )
      return;
    const url = new URL(anchor.href);
    if (url.origin !== window.location.origin || !paths.some(([path]) => path === url.pathname))
      return;
    e.preventDefault();
    skip();
    window.history.pushState(null, '', url.pathname + url.hash);
    if (page === url.pathname) {
      if (!url.hash) window.scrollTo({ top: 0 });
      else document.getElementById(url.hash.slice(1))?.scrollIntoView();
    } else setPage(route());
  }
  const menu = <Menus {...props} />,
    plan = <Invitation {...props} />,
    portfolio = <Gallery booking={booking} images={gallery} standalone={page === '/gallery'} />;
  const feedback = (
    <ReviewSystem
      reviews={reviews}
      googleRating={settings.googleRating}
      googleReviewCount={settings.googleReviewCount}
    />
  );
  const faq = (
    <section className="section faq" id="faq">
      <div>
        <Label>Frequently asked questions</Label>
        <h2>
          Before you <em>book.</em>
        </h2>
      </div>
      <div>
        {[
          ...faqs,
          ...defaultFaqs.filter(
            (d) =>
              !faqs.some((f) => f.question.replace(/\?/g, '') === d.question.replace(/\?/g, '')),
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
  );
  const home = page === '/';
  const pages = {
    '/': (
      <>
        <Journey {...props} />
        <nav className="chapterBar" aria-label="Explore the celebration">
          {[
            ['services', 'Occasions'],
            ['tasting', 'Tasting room'],
            ['menus', 'Menu book'],
            ['ceremonies', 'Weddings'],
            ['gallery', 'Gallery'],
            ['inquiry', 'Enquire'],
          ].map(([id, title], i) => (
            <a key={id} href={'#' + id}>
              <span>0{i + 1}</span>
              {title}
            </a>
          ))}
        </nav>
        <Occasions {...props} />
        <Tasting {...props} />
        {menu}
        <Wedding {...props} />
        {portfolio}
        <Kitchen />
        <Story />
        <Process />
        {feedback}
        {faq}
        {plan}
        <Contact {...props} />
      </>
    ),
    '/about': (
      <>
        <AboutPage {...props} />
        <Kitchen />
        <Story />
        {feedback}
        <Process />
      </>
    ),
    '/corporate': (
      <>
        <Gathering {...props} />
        <Process /> {faq}
      </>
    ),
    '/private': (
      <>
        <Gathering {...props} privateParty />
        <Process /> {faq}
      </>
    ),
    '/services': (
      <>
        <Occasions {...props} full />
        <CounterGuide />
        <Process />
        {faq}
      </>
    ),
    '/weddings': (
      <>
        <Wedding {...props} full />
        <CounterGuide />
        <Process />
        {faq}
      </>
    ),
    '/counters': (
      <>
        <Journey {...props} standalone />
        <CounterGuide full />
        {menu}
      </>
    ),
    '/menu': (
      <>
        <Menus {...props} full />
        {faq}
      </>
    ),
    '/gallery': (
      <>
        {portfolio}
        {feedback}
      </>
    ),
    '/contact': (
      <>
        <Contact {...props} full />
        {faq}
      </>
    ),
    '/plan': (
      <>
        {plan}
        <Process />
        {faq}
      </>
    ),
  };
  return (
    <div
      className={'site ' + (home ? 'homepage' : 'inside') + ' page-' + page.slice(1)}
      onClick={navigate}
    >
      {intro && <Arrival skip={skip} />}
      <Header {...{ settings, phone, page, booking, wa }} />
      <main key={page}>{pages[page] || pages['/']}</main>
      <DishDialog booking={booking} />
      {!home && page !== '/contact' && page !== '/plan' && <Closing />}
      <footer className="directory">
        <div className="colophon">
          <span>© {new Date().getFullYear()} Aggarwal Caterers</span>
          <span>Vegetarian catering · {settings.serviceArea}</span>
          <span>AI illustrations show menu and styling ideas.</span>
        </div>
        <div>
          <Brand />
        </div>
        <nav aria-label="Explore the site">
          {[...paths, ['/#faq', 'FAQs']].map(([id, title]) => (
            <a href={id} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <div>
          <a href={phone}>{settings.businessPhone}</a>
          <a href={'mailto:' + settings.businessEmail}>{settings.businessEmail}</a>
          <WhatsApp href={wa}>WhatsApp</WhatsApp>
        </div>
        <button
          onClick={() => window.scrollTo({ top: 0 })}
          className="circle"
          aria-label="Back to top"
        >
          <ArrowUp />
        </button>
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
