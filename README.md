# Freilance — Freelance Marketplace Platform Documentation

A full-stack freelance marketplace platform connecting **Clients** (who post projects, review proposals, fund escrow payments, and rate freelancers) with **Freelancers** (who discover jobs, submit proposals, track project progress, chat in real time, and receive payments).

---

## 1. Tech Stack & Architecture

| Layer | Technology | Hosting / Deployment |
| :--- | :--- | :--- |
| **Frontend** (`Froentend/`) | React 19, TypeScript, TanStack Start / TanStack Router, TanStack Query, Tailwind CSS v4, Radix UI (`shadcn/ui`), Vite 7, Socket.IO Client | Cloudflare Workers (`wrangler.jsonc`) / Vercel (`vercel.json`) / Docker |
| **Backend** (`backend/`) | Node.js, Express 5 (CommonJS), Mongoose 9, JWT (`jsonwebtoken`), `bcryptjs`, Socket.IO 4, Razorpay SDK, `morgan`, `cors`, `dotenv` | Render (via `Jenkinsfile` deploy hook) / Docker |
| **Database** | MongoDB Atlas (`Freelancer_DB`) | MongoDB Atlas |
| **Payments** | Razorpay (INR orders, HMAC-SHA256 signature verification, escrow-style release) | Razorpay Checkout |
| **CI/CD** | Jenkins (`Jenkinsfile`) | Installs deps, builds frontend, deploys to Cloudflare Workers, triggers Render deploy hook |

```mermaid
flowchart LR
    U["User Browser (Client / Freelancer)"] --> FE["Frontend\n(React + TanStack Start)\nCloudflare Workers"]
    FE -- "REST API (JWT Bearer)\nVITE_API_URL" --> BE["Backend\n(Express 5 + Socket.IO)\nRender / Node.js"]
    FE -- "WebSocket\n(Socket.IO Client)" --> BE
    FE -- "Checkout SDK" --> RZP["Razorpay Gateway"]
    BE -- "Mongoose ODM" --> DB[("MongoDB Atlas\nFreelancer_DB")]
    BE -- "Order Creation &\nHMAC Verification" --> RZP
```

---

## 2. Repository Layout

```text
Freelance_Marketplace_Platform/
├── Jenkinsfile                  # CI/CD pipeline (build & deploy frontend + backend)
├── jsconfig.json                # Editor JS/TS config
├── .gitignore
├── backend/                     # Node.js / Express / Socket.IO API server
│   ├── Dockerfile               # Container image running `npm start` on port 5000
│   ├── package.json             # Backend deps & scripts (`start`, `dev`)
│   └── src/
│       ├── .env                 # Backend environment variables (not committed)
│       ├── server.js            # Entry point: HTTP server, MongoDB init, Socket.IO server
│       ├── app.js               # Express app setup, middleware & route mounting
│       ├── config/
│       │   ├── db.js            # MongoDB Atlas connection via Mongoose
│       │   └── razorpay.js      # Razorpay client instance
│       ├── middleware/
│       │   └── authMiddleware.js# JWT Bearer token verification middleware (`protect`)
│       ├── utils/
│       │   └── generateToken.js # Signs 7-day JWT tokens for user IDs
│       ├── models/              # 8 Mongoose schemas (User, Project, Proposal, etc.)
│       └── routes/              # 9 Express route modules (/api/*)
└── Froentend/                   # React / TanStack Start frontend (note folder spelling)
    ├── Dockerfile               # Container image building & serving port 3000
    ├── package.json             # Frontend deps & scripts (`dev`, `build`, `lint`)
    ├── vite.config.ts           # Vite + TanStack Start + Cloudflare build config
    ├── wrangler.jsonc           # Cloudflare Workers deployment config
    ├── vercel.json              # Vercel deployment config
    ├── .env                     # Defines VITE_API_URL
    └── src/
        ├── router.tsx           # TanStack Router + QueryClient initialization
        ├── server.ts            # SSR entry wrapper with catastrophic error handling
        ├── socket.ts            # Singleton Socket.IO client instance
        ├── styles.css           # Global styles & Tailwind CSS v4 theme
        ├── routeTree.gen.ts     # Auto-generated TanStack route tree
        ├── routes/
        │   ├── __root.tsx       # Root layout, QueryClientProvider, 404/Error boundaries
        │   └── index.tsx        # Main single-page marketplace UI (all role views & modals)
        ├── lib/
        │   ├── api.ts           # Centralized REST API client wrapper
        │   ├── error-capture.ts # Captures unhandled SSR errors
        │   ├── error-page.ts    # Branded fallback HTML error page for SSR failures
        │   └── utils.ts         # Tailwind class-merging helper (`cn`)
        ├── hooks/
        │   └── use-mobile.tsx   # Responsive mobile viewport hook
        └── components/ui/       # Reusable Radix UI / shadcn component primitives
```

