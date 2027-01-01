import { useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Phone, Mail, Plus } from 'lucide-react';
import { Label, WhatsApp, Crest, reduced, Arrows } from './ui';
import { showcaseEvents } from './content';
import { About } from './Portfolio';
import { Viewport, useSceneClock, SceneFrames } from './Viewport';

function Emblem() {
  return (
    <Viewport type="seal" className="emblem">
      <div className="alternate">
        <Crest />
      </div>
    </Viewport>
  );
}
function Art({ name, alt = '', priority = false }) {
  return <img alt={alt} src={'/art/' + name + '.webp'} loading={priority ? 'eager' : 'lazy'} />;
}
function Link({ to, children, action, button }) {
  return (
    <a className={button ? 'btn' : 'link'} href={to} onClick={action}>
      {children}
      <ArrowUpRight size={18} />
    </a>
  );
}
export function Story() {
  return (
    <section className="section promise">
      <Art name="story1" alt="Spices sizzling in a ladle" />
      <div>
        <Crest />
        <h2>
          At an Indian table, <em>“a little more?”</em> is a way of saying{' '}
          <em>“stay a little longer.”</em>
        </h2>
        <p>
          At Aggarwal Caterers, that instinct guides the way we plan a vegetarian feast. We ask what
          your family loves, who needs a separate meal and when everyone can finally sit down
          together.
        </p>
        <Link to="/about">Our story</Link>
      </div>
      <Art name="story3" alt="An emerald and brass place setting" />
    </section>
  );
}
export function AboutPage({ settings }) {
  return (
    <>
      <section className="section split origin night">
        <div>
          <Label>Aggarwal Caterers · {settings.serviceArea}</Label>
          <h1>
            From our kitchen <em>to your table.</em>
          </h1>
          <p>
            A wedding meal might start with a recipe your family talks about all year. A business
            lunch often starts with the time everyone has to be back in the room. Our work begins
            with those details.
          </p>
          <Link to="#about">How we host</Link>
        </div>
        <div className="cameo">
          <Art name="story1" priority alt="A ladle of tempering spices over a copper pot" />
          <Emblem />
        </div>
      </section>
      <About />
      <section className="section split dietary">
        <Art name="story3" alt="An individual place setting" />
        <div>
          <Label>At the table</Label>
          <h2>
            A place for <em>everyone.</em>
          </h2>
          <p>
            Planning Jain food or dishes without onion and garlic? Give us the number of guests, the
            ingredients to leave out and which meals they’ll attend.
          </p>
          <p>
            For allergies, speak to us about preparation and shared equipment before settling on the
            menu. We can discuss what’s feasible for your venue.
          </p>
          <Link to="/contact">Discuss dietary needs</Link>
        </div>
      </section>
    </>
  );
}
const serviceNotes = [
  [
    'Plan by function',
    'Start with a guest count for each day. Note the ceremony times and the first moment both families will be free to eat. We can then discuss which dishes to repeat and where to introduce something new.',
  ],
  [
    'Work back from the agenda',
    'Share the length of each break, the number of guests leaving the room at once and any building access rules. These details shape the layout and how quickly guests can return to their seats.',
  ],
  [
    'Make room at home',
    'For birthdays, engagements or house parties, tell us which spaces will be in use, where guests can eat and how much preparation space is available. A shorter menu can leave more room to mingle.',
  ],
];
export function Occasions({ booking, full }) {
  const [i, pick] = useState(0);
  const Heading = full ? 'h1' : 'h2';
  const select = () => {
    booking.updateField('eventType', ['Wedding', 'Corporate event', 'House party'][i]);
    booking.go(0, false);
  };
  return (
    <section className="section occasions night" id="services">
      <div className="scene-print">
        {showcaseEvents.map((s, j) => (
          <img
            key={j}
            className={i === j ? 'active' : ''}
            alt=""
            src={s.image}
            loading={full ? 'eager' : 'lazy'}
          />
        ))}
        {full && (
          <Viewport
            type="decor"
            className="service-table"
            settings={{ course: i, angle: i * 0.8, color: ['#ffe6b3', '#9be4de', '#ffe7ea'][i] }}
          />
        )}
        <span>0{i + 1} / 03</span>
      </div>
      <div>
        <Label>Our services</Label>
        <Heading>
          The art of <em>hosting.</em>
        </Heading>
        {showcaseEvents.map((s, j) => (
          <button
            key={s.title}
            className="service-row"
            aria-pressed={i === j}
            onClick={() => pick(j)}
          >
            <small>0{j + 1}</small>
            {s.title}
            <ArrowRight size={20} />
          </button>
        ))}
        <div className="service-copy" key={i}>
          <p>{showcaseEvents[i].text}</p>
          {full && (
            <>
              <h3>{serviceNotes[i][0]}</h3>
              <p>{serviceNotes[i][1]}</p>
            </>
          )}
          <div className="actions">
            <Link to={['/weddings', '/corporate', '/private'][i]} action={select}>
              {['Explore weddings', 'Corporate catering', 'Private celebrations'][i]}
            </Link>
            {!full && <Link to="/services">All services</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
const functions = [
  [
    'Haldi',
    'mood0',
    '#ffbf52',
    'Marigolds & morning light',
    'With hands full of haldi, consider small portions guests can enjoy between photographs. Tell us when the morning rituals begin and when you want lunch ready.',
  ],
  [
    'Mehendi',
    'mood1',
    '#8be6b5',
    'Beneath a green canopy',
    'Hands painted with henna make a seated pause especially welcome. Think about food that’s easy to eat and where relatives will sit while they wait.',
  ],
  [
    'Sangeet',
    'mood2',
    '#f7a3da',
    'Between performances',
    'Plan the first round around rehearsals. Leave a second window for the cousins who spend half the evening backstage.',
  ],
  [
    'Wedding',
    'occasion0',
    '#ffac68',
    'Around the mandap',
    'Let the rituals set the pace. Share the baraat arrival, the pheras and any fasting traditions so we can map service around both families.',
  ],
  [
    'Reception',
    'mood3',
    '#ffe6bd',
    'A final toast',
    'Guests arrive in waves. Decide when the main counters should open and leave room for a last conversation over something sweet.',
  ],
];
function WeddingJourney({ booking }) {
  const Heading = window.location.pathname.startsWith('/weddings') ? 'h1' : 'h2';
  const root = useRef();
  const [i, set] = useState(0);
  const [still] = useState(() => reduced() || window.matchMedia?.('(max-height: 640px)').matches);
  useSceneClock(root, 4, set, !still);
  function move(n) {
    if (still) return set(n);
    const el = root.current;
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        ((el.offsetHeight - el.firstElementChild.offsetHeight) * n) / 4,
    });
  }
  const [name, , color, caption, copy] = functions[i];
  return (
    <div className={'wedding-tour' + (still ? ' manual' : '')} ref={root}>
      <section className="ritual night" style={{ '--light': color }}>
        <div className="ceremony">
          <SceneFrames
            index={i}
            manual={still}
            frames={functions.map(([name, file]) => [file, name + ' styling concept'])}
          />
        </div>
        <div className="marigolds" aria-hidden="true">
          {Array.from({ length: 16 }, (_, n) => (
            <i
              key={n}
              style={{
                left: ((n * 43) % 99) + '%',
                animationDelay: -n * 1.73 + 's',
                animationDuration: 7 + (n % 5) + 's',
              }}
            />
          ))}
        </div>
        <div className="ritual-copy">
          <Label>Wedding catering · 0{i + 1} / 05</Label>
          <div className="scene-caption" key={name}>
            <Heading>{name}</Heading>
            <h3>{caption}</h3>
            <p>{copy}</p>
          </div>
          <Link
            to="/plan"
            action={() => {
              booking.updateField('eventType', 'Wedding');
              booking.addPreference(name);
              booking.go(0, false);
            }}
          >
            Plan your {name}
          </Link>
          <Arrows move={(d) => move(i + d)} what="function" first={!i} last={i === 4} />
        </div>
        <div className="ritual-tabs">
          {functions.map(([title], j) => (
            <button key={title} aria-current={i === j ? 'step' : undefined} onClick={() => move(j)}>
              {title}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
export function Wedding({ booking, full }) {
  if (full) return <WeddingJourney booking={booking} />;
  return (
    <section className="section split nuptial">
      <div>
        <Label>Wedding catering</Label>
        <h2>
          Five moments.
          <br />
          <em>One wedding.</em>
        </h2>
        <p>
          From marigolds in the morning to a late supper after the pheras, every function calls for
          a different rhythm. Walk through five ways to feed your guests across the festivities.
        </p>
        <Link to="/weddings">Enter the celebration</Link>
      </div>
      <div className="cameo">
        <Art name="story0" alt="A wedding guest in a richly embroidered sari" />
        <Art name="mood0" />
      </div>
    </section>
  );
}
export function CounterGuide({ full }) {
  return (
    <section className="section split counter-guide night">
      <Art name="story2" alt="Concept for a curved illuminated serving counter" />
      <div>
        <Label>Live food counters</Label>
        <h2>
          Draw guests <em>closer.</em>
        </h2>
        <p>
          There’s a reason people linger at a live counter. They can watch the finishing touches,
          ask for a little less spice and take the first bite while it’s still hot.
        </p>
        {full && (
          <>
            <h3>Planning the floor</h3>
            <p>
              Tell us about access to power, ventilation and any restrictions on open flames. Share
              a venue plan if you have one, including entrances and guest seating.
            </p>
            <p>
              Point out where guests will pause for photographs or speeches. We can discuss counter
              placement, queues and when to begin serving.
            </p>
          </>
        )}
        <Link to={full ? '/plan' : '/counters'}>
          {full ? 'Enquire about counters' : 'Visit the pavilions'}
        </Link>
      </div>
    </section>
  );
}
const process = [
  [
    'Share the occasion',
    'Start with the date, city, guest count and your overall budget. For a multi-day event, include separate headcounts for each meal, even if they’re estimates.',
  ],
  [
    'Shape the menu',
    'Pick the dishes you’d like to keep, then list any changes. Tell us about Jain meals, allergies, preferred cuisines and dishes that matter to your family.',
  ],
  [
    'Walk through service',
    'Think through the guests’ route from the entrance to the tables. Discuss live preparation, counter space, venue restrictions and service times with our team.',
  ],
  [
    'Confirm the details',
    'Review the agreed dishes, final numbers, timing and quote with us directly. Sending an enquiry starts this conversation. Please wait for confirmation from our team before treating a date as booked.',
  ],
];
export function Process() {
  return (
    <section className="section split process">
      <div>
        <Label>Planning together</Label>
        <h2>
          From first call <em>to first course.</em>
        </h2>
        <Link to="/plan">Start an enquiry</Link>
      </div>
      <div>
        {process.map(([title, copy], i) => (
          <details key={title} name="steps" open={i === 0}>
            <summary>
              <small>0{i + 1}</small>
              {title}
              <Plus size={18} />
            </summary>
            <p>{copy}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function Contact({ settings, wa, phone, full }) {
  const Heading = full ? 'h1' : 'h2';
  return (
    <section className="section split contact night">
      <div>
        <Label>Contact · {settings.serviceArea}</Label>
        <Heading>
          Let’s plan <em>your table.</em>
        </Heading>
        <p>
          Have a date in mind? Send us your city, the occasion and an approximate guest count. We’ll
          check availability and talk through the menu.
        </p>
        <a href={phone}>
          <Phone />
          {settings.businessPhone}
        </a>
        <a href={'mailto:' + settings.businessEmail}>
          <Mail />
          {settings.businessEmail}
        </a>
        <WhatsApp href={wa}>Message on WhatsApp</WhatsApp>
      </div>
      <div className="address">
        <Art name="story3" priority={full} />
        <div>
          <Emblem />
          <h3>{settings.serviceArea}</h3>
          <p>
            For larger gatherings beyond our service area, share your venue and guest count so we
            can check travel arrangements.
          </p>
          <Link to="/plan">Send an enquiry</Link>
        </div>
      </div>
    </section>
  );
}
export function Closing() {
  return (
    <section className="finale night">
      <Art name="hall0" />
      <Art name="hall1" />
      <div>
        <Crest />
        <h2>
          Your Celebration <em>Awaits.</em>
        </h2>
        <Link to="/plan" button>
          Plan Your Event
        </Link>
      </div>
    </section>
  );
}
export function Gathering({ booking, privateParty = false }) {
  const list = privateParty
    ? [
        [
          'An engagement',
          'Check when the families will exchange rings and pose for pictures. A short welcome service can bridge the wait before everyone sits down together.',
          'Engagement',
        ],
        [
          'A birthday',
          'Choose a time for the cake and decide whether children will eat before the adults. Include both groups in the guest estimate.',
          'Birthday',
        ],
        [
          'A house party',
          'Walk the route from the kitchen to the serving area. Leave a clear path for hot dishes, and tell us where guests will set down their plates.',
          'House party',
        ],
      ]
    : [
        [
          'Office lunch',
          'Share the building entry procedure and lift access. Include the time your team can leave their desks and when the room needs to be clear.',
        ],
        [
          'A conference',
          'Give us your session breaks and the expected attendance for each one. Flag any delegates who need a separate meal and the person who can identify them.',
        ],
        [
          'A launch',
          'Let us know when doors open, when the presentation begins and when guests can move around. We can discuss how to keep service clear of the stage.',
        ],
      ];
  const [i, set] = useState(0);
  return (
    <section className={'gather ' + (privateParty ? 'at-home' : 'at-work')}>
      <div className="gather-cover">
        <Art priority name={privateParty ? 'occasion2' : 'occasion1'} />
        <div>
          <Label>{privateParty ? 'Private celebrations' : 'Corporate catering'}</Label>
          <h1>
            {privateParty ? (
              <>
                At home, <em>together.</em>
              </>
            ) : (
              <>
                At the <em>corporate table.</em>
              </>
            )}
          </h1>
        </div>
      </div>
      <div className="section split">
        <div>
          <Label>Choose a gathering</Label>
          {list.map(([title], j) => (
            <button
              key={title}
              aria-pressed={i === j}
              onClick={() => set(j)}
              className="service-row"
            >
              {title}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div key={i}>
          <h3>{list[i][0]}</h3>
          <p>{list[i][1]}</p>
          <Link
            to="/plan"
            action={() => {
              booking.updateField('eventType', list[i][2] || 'Corporate event');
              booking.go(0, false);
            }}
          >
            Plan this event
          </Link>
        </div>
      </div>
    </section>
  );
}
export function Craft() {
  return (
    <section className="craft section">
      <Label>Inside the kitchen</Label>
      <h2>
        Timing the <em>last touch.</em>
      </h2>
      <div>
        {[
          [
            'story1',
            'The tempering',
            'Whole spices bloom quickly in hot ghee or oil. Tell us if your guests prefer a milder finish.',
          ],
          [
            'food4',
            'The crunch',
            'A spoonful of chutney changes the texture of papdi in seconds. Consider a small counter where the last ingredients come together as guests arrive.',
          ],
          [
            'food7',
            'The sweet finish',
            'For an evening with speeches, plan a pause before warm sweets. Share the running order so dessert can follow the last toast.',
          ],
        ].map(([file, title, text]) => (
          <article key={file}>
            <Art name={file} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <Link to="/menu">Explore culinary ideas</Link>
    </section>
  );
}
