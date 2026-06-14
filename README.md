# 🧠 Xeno AI-Native Mini CRM — Frontend

> React + TypeScript + TailwindCSS + Shadcn UI  
> An AI-powered CRM built for the **Xeno Engineering Internship Assignment 2026**.  
> Helps consumer brands intelligently reach their shoppers through natural language — no forms, no filters, just intent.


---

## 🎯 What I Built & Why

Most CRMs force marketers to navigate complex filter UIs, toggle dropdowns, and manually compose messages. That's not AI-native — that's just AI-decorated.

I built a **conversational CRM** where a marketer simply types:

> *"Target customers who spent more than ₹5000 in the last 3 months but haven't purchased in 30 days. Create a WhatsApp campaign."*

And the system:
1. **Understands the intent** via LLM (Groq / Gemini)
2. **Builds the audience segment** using MongoDB aggregation
3. **Generates a personalized message** with urgency and brand voice
4. **Recommends the right channel** (WhatsApp / Email / SMS)
5. **Dispatches the campaign** through a stubbed channel service
6. **Tracks delivery asynchronously** via callback receipts
7. **Surfaces analytics** on a real-time dashboard

This is the kind of product thinking that defines AI-native.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (Vercel)                  │
│   Dashboard │ Customers │ Segments │ Campaigns │ AI Chat     │
└───────────────────────────┬─────────────────────────────────┘
                            │ REST API (axios)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│               Express + TypeScript Backend (Render)          │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │ /customers│  │ /segments│  │/campaigns│  │  /ai/chat │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────────┘  │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            AI Service (Provider Pattern)               │ │
│  │   GroqProvider │ GeminiProvider │ OllamaProvider       │ │
│  └────────────────────────────────────────────────────────┘ │
└───────────────────────────┬─────────────────────────────────┘
                            │ Mongoose ODM
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    MongoDB Atlas (Cloud)                      │
│  customers │ orders │ campaigns │ communications │ segments  │
└───────────────────────────┬─────────────────────────────────┘
                            │
              ┌─────────────┴──────────────┐
              ▼                            ▼
┌─────────────────────┐      ┌─────────────────────────────┐
│  Channel Service    │      │   Receipt Callback API      │
│  (Stub / Separate   │─────▶│   POST /receipt             │
│   Express App)      │      │   Updates comm. status      │
└─────────────────────┘      └─────────────────────────────┘
```

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🤖 **AI Chat Interface** | Natural language → segment → campaign in one flow |
| 👥 **Customer Management** | 1000 seeded customers with search, filter & pagination |
| 🎯 **Smart Segmentation** | MongoDB aggregation-powered audience builder |
| 📣 **Campaign Engine** | Create, launch, and track multi-channel campaigns |
| 📬 **Channel Service** | Separate stub service with async delivery callbacks |
| 📊 **Analytics Dashboard** | Real-time charts: open rate, CTR, conversions |
| 🔌 **Provider Pattern** | Swap AI providers (Groq/Gemini/Ollama) without code changes |

---

## 📁 Folder Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── ui/                    # Shadcn UI primitives (Button, Card, Input...)
│   │   ├── Navbar.tsx             # Sidebar navigation
│   │   ├── CampaignCard.tsx       # Campaign list item
│   │   └── SegmentCard.tsx        # Audience segment preview
│   │
│   ├── pages/
│   │   ├── Dashboard.tsx          # KPI cards + charts overview
│   │   ├── Customers.tsx          # Customer list with search & filter
│   │   ├── Segments.tsx           # Audience segment builder
│   │   ├── Campaigns.tsx          # Campaign list + launch
│   │   ├── Analytics.tsx          # Engagement & delivery charts
│   │   └── AiChat.tsx             # AI assistant — the star of the show
│   │
│   ├── services/
│   │   └── api.ts                 # Axios instance with base URL config
│   │
│   ├── App.tsx                    # Router setup
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Global styles + Tailwind directives
│
├── .env.example
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 🎨 Pages & Features

### 🏠 Dashboard
- Live KPI cards: Total Customers, Active Campaigns, Avg Open Rate, Conversion Rate
- Bar chart: Campaign performance comparison
- Pie chart: Channel distribution (WhatsApp / Email / SMS)
- Line chart: Delivery trends over time
- All data fetched from `GET /dashboard`

### 👥 Customers
- Paginated customer table (10 per page)
- Search by name or email
- Filter by city, spending tier, activity
- Customer detail: total spent, last purchase, order count
- Data from `GET /customers?page=1&search=...`

### 🎯 Segments
- Preview audience size before launching a campaign
- Input: minimum spend, inactivity days, age range
- Output: matching customer count + preview list
- AI Segment Builder: type intent → auto-fill filters

### 📣 Campaigns
- Campaign cards with status badges (ACTIVE / DRAFT / COMPLETED)
- View details modal: audience, message, channel, delivery stats
- Launch campaign button → triggers backend + channel service
- Data from `GET /campaigns`

### 📊 Analytics
- 6 metric cards: Sent, Delivered, Opened, Clicked, Failed, Conversions
- Line chart: Engagement trends (opened vs clicked over time)
- Pie chart: Delivery channel breakdown
- Bar chart: Daily conversions
- Data from `GET /analytics`

### 🤖 AI Chat ⭐
- Chat interface with message bubbles
- User types natural language campaign intent
- AI responds with:
  - Audience size
  - Generated campaign message
  - Subject line
  - Recommended channel
  - Estimated conversion rate
- "Launch Campaign" button to execute directly from chat
- Backed by `POST /ai/chat`

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Backend running at `http://localhost:5000` (see [backend README](../backend/README.md))

