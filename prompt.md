# Build Rentpadi: a property rental web app (frontend only)

You are the sole engineer on this project. Build the complete Rentpadi frontend, from empty folder to deployable app, following this brief.

**This stage is frontend only. Do not integrate any backend, API, database, hosted auth or third-party service, and do not install a client for one. All data comes from local mock services.** A backend will be added later, so keep the data layer easy to swap.

Work through the phases in section 11 in order. At the end of each phase, run the checks listed there, fix what fails, and give me a short summary before you continue.

If something is unclear, choose the simplest option that fits this brief, note it in `DECISIONS.md`, and keep going. Stop and ask only for a decision that cannot be undone. Nothing in this stage needs a key or an account.

## 1. The product

Rentpadi helps people in Nigeria find verified homes to rent, shortlet or buy, and talk directly to the agent or landlord.

- **Visitor:** sees the landing page, browses and searches listings, opens property details. No account needed.
- **Renter (signed in):** saves homes, messages agents, requests inspections, manages a profile.
- **Agent or landlord:** does everything a renter can, plus creates and manages listings and handles inspection requests.
- **Admin:** reviews listings and marks them verified, and approves agents.

Out of scope for now: any backend or API, real accounts, real messaging between devices, payments, native mobile apps, voice notes, maps, dark mode, Face ID.

## 2. Stack

Use current stable versions and check the official docs for setup, not memory.

- Vite + React + TypeScript (`strict: true`). Plain React single-page app. **Do not use Next.js or any server-rendering framework.**
- Tailwind CSS v4 with tokens defined in `@theme`
- React Router for routing, with each page lazy-loaded
- shadcn/ui for accessible primitives (dialog, sheet, select, dropdown, tabs, toast), restyled with the tokens below
- TanStack Query for all data, calling the mock services
- React Hook Form + Zod for every form
- lucide-react for icons
- Vitest + React Testing Library, and Playwright for the main flows
- ESLint and Prettier

Do not add a global state library. Filters live in the URL, app data in TanStack Query, and the mock session in a small context.

The app must run with `npm install && npm run dev`, with no environment variables and no network calls of its own.

### Mock data layer

- Put all data access behind typed async interfaces in `src/services` (auth, properties, saved, messages, inspections, profile, agent, admin). Components never import mock data directly.
- Write one mock implementation of each, with a short simulated delay so loading states are visible, and a development-only way to trigger errors so error states can be tested.
- Keep changes in `localStorage` so saved homes, messages, listings and profile edits survive a refresh. Wrap reads and writes in try/catch, version the stored data, and add a "Reset demo data" button to the demo panel.
- Store uploaded photos in IndexedDB, not `localStorage`, which is too small.
- Choose the implementation in one file (`src/services/index.ts`), so a real API can replace the mock later without changing any screen.

## 3. Design source

Figma: https://www.figma.com/design/a0noQw5SIBjh84l4hUJeVm/Rentpadi-Real-estate

You may not be able to open the link, so I have also put **screenshots of the Figma design in the workspace**. Before writing any code, find every image in the workspace that is not one of `IMG1` to `IMG15`, open each one, and list which screen it shows.

How to use the screenshots:

- They show the intended look. Match their layout, spacing, colours and overall feel closely.
- Where a screenshot and this brief disagree, the screenshot wins on layout and visual style. This brief wins on behaviour, exact colour values, wording, and the fixes listed under "Improve these parts of the design".
- Where there is no screenshot (desktop app pages, agent and admin areas), design the screen in the same style.
- They are reference only. Never import them into the app or use a crop of one as an asset.
- After building each screen, take your own screenshot at the same width, compare the two side by side, and fix the differences.

What the Figma file contains:

- **Page 1, middle row (navy):** the final mobile app screens, designed at 390 x 844.
- **Page 2, frame "Hero Section" (the tall one, with the white and charcoal house):** the final desktop landing page, 1440 wide.
- **Ignore:** Page 3 (an unrelated app called Rydee), the "Rent beta website" frame, the purple/blue palette on Page 2, and the green or orange screen variants. The green login variants are used only for the extra states described in section 7.

