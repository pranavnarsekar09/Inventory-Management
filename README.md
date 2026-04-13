# Inventory Management System

Inventory Hub is a full-stack inventory management system built with a Spring Boot backend and a React frontend. It helps teams manage products, suppliers, stock operations, user roles, and dashboard insights from a single interface.

The project includes:
- A REST API built with Spring Boot, Spring Security, MongoDB, and JWT authentication
- A React + Vite + TypeScript frontend in `inventory-hub/`
- Role-based access for `ADMIN`, `MANAGER`, and `STAFF`
- A modern login/signup experience with light and dark mode

## Overview

Inventory Hub is designed for small to mid-sized inventory workflows where different team members need different permissions:
- `ADMIN` can manage products, suppliers, and users
- `MANAGER` can manage products and suppliers
- `STAFF` can view products and perform stock in/out actions

The backend handles authentication, authorization, product and supplier data, and stock movement persistence. The frontend provides the dashboard, tables, forms, export tools, theming, and route protection.

## Core Features

### Authentication
- User signup and login with JWT
- Stateless secured API requests
- Protected frontend routes
- Auto-logout when the token is missing, invalid, or expired
- Login/signup screen with:
  - Split-screen modern layout
  - Light and dark theme toggle
  - Password show/hide
  - Inline validation and error states

### User Roles
- Supported roles: `ADMIN`, `MANAGER`, `STAFF`
- The first registered user becomes `ADMIN`
- All later self-registered users default to `STAFF`
- Admin users can update other user roles from the Users page
- Logged-in users see their role badge in the app sidebar

### Product Management
- Create products
- View all products
- Update products
- Delete products
- Assign a supplier to a product
- Track:
  - name
  - description
  - price
  - quantity
  - minimum stock
  - supplier

### Stock Operations
- Stock in existing products
- Stock out existing products
- Low-stock and out-of-stock status indicators
- Quantity validation for stock-out operations
- Stock movement records are saved in MongoDB whenever stock changes

### Supplier Management
- Create suppliers
- View suppliers
- Update suppliers
- Delete suppliers
- Prevent deleting a supplier that is still assigned to products

### Dashboard
- Total product count
- Total supplier count
- Low-stock summary
- Out-of-stock summary
- Inventory value summary
- Top stock-level chart
- Quick stock-in actions from alert sections

### Product Page Utilities
- Product search
- Stock status filters:
  - All
  - In Stock
  - Low Stock
  - Out of Stock
- CSV export
- PDF export
- Inline stock in/out controls

### Supplier Page Utilities
- Supplier search
- Linked supplier statistics
- Card-based supplier details view

### UI / UX
- Sidebar navigation
- Responsive frontend layout
- Light and dark themes
- Toast notifications
- Modal-based forms
- Modern login/signup page

## Tech Stack

### Backend
- Java 21
- Spring Boot 4.0.5
- Spring Web MVC
- Spring Data MongoDB
- Spring Security
- JJWT
- Lombok

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui-style components
- Axios
- TanStack Query
- Recharts
- Sonner
- next-themes

## Project Structure

```text
inventory/
|-- src/
|   |-- main/
|   |   |-- java/com/inventory/
|   |   |   |-- config/
|   |   |   |-- controller/
|   |   |   |-- dto/
|   |   |   |-- model/
|   |   |   |-- repository/
|   |   |   |-- security/
|   |   |   `-- service/
|   |   `-- resources/
|   |       `-- application.properties
|   `-- test/
|-- inventory-hub/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |-- services/
|   |   `-- utils/
|   |-- package.json
|   `-- vite.config.ts
|-- pom.xml
`-- README.md
```

## Backend Architecture

### Main backend layers
- `controller/` exposes REST endpoints
- `service/` contains business logic
- `repository/` handles MongoDB access
- `security/` handles JWT generation and request authentication
- `config/` contains Spring Security, CORS, and API exception handling

### Important backend behavior
- Authentication tokens are signed with the secret configured in `application.properties`
- Sessions are stateless
- CORS is enabled for configured local frontend origins
- Validation and business errors are returned as JSON with a `message` field

### Current backend configuration
From `src/main/resources/application.properties`:

- App name: `inventory`
- MongoDB URI: `mongodb://localhost:27017/inventory_db`
- JWT expiration: `86400000` ms
- Default allowed origins:
  - `http://localhost:*`
  - `http://127.0.0.1:*`

## Frontend Architecture

The React app lives in `inventory-hub/`.

### Main frontend areas
- `pages/Auth.tsx`: login/signup screen
- `pages/Index.tsx` / dashboard routes
- `pages/Products.tsx`: products table, filters, export, stock actions
- `pages/Suppliers.tsx`: supplier management
- `pages/Users.tsx`: admin-only role management
- `components/AppSidebar.tsx`: navigation, logout, current role badge
- `services/api.ts`: API client, auth storage, token handling

### Theme behavior
- The frontend uses `next-themes`
- Theme preference is stored under `inventory-hub-theme`
- The auth page and the main app both support light and dark mode

## Role-Based Access Control

### Backend access rules

| Feature | ADMIN | MANAGER | STAFF |
| --- | --- | --- | --- |
| Sign up / Login | Yes | Yes | Yes |
| View Products | Yes | Yes | Yes |
| Create Products | Yes | Yes | No |
| Update Products | Yes | Yes | No |
| Delete Products | Yes | No | No |
| Stock In / Stock Out | Yes | Yes | Yes |
| View / Manage Suppliers | Yes | Yes | No |
| View Users | Yes | No | No |
| Update User Roles | Yes | No | No |

