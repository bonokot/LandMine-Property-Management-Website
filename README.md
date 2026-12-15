# LandMine – Property Management System

A full-stack property management web application built with **React, Node.js, Express.js and MySQL**. LandMine provides a platform for discovering properties, managing property listings, handling enquiries and administering property-related activities through role-based functionality.

The project demonstrates practical full-stack development, REST API implementation, relational database design, authentication and layered backend architecture.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Screenshots](#screenshots)
- [Security](#security)
- [Database](#database)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

LandMine is a property management platform designed to streamline the process of discovering, listing and managing properties.

The application supports multiple user roles, providing functionality tailored to buyers, sellers and administrators.

Users can browse available properties, explore detailed property information and submit enquiries. Sellers can create and manage property listings, while administrators can oversee the platform and review submitted listings.

The application was developed with an emphasis on maintainable software architecture, separation of concerns, secure authentication and efficient database management.

## Features

### Property Discovery
- Browse available property listings.
- Search and filter properties.
- Explore different property categories.
- View detailed property information and images.
- Browse featured properties.

### User Authentication
- User login and authentication.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected application functionality.

### Seller Management
- Dedicated seller dashboard.
- Create new property listings.
- Edit existing property listings.
- Manage submitted listings.
- View property-related enquiries.

### Administrator Management
- Dedicated administrator dashboard.
- Review submitted property listings.
- Approve or reject property listings.
- Manage listing approval workflows.
- Access system management functionality.

### Property Enquiries and Payments
- Submit enquiries relating to property listings.
- Manage property-related enquiries.
- Mock payment functionality for demonstrating the listing payment workflow.

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development and reusable UI components. |
| JavaScript | Application logic and functionality. |
| Node.js | Backend JavaScript runtime. |
| Express.js | REST API development and routing. |
| MySQL | Relational database management. |
| SQL | Database queries and data manipulation. |
| JWT | User authentication. |
| bcrypt | Password hashing. |
| CSS | Application styling and responsive layouts. |
| Vite | Frontend development and build tooling. |
| Git & GitHub | Version control and source code management. |

## System Architecture

LandMine follows a layered backend architecture consisting of three primary layers:

### 1. Repository Layer
- Responsible for database interactions.
- Contains SQL queries and database operations.
- Handles data retrieval, insertion, updating and deletion.

### 2. Service Layer
- Contains application business logic.
- Implements business rules and validation.
- Coordinates operations between controllers and repositories.

### 3. Controller Layer
- Handles incoming HTTP requests.
- Processes request parameters and request bodies.
- Invokes the appropriate service methods.
- Returns HTTP responses to the frontend.

The frontend communicates with the backend through RESTful API endpoints.

This architecture promotes separation of concerns, maintainability and code reusability by keeping database operations, business logic and HTTP request handling separate.

## Screenshots

The following screenshots showcase the application's interface and key functionalities.

### Homepage

![LandMine Homepage](screenshots/homepage.png)

### Property Discovery

![Browse Property Listings](screenshots/browse-listings.png)

### Property Details

![Property Details](screenshots/property-details.png)

### Seller Dashboard

![Seller Dashboard](screenshots/seller-dashboard.png)

### Administrator Dashboard

![Administrator Dashboard](screenshots/admin-dashboard.png)

### Property Listing Management

![Create Property Listing](screenshots/create-listing.png)

### Property Enquiries

![Property Inquiries](screenshots/inquiries.png)

### Payment Interface

![Mock Payment Interface](screenshots/payment.png)

## Security

Security considerations were incorporated into the application's backend implementation.

Key security measures include:

- **Password Hashing:** bcrypt is used to hash passwords before they are stored in the database.
- **JWT Authentication:** JSON Web Tokens are used to authenticate users and manage authenticated sessions.
- **Role-Based Access Control:** Access to protected functionality is restricted according to user roles.
- **Protected API Endpoints:** Backend middleware helps prevent unauthorised access to restricted resources.
- **Environment Variables:** Sensitive configuration information is managed through environment variables rather than being hardcoded into the application.

## Database

LandMine uses MySQL as its relational database management system.

The database was designed to support the application's property management functionality and maintain relationships between the different entities.

SQL scripts are included in the repository to facilitate database creation, initialisation and data population.

## Project Structure

The project is organised into a backend located in the root directory and a dedicated frontend directory.

```text
LandMine/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── config/
├── controllers/
├── middleware/
├── repositories/
├── routes/
├── services/
│
├── database/
│   └── SQL scripts
│
├── screenshots/
│   ├── homepage.png
│   ├── browse-listings.png
│   ├── property-details.png
│   ├── seller-dashboard.png
│   ├── admin-dashboard.png
│   ├── create-listing.png
│   ├── inquiries.png
│   └── payment.png
│
├── package.json
├── .env.example
└── README.md
```

*Note: This is a simplified representation of the project structure.*

## Installation and Setup

### Prerequisites

Ensure that the following are installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/)
- [MySQL Workbench](https://dev.mysql.com/downloads/workbench/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd LandMine
```

### 2. Configure the Database

1. Start your MySQL server.
2. Open MySQL Workbench and connect to your local MySQL instance.
3. Create a database named `LandMineDB`.
4. Locate the SQL scripts provided in the repository.
5. Execute the scripts in the appropriate order to create the tables and populate initial data.

Ensure the database has been successfully initialised before starting the backend.

### 3. Install Backend Dependencies

From the project root directory:

```bash
npm install
```

### 4. Install Frontend Dependencies

Navigate to the frontend directory:

```bash
cd frontend
npm install
```

## Environment Configuration

Create a `.env` file in the project root directory.

Use the following template, ensuring that the variable names correspond to those used by the backend configuration:

```env
PORT=8080

DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=LandMineDB

JWT_SECRET=your_secure_jwt_secret
```

**Important:**
- Replace the placeholder values with your local configuration.
- Never commit your actual `.env` file or sensitive credentials to GitHub.
- Use the provided `.env.example` as a reference for configuration.

## Running the Application

Both the backend and frontend development servers must be running.

### Start the Backend

From the project root:

```bash
npm run dev
```

The backend is configured to run on port `8080`.

### Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm run dev
```

Vite will provide a local development URL, typically:

```text
http://localhost:5173
```

Open the displayed URL in your browser to access the application.

---

## Future Improvements

Potential areas for further development include:

- Integration with a real payment gateway.
- Advanced property search and filtering.
- Interactive maps and location-based property discovery.
- Automated email notifications.
- Enhanced reporting and analytics.
- Automated testing and expanded test coverage.

## Author

**Thapelo Bonoko**

Software Developer | Full-Stack Development

- GitHub: [GitHub Profile](https://github.com/YOUR_USERNAME)
- LinkedIn: [LinkedIn Profile](https://www.linkedin.com/in/thapelobonoko/)

---

*LandMine was developed as an academic software engineering project, demonstrating full-stack web development, RESTful API design, relational database management and secure application development.*