### Tokens

| Token     | Value           | Use                                                           |
| --------- | --------------- | ------------------------------------------------------------- |
| `navy`    | `#022B60`       | Primary buttons, active chip, prices, headings on mobile home |
| `orange`  | `#F7870A`       | Accent, active nav icon, "See All", logo                      |
| `cream`   | `#FCF9F7`       | Mobile home background                                        |
| `surface` | `#F9F9F9`       | Account form background                                       |
| `mist`    | `#DAE1E9`       | Inactive chip                                                 |
| `band`    | about `#EBEEF3` | Stats and "Why choose" bands (estimated by eye)               |
| `ink`     | `#1E293B`       | Headings and main text                                        |
| `border`  | `#E2E8F0`       | Inputs and cards, 1.5px on inputs                             |
| `call`    | `#2B8761`       | Call Agent button                                             |
| `message` | `#1C5899`       | Message button                                                |
| `danger`  | about `#DC2626` | Errors (estimated by eye)                                     |
| `white`   | `#FFFFFF`       | Cards, inputs                                                 |

**Type.** The file mixes Poppins, Inter, Gabarito and others. Standardise on **Poppins** for the interface and **Gabarito** (700, 30/34, -0.5% tracking) for auth page titles. Self-host both with Fontsource.

- Desktop: hero about 72 bold, section titles about 44 medium, card titles 20 semibold, body 16/24
- Mobile: page title 20 bold, card title 15/20 semibold, section title 16 semibold, link 14/20 semibold, body 14/20
- Never go below 12px. Some Figma text is smaller, so increase it.

**Shape.** Inputs: 46px high, 8px radius, 12px x 16px padding. Chips: 32px high, 12px radius. Card photos: 10px radius. Cards: about 12px. Hero: 25px. Onboarding photos: 30px. CTA banner: 40px. Primary mobile buttons: full-width pills, at least 44px high.

### Improve these parts of the design

The designer's reviewer said the text was too cramped, so give it room. Also fix these issues instead of copying them:

1. Property details uses tiny text and 23px buttons. Use readable text and 44px minimum touch targets.
2. The bottom nav highlights Home on every screen. Highlight the current section.
3. Write prices with the naira sign and commas (`₦1,500,000`), never the letter N. Use one `formatNaira` helper. Show `/ year`, `/ month` or `/ night` from the listing data.
4. Fix typos and inconsistent copy: "24/7 elecricity" to "24/7 electricity", "FAQ'S" to "FAQs", "Happy Client" to "Happy clients", "What people Say about us!" to "What people say about us", "Victoria island,Lagos" to "Victoria Island, Lagos".
5. The heart icon sits inside a second outline. Use one clear heart, filled when saved.
6. Small orange text on white has low contrast. Keep `#F7870A` for icons and large accents, and use a darker orange that reaches 4.5:1 for small text. Check the Call Agent button too.
7. The landing page hides "Book a Free Consultation" because navy text sits on a dark photo. Use a white outline and white text.
8. Do not draw the phone status bar (9:41, signal, battery) or home indicator. They are mockup chrome.

## 4. Images

The 15 design images are in the **project root**, named `IMG1` to `IMG15` (check the actual extensions and letter case). The numbers do not tell you what each one shows, so **open and look at every image before using it**. Match it to the descriptions below, then copy it to `src/assets/images` under its new name and compress the copy to WebP at sensible widths. Leave the originals untouched.

The "Likely" column is only a guess based on download order. If the picture and the guess disagree, trust the picture.

