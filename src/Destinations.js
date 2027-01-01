import { dishArt, savedDishes } from './Shortlist';
import { displays } from './Journey';
import { useRef, useState } from 'react';
import { ArrowUpRight, Phone, Mail } from 'lucide-react';
import { Label, WhatsApp, Crest, reduced, Arrows } from './ui';
import { showcaseEvents } from './content';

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
    <section className="folio host">
      <Art name="storyboard3" alt="Illustration of chaat served at a wedding" />
      <div>
        <Label>At the counter</Label>
        <h2>
          One plate, <em>two ways.</em>
        </h2>
        <p>
          Extra imli for one guest, no green chutney for the next. At a chaat counter, half the
          pleasure is in asking for it just the way you like it.
        </p>
        <Link to="/counters">Visit the live counters</Link>
      </div>
    </section>
  );
}
export function AboutPage({ settings }) {
  return (
    <>
      <section className="folio memoir">
        <Art priority name="occasion3" alt="Finishing a steaming handi with fresh herbs" />
        <div>
          <Label>Our story · {settings.serviceArea}</Label>
          <h1>
            “A little <em>more?”</em>
          </h1>
          <p>At an Indian table, it’s a way of saying “stay a little longer.”</p>
          <Link to="#about">How we host</Link>
        </div>
      </section>
      <section className="folio notes" id="about">
        <Label>Aggarwal Caterers</Label>
        <h2>
          Who’s coming <em>to dinner?</em>
        </h2>
        <div className="columns">
          <article>
            <h3>Family favourites</h3>
            <p>
              Tell us about the one dish your family looks for at every wedding. We can build a
              vegetarian menu around it, from the first welcome drink to the final sweet.
            </p>
          </article>
          <article>
            <h3>Dietary needs</h3>
            <p>
              For Jain meals or dishes without onion and garlic, share the ingredients to leave out
              and how many guests to plan for. Discuss allergies and shared equipment with us before
              settling on a menu.
            </p>
            <Link to="/contact">Talk to us</Link>
          </article>
          <article>
            <h3>The last to sit down</h3>
            <p>
              The couple often reach the table long after their guests. Tell us when the photographs
              finish so we can plan a hot meal for them, too.
            </p>
          </article>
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
  const Heading = full ? 'h1' : 'h2';
  return (
    <section className="folio atlas" id="services">
      <div className="spreadTitle">
        <div>
          <Label>Our catering services</Label>
          <Heading>
            Choose your <em>occasion.</em>
          </Heading>
        </div>
        {full ? (
          <p>
            From a family dinner to a wedding that fills the weekend, explore how we plan each
            table.
          </p>
        ) : (
          <Link to="/services">All services</Link>
        )}
      </div>
      <div className="panels">
        {showcaseEvents.map(({ title, text, image }, i) => (
          <article key={title}>
            <a
              href={['/weddings', '/corporate', '/private'][i]}
              onClick={() => {
                booking.updateField('eventType', ['Wedding', 'Corporate event', 'House party'][i]);
                booking.go(0, false);
              }}
            >
              <img src={image} loading={full ? 'eager' : 'lazy'} alt="" />
              <small>0{i + 1}</small>
              <ArrowUpRight />
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </a>
            {full && (
              <div>
                <h4>{serviceNotes[i][0]}</h4>
                <p>{serviceNotes[i][1]}</p>
              </div>
            )}
          </article>
        ))}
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
  const [still] = useState(
    () =>
      Heading === 'h2' ||
      reduced() ||
      window.matchMedia?.('(max-height: 700px), (max-width: 740px)').matches,
  );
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
  const [name, , , caption, copy] = functions[i];
  const pairing = [
    [4, 5],
    [1, 0],
    [4, 2],
    [0, 3],
    [1, 5],
  ][i].map((idx) => displays[idx]);
  const saved = savedDishes(booking);
  const complete = pairing.every(([title]) => saved.includes(title));
  return (
    <div id="ceremonies" className={'wedding-tour' + (still ? ' manual' : '')} ref={root}>
      <section className="folio rites">
        <div className="ceremonies">
          <Label>Wedding catering</Label>
          <Heading>
            Five <em>moments.</em>
          </Heading>
          <div>
            {functions.map(([title, file], j) => (
              <button
                key={title}
                aria-current={i === j ? 'step' : undefined}
                onClick={() => move(j)}
              >
                <span aria-hidden="true">0{j + 1}</span>
                <Art name={file} />
                {title}
              </button>
            ))}
          </div>
        </div>
        <div className="ritualStage">
          <div className="ceremony">
            <SceneFrames
              index={i}
              manual={still}
              frames={functions.map(([name, file]) => [file, name + ' styling concept'])}
            />
          </div>
          <div className="ritualText">
            <div key={name}>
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
        </div>
        <div className="pairing">
          <small>Menu idea for {name}</small>
          <div>
            {pairing.map(([title, , id]) => (
              <img key={title} src={dishArt(id)} alt="" loading="lazy" />
            ))}
            <span>{pairing.map(([title]) => title).join(' & ')}</span>
          </div>
          <button
            disabled={complete}
            onClick={() =>
              pairing.forEach(([title]) => booking.addPreference('Ask about ' + title))
            }
          >
            {complete ? '✓ Both dishes saved' : '+ Save pairing'}
          </button>
        </div>
      </section>
    </div>
  );
}
export function Wedding({ booking }) {
  return <WeddingJourney booking={booking} />;
}
export function CounterGuide({ full }) {
  return (
    <section className="folio counterSpread">
      <div>
        <Label>Live food counters</Label>
        <h2>
          Made <em>in front of you.</em>
        </h2>
        <p>
          There’s a reason people linger at a live counter. Guests can watch the finishing touches,
          ask for a little less spice and take the first bite while it’s still hot.
        </p>
        {full && (
          <p>
            Share a venue plan with entrances and seating, plus any restrictions on open flames,
            ventilation and power. We can then discuss queues and when to start serving.
          </p>
        )}
        <Link to={full ? '/plan' : '/counters'}>
          {full ? 'Enquire about counters' : 'Visit the pavilions'}
        </Link>
      </div>
      <Art name="story2" alt="Illustrated live food counter" />
      <Art name="course1" alt="Chaat with yoghurt and chutneys" />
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
    <section className="folio notes">
      <div className="spreadTitle">
        <div>
          <Label>How it works</Label>
          <h2>
            Planning <em>your feast.</em>
          </h2>
        </div>
        <Link to="/plan">Start an enquiry</Link>
      </div>
      <div className="columns">
        {process.map(([title, text], i) => (
          <article key={title}>
            <span>0{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Contact({ settings, wa, phone, full }) {
  const Heading = full ? 'h1' : 'h2';
  return (
    <section className="folio correspondence" style={{ '--hall': 'url(/art/hall0.webp)' }}>
      <div>
        <Emblem />
        <Label>Contact · {settings.serviceArea}</Label>
        <Heading>
          Join us <em>at the table.</em>
        </Heading>
        <p>
          Share your city, occasion and approximate guest count. We’ll check your date and discuss
          menus and travel to your venue.
        </p>
        <div className="reach">
          <a href={phone}>
            <Phone size={19} />
            {settings.businessPhone}
          </a>
          <a href={'mailto:' + settings.businessEmail}>
            <Mail size={19} />
            {settings.businessEmail}
          </a>
          <WhatsApp href={wa}>Message on WhatsApp</WhatsApp>
        </div>
        <Link to="/plan" button>
          Send an enquiry
        </Link>
      </div>
    </section>
  );
}
export function Closing() {
  return (
    <section className="folio signoff">
      <Crest />
      <h2>
        Let’s set <em>the table.</em>
      </h2>
      <Link to="/plan" button>
        Plan Your Event
      </Link>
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
    <section className="folio salonPage">
      <div>
        <Art
          key={i}
          priority
          name={
            (privateParty ? ['occasion2', 'course5', 'story3'] : ['occasion1', 'hall0', 'hall1'])[i]
          }
        />
        <small>0{i + 1} / 03 · Styling concept</small>
      </div>
      <article>
        <Label>{privateParty ? 'Private celebrations' : 'Corporate catering'}</Label>
        <h1>
          {privateParty ? (
            <>
              At home, <em>together.</em>
            </>
          ) : (
            <>
              The corporate <em>table.</em>
            </>
          )}
        </h1>
        {list.map(([title, description], j) => (
          <div key={title}>
            <button aria-expanded={i === j} onClick={() => set(j)}>
              {title}
              <span aria-hidden="true">{i === j ? '−' : '+'}</span>
            </button>
            {i === j && <p>{description}</p>}
          </div>
        ))}
        <Link
          button
          to="/plan"
          action={() => {
            booking.updateField('eventType', list[i][2] || 'Corporate event');
            booking.go(0, false);
          }}
        >
          Plan this event
        </Link>
      </article>
    </section>
  );
}
