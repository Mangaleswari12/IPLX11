# 🏏 IPLX11 – IPL Management & Fan Engagement Platform

IPLX11 is a full-stack web application designed to provide an interactive IPL experience for cricket fans and administrators.

The platform includes player management, team information, match updates, player comparisons, auction management, IPL 2027 tracking, and fan engagement features.

## 🚀 Features

### 👤 User Portal
- User Registration and Login
- Forgot Password with Email OTP Verification
- Player Profiles and Statistics
- IPL Teams and Team Details
- Match Center
- Player Comparison
- IPL 2027 Tracker
- Fan Zone
- Fan Leaderboard
- User Profile Management

### 🛡️ Admin Portal
- Admin Dashboard
- Player Management (Add, Edit, Delete)
- Team Management
- Match Management
- Player Comparison
- Auction Management
- Team Purse Management
- Squad Tracker
- User Management
- IPL Season Settings

### 📱 Additional Features
- Responsive Design for Mobile, Tablet and Desktop
- Dark and Light Themes
- JWT Authentication
- Role-Based Access Control
- Password Hashing
- REST API Integration

## 🛠️ Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- React Router

**Backend**
- Python
- FastAPI
- REST API
- JWT Authentication

**Database**
- MariaDB / MySQL
- XAMPP

**Development Tools**
- Visual Studio Code
- Postman
- Git & GitHub

## 📂 Project Structure

```text
IPLX11/
│
├── Frontend_User/
│   ├── public/
│   └── src/
│
├── Frontend_Admin/
│   ├── public/
│   └── src/
│
├── Backend/
│   ├── main.py
│   ├── database.py
│   ├── security.py
│   └── routers/
│
└── README.md
```

## ⚙️ Local Setup

### 1. Clone Repository

```bash
git clone https://github.com/Mangaleswari12/IPLX11.git
cd IPLX11
```

### 2. Start User Frontend

```bash
cd Frontend_User
npm install
npm run dev
```

### 3. Start Admin Frontend

```bash
cd Frontend_Admin
npm install
npm run dev
```

### 4. Start Backend

```bash
cd Backend
py -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
py -m uvicorn main:app --reload
```

**Note:** Configure the database and environment variables before running the application.

## 🔐 Security

- Passwords are stored using secure hashing.
- JWT-based authentication is implemented.
- Role-based authorization separates user and admin operations.
- Sensitive credentials and environment variables should not be committed to GitHub.

## 👩‍💻 Project

**Project Name:** IPLX11  
**Category:** Full Stack Web Application  
**Domain:** IPL Cricket Management & Fan Engagement

---

⭐ If you find this project interesting, feel free to explore the repository!