| Likely | What it shows                                                      | Rename to           | Where it is used                                               |
| ------ | ------------------------------------------------------------------ | ------------------- | -------------------------------------------------------------- |
| IMG1   | White houses with grey trim and dark gates, seen at an angle       | `property-1`        | 5 bedroom flat, Ikeja                                          |
| IMG2   | Symmetrical cream house with a dark pitched roof                   | `property-2`        | 2 bedroom shortlet, Aguda                                      |
| IMG3   | White modern house behind a low dark fence, wide paved front       | `property-3`        | 3 bedroom flat, Ikeja                                          |
| IMG4   | Grey and white duplex with tall vertical panels and a balcony      | `property-4`        | 4 bedroom duplex, Surulere                                     |
| IMG5   | White and charcoal two-storey house, stone pillar, plants in front | `house-charcoal`    | Hero, onboarding slide 2, property details, first landing card |
| IMG6   | Living room with sofas and a TV                                    | `interior-living`   | Details gallery                                                |
| IMG7   | Bedroom with a large bed, brown tones                              | `interior-bedroom`  | Details gallery                                                |
| IMG8   | Marble bathroom with round mirrors and a bathtub                   | `interior-bathroom` | Details gallery                                                |
| IMG9   | Dining table with chairs and hanging lights                        | `interior-dining`   | Details gallery                                                |
| IMG10  | Rentpadi logo with **white** text                                  | `logo-on-navy`      | Navy backgrounds                                               |
| IMG11  | Rentpadi logo with **navy** text                                   | `logo-on-light`     | White backgrounds                                              |
| IMG12  | Modern stacked house at dusk with lit windows                      | `onboarding-1`      | Onboarding slide 1                                             |
| IMG13  | White and grey house with a brick-style top and dark paving        | `house-grey`        | Onboarding slide 3, chat photo                                 |
| IMG14  | Two tilted phone screens                                           | `app-mockup`        | CTA banner, temporary                                          |
| IMG15  | White and black house with a glass balcony, seen from below        | `house-secure`      | "Secure Your Home" step                                        |

Record the final mapping in `DECISIONS.md`. Trim any empty padding around the logos. The white-text logo may look blank on a white background, so check it on navy. If an image is missing or you cannot identify it, use a neutral placeholder, list it in your summary and carry on.

Use initials on a coloured circle for every avatar. The avatars in the design are photos of real people, so do not use them. `app-mockup` contains one of those photos, so once the real screens work, replace it with screenshots of our own app.

Set width, height and alt text on every image, and lazy-load those below the fold.

## 5. Responsive layout

Build mobile first, then 768, 1024 and 1440.

- **Mobile:** matches the Figma app screens. Bottom nav: Home, Search, Saved, Profile. Messages opens from an icon with an unread badge in the header.
- **Desktop (1024 and up):** no bottom nav. Use a top nav with logo, links, saved, messages and account menu. Content is capped at about 1280px. Listings use a 3 or 4 column grid with filters in a left sidebar. Details use a gallery plus a sticky agent card on the right. Messages use two panes. Do not show a phone-shaped column in the middle of a desktop page.

## 6. Routes

| Route                                                                                      | Access    | Page                        |
| ------------------------------------------------------------------------------------------ | --------- | --------------------------- |
| `/`                                                                                        | Public    | Landing page                |
| `/welcome`                                                                                 | Public    | Onboarding, 3 slides        |
| `/signup`, `/login`, `/forgot-password`, `/reset-password`                                 | Public    | Auth                        |
| `/home`                                                                                    | Public    | App home                    |
| `/properties`                                                                              | Public    | Search results and filters  |
| `/properties/:id`                                                                          | Public    | Property details            |
| `/agents`, `/agents/:id`                                                                   | Public    | Agent directory and profile |
| `/about`, `/contact`, `/faqs`, `/privacy`, `/terms`                                        | Public    | Simple content pages        |
| `/saved`, `/messages`, `/messages/:id`, `/notifications`                                   | Signed in |                             |
| `/inspections`                                                                             | Signed in | My inspection requests      |
| `/profile`, `/profile/edit`, `/profile/security`                                           | Signed in |                             |
| `/agent/listings`, `/agent/listings/new`, `/agent/listings/:id/edit`, `/agent/inspections` | Agent     |                             |
| `/admin`                                                                                   | Admin     | Listing and agent review    |
| `*`                                                                                        | Public    | Not found                   |

