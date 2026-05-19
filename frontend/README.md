# AI-Based Smart Complaint Management System 🚀

A full-stack **MERN** application that allows citizens to register complaints online. The system leverages **AI APIs (OpenRouter / Google Gemini)** to classify complaint priority, suggest the responsible government department, generate automated acknowledgment responses, and summarize complaints.

---

## 🌐 Live Demo

| Service  | URL |
|----------|-----|
| Frontend | *(Render deployment URL)* |
| Backend API | *(Render backend URL)* |

---

## ✨ Features

- **Complaint Registration** – Submit complaints with name, email, title, description, category, and location.
- **AI-Based Analysis** – Auto-detects priority, recommends the concerned department, generates a summary and acknowledgement response.
- **Complaint Tracking Dashboard** – View, filter by category, search by location, and update complaint status.
- **JWT Authentication** – Secure signup/login with `bcrypt` password hashing and JWT protected routes.
- **Admin Actions** – Delete complaints, change status (Pending → In Progress → Resolved).
- **Responsive UI** – Sleek dark-theme glassmorphism design built with React + Vite.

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
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Login & Signup
│   │   ├── complaintController.js # CRUD + AI trigger
│   │   └── aiController.js      # Standalone AI analyze endpoint
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT protect middleware
│   │   └── errorMiddleware.js   # Centralized error handler
│   ├── models/
│   │   ├── Complaint.js         # Complaint Mongoose schema
│   │   └── User.js              # User schema with bcrypt hooks
│   ├── routes/
│   │   ├── authRoutes.js        # POST /api/auth/login, /signup
│   │   ├── complaintRoutes.js   # CRUD + search routes
│   │   └── aiRoutes.js          # POST /api/ai/analyze
│   ├── utils/
│   │   └── aiHelper.js          # OpenRouter AI integration
│   ├── .env                     # Environment variables (not committed)
│   ├── server.js                # Express app entry point
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── ComplaintForm.jsx
    │   │   ├── ComplaintDashboard.jsx
    │   │   ├── Login.jsx
    │   │   └── Register.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env                     # Frontend env variables (not committed)
    ├── index.html
    ├── vite.config.js
    └── package.json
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
| POST | `/api/complaints` | Add a new complaint (triggers AI) |
| GET | `/api/complaints` | Get all complaints (filter by category) |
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
| Garbage complaint | Sanitation & Waste Management, Medium priority |
| Long description | AI-generated 1-2 sentence summary |
| Any complaint | Auto-generated acknowledgement email response |

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- OpenRouter API key

### Backend
```bash
cd backend
npm install
# Create a .env file with:
# PORT=5000
# MONGODB_URI=<your_mongodb_connection_string>
# JWT_SECRET=<your_jwt_secret>
# OPENROUTER_API_KEY=<your_openrouter_key>
npm run dev
```

### Frontend
```bash
cd frontend
npm install
# Create a .env file with:
# VITE_API_URL=http://localhost:5000
npm run dev
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_jwt_key
OPENROUTER_API_KEY=sk-or-v1-...
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000
```

---

## 📦 Deployment on Render

- **Backend**: Deployed as a Web Service (Node.js), with environment variables configured on Render dashboard.
- **Frontend**: Deployed as a Static Site with `VITE_API_URL` set to the backend Render URL.
- **Database**: MongoDB Atlas (cloud hosted).

---

## 👩‍💻 Author

**Ananya** | B.Tech AIML, 4th Semester  
ESE Examination — AI Driven Full Stack Development (AI308B)

---

## 📄 License

MIT License