---

## 3. Platform Features

### Authentication & Role-Based Accounts
- Register and log in as either a **`client`** or a **`freelancer`** (`bcryptjs` password hashing).
- Issues 7-day **JWT** tokens (`Authorization: Bearer <token>`), stored in browser `localStorage`.
- Freelancers provide comma-separated **skills** at registration (used for job recommendations).
- Profile page displaying user info plus freelancer proposal counts (`proposalsSent`, `projectsWon`).

### Project Posting & Discovery
- **Clients** can post projects with title, category, description, budget, deadline, and required skills, view their posted projects (along with accepted freelancer info), and delete their own projects.
- **Freelancers** can browse all projects and filter by:
  - Keyword search (title, description, category, or skills)
  - Category
  - Budget range (`min` / `max`)
  - **Recommended jobs** matched against the freelancer's saved skills (`Open` status).

### Proposals Workflow
- Freelancers submit detailed proposals with bid amount, delivery time, start date, contact info, portfolio/LinkedIn/GitHub/resume/cover page links, experience, and availability.
- Prevents duplicate proposals by the same freelancer for the same project.
- Clients view proposals per project, **accept** or **reject** them.
- Accepting a proposal automatically:
  - Marks the proposal `Accepted` and assigns `acceptedFreelancer` on the project.
  - Creates a **Notification** for the freelancer.
  - Automatically creates a **Conversation** between the client and freelancer for real-time chat (if one does not already exist).

### Project Progress Tracking & Completion
- Progress updates (`0–100%`) automatically transition project status:
  - `0%` → `Open`
  - `1–99%` → `In Progress`
  - `100%` → `Completed`
- When a project reaches `100%`, **review reminder notifications** are automatically sent to both the client and the accepted freelancer.

### Real-Time Chat & Notifications (Socket.IO)
- Real-time one-to-one messaging scoped to project conversations via Socket.IO rooms.
- Messages are persisted in MongoDB with read tracking (`isRead`) and per-conversation unread counts.
- Sending a message creates a DB notification and pushes a live `newNotification` event to the recipient if online.
- In-app notifications panel supporting single-item and "mark all read" actions.

### Escrow-Style Payments (Razorpay)
- Clients initiate **INR Razorpay orders** for their project budget (`amount * 100` paise).
- Server verifies payment authenticity using **HMAC-SHA256** signature validation against `RAZORPAY_KEY_SECRET`.
- Funds remain held until **release** conditions are met:
  1. Payment status is `Paid`
  2. Project status is `Completed`
  3. Client has submitted a review (`clientReviewed === true`)
- Payment history view for both clients and freelancers.

### Reviews, Ratings & Leaderboards
- Mutual post-completion reviews (1–5 stars + comment); blocked until project status is `Completed`, and limited to one review per user per project.
- Tracks `clientReviewed` and `freelancerReviewed` flags on each project.
- Aggregates average ratings & review counts per user, plus **Top-Rated Freelancers** and **Top-Rated Clients** leaderboards (MongoDB aggregation pipelines).
- Role-aware rating distribution breakdown (1–5 star bars) in the UI.

### Freelancer Analytics Dashboard
- Live metrics: **Total Earned** (released payments), **Projects Done**, **In Progress**, **Average Rating**.
- 7-month earnings bar chart data derived from released payments.
- Active projects list populated with client info.