Signed-out users who try to save, message or book go to login and return to the same place afterwards. Only accept internal paths as the return address. For `/privacy` and `/terms`, add clearly marked placeholders for me to replace. Do not write legal text.

## 7. Screens

### Landing page (`/`), top to bottom

1. Slim navy contact bar with phone and email. The design has sample details, so read ours from a config file and hide the bar while they are empty.
2. White nav: logo, Home, About us, Properties, Agents, Contact us, then outlined **Login** and navy **Get Started**. Collapses to a menu on mobile.
3. Hero: `house-charcoal` with a navy gradient overlay. Title "Find your Home with Ease". Text "Discover verified properties, trusted agents, and seamless house hunting experiences all in one place." Buttons "Explore Properties" and "Book a Free Consultation" (goes to Contact).
4. Stats band: Happy clients, Properties listed, Trusted agents, Cities covered. The design's figures (10k+, 300+, 120+, 15+) are samples. Read values from config and hide the band until I supply real ones.
5. Featured Properties with "See All": 3 cards with photo, heart, title, area, price and an outlined "View Details" button.
6. "Why Choose Rentpadi?": 3 white cards with a navy icon tile.
   - Verified Listings: "All properties are carefully verified for authenticity and quality."
   - Secure Transactions: "Experience safe and transparent property dealings." Payments are not built yet, so hide this card behind a config flag.
   - Smart Location Search: "Find homes in your preferred area quickly and easily."
7. "Get started in four simple steps!": 2 x 2 grid.
   - Create an Account: "Sign up and create your profile to start exploring verified properties and personalized recommendations."
   - Search Properties: "Browse properties based on location, price, property type, or preferred amenities."
   - Schedule Inspection: "Book physical or virtual property inspections directly through the app with trusted agents."
   - Secure Your Home: "Complete the process safely and move into your dream home with ease."
8. Testimonials. The design still has quotes about an HR product, under the names of invented or famous people. Build the component, but do not ship those quotes or invent new ones. Hide the section until real reviews exist in config.
9. Navy CTA banner: "Start Your Home Search Today", "Join thousands of users finding trusted properties with ease." We have no mobile apps and no verified user count, so replace the store badges with a "Browse homes" button and use "Find trusted properties with ease."
10. Footer: logo, social links (hide any without a URL), Quick Links, Company, and a copyright line with the current year.

### Onboarding (`/welcome`)

Three swipeable slides with a progress indicator, large rounded photo and Skip. Remember completion locally. Never force a visitor through it.

1. "Find Your Next Home Without Stress". "Rentpadi helps you discover verified rental apartments and rooms, faster and easier." Button: Continue
2. "No More Fake Listings". "Every property on Rentpadi is verified to help you avoid scams and wasted time." Button: Get Started
3. "Rent Smarter, Live Better". "Search, filter, and connect directly with trusted agents or landlords in just a few taps." Buttons: Create Account, Login

Slide 2 makes a promise, so only admin-approved listings may appear publicly.

### Auth

- **Create Account:** Name, E-mail, Password, Confirm Password, show/hide password, "Sign up", link to Login. Let people choose "I'm looking for a home" or "I'm an agent or landlord". Choosing agent creates a pending request, not agent access.
- **Login:** E-mail, Password, "Forgot Password?", "Login", link to sign up.
- **Error state:** red field border and an inline message. Use "Incorrect email or password", which does not reveal whether an account exists.
- **Create New Password:** "Please enter and confirm your new password. You will need to login after you reset." At least 8 characters. Button: Reset Password.
- **Login with Google:** leave it out until there is a backend.
- **Mock auth:** seed demo renter, agent and admin accounts, with a small demo panel for switching between them. Show a clear "Demo version" note on the auth pages asking people not to use a real password. Never store a typed password: new sign-ups keep only name, email and role. The demo renter accepts one documented demo password, so the login error state can be tested. Reset Password shows the full flow but sends no email, and says so.