### First-user bootstrap rule
- The first account created in the system becomes `ADMIN`
- Every later signup becomes `STAFF`
- Admin can later promote users to `MANAGER` or `ADMIN`

## API Endpoints

### Auth
- `POST /auth/signup`
- `POST /auth/login`

Example request:

```json
{
  "username": "admin",
  "password": "secret123"
}
```

Example response:

```json
{
  "token": "jwt-token-here",
  "username": "admin",
  "role": "ADMIN"
}
```

### Products
- `GET /products`
- `GET /products/{id}`
- `POST /products`
- `PUT /products/{id}`
- `DELETE /products/{id}`
- `POST /products/{id}/stock-in?qty=10`
- `POST /products/{id}/stock-out?qty=5`

Example product payload:

```json
{
  "name": "Laptop",
  "description": "14-inch business laptop",
  "price": 65000,
  "quantity": 20,
  "minStock": 5,
  "supplierId": "supplier-id-here"
}
```

### Suppliers
- `GET /suppliers`
- `GET /suppliers/{id}`
- `POST /suppliers`
- `PUT /suppliers/{id}`
- `DELETE /suppliers/{id}`

Example supplier payload:

```json
{
  "name": "Tech Distributors",
  "contactPerson": "Amit Sharma",
  "phone": "9876543210",
  "email": "contact@techdistributors.com",
  "address": "Mumbai, India"
}
```

### Users
- `GET /users`
- `PATCH /users/{id}/role`

Example role update payload:

```json
{
  "role": "MANAGER"
}
```

## Data Model Summary

### AppUser
- `id`
- `username`
- `passwordHash`
- `role`
- `createdAt`

### Product
- `id`
- `name`
- `description`
- `price`
- `quantity`
- `minStock`
- `supplierId`

### Supplier
- `id`
- `name`
- `contactPerson`
- `phone`
- `email`
- `address`

### StockMovement
- `id`
- `productId`
- `type` (`IN` or `OUT`)
- `quantity`
- `date`

## Local Setup

## Prerequisites
- Java 21
- Node.js 18+ and npm
- MongoDB running locally

## 1. Clone the project

```bash
git clone <your-repository-url>
cd inventory
```

## 2. Start MongoDB

Make sure MongoDB is running locally on:

```text
mongodb://localhost:27017/inventory_db
```

If you use a different MongoDB URI, update:
- `src/main/resources/application.properties`

## 3. Run the backend

### Windows PowerShell

```powershell
.\mvnw.cmd spring-boot:run
```

### macOS / Linux

```bash
./mvnw spring-boot:run
```

Backend will start at:

```text
http://localhost:8080
```

## 4. Run the frontend

```powershell
cd inventory-hub
npm install
npm run dev
```

Frontend will start at:

```text
http://localhost:5173
```

## 5. Optional frontend environment

The frontend uses:

```text
VITE_BACKEND_URL
```

If not provided, it defaults to:

```text
http://localhost:8080
```

## Typical First Run Flow

1. Start MongoDB
2. Start the backend
3. Start the frontend
4. Open `http://localhost:5173`
5. Sign up the first user
6. That first user automatically becomes `ADMIN`
7. Add suppliers
8. Add products
9. Use stock in/out actions and manage roles if needed

## Build and Test

### Backend tests

```powershell
.\mvnw.cmd test
```

### Frontend tests

```powershell
cd inventory-hub
npm test -- --run
```

### Frontend production build

```powershell
cd inventory-hub
npm run build
```

## Current Product Status

### Fully working
- Auth signup/login
- JWT-protected backend
- Product CRUD
- Supplier CRUD
- User role management
- Dashboard metrics
- Product export to CSV/PDF
- Theme toggle
- Responsive login/signup page

### Important current limitation
- The `Stock Movements` page in the frontend currently shows demo-generated movement entries
- The backend does persist real stock movement records on stock in/out
- There is not yet a backend endpoint or frontend page that reads and displays those real persisted movement records

## Security Notes

- JWT secret is currently stored in `application.properties`
- For production use, move secrets to environment variables or a secure config store
- Default local CORS settings are configured for local development
- Passwords are stored using BCrypt hashing

## Troubleshooting

### Backend does not start
- Make sure Java 21 is installed
- Make sure MongoDB is running
- Check that port `8080` is free

### Frontend cannot connect to backend
- Make sure the backend is running on `http://localhost:8080`
- Check `VITE_BACKEND_URL` if you changed backend port/host
- Confirm CORS origins in `application.properties`

### Login fails for an existing user
- Confirm the username/password is correct
- Usernames are normalized to lowercase in the backend
- If the token is invalid or expired, the frontend clears the session automatically

### Supplier deletion fails
- A supplier cannot be deleted while products are still assigned to it

### Stock-out fails
- Stock-out is blocked if product quantity is lower than the requested amount

## Possible Next Improvements

- Real stock movement history API and UI
- Refresh token support
- Password reset flow
- Search/filter for dashboard widgets
- Docker setup
- Seed data script
- CI pipeline
- Production deployment guide

## Author Notes

This repository is structured as a complete academic/full-stack project with separate backend and frontend applications in one workspace. The main implementation focus is:
- secure authentication
- role-aware inventory operations
- clean frontend usability
- practical admin controls

If you continue development, the best next step is implementing a real stock movement history endpoint and connecting the frontend `Stock Movements` page to live backend data.
