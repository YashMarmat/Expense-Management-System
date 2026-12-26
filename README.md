# Personal Expense Management System

A full-stack personal finance management application designed to help users record, manage, monitor and analyse their income, expenses and monthly budgets.

This project was developed as part of the M.Tech Computer Science and Engineering programme.

## Project Features

- Multi-user registration and login
- JWT-based authentication
- Personalised financial dashboard
- Income and expense management
- Transaction creation, modification and deletion
- Category management
- Monthly budget planning and tracking
- Expense analytics and visualisation
- Weekly, monthly and custom date-range reports
- User profile management
- User-specific financial data isolation

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Styling | Plain CSS |
| Backend | Python Flask |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Communication | REST API |
| Backend Testing | Pytest |
| Version Control | Git and GitHub |

## System Architecture

```text
React Single Page Application
             |
         REST API
             |
      Python Flask
             |
        SQLAlchemy
             |
          SQLite
```

The application follows a layered client-server architecture, separating the presentation layer, business logic and database operations.

## Repository Structure

```text
Expense-Management-System/
├── backend/       # Flask REST API and database
├── frontend/      # React Single Page Application
└── README.md      # Project documentation
```

## Getting Started

Clone the repository:

```bash
git clone https://github.com/YashMarmat/Expense-Management-System.git
cd Expense-Management-System
```

Follow the individual setup instructions:

- [Backend Setup and API Documentation](./backend/README.md)
- [Frontend Setup and Documentation](./frontend/README.md)

The backend development server runs on:

http://127.0.0.1:5001

## Security and Data Management

- Secure password hashing
- Token-based authentication
- User-specific access control
- Server-side input validation
- Relational database constraints
- Integer-based monetary calculations
- Environment-based configuration

## Testing

The backend includes automated tests using Pytest to verify authentication, transaction management, category management, budget calculations, reporting and multi-user data isolation.

## Academic Project Details

**Project Title:** Design and Development of a Personal Expense Management System Using React and Python Flask

**Programme:** Master of Technology (M.Tech)

**Specialisation:** Computer Science and Engineering

## Author

**Yash Marmat**

M.Tech – Computer Science and Engineering
