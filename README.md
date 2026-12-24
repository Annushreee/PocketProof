<div align="center">

# PocketProof

### Personal Expense Tracker

*Track your expenses. Understand your spending. Stay in control.*

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat&logo=mysql&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat&logo=amazonaws&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=flat&logo=nginx&logoColor=white)
![PM2](https://img.shields.io/badge/PM2-2B037A?style=flat&logo=pm2&logoColor=white)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Security](#security)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Overview

**PocketProof** is a full-stack web application for managing personal finances. It lets users record income and expenses, review their transaction history, and understand their spending habits through an interactive dashboard with visual analytics.

The platform includes secure authentication, flexible categorization, a premium membership tier powered by Cashfree, and AI-assisted functionality via the Gemini API. It is built with a responsive interface that works across desktop and mobile devices.

---

## Key Features

| Area | Description |
|---|---|
| **Authentication** | Registration and login with bcrypt password hashing and session-based authentication |
| **Expense Management** | Add, edit, and delete expenses |
| **Income Tracking** | Record income alongside expenses for a complete financial picture |
| **Categorization** | Categories, subcategories, and user-defined custom categories |
| **Dashboard & Analytics** | Financial summaries and chart-based visualization of expense distribution |
| **Transaction History** | View and manage all financial records in one place |
| **Premium Membership** | Payment gateway integration with Cashfree |
| **Leaderboard** | Compare user activity through a leaderboard |
| **Password Recovery** | Email-based password reset, delivered via Brevo |
| **AI Functionality** | AI-powered features using the Gemini API |
| **Responsive Design** | Optimized for desktop and mobile screens |

---

## Tech Stack

**Frontend**

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Client-side functionality |

**Backend**

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | Web framework and REST APIs |
| MySQL / MySQL2 | Relational database and connectivity |
| Knex.js | Database migrations |
| bcrypt | Password hashing |
| express-session | Session management |

**Integrations**

| Service | Purpose |
|---|---|
| Cashfree | Payment gateway for premium membership |
| Brevo | Transactional email delivery |
| Gemini API | AI-powered functionality |
| AWS S3 | Cloud storage |

**Infrastructure & DevOps**

| Technology | Purpose |
|---|---|
| AWS EC2 | Application hosting |
| AWS RDS | Managed MySQL database |
| Nginx | Reverse proxy |
| PM2 | Process management |
| Jenkins | CI/CD pipeline *(planned)* |

---

## Project Structure

```text
PocketProof/
├── config/
│   └── db.js                  # Database connection
├── middleware/                # Custom Express middleware
├── migrations/                # Knex database migrations
├── public/                    # Static frontend assets
│   ├── css/
│   ├── js/
│   ├── signup.html
│   ├── login.html
│   ├── home.html
│   ├── expenses.html
│   └── ...
├── routes/
│   ├── authRoutes.js          # Authentication
│   ├── expenseRoutes.js       # Expenses and income
│   ├── premiumRoutes.js       # Premium membership and payments
│   └── leaderboardRoutes.js   # Leaderboard
├── services/                  # Business logic and integrations
├── knexfile.js                # Knex configuration
├── package.json
└── server.js                  # Application entry point
```

> The structure above highlights the main folders and files.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended) and npm
- [MySQL](https://www.mysql.com/) server
- API credentials for the external integrations you intend to use (Cashfree, Brevo, Gemini, AWS)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Annushreee/PocketProof.git
cd PocketProof
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file in the project root. See [Environment Variables](#environment-variables) for the full list.

**4. Set up the database**

```sql
CREATE DATABASE pocketproof;
```

Then run the migrations:

```bash
npx knex migrate:latest
```

**5. Start the application**

```bash
# Production
npm start

# Development
npm run dev
```

The app will be available at **http://localhost:3000**.

---

## Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=3000
APP_URL=http://localhost:3000
SESSION_SECRET=your_session_secret
LOG_LEVEL=info

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=pocketproof

# AWS
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=

# Email (Brevo)
BREVO_API_KEY=
BREVO_SENDER_EMAIL=

# Payments (Cashfree)
CASHFREE_APP_ID=
CASHFREE_SECRET_KEY=

# AI (Gemini)
GEMINI_API_KEY=
```

> **Important:** Never commit your `.env` file or expose API keys, database passwords, or AWS credentials in version control.

---

## Deployment

PocketProof is deployed on AWS using a standard reverse-proxy architecture.

### Architecture

```text
        User / Browser
              │
              ▼
           Nginx
              │
              ▼
     Node.js + Express
        (PM2 managed)
              │
              ▼
        Amazon RDS
           MySQL
```

| Component | Role |
|---|---|
| Amazon EC2 | Hosts the Node.js application |
| Amazon RDS | Hosts the managed MySQL database |
| Nginx | Reverse proxy for incoming HTTP requests |
| PM2 | Keeps the Node.js process running and restarts it on failure |
| Jenkins | Automates build and deployment *(planned)* |

### Planned CI/CD Pipeline

1. A developer pushes code to GitHub.
2. Jenkins detects the change and checks out the latest source.
3. Dependencies are installed and tests are executed.
4. The updated build is deployed to EC2.
5. PM2 restarts the application.

---

## Security

- Passwords are hashed with **bcrypt**.
- User sessions are managed with **express-session**.
- Secrets and credentials are stored in environment variables.
- Sensitive configuration files are excluded from Git via `.gitignore`.
- **AWS security groups** restrict network access to the infrastructure.

---

## Roadmap

- [ ] Automated testing and CI/CD with Jenkins
- [ ] Enhanced financial reports and analytics
- [ ] Additional spending insights
- [ ] Improved dashboard functionality
- [ ] HTTPS configuration and production security hardening

---
## Screenshots 
Login page - <img width="1917" height="955" alt="image" src="https://github.com/user-attachments/assets/79b2d7de-8e2d-4084-8780-434cdd4996d8" />

Home page - <img width="1917" height="865" alt="image" src="https://github.com/user-attachments/assets/57a4f7f8-5fe3-4826-bcad-2965c24fcad2" />

premium dashboard - <img width="1917" height="903" alt="image" src="https://github.com/user-attachments/assets/e9790a18-6d30-4d44-84d0-9427b8be9a60" />

payment feature - <img width="1917" height="913" alt="image" src="https://github.com/user-attachments/assets/893f53b5-0c95-4b68-a90c-ece028b01097" />
---
## Author

**Anushree Kekapure**
GitHub: [@Annushreee](https://github.com/Annushreee)

---

<div align="center">

*PocketProof — Track your expenses. Understand your spending. Stay in control.*

</div>
