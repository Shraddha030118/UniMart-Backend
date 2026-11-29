# UniMart REST API

Base URL: `http://localhost:5000/api`. JSON request/response bodies. Authenticate with `Authorization: Bearer <token>` except registration, login, health and public product reads. IDs below are MongoDB ObjectIds unless called `orderId`.

## Authentication
| Method | Endpoint | Access | Body |
|---|---|---|---|
| POST | `/auth/register` | Public student signup | `{ "name":"Asha", "email":"asha@example.com", "password":"secret123", "usn":"4XX23CS001", "phone":"9876543210" }` |
| POST | `/auth/login` | Public | `{ "email":"asha@example.com", "password":"secret123" }` |
| GET | `/auth/me` | Student/Admin | — |

The response includes `token` and a safe `user` object. Never send passwords to the browser except over HTTPS in deployment.

## Products
| Method | Endpoint | Access |
|---|---|---|
| GET | `/products` | Public active catalogue; optional `?q=pen` |
| GET | `/products/:productId` | Public |

A product has `name`, `category`, `variants[{label,price}]`, `stock`, `image`, `isActive`.

## Student cart (each authenticated student's cart is stored against their user ID)
| Method | Endpoint | Body / behavior |
|---|---|---|
| GET | `/cart` | View items, item count, subtotal and total |
| POST | `/cart/items` | `{ "productId":"...", "variantIndex":0, "quantity":2 }`; adds to an existing same-variant line or creates one |
| PATCH | `/cart/items/:productId/:variantIndex` | `{ "quantity":3 }`; sets quantity |
| DELETE | `/cart/items/:productId/:variantIndex` | Remove a line |
| DELETE | `/cart` | Clear current student's cart |

The API checks active product/variant and stock on add/update. A request above available stock returns HTTP 409 with `availableStock`. Cart amounts are calculated from the current product variant prices. Cart contents do not reserve stock; stock is atomically checked and deducted at checkout.

## Student orders
| Method | Endpoint | Behavior |
|---|---|---|
| POST | `/orders` | Place order from the logged-in student's cart. Optional `{ "paymentMethod":"Cash on Collection" }` or `Online Payment`. Returns a generated `UM-YYYYMMDD-XXXXXXXX` order ID. |
| GET | `/orders/mine` | Order history, newest first |
| GET | `/orders/mine/:orderId` | Own order detail and status history |
| PATCH | `/orders/mine/:orderId/cancel` | Cancel only while Pending or Confirmed (before Processing); restores stock |

Checkout uses a MongoDB transaction so stock deductions, order creation and cart clearing succeed or fail together. MongoDB Atlas transactions require a replica-set cluster (Atlas clusters support this).

## Admin orders (admin role only)
| Method | Endpoint | Behavior |
|---|---|---|
| GET | `/orders` | All orders FIFO oldest-first; optional `?q=ORDERID_OR_USN`, `?status=Pending`, or `?queue=true` |
| GET | `/orders/:orderId` | Full order details |
| PATCH | `/orders/:orderId/status` | `{ "status":"Confirmed" | "Processing" | "Ready" | "Delivered" }` |

Allowed transitions: `Pending → Confirmed → Processing → Ready → Delivered`. Admin cannot skip a stage. The Processing transition is blocked while any older active Pending/Confirmed/Processing order exists, enforcing FIFO. Cancelled orders are excluded from the active queue. The admin queue endpoint returns `createdAt` timestamps and is sorted ascending.

## Student notifications
| Method | Endpoint | Behavior |
|---|---|---|
| GET | `/notifications` | Current student's latest 50 notifications and unread count |
| PATCH | `/notifications/:notificationId/read` | Mark one notification read |
| PATCH | `/notifications/read-all` | Mark all current student's notifications read |

When admin moves an order to Ready, a persistent `ORDER_READY` notification is created for that order's student. The frontend can poll `GET /notifications` (e.g. when opening the notification panel or every 20–30 seconds while signed in). This is an in-app notification, not SMS/email/push delivery.

## Common error responses
- `400`: invalid input
- `401`: missing/invalid/expired token
- `403`: wrong role
- `404`: missing resource
- `409`: duplicate account, insufficient stock, invalid state transition, or FIFO blocker
- `500`: unexpected server error
