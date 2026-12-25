# 🏏 IPLX11 – IPL Cricket Management Platform

**IPLX11** is a full-stack IPL Cricket Management Platform designed to provide an interactive experience for cricket fans and administrators.

The platform includes separate User and Admin interfaces with features for managing players, teams, matches, player statistics, comparisons, and IPL auction information.

---

## 🚀 Key Features

### 👤 User Portal
- User Registration and Login
- Player Profiles and Statistics
- Team Information
- Match Center
- Player Comparison
- Fan Zone
- IPL 2027 Tracker
- User Profile Management
- Forgot Password

### 🛡️ Admin Portal
- Admin Dashboard
- Manage Players
- Manage Teams
- Match Management
- Player Comparison
- Auction Management
- Manage Users
- Application Settings

### 🎨 UI & Experience
- Modern and responsive interface
- Dark and Light themes
- Responsive mobile layout
- Interactive dashboards
- Font Awesome icons
- IPLX11 custom branding

---

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- React Router DOM
- Font Awesome

### Backend
- Python
- FastAPI
- REST API
- JWT Authentication
- Password Hashing

### Database
- MariaDB
- XAMPP

### Development Tools
- Visual Studio Code
- Git
- GitHub
- GitHub Desktop
- Postman

---

## 📁 Project Structure

```text
IPLX11/
│
├── Backend/
│   ├── main.py
│   ├── database.py
│   ├── security.py
│   ├── routers/
│   └── requirements.txt
│
├── Frontend_Admin/
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
│
├── Frontend_User/
│   ├── public/
│   ├── src/
│   ├── index.html
│   └── package.json
│
├── IPLX11.zip
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mangaleswari12/IPLX11.git
```

```bash
cd IPLX11
```

### 2. Frontend User Setup

```bash
cd Frontend_User
npm install
npm run dev
```

### 3. Frontend Admin Setup

Open another terminal:

```bash
cd Frontend_Admin
npm install
npm run dev
```

### 4. Backend Setup

Open another terminal:

```bash
cd Backend
```

Create a Python virtual environment:

```bash
py -m venv venv
```

Activate the environment in Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

### 5. Database Configuration

- Install and start XAMPP.
- Start the MariaDB/MySQL database service.
- Create the required IPLX11 database.
- Configure the database connection details in the backend environment configuration.
- Ensure the backend can connect to the database.

---

## 🌐 Application URLs

| Application | URL |
|---|---|
| User Portal | http://localhost:5173 |
| Admin Portal | http://localhost:5174 |
| Backend API | http://127.0.0.1:8000 |

---

## 🔐 Security

- Password hashing
- JWT-based authentication
- Role-based access control
- Environment-based configuration

---

## 📱 Responsive Design

IPLX11 is designed to work across:

- Desktop
- Laptop
- Tablet
- Mobile devices

---

## 🎯 Project Objective

The main objective of IPLX11 is to develop a comprehensive IPL management platform that combines player statistics, team information, match details, player comparisons, and auction management in a single application.

---

## 👩‍💻 Developer

**Project Name:** IPLX11  
**Project Type:** Full Stack Web Application  
**Domain:** IPL Cricket Management

---

## 📄 License

This project is developed for educational and academic purposes.

---

**IPLX11 – Experience the Spirit of IPL Cricket! 🏏**