---

## 4. Main Files & What They Do

### Backend Entry & Infrastructure

| File | Responsibility |
| :--- | :--- |
| [backend/src/server.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/server.js) | Entry point. Loads `.env`, connects to MongoDB, wraps Express in an HTTP server, configures **Socket.IO** (CORS, online user tracking map, `registerUser`, `joinConversation`, `sendMessage`, `disconnect`), saves chat messages & notifications in real time, and listens on `PORT` (default `5000`). |
| [backend/src/app.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/app.js) | Configures Express middleware (`cors`, `express.json`, `morgan`) and mounts all 9 API route modules under `/api/*`, plus a health-check route at `GET /`. |
| [backend/src/config/db.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/config/db.js) | Connects Mongoose to `process.env.MONGO_URI`, logs host/database name, and exits the process on failure. |
| [backend/src/config/razorpay.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/config/razorpay.js) | Exports an initialized Razorpay SDK client configured with `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. |
| [backend/src/middleware/authMiddleware.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/middleware/authMiddleware.js) | Exports `protect` middleware: extracts Bearer token from `Authorization`, verifies JWT with `JWT_SECRET`, attaches `req.user` (excluding password), or returns `401`. |
| [backend/src/utils/generateToken.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/utils/generateToken.js) | Generates signed JWT tokens containing `{ id }` with a 7-day expiry. |

### Backend Data Models (`backend/src/models/`)

| File | Key Fields |
| :--- | :--- |
| [user.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/user.js) | `firstName`, `lastName`, `email` (unique), `password` (hashed), `role` (`client` \| `freelancer`), `profileImage`, `skills[]`, `bio` |
| [project.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/project.js) | `title`, `category`, `description`, `budget`, `deadline`, `skillsRequired[]`, `status` (`Open` \| `In Progress` \| `Completed`), `progress` (0–100), `client`, `proposals[]`, `acceptedFreelancer`, `clientReviewed`, `freelancerReviewed`, `paymentStatus` (`Pending` \| `Paid` \| `Released`) |
| [Proposal.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Proposal.js) | `project`, `freelancer`, `client`, `bidAmount`, `deliveryTime`, `startDate`, contact & portfolio links (`phone`, `email`, `portfolioLink`, `linkedinLink`, `githubLink`, `resumeLink`, `coverPageLink`), `experience`, `availability`, `status` (`Pending` \| `Accepted` \| `Rejected`) |
| [Conversation.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Conversation.js) | Links `client`, `freelancer`, and `project` for a chat thread |
| [Message.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Message.js) | `conversation`, `sender`, `text`, `isRead` |
| [Notification.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Notification.js) | `user`, `title`, `message`, `type`, `isRead`, optional `project` & `reviewFor` references |
| [Payment.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Payment.js) | `project`, `client`, `freelancer`, `amount`, `razorpayOrderId`, `razorpayPaymentId`, `status` (`Escrow` \| `Released` \| `Refunded`) |
| [Review.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/models/Review.js) | `project`, `reviewer`, `reviewFor`, `rating` (1–5), `comment` |

### Backend API Routes (`backend/src/routes/`)

| File | Base Path | Endpoints |
| :--- | :--- | :--- |
| [authRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/authRoutes.js) | `/api/auth` | `POST /register`, `POST /login`, `GET /me` (placeholder) |
| [userRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/userRoutes.js) | `/api/users` | `GET /profile` (user details + `proposalsSent` & `projectsWon`) |
| [projectRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/projectRoutes.js) | `/api/projects` | `POST /`, `GET /`, `GET /client/my-projects`, `GET /search/:keyword`, `GET /category/:category`, `GET /budget/:min/:max`, `GET /recommended`, `GET /:id`, `DELETE /:id`, `PUT /progress/:id` |
| [proposalRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/proposalRoutes.js) | `/api/proposals` | `POST /send`, `GET /my-proposals`, `GET /project/:projectId`, `PUT /accept/:id`, `PUT /reject/:id` |
| [chatRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/chatRoutes.js) | `/api/chat` | `GET /conversations` (with `otherUser` & `unreadCount`), `GET /messages/:conversationId`, `PUT /read/:conversationId` |
| [notificationRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/notificationRoutes.js) | `/api/notifications` | `GET /`, `PUT /read/:id`, `PUT /read-all` |
| [paymentRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/paymentRoutes.js) | `/api/payments` | `POST /create-order`, `POST /verify`, `PUT /release/:projectId`, `GET /history` |
| [reviewRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/reviewRoutes.js) | `/api/reviews` | `POST /add`, `GET /user/:userId`, `GET /top-rated-freelancers`, `GET /top-rated-clients`, `GET /summary/:userId`, `GET /all/freelancers` |
| [dashboardRoutes.js](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/routes/dashboardRoutes.js) | `/api/dashboard` | `GET /freelancer` (earnings total, 7-month series, stats, active projects) |

### Socket.IO Events

| Direction | Event | Purpose |
| :--- | :--- | :--- |
| Client → Server | `registerUser` | Maps `userId` → `socket.id` for targeted notifications |
| Client → Server | `joinConversation` | Joins a Socket.IO room for a `conversationId` |
| Client → Server | `sendMessage` | Persists message + DB notification, then broadcasts both |
| Server → Room | `receiveMessage` | Delivers populated message to users in the conversation room |
| Server → User | `newNotification` | Pushes real-time message notification to the recipient's socket |

### Frontend Main Files (`Froentend/`)

| File | Responsibility |
| :--- | :--- |
| [Froentend/src/routes/index.tsx](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/routes/index.tsx) | The entire marketplace application UI (`FreilancePage`). Manages auth state, navigation tabs per role, project posting/browsing/filtering, proposal submission & review modals, live chat & notifications, Razorpay checkout (`handlePayment`), progress tracking, reviews/ratings, freelancer dashboard charts, and profile view. |
| [Froentend/src/lib/api.ts](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/lib/api.ts) | Centralized REST client reading `import.meta.env.VITE_API_URL`, automatically attaching `Authorization: Bearer <token>` from `localStorage`, and exposing typed helpers for every backend endpoint. |
| [Froentend/src/socket.ts](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/socket.ts) | Exports the singleton `socket.io-client` connection (currently hardcoded to the Render backend URL). |
| [Froentend/src/routes/__root.tsx](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/routes/__root.tsx) | Root document shell, TanStack `QueryClientProvider`, stylesheet link, 404 page, and React error boundary. |
| [Froentend/src/router.tsx](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/router.tsx) | Creates the TanStack Router instance with a `QueryClient` context and scroll restoration. |
| [Froentend/src/server.ts](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/server.ts) | Cloudflare/SSR server entry wrapper that catches catastrophic h3/SSR errors and returns a branded HTML error page. |
| [Froentend/src/components/ui/](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Froentend/src/components/ui) | Standard library of Radix UI / shadcn primitives (dialogs, tabs, cards, inputs, tables, etc.). |
| [Jenkinsfile](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/Jenkinsfile) | Automated pipeline: Checkout → Install Backend → Install Frontend → Build Frontend → Deploy Frontend (`wrangler deploy`) → Trigger Render Backend Deploy Hook. |

---

## 5. How to Run Locally

### Environment Variables

**Backend** ([backend/src/.env](file:///c:/Projects/FreeLancer_Project/Freelance_Marketplace_Platform/backend/src/.env)):
- `PORT` — server port (default `5000`)
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — secret for signing/verifying JWTs
- `RAZORPAY_KEY_ID` — Razorpay API key ID
- `RAZORPAY_KEY_SECRET` — Razorpay API key secret

**Frontend** (`Froentend/.env`):
- `VITE_API_URL` — base API URL (e.g. `http://localhost:5000/api`)

### Start Commands

**Backend** (run from `backend/src/` so `dotenv` picks up `backend/src/.env`):
```bash
cd backend/src
node server.js
```
*(Or move `.env` to `backend/.env` to use `npm run dev` / `npm start` from `backend/`.)*

**Frontend:**
```bash
cd Froentend
npm install
npm run dev
```

---
