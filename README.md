# 🎓 Smart Internship Portal (InternHub)

A full-stack web application connecting **Students**, **Companies**, and **Admins** for internship management with **AI-powered** skill matching and resume scoring.

![Tech Stack](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Express](https://img.shields.io/badge/Express-4-green?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-7-green?style=flat-square&logo=mongodb)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-blue?style=flat-square&logo=tailwindcss)

---

## ✨ Features

### 👨‍🎓 Student
- Sign up/Login with JWT auth
- Create profile (skills, resume, projects, social links)
- Browse & search internships (filter by type, skills)
- Apply for internships with cover letter
- Track application status (pending → reviewed → shortlisted → accepted/rejected)
- Get **AI-based internship recommendations** (skill matching algorithm)
- View **AI resume score** with improvement suggestions

### 🏢 Company
- Register/Login
- Post internship opportunities (submitted for admin approval)
- View applicants with AI match scores
- Filter candidates by skills
- Shortlist & reject applications
- Email notifications on new applications

### 🎓 Admin
- Analytics dashboard (users, internships, applications, trends)
- Manage users (activate/deactivate/delete)
- Approve/reject internship posts
- View reports (top skills, monthly trends, status distribution)

### 🤖 Smart Features
- **AI Skill Matching**: Jaccard similarity + weighted scoring algorithm
- **Resume Analysis**: Section-based scoring (contact, education, experience, skills, projects)
- **Notification System**: Email alerts with styled HTML templates (console fallback for dev)
- **Dashboard Charts**: Visual analytics with progress bars and stats

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Icons | Lucide React |
| HTTP Client | Axios |

---

## 📁 Folder Structure

```
Smart Internship Portal/
├── client/                       # Next.js Frontend
│   ├── src/
│   │   ├── app/                  # App Router pages
│   │   │   ├── page.tsx          # Landing page
│   │   │   ├── login/            # Login page
│   │   │   ├── register/         # Register page
│   │   │   ├── internships/      # Public internship listing
│   │   │   ├── student/          # Student dashboard, profile, internships, applications
│   │   │   ├── company/          # Company dashboard, post-internship, applicants
│   │   │   └── admin/            # Admin dashboard, users, internships, reports
│   │   ├── components/
│   │   │   ├── ui/               # Button, Input, Card, Badge, Modal, Skeleton
│   │   │   └── layout/           # Navbar, Sidebar, DashboardLayout
│   │   ├── lib/                  # API client, Auth context
│   │   └── types/                # TypeScript interfaces
│   └── .env.local
│
├── server/                       # Express Backend
│   ├── src/
│   │   ├── config/               # Database & env config
│   │   ├── models/               # User, Internship, Application schemas
│   │   ├── routes/               # API route definitions
│   │   ├── controllers/          # Request handlers
│   │   ├── services/             # AI recommendation, resume scoring, notifications
│   │   ├── middleware/            # Auth, role, validation, error handling
│   │   ├── seed.ts               # Database seeder with demo data
│   │   ├── app.ts                # Express setup
│   │   └── server.ts             # Entry point
│   └── .env
│
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** 18+ installed
- **MongoDB** running locally or a MongoDB Atlas URI
- **npm** package manager

### Step 1: Clone & Navigate
```bash
cd "Smart Internship Portal"
```

### Step 2: Setup Backend
```bash
cd server
npm install
```

Edit `server/.env` to set your MongoDB URI:
```env
MONGODB_URI=mongodb://localhost:27017/internship-portal
JWT_SECRET=your-secret-key
```

### Step 3: Seed Database (Demo Data)
```bash
npm run seed
```
This creates test accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@portal.com | admin123 |
| Student | alice@student.com | student123 |
| Student | bob@student.com | student123 |
| Student | carol@student.com | student123 |
| Company | hr@techcorp.com | company123 |
| Company | hr@datawave.com | company123 |
| Company | hr@cloudnine.com | company123 |

### Step 4: Start Backend
```bash
npm run dev
```
Server runs on `http://localhost:5000`

### Step 5: Setup Frontend (new terminal)
```bash
cd client
npm install   # already installed
npm run dev
```
Frontend runs on `http://localhost:3000`

### Step 6: Open in Browser
Navigate to `http://localhost:3000` and explore!

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh token |
| GET | /api/auth/me | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/profile | Get profile |
| PUT | /api/users/profile | Update profile |
| POST | /api/users/resume | Upload resume text |

### Internships
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/internships | List (search, filter, paginate) |
| POST | /api/internships | Create (company) |
| GET | /api/internships/recommendations | AI recommendations (student) |
| GET | /api/internships/company | Company's internships |

### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/applications | Apply (student) |
| GET | /api/applications | My applications (student) |
| GET | /api/applications/internship/:id | Applicants (company) |
| PUT | /api/applications/:id/status | Update status (company) |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/users | All users |
| PUT | /api/admin/users/:id/status | Toggle user status |
| PUT | /api/admin/internships/:id/approve | Approve/reject |
| GET | /api/admin/reports | Analytics data |

---

## 📊 Database Schemas

- **User**: Email, password (bcrypt), role, studentProfile/companyProfile subdocuments
- **Internship**: Title, description, skills, type, stipend, status workflow, company ref
- **Application**: Student ref, internship ref, status, AI match score, resume score

---

## 🎨 Design

- **Dark Mode First** with glassmorphism cards
- **Color Palette**: Indigo/Violet primary, Cyan accent, Dark navy backgrounds
- **Typography**: Inter (body) + Outfit (headings)
- **Animations**: Slide-up, fade-in, float, pulse glow effects
- **Responsive**: Mobile-first design

---

## 📄 License
MIT
