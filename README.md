# AI-Based Smart Complaint Management System 🚀

A full-stack **MERN** application that allows citizens to register complaints online. The system leverages **AI APIs (OpenRouter / Google Gemini 2.5 Flash)** to classify complaint priority, suggest the responsible government department, generate automated acknowledgment responses, and summarize complaints.

---

## 🌐 Live Demo

| Service  | URL |
|----------|-----|
| Frontend | *(Render deployment URL – set after deploy)* |
| Backend API | *(Render backend URL – set after deploy)* |

---

## ✨ Features

- **Complaint Registration** – Submit complaints with name, email, title, description, category & location.
- **AI-Based Analysis** – Auto-detects priority (Low / Medium / High / Urgent), recommends department, generates summary & auto-response.
- **Complaint Tracking Dashboard** – View all complaints, filter by category, search by location, update status.
- **JWT Authentication** – Secure signup/login with `bcrypt` password hashing & protected routes.
- **Admin Actions** – Delete complaints, change status (Pending → In Progress → Resolved).
- **Responsive UI** – Sleek dark glassmorphism design with React + Vite.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router DOM, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose ODM) |
| AI API | OpenRouter (Google Gemini 2.5 Flash) |
| Auth | JWT + bcryptjs |
| Deployment | Render |

---

## 📁 Project Structure

```
AI-Based-Smart-Complaint-Management-System/
├── backend/
│   ├── config/db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       # Login & Signup
│   │   ├── complaintController.js  # CRUD + AI trigger
│   │   └── aiController.js         # Standalone AI analyze endpoint
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect middleware
│   │   └── errorMiddleware.js      # Centralized error handler
│   ├── models/
│   │   ├── Complaint.js            # Complaint Mongoose schema
│   │   └── User.js                 # User schema with bcrypt hooks
│   ├── routes/
│   │   ├── authRoutes.js           # POST /api/auth/login, /signup
│   │   ├── complaintRoutes.js      # CRUD + search routes
│   │   └── aiRoutes.js             # POST /api/ai/analyze
│   ├── utils/aiHelper.js           # OpenRouter AI integration + fallback
│   ├── server.js                   # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── ComplaintForm.jsx
│   │   │   ├── ComplaintDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── render.yaml                     # Render deployment config
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

### Auth Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Complaint Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/complaints` | Add complaint (triggers AI analysis) |
| GET | `/api/complaints` | Get all complaints (optional `?category=`) |
| PUT | `/api/complaints/:id` | Update complaint status |
| DELETE | `/api/complaints/:id` | Delete a complaint |
| GET | `/api/complaints/search?location=` | Search by location |

### AI Route
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/analyze` | Analyze complaint text with AI |

---

## 🤖 AI Features

| Complaint Input | AI Output |
|----------------|-----------|
| Water leakage | Water Supply Department, Medium/High priority |
| Electricity issue | Electricity & Power Department, High/Urgent priority |
| Garbage complaint | Sanitation & Waste Management Dept, Medium priority |
| Long description | AI-generated 1–2 sentence summary |
| Any complaint | Auto-generated polite acknowledgement email |

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+, MongoDB Atlas account, OpenRouter API key

### 1. Backend
```bash
cd backend
npm install
# Create backend/.env:
# PORT=5000
# MONGODB_URI=<your_mongodb_atlas_uri>
# JWT_SECRET=<your_jwt_secret>
# OPENROUTER_API_KEY=<your_openrouter_key>
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
# Create frontend/.env:
# VITE_API_URL=http://localhost:5000
npm run dev
```
Frontend runs at: **http://localhost:5173**

---

## 🔐 Environment Variables

### `backend/.env`
```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_key
OPENROUTER_API_KEY=sk-or-v1-...
```

### `frontend/.env`
```
VITE_API_URL=http://localhost:5000
```
*(On Render, set `VITE_API_URL` to your backend Render service URL)*

---

## 📦 Deployment on Render

1. Push this repo to GitHub.
2. On Render, create a **Web Service** for the backend:
   - Root Dir: `backend`, Build: `npm install`, Start: `node server.js`
   - Add env vars: `MONGODB_URI`, `JWT_SECRET`, `OPENROUTER_API_KEY`
3. On Render, create a **Static Site** for the frontend:
   - Root Dir: `frontend`, Build: `npm install && npm run build`, Publish: `dist`
   - Add env var: `VITE_API_URL=<your-backend-render-url>`
4. Add rewrite rule: `/*` → `/index.html` (for React Router SPA)

---

## 📋 MongoDB Schema

```javascript
const ComplaintSchema = new mongoose.Schema({
  name: String,
  email: String,
  title: { type: String, required: true },
  description: String,
  category: String,
  location: String,
  status: { type: String, default: "Pending" },
  priority: { type: String, default: "Low" },
  suggestedDepartment: String,
  complaintSummary: String,
  aiAutoResponse: String,
  createdAt: { type: Date, default: Date.now }
});
```

---

## 👩‍💻 Author

**Ananya** | B.Tech AIML — 4th Semester  
ESE Examination — AI Driven Full Stack Development (AI308B), Even Sem 2025-26

---

## 📄 License

MIT License
