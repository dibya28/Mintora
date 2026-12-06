# Mintora 💸
### Smart Personal Finance Management Platform

**Mintora** is a modern full-stack personal finance management application designed to help users take control of their finances through intelligent tracking, budgeting, savings management, and AI-powered financial insights.

The platform provides a centralized dashboard where users can monitor their financial activities, understand spending patterns, manage budgets, track savings goals, and make better financial decisions.

---

## ✨ Key Features

- **Personalized Dashboard:** Get an overview of income, expenses, balances, and financial activities.
- **Income & Expense Tracking:** Record, organize, and monitor financial transactions.
- **Budget Management:** Create budgets and monitor spending against financial limits.
- **Savings Goals:** Set financial targets and track savings progress.
- **Recurring Transactions:** Manage regularly occurring income and expenses.
- **Financial Analytics:** Visualize spending patterns and financial performance through interactive charts.
- **AI-Powered Financial Insights:** Generate intelligent financial observations and recommendations using Google Gemini API.
- **Financial Health Monitoring:** Get an overview of financial health through organized financial data.
- **Secure Authentication:** Firebase Authentication with Google Sign-In.
- **Transaction Management:** Maintain and organize personal financial records.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript (JSX)
- Tailwind CSS
- Framer Motion
- Recharts

### Backend
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- REST APIs
- JWT Authentication

### Database & Authentication
- MySQL
- Firebase Authentication
- Google Sign-In

### AI Integration
- Google Gemini API
- Rule-based financial analysis and fallback logic

### Development Tools
- Visual Studio Code
- IntelliJ IDEA
- Git & GitHub
- Maven
- Postman

## 🏗️ Application Architecture

Mintora follows a full-stack architecture with a React-based frontend communicating with a Java Spring Boot backend through REST APIs.

```text
                 MINTORA
                    |
          +---------+---------+
          |                   |
       FRONTEND             BACKEND
          |                   |
      React.js            Spring Boot
          |                   |
      Tailwind CSS         REST APIs
          |                   |
      Recharts           Spring Security
          |                   |
      Framer Motion       Spring Data JPA
          |                   |
          +---------+---------+
                    |
                  MySQL
                    |
             Financial Data

          Firebase Authentication
                    |
              Google Sign-In

             Google Gemini API
                    |
          AI Financial Insights
```

## 📂 Project Structure

```text
Mintora/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── ...
│
├── screenshots/
│
├── README.md
└── .gitignore
```

## 🔐 Security

- Firebase Authentication for user authentication.
- Google Sign-In integration.
- JWT-based authentication for protected backend operations.
- Backend API security using Spring Security.
- Environment-based configuration for sensitive credentials.


## 🚀 Vision

Mintora aims to simplify personal financial management by combining traditional financial tracking with intelligent insights.

The goal is to help individuals understand their financial habits, develop better spending practices, and make informed financial decisions through a single, intuitive platform.

## 👨‍💻 Developer

**Dibya**

- GitHub: [@dibya28](https://github.com/dibya28)

---

⭐ If you find Mintora interesting, consider giving this repository a star!
