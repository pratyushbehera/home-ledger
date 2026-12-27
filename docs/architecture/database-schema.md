# Logical schema · proposal
UUID primary key id and created_at timestamp with timezone on each table. Mutable rows have updated_at. Each child includes home_id referencing homes and unique (home_id,id). Composite references bind child and parent to the same home. Use dates for user calendar events and timestamps for audit order.

| Relation | Important columns and constraints |
|---|---|
| homes | owner_id unique references auth.users, name, currency, locale, timezone. One owner per home and one home per owner. |
| rooms | name, unique normalized name per home |
| assets | nullable room_id, name, category, brand, model, serial, purchased_on, price_minor bigint, retailer, condition, notes, status active/repair/archived. Room deletion clears only room_id. |
| warranties | asset_id, kind standard/extended, provider, starts_on nullable, ends_on required. Unique per asset and kind. Start ≤ end. |
| tasks | asset_id, title, due_on, state open/done/cancelled, predecessor_id unique nullable for follow-up |
| services | asset_id, task_id nullable unique, request_id unique per home, kind repair/maintenance, performed_on, cost_minor nullable, provider, notes |
| documents | asset_id, optional service_id, kind, object_key unique, detected_type, byte_count, state pending/ready/deleting, request_id unique per home |
| lifecycle | asset_id, previous_status, next_status, reason, effective_on, optional sale_minor. Append on transition in same transaction. |

Money nonnegative integer minor units within safe conversion limits. Reject out-of-range inputs before conversion. Restrict currency changes in database after first amount. Enforce matching asset as well as home on task, predecessor and service references via composite keys. Index home and status, home and room, home and due date for open tasks, home and coverage end, and each parent key. Start with scoped text filtering. Measure before adding trigram indexes.

**Complete service** — authenticate, resolve existing request ID or lock open task and check active ownership, insert service, close task, optionally insert successor, then commit. Concurrent second completion with different request returns conflict. Same request and payload returns original result. Reject reused IDs with changed payload. Correct cost by updating the existing service.

**Purge** — freeze writes to deleting scope, remove objects before metadata, retry failed deletions, then cascade dependent database rows. Never cascade auth deletion ahead of storage cleanup. Keep archive reversible.

## B3 implementation
The [inventory migration](../../supabase/migrations/20261215000300_inventory.sql) extends existing assets under the B2 owner policies. An amount is an integer from 0 to 99,999,999,999,999 minor units. A missing amount has null price_minor and price_currency. Price writes check the submitted currency against a locked home row to reject stale forms. The first recorded price permanently sets homes.currency_locked, even if the price is later removed. Supported currencies are INR, USD, GBP and EUR. Future service and sale amounts must also acquire this lock. Purchase dates use the home timezone. Lifecycle status was added in B4.

## B4 lifecycle
[Passport migration](../../supabase/migrations/20261215000400_passports.sql) defaults existing assets to active at version zero. Authenticated users can read their own household history through RLS. Clients have no direct write privileges on history or asset status. The transition_asset function checks the verified owner, locks the asset row and checks its version. It records one new event and advances the asset in the same transaction. Replayed versions fail. Active and repair may switch or archive. Archived may only return to active. Closure requires a reason and a household calendar date. Purchase and creation are derived entries, while status changes remain append-only for users. A corrected purchase date cannot follow the first transition.

## B5 vault
The [vault migration](../../supabase/migrations/20261216000100_vault.sql) binds documents to the asset and home together. The private object key is home UUID / asset UUID / document UUID. A server-only reservation locks the asset and counts all five slots including unfinished writes. A home-scoped request UUID, content digest and document kind identify retries. Only ready metadata is readable. Deletion hides a row before removing the object and then deletes the row. Parent deletion requires prior document cleanup.

## B6 warranty coverage
The [warranty migration](../../supabase/migrations/20261216000200_warranties.sql) enforces one record per home, asset and coverage type. The composite foreign key enforces asset ownership within the home. RLS limits reads and mutations to owners and grants limit updates to provider details and calendar dates. An end date is mandatory. Coverage status is computed from the household date on render. The home page reads only the asset ID, type and dates for reminders.

## B7 service transactions
The [service migration](../../supabase/migrations/20261216000300_service.sql) adds tasks and services. RLS allows only owner reads. Authenticated writes go through schedule_task and record_service, with owner checks and row locks. Cancelled and completed tasks stay out of reminders. One completion may create one next task using the same title. A request hash detects changed payloads on retry. A unique task reference prevents a second charge for that completion even with a different request key. Editing targets the original service ID and does not create or modify follow-up tasks.

Services reference a ready document from the same asset through receipt_id. Deleting the file clears only the link. The first known service cost locks the currency. Purchase dates cannot move beyond an existing visit. Aggregate integer minor units before formatting to retain fractional precision.

## B9 deletion
The [purge migration](../../supabase/migrations/20261227000100_purge.sql) adds server-controlled purging flags and service-role-only begin and finish operations. Lock the home and affected assets, reject recent pending uploads, then freeze changes. The [delete policies](../../supabase/migrations/20261227000200_freeze_deletes.sql) protect room and warranty deletion during cleanup. Keep the frozen parent until identity removal succeeds. See [operations](../engineering/hosting.md).
