# Customer Orders

Status: Implemented

## Goal

Replace demo checkout drafts with persisted customer purchase requests that
shop visitors can submit and administrators can review and manage.

## Scope

- Submit an order request from the cart checkout form.
- Store customer contact and delivery selections in PostgreSQL.
- Store order totals, discounts and an immutable snapshot of purchased items.
- Show real orders in the protected admin orders section.
- Change the status of a submitted order.
- Clear the browser cart after a successful order submission.
- Keep payment and delivery-provider integration out of this feature.

## Out of scope

- Real card or cash payment processing.
- Integration with Nova Poshta or another delivery provider.
- Public order tracking or customer accounts.
- Email or SMS notifications.
- Inventory reservation or stock deduction.
- Refunds and partial cancellations.
- Automated invoicing or accounting exports.
- Automatic status transitions based on external events.

## User scenarios

1. A customer fills in the checkout form and submits a valid cart.
2. A customer submits an invalid or outdated cart and receives a clear error.
3. A successful submission creates an order and clears the cart.
4. An unauthenticated visitor cannot access administrative order APIs.
5. An administrator sees submitted orders with customer and item details.
6. An administrator changes an order status and sees the updated result.
7. A duplicate checkout submission cannot create the same order twice.

## Functional requirements

- Checkout submits the server-side product IDs and quantities, not computed
  totals controlled by the browser.
- The server resolves current product prices and category-free item snapshots.
- The server applies delivery cost and known promotion codes according to store
  rules.
- Store each submitted order in PostgreSQL as an atomic transaction.
- Store customer name, phone, email, city, delivery method and optional branch
  or comment.
- Store subtotal, discount, delivery cost and total.
- Store order items as immutable name-and-price snapshots.
- Assign a new human-readable order number.
- Create every order with status `Нове`.
- Restrict admin order reads and status updates to authenticated administrators.
- Replace demo order records in the admin UI with persisted orders.
- Use an idempotency key to prevent duplicate checkout submissions.
- Return the submitted order number and total after a successful request.

## Data and API changes

Replace the current demo `Order` model with persisted customer order models:

`CustomerOrder`

- `id`: database primary key.
- `number`: unique human-readable order number.
- `customerName`
- `phone`
- `email`
- `city`
- `deliveryMethod`
- `branch`: optional.
- `comment`: optional.
- `subtotal`
- `discount`
- `shipping`
- `total`
- `status`
- `items`
- `createdAt`
- `updatedAt`

`CustomerOrderItem`

- `id`
- `orderId`
- `productId`
- `name`
- `price`
- `quantity`

Add public Route Handler:

- `POST /api/orders`

Add protected Route Handlers:

- `GET /api/admin/orders`
- `GET /api/admin/orders/[id]`
- `PATCH /api/admin/orders/[id]/status`

Extend the database contracts and repository for order creation and retrieval.
Keep the public `GET /api/store` snapshot unchanged.

## UI behavior

- Replace the existing browser-local checkout draft with a server submission.
- Remove demo-only explanations that claim the order was not sent.
- Show a success state with the real order number and total.
- Clear the cart only after the server confirms successful creation.
- Preserve the current checkout form fields and delivery/promotion UI.
- Replace demo admin order rows and revenue calculations with persisted orders.
- Show customer contact, delivery, item and amount details in admin order view.
- Allow an authenticated administrator to change order status.
- Preserve the existing loading, database error and action feedback states.

## Edge cases and errors

- A missing or empty cart payload returns `400`.
- Invalid customer fields or delivery values return `400`.
- Unknown product IDs or quantities outside `1..99` return `400`.
- Unknown promotion codes do not fail checkout; the submitted discount is zero.
- A database failure returns `500` and does not clear the cart.
- An unauthenticated admin order request returns `401`.
- An unknown admin order ID returns `404`.
- Invalid order status transitions return `400`.
- A repeated idempotency key returns the original created order.

## Acceptance criteria

- [x] Checkout submits an order to PostgreSQL.
- [x] Server-calculated totals do not trust browser totals.
- [x] Successful checkout clears the browser cart.
- [x] Failed checkout leaves the browser cart unchanged.
- [x] Orders store customer, delivery and item snapshots.
- [x] The admin order list contains persisted submissions instead of demo orders.
- [x] An authenticated administrator can open order details.
- [x] An authenticated administrator can change an order status.
- [x] Unauthenticated admin order APIs return `401`.
- [x] Public order creation does not expose admin authentication requirements.
- [x] Repeated checkout submissions are idempotent.

## Test plan

- [x] Unit tests for order number generation, totals and promotion validation.
- [x] Unit/API tests for checkout payload validation and idempotency.
- [x] Repository tests for atomic order and item creation.
- [x] API tests for admin order listing and status updates.
- [x] Component/Storybook tests for checkout success/error states and order details.
- [x] Manual checkout, cart clearing and admin status-change checks.

## Validation

```bash
npm run db:generate
npm run lint
npm run typecheck
npm run test:unit
npm run test:storybook
npm run build
npm run db:deploy
```

## Open questions

- Resolved: the first version creates purchase requests without payment or
  delivery-provider integration.
- Resolved: browser prices and totals are not trusted for order creation.
- Status values and the admin workflow will use the existing Ukrainian statuses:
  `Нове`, `В обробці`, `Відправлено`, `Виконано`.
