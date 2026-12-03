# Database schema overview

Prisma schema: `prisma/schema.prisma`. Local provider: SQLite. Existing user, subscription, wallet and delivery records are retained. New feature tables are additive. Back up `prisma/dev.db` before applying schema changes.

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

The current schema stores rupee values in SQLite `Float`. This preserves the existing data model but has decimal precision risk. A future move to integer paise or Decimal needs a planned conversion and reconciliation of existing balances and ledger rows. No such conversion is attempted here.

## Safe local schema sync

1. Stop the development server before changing Prisma files.
2. Back up `prisma/dev.db`.
3. Run `npx prisma validate`, `npx prisma generate`, then `npx prisma db push` without data-loss flags.
4. Inspect the result and run app checks before restarting.
5. Do not seed an existing database unless you intend to add/reset the seed records. Do not use SQLite file storage for serverless deployment.