### Home (`/home`)

Avatar, "Hello, {first name}" and "Welcome Back" (or "Find your next home" when signed out), notification bell, search field "Search your home", filter button. Chips: All, Rent, Shortlets, For Sale, House. Then "Featured Properties" and "Recommendations for you", each with "See All" and a 2-column card grid on mobile. For recommendations, use simple rules: same area, type or price range as saved and recently viewed homes, falling back to newest.

### Search (`/properties`)

Keyword search on title, area and city. Filters: purpose, property type, location, price range, bedrooms, amenities. Sort by newest, price low to high, price high to low. Keep filters in the URL, debounce typing, paginate, and show the result count and removable filter chips. Filters open in a bottom sheet on mobile.

### Property details

Large photo with back, share and save buttons. Thumbnail gallery that opens full screen. Price, title, location, description, then "Key features" as readable icon chips: 24/7 electricity, Fitted kitchen, Water supply, Wardrobes, Balcony, P.O.P ceiling, Swimming pool, Free Wi-Fi, 24/7 security. Agent card with name, role, rating (only when real reviews exist) and View Profile. Actions: **Call Agent** (`tel:`), **Message** (opens or creates a conversation about this property) and **Book inspection** (date, time, physical or virtual, note). Pin the actions above the bottom nav on mobile. Show similar homes below.

### Messages

Conversation list with last message, time and unread count. Thread with a property summary at the top, received bubbles in white, sent bubbles in navy, date separators, sent/read status, quoted replies and photo attachments. Selecting a message shows actions: reply, copy, and delete your own. The agent side can send one short automatic demo reply, clearly labelled. Show a failed-to-send state with retry, and keep the composer above the mobile keyboard.

### Profile

Navy card with avatar, name, username and edit. Rows: My Account, Saved Property, Security, My inspections, Log out. Under More: Help & Support, About App. Agents also see My listings. Leave out Face ID and two-factor for now, since a row that does nothing is worse than no row.

**Edit profile ("Bio-data" in Figma):** first name, last name, Nigerian phone number (+234, validated), gender (optional, with "Prefer not to say"), date of birth (optional). Button: Update Profile.

### Agent area (not in Figma, follow the same visual style)

Listing table or cards with status: draft, pending review, live, rejected, rented. A multi-step listing form: basics, location, price and period, features, photos (upload, reorder, choose cover, remove), preview, submit. Inspection requests can be accepted, declined or given a new time.

### Admin (not in Figma, keep it plain)

Queue of pending listings and agent requests, with approve or reject plus a reason.

Every data view needs loading skeletons, an empty state with a next step, and an error state with retry.

## 8. Data types and sample data

Define these as TypeScript types in `src/types`, and validate stored data with Zod. They are the contract a backend will follow later.

- `User`: id, firstName, lastName, username, email, phone, gender, dateOfBirth, role (`renter`, `agent`, `admin`)
- `AgentProfile`: userId, displayName, title, bio, publicPhone, status (`pending`, `approved`, `rejected`)
- `Property`: id, agentId, title, description, purpose (`rent`, `shortlet`, `sale`), type (`flat`, `house`, `duplex`, `room`), price in whole naira, pricePeriod (`year`, `month`, `night`, null for sale), bedrooms, bathrooms, address, area, city, state, amenities, images, status (`draft`, `pending`, `live`, `rejected`, `rented`), rejectionReason, isFeatured, createdAt
- `PropertyImage`: id, src, alt, position, isCover
- `Conversation`: id, propertyId, renterId, agentId
- `Message`: id, conversationId, senderId, body, image, replyToId, readAt, deletedAt, createdAt
- `Inspection`: id, propertyId, renterId, scheduledAt, mode (`physical`, `virtual`), note, status
- `Notification`: id, userId, type, payload, readAt

