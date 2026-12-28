# HomeLedger owner guide

## Set up your home
After [local setup](../engineering/setup.md), open [Sign in](http://localhost:3000/login). Use a new synthetic address and enter the latest six-digit code from [local Mailpit](http://127.0.0.1:54324). Codes expire after ten minutes. Wait 60 seconds to resend. Confirm the household name, then open **More** to check currency, locale and time zone. Create Bedroom and Study as rooms before adding two similar appliances. Each account owns one home.

## During a service call
1. Choose **Find item** and type the last few characters of the serial. Check the room and model before opening the passport.
2. Copy the serial, check both coverage records and open the invoice. Share only the details the technician needs. A recorded end date alone cannot establish claim eligibility.
3. After the visit, complete the existing task or log an unscheduled repair once. Check the cost and next date, then sign out on shared devices.

## Today
Open the [sample household](http://localhost:3000/) to try the read-only demo dated 15 Dec 2026. Follow the overdue filter task to the air conditioner passport, expand its purchase record, then return to Today. The three appliances have ₹77,040 in known outlay including ₹850 of maintenance on a washer with no purchase price. The demo uses local fixtures and never seeds a private account.

After sign-in, **Quick add** opens the item form and **Find item** focuses inventory search. Today links to overdue work, upcoming tasks and coverage expiring through day 30. Recorded outlay includes known purchases, maintenance and repairs for active and under-repair items. Archiving removes their contribution and restoring brings it back. Recent activity links to the five latest item additions, lifecycle changes and service entries by recording time.

## Finding things
Use **Sign out** in the upper right of the household or passport. On the sign-in screen, **Try the read-only demo** opens the synthetic sample without an account.

- **Home** shows the spending summary, reminder counts and quick actions. Open **Compare items** under Spending breakdown for individual costs and links to each passport.
- **Assets** switches between grid and list. **Files** and **Service** jump to the selected asset. The Home **Documents** shortcut lists all asset vaults, including archived ones.
- **Tasks** shows all open maintenance dates and the next 30 days of warranty expiries. Filter by calendar date or choose an asset to schedule or log service.
- **More** contains rooms and preferences.

## Inventory
Choose **Add** from the bottom bar or desktop sidebar. Only the name is required. Expand **Product and purchase details** for optional fields. Leave an unknown price blank. Zero is a recorded price and locks the currency. Choose your currency in Preferences before entering prices.

Expand an item to edit it or move it. Search by name, room, brand, model or serial and combine room and category filters. Use **Clear filters** to restore the newest-first list.

## Digital asset passport
Select **Open passport** on a signed-in inventory result to see the room, serial, product details, purchase and dated history. Copy the serial during a service call or select the text manually. **Edit item details** fills in missing information.

Choose **Mark under repair** and later **Return to active** to record a repair interval. To close an item, choose **Archive item**, supply a reason and a date, then confirm. The date must fall between the latest status change or purchase and today in your household time zone. Find the item under **Archived** and use **Restore item** on its passport to return it to active inventory. All previous events remain visible.

## Document vault
In a signed-in passport, choose Invoice, Warranty or Photo, select a JPEG, PNG or plain PDF, then **Upload file**. Attach up to five files per item. Each file can be up to 4 MiB on standard Vercel or 5 MiB locally. Images are re-encoded and can be previewed. PDFs are downloaded as attachments. Encrypted or interactive documents may be rejected. Retry a lost connection without changing the selected file. Delete only after confirming permanent removal.

The server uses bundled WebAssembly qpdf and private Supabase Storage. See [setup and upgrade instructions](../engineering/setup.md).

## Warranties
Open a passport and add standard or extended coverage. Each record requires an end date. You can include the provider, support contact, policy number and start date. Add proof separately in the vault. Removing a warranty leaves its files intact.

The signed-in home page lists warranties ending today through 30 days ahead, soonest first, using your household time zone. Select a reminder to open that warranty. Archived items keep their records without reminders. Expired dates remain on the passport. Reminders are in-app and refresh on page load.

## Maintenance and repairs
In a signed-in passport, choose **Schedule maintenance** to give a task a name and due date. Home shows overdue work first, followed by tasks due today or within 30 days. Reminders use household dates and refresh in the app. Open a reminder to reschedule, cancel or complete it. Archiving pauses reminders and restoring preserves the original dates.

Use **Complete task** to record work with an optional next service date. For an unscheduled visit, choose **Log service or repair**. Record the provider, notes and total cost, and link a receipt from the same passport’s document vault. Use **Edit visit** to correct a cost without creating another expense. Removing a receipt keeps the visit history.

Total cost of ownership adds the known purchase price and recorded maintenance and repairs. Leave unknown costs blank. A zero records a free visit and locks the household currency just like any other monetary entry.

## Permanent deletion
Archiving keeps an item recoverable. To erase it instead, open **Assets → Archived**, open its passport, expand **Delete item permanently**, type `DELETE ITEM` and submit. This also removes the files, costs, coverage and service history.

To delete the entire account, sign out and sign in with a fresh email code. Within ten minutes, open **More → Delete account permanently** and type `DELETE ACCOUNT`. This removes the household and sign-in. If interrupted, retry the same confirmation to finish. A pending upload must finish or age out after 24 hours. Deletion cannot be reversed. See [cleanup and hosting](../engineering/hosting.md) for operational limits.

## Troubleshooting

| Symptom | What to check |
|---|---|
| I see a sample home after sign-in | The root always opens the sample. Return to [your local household](http://localhost:3000/home) or sign in again. |
| A saved item is missing | Clear filters, check Archived and look for unassigned items after removing a room. |
| No reminder arrived | Open Tasks and check the household date. Reminders appear in the app only. |
| The vault is busy | Wait a minute after a rate limit. For a rejected file check its size, format and available slots before trying again. |
| I need a clean demo | Reload the public sample or sign out and use a new synthetic address. This preserves the previous household. |