### Installation

```bash
cd frontend
npm install
```

### Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000
```

For production (Vercel):

```env
VITE_API_BASE_URL=https://your-backend.onrender.com
```

### Running Locally

```bash
npm run dev
```

App runs at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🔌 API Integration

All API calls go through a single Axios instance in `src/services/api.ts`:

```typescript
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
```

**Example usage in a page:**

```typescript
// Fetch customers with pagination and search
const response = await api.get("/customers", {
  params: { page: currentPage, limit: 10, search: query }
});
setCustomers(response.data.customers);
setTotalPages(response.data.totalPages);
```

```typescript
// AI Chat
const response = await api.post("/ai/chat", { query: userInput });
// Returns: { audienceSize, message, subject, channel, estimatedConversionRate }
```

---

## 🚢 Deployment (Vercel)

1. Push `frontend/` to GitHub
2. Connect repo to [Vercel](https://vercel.com)
3. Set **Root Directory** → `frontend`
4. Add environment variable: `VITE_API_BASE_URL`
5. Deploy ✅

---

## 🧩 Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool & dev server |
| TailwindCSS | 3 | Utility-first styling |
| Shadcn UI | Latest | Accessible component library |
| Recharts | 2 | Chart visualizations |
| Axios | 1 | HTTP client |
| React Router | 6 | Client-side routing |
| Lucide React | Latest | Icon library |

---

## 📐 Design Decisions

- **Shadcn UI** was chosen over Material UI or Ant Design because it gives full control over component code — no opaque black-box components.
- **Recharts** over Chart.js because it integrates naturally with React's declarative model.
- **Vite** over CRA for ~10x faster dev server startup.
- **Axios instance pattern** (`services/api.ts`) ensures base URL is set once — easy to switch environments.

---

## 🐛 Known Issues & Fixes

| Issue | Status | Fix |
|---|---|---|
| Dashboard numbers hardcoded | ✅ Fixed | Connected to `GET /dashboard` |
| Customer page shows 10 static rows | ✅ Fixed | Paginated API with search |
| Campaign view details shows same data | ✅ Fixed | Dynamic `campaignId` routing |
| Analytics hardcoded | ✅ Fixed | Connected to `GET /analytics` |
| AI chat same response every time | ✅ Fixed | Connected to Groq LLM via backend |

---

## 🤖 AI-Native Development Workflow

This project was built AI-natively — not just using AI as a chatbot, but as a pair programmer:

- **Claude** — Architecture decisions, debugging, prompt engineering
- **GitHub Copilot** — In-editor autocomplete for boilerplate
- **Cursor** — AI-assisted refactoring and file generation
- **Codex / ChatGPT** — Generating component scaffolds, Axios hooks, chart configs

Every AI-generated piece of code was reviewed, understood, and adapted — not blindly pasted.

---

## 📌 Tradeoffs & Scale Notes

| Decision | At this scope | At production scale |
|---|---|---|
| Auth | None (assignment scope) | JWT + OAuth2 |
| State management | useState / useEffect | Zustand or React Query |
| API calls | Single synchronous | React Query with caching |
| Error handling | Basic try/catch | Global error boundary |

---