Create 12 to 16 realistic Lagos listings from the supplied photos, with made-up agent names and obviously fake phone numbers. Include the design's examples:

- 5 bedroom flat, Ajao Estate, Ikeja, ₦1,500,000
- 2 bedroom shortlet, Peace Estate, Aguda, ₦800,000 per night
- 3 bedroom flat, Greenland Estate, Ikeja, ₦5,000,000
- 4 bedroom duplex, 3 Akinsulire, Surulere, ₦7,500,000
- Luxury 3 bedroom apartment, Victoria Island, Lagos, ₦85,000,000

Also seed a few conversations, inspections, notifications, and listings in every status, so no screen looks empty by default.

## 9. Rules the mock must follow

Make the mock behave like a real service, so the interface is built for real conditions:

- Only `live` listings appear publicly. New listings start as `pending` until the demo admin approves them, and changing key details on a live listing sends it back to `pending`.
- Agents edit only their own listings. Choosing "agent" at sign-up creates a pending request.
- Route guards follow the access column in section 6.
- Check photo type (JPEG, PNG, WebP) and size (5 MB) before accepting an upload.
- Render user text as plain text, never as HTML.

These checks run in the browser, so they are for demonstration and are **not security**. Write `BACKEND_NOTES.md` listing what a real backend must provide: each service method with its inputs and outputs, and the permission rules it must enforce on the server.

## 10. Quality bar

- Accessible to WCAG 2.2 AA: semantic HTML, labelled inputs, visible focus, keyboard support, reduced-motion support
- Lighthouse on a production build: 90 or more for accessibility and best practices, and 85 or more for mobile performance on the landing page
- No `any`, no unused code, no console errors, no dead links or buttons that do nothing
- Reuse components: `PropertyCard`, `PriceTag`, `FilterChip`, `TextField`, `PasswordField`, `Button`, `EmptyState`, `Avatar`
- Set a page title per route. This is a single-page app, so WhatsApp link previews will be generic. Note that in the README as a later improvement.

Suggested structure:

```
src/
  app/          router, providers, layouts
  assets/
  components/   shared UI
  config/       site details, feature flags
  features/     landing, auth, properties, saved, messages,
                inspections, profile, agent, admin
  lib/          formatters, storage, helpers
  mocks/        sample data
  services/     interfaces and mock implementations
  types/
```

## 11. Phases

1. **Foundation:** review the Figma screenshots and IMG1 to IMG15, then scaffold, tokens, fonts, images, shared components, layouts, router, mock data layer. _Check:_ dev server runs, type check, lint and build pass.
2. **Public screens:** landing, onboarding, home, search, details, agents, content pages. _Check:_ screenshots at 390, 768 and 1440 compared with the Figma screenshots and this brief, and no horizontal scrolling.
3. **Signed-in screens:** auth, saved, messages, inspections, profile, agent and admin areas. _Check:_ every route and button works with the keyboard, and changes survive a refresh.
4. **Finish:** tests, accessibility, performance, README, deployment setup for Vercel with a rewrite so refreshing any route works. _Check:_ all tests and a production build pass.

Playwright must cover: search and filter then open a home; sign up, save a home and see it in Saved; message an agent; request an inspection; agent submits a listing, admin approves it, and it appears in search.

## 12. Done means

- I can clone the repo, follow the README and run it with no keys or accounts
- Every route in section 6 works on a phone and on a desktop
- All checks in section 11 pass, and you show me the actual results
- No backend client, API call or secret exists anywhere in the project
- `BACKEND_NOTES.md` is ready for whoever builds the backend
- `DECISIONS.md` lists what you chose and why
- You give me a list of what I still need to supply: contact details, social links, real stats and reviews, legal text, and missing images

Be honest in your summaries. If something is incomplete or untested, say so. Start with phase 1 now.
