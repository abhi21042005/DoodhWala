# Database schema overview

Prisma schema: `prisma/schema.prisma`. The application uses PostgreSQL, with Neon as the production host. The baseline migration is in `prisma/migrations/`. `prisma/dev.db` is an SQLite source snapshot; verify its authority and back it up before any transfer. The migration creates the PostgreSQL schema but does not copy or delete records.

| Model | Purpose and relationships |
|---|---|
| `User` | Customer/admin/partner identity, password hash, role, profile and wallet balance. One user can have subscriptions, wallet rows, service requests, notifications and assigned delivery stops. |
| `MilkProduct` | Milk variety and price catalog; referenced by subscriptions. |
| `Subscription` | User’s active/paused plan and product; has weekly plan days, pauses and delivery history. |
| `PlanDay` | A weekday and planned litres belonging to one subscription. |
| `Pause` | Date range for a subscription pause. |
| `Delivery` | Dated planned/actual delivery; relates to subscription, optional milk batch, and optional one-to-one partner assignment. `billedAt` supports idempotent billing. |
| `WalletTransaction` | Credit/debit ledger entry owned by a user. |
| `WaterOption`, `WaterOrder` | Admin-managed water sizes/prices and customer bookings. |
| `DairyProductOption`, `DairyProductOrder` | Catalog options for separate ghee/paneer orders and customer order rows. |
| `MilkBatch` | Operator-entered batch, source, variety, collection/packaging times and optional recorded quality fields. |
| `DeliveryAssignment` | Links one delivery to its driver and stores assigned/completed/failure status. |
| `Notification` | Per-user in-app notice and read state. |
| `SupportTicket` | Customer support issue and administrative status. |
| `BottleReturn` | Reusable bottle return request and status. |
| `ServiceArea` | Active PIN-code coverage list. |
| `VivaDemoRecord` | Isolated educational CRUD table; never stores customer or wallet data. |

## Keys, relations and constraints

- Models use a `cuid()` primary key unless an existing unique natural key is appropriate.
- User phone and email are unique. A subscription references a user and milk product. A plan day and pause reference their subscription.
- Delivery is unique by subscription and date, preventing duplicate daily rows. `DeliveryAssignment.deliveryId` is unique, so one delivery has at most one current partner assignment.
- Wallet transactions reference their owning user. `VivaDemoRecord` is fully separate from customer models.
- Indexes support common date/status and user lookups. See the Prisma schema for exact index definitions.

## Wallet and transaction behavior

Route preparation checks current balance and creates a `SCHEDULED` delivery; it does not debit. `completeDelivery` claims the completion once and writes the wallet debit/ledger row and notification in a Prisma transaction. A repeated completion sees `billedAt` and cannot debit again. Failed deliveries are not charged. A low-balance stop is marked missed during preparation.

The current schema stores rupee values in PostgreSQL `Float`. This preserves the existing data model but has decimal precision risk. A future move to integer paise or Decimal needs a planned conversion and reconciliation of existing balances and ledger rows. No such conversion is attempted here.

## Safe migration and data transfer

1. Use a separate development database and configure pooled `DATABASE_URL` plus direct `DIRECT_URL`.
2. Apply committed migrations with `npx prisma migrate deploy`; do not use `db push` or `migrate reset` on production.
3. Back up the authoritative SQLite file and review the copy scope before using `scripts/migrate-sqlite-to-postgres.cjs`.
4. Run the script with `--dry-run` first. Its `--execute` mode inserts missing rows only and checks counts, checksums and foreign keys; it never overwrites or deletes target rows.
5. Keep the SQLite source backup until production reads and persistence have been verified. Never run demo seed data against production.
