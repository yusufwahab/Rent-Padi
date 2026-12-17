# Decisions

Choices made where the brief was silent or ambiguous.

## Images

The Figma screenshots were provided in the chat (not as files in the workspace), so the six screenshots were reviewed there:

1. Landing / mobile row: splash (navy), onboarding slide 1, mobile home
2. Page 1 early exploration: onboarding, iPhone frame, a lighter home variant
3. Page 1 overview: splash, onboarding 1–3, sign up, login, home, details, profile, settings (Bio-data), messages
4. Page 2/3 variants: green home, "Home real", profile
5. Login states (default, error, create new password)
6. Home variants (the green and orange ones are ignored per the brief)

Photo mapping (checked by opening every file; the "likely" guesses were all correct). Originals are untouched; copies are compressed WebP in `src/assets/images`:

| Original | New name | Shows |
| --- | --- | --- |
| `img1.jpg` | `property-1` | White houses, grey trim, dark gates |
| `img2.jpg` | `property-2` | Symmetrical cream house, dark pitched roof |
| `Img3.jpg` | `property-3` | White modern house behind low fence |
| `img4.jpg` | `property-4` | Grey/white duplex with glass balcony |
| `img5.jpg` | `house-charcoal` | White and charcoal two-storey house |
| `img6.png` | `interior-living` | Living room |
| `img7.png` | `interior-bedroom` | Bedroom |
| `img8.png` | `interior-bathroom` | Marble bathroom |
| `img9.png` | `interior-dining` | Dining table |
| `img10.png` | `logo-on-navy` | White-text logo (trimmed; checked on navy) |
| `img11.png` | `logo-on-light` | Navy-text logo (trimmed) |
| `img12.jpg` | `onboarding-1` | Modern stacked house at dusk |
| `img13.jpg` | `house-grey` | White/grey house, brick top |
| `img14.png` | not used | Phone mockup; contains a real person's photo, so it is replaced by a house photo in the CTA banner |
| `img15.jpg` | `house-secure` | White/black house, glass balcony |

Note the file extensions and case differ from the brief (`Img3.jpg` has a capital I). Listings reuse the available photos, so several homes share the same exterior shot.

## Entry flow

There is no marketing landing page (the design has none). `/` shows the navy splash for ~1.6 s, then goes to onboarding on the first visit and to Home afterwards. Desktop keeps the top-nav layout for the same screens.

## Product and behaviour

- **Demo password.** Passwords are never stored. Every demo account and every account created by sign-up accepts the single documented password `demo1234`; that is how the login error state can be tested.
- **Agent sign-up** creates a pending agent request. The user stays a renter until an admin approves; approval changes their role to agent.
- **Rejecting** a listing or agent requires a reason, shown to the agent.
- **Live listing edits.** Changing title, price, period, purpose, type, location, bedrooms, bathrooms or photos sends a live listing back to `pending`. Changing only the description or amenities keeps it live.
- **Rented** listings are hidden from search and home but their detail page still opens (labelled), so saved links do not break.
- **Home chips** filter the two lists on the page. "House" matches houses and duplexes.
- **Recommendations** score live homes by same area (+2), type, purpose and price range (±50%) against saved and recently viewed homes, falling back to newest.
- **Auto reply.** The first message a renter sends in a conversation triggers one labelled "Automatic demo reply" after ~2.5 seconds. Threads poll every 3 seconds, which stands in for real-time delivery.
- **Failed send.** In development, the demo panel's "make every request fail" switch lets you see the failed-to-send state with Retry/Discard.
- **Notifications** page and bell are included (route listed in the brief) with the unread dot/badge.
- **Profile rows.** My Account, Saved Property, Security (change password, demo), My inspections, Log out. Face ID and two-factor are left out as requested.
- **Phone numbers** accept `0803…`, `234803…` or `+234803…` and are stored as `+234…`.

## Stack

- shadcn/ui is a copy-paste pattern rather than a package. Dialog/sheet and dropdown menu are built on Radix primitives (the same ones shadcn uses) and styled with the tokens. Select is a styled native `<select>` (best mobile behaviour and accessibility), toasts are a small `aria-live` region, and tabs were not needed anywhere.
- Tailwind v4 tokens are in `@theme` in `src/index.css`.
- Fonts: Poppins (400/500/600/700) and Gabarito 700, self-hosted via Fontsource, Latin subset only.
- Every page is lazy-loaded. The demo panel is lazy-loaded too.
- Vendor code is split into `react`, `router` and `query` chunks for caching.

## Design fixes applied (from the brief)

Naira prices through one `formatNaira`; `/ year` `/ month` `/ night` from data; typos fixed; single clear heart; darker orange (`#B45309`) for small text; Call Agent button uses `#236F4D` so white text reaches 4.5:1 (the brief's `#2B8761` only reaches about 4.4:1); "Book a Free Consultation" is a white outline button; no mock status bar or home indicator; 44px minimum touch targets; text never below 12px; bottom nav highlights the current section (Home, Search, Saved, Profile) instead of always Home.

## Performance

Lighthouse (production build, headless Chrome) gave 100 accessibility and 100 best practices. Performance could not be measured reliably: on the development machine an empty HTML page scored 63 with 5 s of total blocking time, so the environment dominates the score. The app ships about 170 kB gzipped of JavaScript on first load, lazy-loaded routes, WebP images, `loading="lazy"` below the fold and Latin-only fonts. Re-measure on the deployed site (Vercel serves compressed assets).

## Out of scope / not built

Backend, real messaging, payments, native apps, voice notes, maps, dark mode, Face ID, Login with Google.
