# HomeLedger — Your Home’s Digital Passport

**Own smarter. Maintain better.**

## Short pitch

When a technician asks for an invoice, can you find the one for the right appliance? HomeLedger connects a serial number to private proof of purchase, warranty dates and service history. Record today’s bill and schedule the next visit in one step.

## Project submission

My starting point was a household with two similar air conditioners. The technician is standing next to one of them. The invoices are somewhere in email or a photo gallery. Which receipt matches the unit, is it still covered, and how much have we spent keeping it running?

I built HomeLedger as a mobile-first web app. A name is enough to start. Add a room, serial number, invoice or service date as you find it. Search for AC-02 in the demo and the bedroom unit comes into focus. Its invoice shows ₹42,990. Completing a ₹1,200 service visit brings the known cost to ₹44,190 and creates the next reminder. If a price is missing, the app says so. Archiving pauses reminders while keeping the history available.

I used Codex across eight stages, from comparing existing tools and defining acceptance criteria through implementation, testing, review, documentation, release and automation. One important discovery came after deployment. The email service delivered eight digits while the local form expected six. Codex helped trace the mismatch, update browser and server validation, and test both lengths. Supabase still verifies the code.

Privacy matters because an invoice can contain a home address. HomeLedger uses private storage and household-level database policies. In a hosted test, a second household could neither retrieve the first household’s PDF nor delete it. The owner could download the original bytes and remove the file. Scheduled cleanup targets interrupted operations and leaves ready files alone.

The current version supports one owner per household and in-app reminders. The next research question is how quickly real households can find the correct invoice on a phone. The automated tests measure software behavior. Human retrieval times remain unmeasured.

## Submission links

- [Live read-only sample](https://home-ledger-gilt.vercel.app/)
- [60-second MP4 walkthrough](https://github.com/pratyushbehera/home-ledger/releases/download/v1.0.0/HomeLedger-demo.mp4)
- [Source and commit history](https://github.com/pratyushbehera/home-ledger)
- [Runnable v1.0.0 release](https://github.com/pratyushbehera/home-ledger/releases/tag/v1.0.0)
- [Eight-stage Codex evidence](../codex-evidence/README.md)
- [Contributor instructions](../../AGENTS.md) · [Tests](../../tests) · [MIT license](../../LICENSE)

The video uses a separate synthetic signed-in household. The public sample needs no account. For the complete write workflow use the [local setup](../engineering/setup.md).
