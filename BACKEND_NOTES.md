# Notes for the backend

The frontend talks to the interfaces in `src/services/types.ts`. A real backend replaces `src/services/mock/*` and is selected in `src/services/index.ts`. Types and Zod schemas are in `src/types`.

**Everything the mock enforces runs in the browser and is not security.** The server must enforce all rules below.

## Services

All methods are async. "Session" means the authenticated user derived from a server-side session or token, never from a client-supplied id.

### auth
| Method | Input | Output | Rules |
| --- | --- | --- | --- |
| `getSession()` | | `User \| null` | |
| `login(email, password)` | strings | `User` | Generic error `Incorrect email or password` for unknown email or wrong password. Rate-limit. |
| `signup({name, email, password, role})` | `role: renter \| agent` | `User` | Hash passwords. Unique email. Choosing `agent` creates an `AgentProfile` with `status: pending`; the user's role stays `renter` until an admin approves. |
| `logout()` | | void | |
| `requestPasswordReset(email)` | | void | Always succeeds, never reveals whether the email exists. Sends an email with a single-use expiring token. |
| `resetPassword(password)` | | void | Validate token, min 8 chars. Invalidate sessions. |
| `switchDemoAccount`, `resetDemoData` | | | Demo only. Do not implement. |

### properties (public reads)
| Method | Input | Output | Rules |
| --- | --- | --- | --- |
| `list(filters)` | `PropertyFilters` (q, purpose, type, area, minPrice, maxPrice, bedrooms, amenities, sort, page) | `Page<Property>` (page size 9) | Only `status = live`. Keyword matches title, area, city. |
| `get(id)` | | `Property` | Public: `live` or `rented`. Owner agent and admin may see any status. Otherwise 404. |
| `featured()` | | `Property[]` | live and `isFeatured` |
| `recommendations()` | | `Property[]` | live; scored by area/type/purpose/price against the user's saved and recently viewed homes; fallback newest |
| `similar(id)` | | `Property[]` (4) | live |
| `recordView(id)` | | void | Per user (or anonymous device) |
| `areas()` | | `string[]` | Areas of live listings |

### saved
`list()` → live `Property[]` the user saved. `ids()` → `string[]`. `toggle(propertyId)` → `boolean` (now saved). Auth required.

### messages
`conversations()`, `conversation(id)` → `ConversationSummary`; `messages(conversationId)`; `start(propertyId)` → conversation id (reuse an existing renter+property conversation; an agent cannot message their own listing); `send(conversationId, {body, image?, replyToId?})` → `Message`; `remove(messageId)` (soft delete, sender only); `markRead(conversationId)`; `unreadCount()`.
Rules: only the two participants can read or write. Validate attachment type (JPEG/PNG/WebP) and size (5 MB). Treat bodies as plain text (escape on output). The "automatic demo reply" is mock-only. Real-time delivery (WebSocket/SSE) should replace the 3 s polling.

### inspections
`request({propertyId, scheduledAt, mode, note})` (live property, future time, not own listing); `mine()`; `forAgent()` (agent who owns the property); `respond(id, accepted \| declined \| rescheduled, newTime?)` (owning agent only; `rescheduled` needs a future time). Notify the other party on each change.

### profile / notifications
`profile.get()`, `profile.update({firstName,lastName,phone,gender,dateOfBirth})` (own profile only; phone normalised to `+234…`). `notifications.list()`, `markAllRead()`, `unreadCount()` (own only).

### agent
`directory()` (approved agents with live listing count), `profile(userId)` (approved agent + live listings), `myProfile()`, `myListings()`, `myListing(id)`, `saveListing(input, submit)`, `setRented(id, rented)`, `removeListing(id)`.
Rules: role `agent` required for the "my" methods; agents only touch their own listings. New listings start `draft` or `pending` (on submit, requires at least one photo). Editing a `live` listing's title, price, period, purpose, type, address/area/city, bedrooms, bathrooms or photos moves it back to `pending`. Never accept `status`, `agentId` or `isFeatured` from the client.

### admin
`queue()` → pending listings and pending agent requests; `reviewListing(id, approve, reason?)`; `reviewAgent(userId, approve, reason?)`. Admin role only. Rejection requires a reason. Approving an agent changes their role to `agent`. Notify the affected user.

### media
`upload(file)` → reference string; `resolve(ref)` → URL. Replace IndexedDB with object storage; validate type and size server-side, re-encode, and strip metadata.

## Permission summary

| Action | Visitor | Renter | Agent | Admin |
| --- | --- | --- | --- | --- |
| Browse live listings, agents | yes | yes | yes | yes |
| Save, message, request inspection | no | yes | yes (not own listing) | yes |
| Create/edit own listings | no | no | yes | no |
| Respond to inspections on own listings | no | no | yes | no |
| Approve/reject listings and agents | no | no | no | yes |

Also required: CSRF protection, secure cookies, rate limits on login, signup, reset and messaging, audit log of admin decisions, and server-side validation that mirrors the Zod schemas.
