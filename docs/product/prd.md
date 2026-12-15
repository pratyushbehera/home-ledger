# Product requirements · proposed v1
15 Dec 2026 · Decision requested before development · release 03 Jan 2027

**Promise.** When a technician arrives, find the correct appliance, its serial number, recorded coverage dates and proof of purchase on a phone. After service, record what happened and when to act again. Start with one owner in one home. See [personas](personas.md), [journeys](user-journeys.md) and [market evidence](competitor-research.md).

## Requirements and acceptance
IDs map to the [backlog](../project/backlog.md). All saved changes must survive reload. Every private operation must fail safely for another owner.

| ID | As the household owner I want to… | Acceptance example |
|---|---|---|
| H1 | Start privately and set local preferences | Email code opens one home on first use. Invalid or expired code offers retry. Confirm INR, en-IN, Asia/Kolkata and 15 Dec 2026 display. Sign out clears private views. |
| H2 | Identify similar units by room | Create and rename rooms, move an item, remove a room without deleting items. Unassigned remains searchable. Reject blank and duplicate room names ignoring case and outer spaces. |
| H3 | Save what I know now | Only trimmed name required. Later edit category, room, brand, model, serial, purchase date, amount, retailer, condition and notes. Reject negative prices and future purchases. Search case-insensitively by name, brand, model or serial, filter by room/category and sort by name or newest. Clearing filters restores inventory. |
| H4 | Answer a service call | From results open a passport with room, selectable serial, proof shortcut, recorded warranty, next service, costs and dated history. Missing fields show an add action. Copy failure leaves selectable text. |
| H5 | Keep proof private | Attach multiple invoices, warranty cards or product photos. Preview re-encoded images, download PDFs and remove individual files. Show progress and recover from rejected file or lost connection without duplicating the item. |
| H6 | Know which warranty to check | Record standard and extended cover separately with provider, optional start and required end. Reject reversed dates. Show each status independently. No dates means unknown. |
| H7 | Remember and record work | Add, reschedule or cancel a dated task. Complete once with optional cost, provider, note, receipt and next date. Allow an unscheduled repair. Correct mistakes without double counting. |
| H8 | Decide what needs attention | Today lists overdue first, then due today, next 30 days and expiring coverage. Tap through to relevant record. Show active inventory count, recorded spend, missing prices, recent changes and quick add. |
| H9 | Close an ownership record | Mark under repair and return to active. Archive with reason sold, donated, disposed, lost or other and date. Hide closed items from reminders, retain history, allow restore. Confirm irreversible deletion separately. |

## Calculation contract
- Compare calendar dates in the home timezone. Today through today + 30 inclusive is upcoming. Earlier tasks are overdue. Coverage ends inclusively, so ends today is distinct from expired. A later start means future. Expired coverage remains visible in passport.
- Count active and under-repair items. Sum known purchase amounts separately from completed repairs and maintenance. Example ₹42,990 + ₹1,200 = ₹44,190 recorded outlay. Unknown price with ₹850 service shows ₹850 known spend and missing purchase price. Never infer current worth, subtract resale or treat unknown as zero. Use one currency per home, lock after monetary entries.
- Restoring reactivates open tasks with original dates. Warn before restoring overdue work. Closing an item preserves expenses in history.

## Evidence of usefulness
Proposed targets only. No results yet. In moderated mobile sessions use five participants and synthetic records. Time from signed-in Today until saved first item (4/5 within 60 seconds), then from search start to correct invoice and serial among 20 items including two ACs (4/5 within 20 seconds, zero wrong disclosures). Ask each to complete service and find next date unaided (4/5). Record task times and failure steps without identifiers. If retrieval misses, prioritize result labels and proof visibility over extra features.

For a later opt-in pilot, count owners adding proof or a task within 24h / onboarded owners (goal 60%) and returning in days 7–14 / activated owners with full observation window (goal 30%). Report sample sizes. No analytics SDK required for launch.

## Release bar
All Must stories pass [verification](../engineering/testing.md). No unresolved data exposure, data loss or blocked primary flow. Supply reproducible synthetic demo and setup. No offline writes, automatic claims, financial valuation or external alerts promised.
