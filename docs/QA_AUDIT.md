# SHARESPACE frontend QA audit

## Existing functionality

Role-aware React SPA with a localStorage mock API. Students discover and request resources; owners list and decide; managers verify training and incidents; admins inspect users, policies and analytics. QR handover, condition reports and audit events are simulated in-browser.

## Defects found and fixed

| Issue | Cause | Fix |
|---|---|---|
| Duplicate check-in succeeded | `active` was treated as a valid check-in state | Reject when already checked in |
| Student return completed the loan | `checkOut` always set `completed` | Borrower → `return_pending`; owner/manager → `completed` |
| Waitlisted requests blocked slots | Availability treated all non-terminal statuses as occupying | Only pending/approved/active/overdue/return_pending occupy |
| Owner could approve without training | No eligibility guard on decide | Approve requires `eligibilityOk` |
| Any actor could decide any booking | No owner/role check | Owner, manager or admin only |
| Empty QR scan used Maya’s camera | Scanner defaulted to `SS-20418-19` | Reference required |
| Corrupt localStorage could crash | Parsed JSON trusted blindly | Validate shape; reseed |
| Corrupt session JSON | `JSON.parse` uncaught | Clear session and 401 |
| Overdue never computed at runtime | Status only seeded | `applyOverdue` on read/handover |
| Waitlist never promoted | No hook on cancel/reject/complete | Promote next waiter to pending |
| No automated tests | Greenfield | Vitest + RTL + Playwright |

## Remaining limitations

- localStorage is not security. Roles can be edited in DevTools.
- `VITE_API_URL` does not switch `api` off the mock yet.
- Admin categories/policies are read-only in the UI.
- Manager restricted-access page is observational; training verification is the write path.
- Booking URLs are visible to any authenticated role who knows the id.
- Passwords sit in the mock store in plaintext.

## Supabase readiness

Keep page components talking to `src/services/api.ts`. Replace `mockApi` method-for-method:

| Function | Suggested table / RPC |
|---|---|
| login/register/me | `auth.users` + `profiles` |
| list/get/create/update resources | `resources` (RLS: owners mutate own rows) |
| createBooking / conflicts | RPC `create_booking` with exclusion constraint on tstzrange |
| decideBooking | RPC; owner or manager only |
| checkIn / checkOut | RPC; transition table in `booking_events` |
| condition reports / incidents | `condition_reports`, `incidents` |
| audit | append-only `audit_events` |

Needed tables: `profiles`, `resources`, `bookings`, `waitlist_entries`, `condition_reports`, `incidents`, `audit_events`, `training_records`, `notifications`, `categories`, `policies`.

RLS sketch: students insert own bookings; owners update bookings for `owner_id = auth.uid()`; managers update `restricted` resources and training; admins full read.

Do not map the UI to Supabase until those RPCs enforce the same transitions as `bookingRules.ts`.
