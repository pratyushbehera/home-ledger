# Build with Codex Challenge · HomeLedger

**Own smarter. Maintain better.** A repair visit usually starts with a search for an invoice and ends with a promise to remember the next service. HomeLedger connects both moments through one household record. Start with an item name. Add proof, warranty dates and service costs as they become available.

[Run locally](../engineering/setup.md) · [Owner guide](../product/guide.md) · [Architecture](../architecture/overview.md) · [Codex evidence](../codex-evidence/README.md)

## One-minute video

[Download the captioned MP4](https://github.com/pratyushbehera/home-ledger/releases/download/v1.0.0/HomeLedger-demo.mp4). These mobile viewport captures show a signed-in local production build. The sample invoice and all household records are fictional. The silent video uses one still per six seconds.

| Time | What happens |
|---|---|
| 00–12 | Today shows a service due. Search finds two air conditioners. |
| 12–24 | AC-02 narrows the results to Bedroom AC. Open the matching passport. |
| 24–36 | Read the ₹42,990 invoice and check the nine remaining days of standard coverage. |
| 36–48 | Complete a ₹1,200 visit and verify ₹44,190 in total known costs. |
| 48–60 | Reopen the schedule after reload. The next service is due 2 April. The closing frame links to the public sample. |

## Two-minute walkthrough

Start the app before recording. Use only the synthetic sample. The clock below is a presentation plan.

| Time | Show | Explain |
|---|---|---|
| 0–20 s | Open [Today](http://localhost:3000/) on a phone-sized screen. | Three appliances need different kinds of attention. The bedroom AC filter is overdue. |
| 20–50 s | Open its Passport and expand the sample purchase record. | Match DEMO-COOLING to the room. The AC cost ₹42,990 and a fan repair added ₹1,200. |
| 50–80 s | Return to Today and scroll to spending. | Known spend is ₹77,040. The washer has ₹850 maintenance even though its purchase price is unknown. |
| 80–105 s | Open Items, search for an absent name, then clear search. | Recover the three results without changing household data. |
| 105–120 s | Open Service. | Point out the overdue filter and upcoming drum cleaning. The sample date stays fixed for repeatability. |

## Interactive proof for judges

Use [local sign-in](http://localhost:3000/login) and Mailpit outside the recording. Prepare a disposable home with INR and two rooms. Use a synthetic image labelled “Sample invoice” and keep sign-in codes off screen.

1. Add Bedroom AC and Study AC with serials AC-01 and AC-02. Set the first purchase to ₹42,990. Upload the sample invoice to AC-01.
2. Add standard coverage ending in seven days and schedule filter cleaning for today. Refresh Home to see both reminders.
3. Search for AC-01. Confirm the room, open the proof and complete the task for ₹1,200 with a next date 14 days ahead.
4. Reload. Check ₹44,190 on the first passport and one follow-up in Tasks. Archive the unit to pause reminders, then restore it to see the original date.
5. Sign out. For the isolation and retry evidence see [automated checks](../codex-evidence/05-review.md#verification).

The public sample has no private files or write access. The interactive steps require local Supabase. Use the [release checklist](checklist.md) before submitting a live URL or tagged source.
