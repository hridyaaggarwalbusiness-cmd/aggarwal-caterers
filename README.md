# Aggarwal Caterers

The React app serves the public site at `/` and the Firebase Auth console at `/admin`. Firebase Hosting rewrites both routes to `index.html`.

## Run and verify

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm start
```

The development server connects to the configured Firebase project. Enquiries, reviews and authenticated admin edits write live data. The tests below use mocks and a local emulator.

```sh
CI=true npm test -- --watchAll=false --runInBand
npm run build
```

To test the Firestore rules, run a Firestore emulator with the demo project ID `demo-aggarwal`, host `127.0.0.1`, port `8787` and the repository's `firestore.rules`. Run `node scripts/test-firestore.cjs` from the repository root. The script checks valid submissions, malformed payloads and denied guest reads, updates and deletions.

## Managing content

- The Main App tab manages contact details, booking status, announcements and service area. The public site uses `src/content.js` for fallback content while the listeners connect.
- Publish packages in Menus. The public book, searchable dish list and enquiry form use the same documents. Without packages the book shows service types and an option to request menus directly.
- Add direct image URLs in Gallery. Broken links are omitted. The WebP illustrations in `public/art` are generated concepts for the brand, food story and serving vessels. They do not document client events or establish dish availability.
- Reviews are displayed when their status is Approved. The existing rating-based moderation flow remains in `src/firebase.js`.
- The opening runs once per browser session. Use a new session without a URL fragment to replay it. Visitors using reduced motion or without WebGL can step through the feast using chapter buttons.

## Release

Review the deployed Firebase rules against `firestore.rules` before publishing. Hosting and rules deploy separately. The guest form needs permission to create a validated enquiry. The UI confirms receipt only after Firestore acknowledges it. Existing staff access assumes authenticated accounts are provisioned for staff only.

## Exploring the public site

The homepage links to `/about`, `/services`, `/corporate`, `/private`, `/weddings`, `/menu`, `/counters`, `/gallery`, `/plan` and `/contact`. These routes share a single set of Firestore subscriptions and a draft enquiry. Firebase Hosting serves the app for direct visits and refreshes.

- The opening runs once per browser session. Any key, a scroll or Skip intro dismisses it. Play Journey runs the food journey automatically and stops on user input. Arrows and the chapter timeline work independently of scrolling.
- The menu uses the published package order, course headings and dish names. When a dish record includes a description or dietary tags, the catalogue displays those too. No fallback pricing is applied. A concept added to a plan becomes a request to discuss a dish.
- Atmosphere, meal and counter preferences travel in the existing requirements field. WhatsApp opens a draft. The site never treats an enquiry as an event confirmation.
- The opening table is a responsive illustration with three interactive dish markers. The kitchen, wedding, table and service scenes use generated stills with scroll-driven camera effects. They do not depict verified employees, customers or event bookings. The tasting sequence offers menu ideas independently of published packages.
- The copper handi in `public/art/handi.glb` has a separate lid and handles. Run `blender -b -t 4 -P scripts/handi.py` from the project root to rebuild it and render two studio previews in the system temporary directory. The website assigns its materials in `src/world.js` and `src/feast.js`. The dish, anise and coriander meshes in `public/art/cuisine.glb` use separate WebP maps. The food meshes model the visible portion in each pot, with contours fitted to the artwork. Use Python with NumPy, SciPy, Pillow and trimesh and run `python scripts/cuisine.py` to regenerate them. The script invokes gltfpack via npm for Meshopt compression.
- `src/Viewport.js` lazily loads Three.js, suspends offscreen views, releases distant scenes and adapts the rendering resolution. `src/Film.js` shares its scroll clock with the opening tour. Check reduced motion and disabled WebGL separately when changing the controls.
