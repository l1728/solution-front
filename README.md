````md
# AURUM AI Waiter Frontend

Frontend application for the **AURUM Restaurant & Lounge** AI waiter system.

This project provides a mobile-first restaurant experience where guests can:

- choose a table,
- communicate with an AI waiter,
- browse the menu,
- create orders,
- track order statuses,
- and complete the payment process.

---

# ✨ Features

## Welcome Experience

- Restaurant welcome screen
- Modern mobile-first UI
- Dark luxury restaurant theme

## AI Waiter Chat

- Real-time chat with AI assistant
- Session-based communication
- Persistent chat history

## Table Reservation

- Display available tables
- Reserve tables
- Select number of adults and children

## Menu & Ordering

- Browse restaurant menu
- Add items to cart
- Update quantities
- Create orders

## Order Tracking

- View active orders
- Track order statuses
- Payment flow support

## Local Persistence

Application state is stored in `localStorage`:

- session ID
- selected table
- chat messages
- hydration state

---

# 🛠 Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- TanStack React Query
- Zustand
- Axios
- Lucide React

---

# 📁 Project Structure

```txt
app/
  page.tsx
  chat/page.tsx
  layout.tsx
  globals.css

src/
  features/
    chat/
    menu/
    orders/
    restaurant/
    tables/

  lib/
    apiClient.ts
    api.ts

  providers/
    ReactQueryProvider.tsx

store/
  waiterStore.ts

public/
  menu/
  tables/
```

---

# ⚙️ Requirements

Before starting, install:

- Node.js
- npm

Recommended:

- Latest LTS version of Node.js

---

# 🚀 Installation

Install dependencies:

```bash
npm install
```

---

# 🔐 Environment Variables

The project uses environment variables for backend API configuration.

Create a `.env.local` file in the project root.

Example `.env.example`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_RESTAURANT_SLUG=ai-demo
```

## Variables Description

| Variable                      | Description                   |
| ----------------------------- | ----------------------------- |
| `NEXT_PUBLIC_API_URL`         | Backend API URL               |
| `NEXT_PUBLIC_RESTAURANT_SLUG` | Restaurant slug for demo mode |

> Important:  
> `.env.local` should NOT be committed to GitHub.

Make sure your `.gitignore` contains:

```gitignore
.env
.env.local
.env.*.local
```

---

# 💻 Development

Start development server:

```bash
npm run dev
```

Open in browser:

```txt
http://localhost:3000
```

---

# 🏗 Production Build

Build project:

```bash
npm run build
```

Start production server:

```bash
npm run start
```

---

# ✅ Code Quality

Run ESLint:

```bash
npm run lint
```

---

# 🧭 Main Routes

| Route   | Description               |
| ------- | ------------------------- |
| `/`     | Restaurant welcome screen |
| `/chat` | AI waiter chat interface  |

---

# 🔌 Backend API

Frontend communicates with backend using:

```txt
NEXT_PUBLIC_API_URL
```

## Used Endpoints

```txt
GET    /menu
GET    /restaurants/:restaurantSlug/tables
POST   /tables/:tableId/reserve
POST   /chat/message
GET    /chat/sessions/:sessionId/messages
PATCH  /chat/sessions/:sessionId/close
POST   /orders
GET    /orders/session/:sessionId
PATCH  /orders/:orderId/status
```

---

# 👤 User Flow

## 1. Start Visit

User opens the restaurant welcome page and enters the AI waiter chat.

## 2. Reserve Table

Guest selects an available table and specifies the number of guests.

Backend returns a `sessionId` used for future actions.

## 3. AI Chat

User sends messages to the AI waiter.

Requests are sent to:

```txt
/chat/message
```

AI responses are added to chat history.

## 4. Menu & Orders

User browses menu items, adds products to cart, and creates orders.

## 5. Payment & Session Close

User requests the bill and selects payment type:

- card payment demo
- waiter payment

After completion:

- session closes,
- local state is cleared.

---

# 🗂 Local Storage

State persistence is implemented with Zustand persist.

## Storage Key

```txt
aurum-waiter-store
```

## Stored Data

- sessionId
- selected table
- chat history
- hydration state

---

# 📦 Data Types

## MenuItem

```ts
type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  calories?: number;
  portion?: string;
  imageUrl?: string;
  allergens: string[];
};
```

## TableDto

```ts
type TableDto = {
  id: string;
  number: number;
  seats: number;
  status: "FREE" | "RESERVED" | "OCCUPIED" | "CLEANING";
  posX: number | null;
  posY: number | null;
};
```

## OrderStatus

```ts
type OrderStatus =
  | "DRAFT"
  | "CONFIRMED"
  | "COOKING"
  | "READY"
  | "SERVED"
  | "CANCELED";
```

---

# 🎨 Architecture & Implementation

- Mobile-first UI (max width: 430px)
- Feature-first architecture
- API separation by modules
- Zustand global state management
- TanStack Query caching
- Dark luxury restaurant styling
- Golden accent color palette

---

# 📚 Useful Commands

```bash
npm install      # install dependencies
npm run dev      # start development server
npm run build    # build production version
npm run start    # start production server
npm run lint     # run ESLint
```

---

# 🎯 Project Purpose

This frontend application was created as the client-side part of an AI-powered restaurant service where the AI waiter guides guests through the complete restaurant experience:

- table reservation,
- communication,
- ordering,
- payment,
- and session completion.
````
