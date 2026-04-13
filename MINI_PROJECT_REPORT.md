# INVENTORY MANAGEMENT SYSTEM

## UG Mini Project Report

### Cover Page Template

Submitted by: **[Student Name]**  
Register Number: **[Register Number]**  
Programme: **[Programme / Branch]**  
Institution: **[College Name]**  
Department: **[Department Name]**  
University: **[University Name]**  
Month and Year: **April 2026**

Project Title: **Inventory Management System**

Submitted in partial fulfillment of the requirements for the award of the degree of **Bachelor of Engineering / Bachelor of Technology in [Branch Name]**.

Guide: **[Guide Name]**  
Designation: **[Guide Designation]**

Head of Department: **[HOD Name]**

---

## Certificate Template

This is to certify that the mini project report entitled **"Inventory Management System"** is a bonafide work carried out by **[Student Name]**, **[Register Number]**, of the Department of **[Department Name]**, **[College Name]**, during the academic year **2025-2026**, in partial fulfillment of the requirements for the award of the degree of **Bachelor of Engineering / Bachelor of Technology in [Branch Name]**.

The project work has been carried out under my supervision and guidance.

Place: **[Place]**  
Date: **[Date]**

Signature of the Guide: ____________________  
Name: **[Guide Name]**

Signature of the Head of the Department: ____________________  
Name: **[HOD Name]**

---

## Declaration Template

I hereby declare that the project work entitled **"Inventory Management System"** submitted by me is a record of original work carried out by me under the guidance of **[Guide Name]** and has not formed the basis for the award of any degree, diploma, associate ship, fellowship, or any other similar title or recognition.

Signature of the Student: ____________________  
Name: **[Student Name]**  
Register Number: **[Register Number]**

---

## Abstract

Inventory handling is a fundamental activity in retail stores, warehouses, laboratories, and small businesses. Many organizations still depend on manual stock registers or spreadsheets, which often lead to duplicate entries, missing updates, stock shortages, and poor visibility into available items. To address these issues, this mini project presents an **Inventory Management System** developed as a modern web-based application for maintaining product records, monitoring stock levels, and managing stock inflow and outflow operations.

The system is implemented using a **Spring Boot** backend, a **React + TypeScript** frontend, and **MongoDB** as the database. It supports core product operations such as adding, editing, viewing, and deleting items. It also provides stock-in and stock-out workflows, low-stock identification, out-of-stock alerts, inventory value calculation, dashboard-level analytics, and export support for CSV and PDF reports. The frontend is designed to be responsive and user-friendly, while the backend exposes RESTful APIs to support scalable communication between client and server.

The project demonstrates how full-stack web technologies can be applied to solve an everyday operational problem in an efficient and maintainable manner. The developed solution reduces manual effort, improves visibility of stock data, and provides a foundation for future extensions such as authentication, supplier management, barcode scanning, and real-time movement history.

---

## Table of Contents

1. Graphical Abstract  
2. Chapter 1: Introduction  
3. Chapter 2: Design Procedure  
4. Chapter 3: Results, Analysis and Validation  
5. Chapter 4: Conclusion and Future Work  
6. References  
7. Appendix: User Manual

---

## Graphical Abstract

**Problem:** Manual inventory tracking causes errors, delayed stock updates, and poor decision-making.

**Input Layer**
- Product name
- Price
- Current quantity
- Minimum stock threshold
- Stock-in quantity
- Stock-out quantity

**Processing Layer**
- Product CRUD operations
- Quantity update logic
- Low-stock detection
- Out-of-stock detection
- Inventory valuation
- Stock movement recording
- Report export

**Storage Layer**
- MongoDB collections:
- `products`
- `stock_movements`

**Output Layer**
- Dashboard statistics
- Product list and filters
- Low stock alerts
- Stock movement handling
- Exported CSV and PDF reports

**Technology Stack**
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Spring Boot, Java 21
- Database: MongoDB
- Communication: REST API over HTTP

---

# Chapter 1: Introduction

## 1.1 Introduction

Inventory management plays a key role in organizations that maintain physical products. Every item entering or leaving stock must be recorded properly to avoid loss, overstocking, and stock shortages. In small and medium-scale environments, this process is often managed using notebooks, spreadsheets, or disconnected software tools. Such methods are time-consuming and increase the chance of human error.

This project proposes an **Inventory Management System** that digitalizes day-to-day stock operations through a centralized web application. The system enables users to maintain product records, update stock levels, identify products nearing shortage, and observe key inventory statistics in a dashboard. The solution is suitable for academic demonstration and can be adapted for real operational use with additional enhancements.

## 1.2 Identification of Client Need

The practical need behind the project arises from the difficulty of maintaining accurate stock information in a manual environment. A typical user, such as a shop manager, stock clerk, lab assistant, or small business owner, needs the following:

- A centralized list of products
- Quick methods to add and update item information
- Immediate visibility into low-stock and out-of-stock products
- Safe stock-in and stock-out operations
- Summary-level inventory statistics
- Exportable reports for review and documentation

The developed system addresses these needs with an accessible browser-based interface connected to a persistent backend service.

## 1.3 Relevant Contemporary Issues

Modern businesses rely heavily on accurate and timely data. Poor inventory visibility can result in delayed customer service, loss of revenue, inaccurate purchasing decisions, and unnecessary carrying cost. Contemporary digital transformation efforts increasingly focus on replacing spreadsheets and manual registers with lightweight web platforms that provide:

- Always-available data access
- Consistent update workflows
- Better reporting support
- Easier integration with future systems

This project aligns with that trend by offering a low-cost and extensible digital inventory solution.

## 1.4 Problem Identification

The main problem addressed in this project is the inefficiency of manual or semi-manual inventory tracking systems. The specific issues are:

- Product data may be duplicated or entered inconsistently.
- Quantity updates may be forgotten or applied late.
- Low-stock items may not be noticed in time.
- Inventory valuation is difficult to calculate manually.
- Tracking stock movement history is cumbersome.
- Report generation requires repeated manual effort.

These issues justify the need for a simple and integrated inventory management platform.

## 1.5 Aim of the Project

To design and implement a web-based Inventory Management System that supports efficient product management, stock monitoring, stock transactions, and reporting through a modern full-stack architecture.

## 1.6 Objectives

The objectives of the project are:

- To create a backend API for product and stock operations
- To design a responsive frontend interface for inventory management
- To store and retrieve inventory data using MongoDB
- To provide stock-in and stock-out functionality
- To identify low-stock and out-of-stock products automatically
- To compute inventory summary metrics such as stock count and total value
- To support report export in CSV and PDF formats

## 1.7 Scope of the Project

The scope of the current project includes:

- Product creation, reading, updating, and deletion
- Stock quantity updates through stock-in and stock-out actions
- Dashboard analytics
- Product search and filtering
- Export of visible product data
- Persistent storage using MongoDB

The current version does not include:

- User authentication and role-based access
- Supplier or purchase order modules
- Barcode scanning
- Multi-warehouse support
- Billing or sales integration

## 1.8 Timeline

The work for this mini project can be summarized as follows:

| Phase | Activity | Duration |
|---|---|---|
| Phase 1 | Problem identification and requirement collection | 1 week |
| Phase 2 | Literature study and technology selection | 1 week |
| Phase 3 | Database, backend, and API design | 1 week |
| Phase 4 | Frontend design and development | 2 weeks |
| Phase 5 | Integration and testing | 1 week |
| Phase 6 | Documentation and report preparation | 1 week |

## 1.9 Organization of the Report

The report is organized into four chapters. Chapter 1 introduces the problem, objectives, and scope. Chapter 2 presents the design procedure, technology choices, constraints, and system flow. Chapter 3 discusses implementation results, analysis, and validation. Chapter 4 concludes the work and proposes future enhancements. References and a user manual are included at the end.

---

# Chapter 2: Design Procedure

## 2.1 Design Concept Generation

The project was designed as a three-layer web application:

- Presentation layer using React and TypeScript
- Business logic layer using Spring Boot services and controllers
- Data layer using MongoDB repositories

This architecture was selected because it separates user interface logic from server-side processing and data persistence, thereby improving maintainability and extensibility.

## 2.2 Evaluation and Selection of Specifications / Features

The initial feature candidates for the system were:

- Product master management
- Stock level monitoring
- Reorder alert support
- Transaction history
- Inventory statistics
- Export of reports
- User authentication
- Supplier module

After evaluating the time available for a mini project and the importance of core inventory operations, the selected features were:

- Add product
- Edit product
- Delete product
- View all products
- Search and filter products
- Stock-in operation
- Stock-out operation
- Low-stock and out-of-stock identification
- Dashboard metrics
- CSV and PDF export

Authentication, supplier management, and advanced reporting were reserved for future work.

## 2.3 Constraints and Design Considerations

### 2.3.1 Technical Constraints

- The system should work with commonly available developer tools.
- The backend should be lightweight and easy to run locally.
- The frontend should provide a responsive browser interface.
- Data should persist across application restarts.
- The implementation should be feasible within mini project duration.

### 2.3.2 Economic Considerations

The solution is cost-effective because it uses open-source technologies:

- Java and Spring Boot
- React and TypeScript
- MongoDB Community Edition
- Vite and Tailwind CSS

This makes the project suitable for educational institutions and small organizations with limited budgets.

### 2.3.3 Environmental Considerations

Digitizing stock records reduces paper-based inventory maintenance. Report exports can be selectively generated when needed instead of maintaining physical log books continuously.

### 2.3.4 Health and Safety Considerations

The project is software-based and does not involve direct physical risk. Indirectly, better stock visibility can support safer operations in environments where critical items should not run out.

### 2.3.5 Professional, Ethical, Social and Political Issues

The system must maintain data integrity because incorrect stock information can affect operational decisions. Ethical software practice requires:

- Accurate data handling
- Clear user feedback
- Avoidance of misleading reports
- Proper protection of stored information in future production deployment

Socially, digitized inventory systems help users work more efficiently and reduce repetitive manual tasks.

## 2.4 Feasibility Analysis

### 2.4.1 Technical Feasibility

The project is technically feasible because the selected stack is well-supported, modular, and suitable for CRUD-driven business applications. Spring Boot simplifies API development, while React provides reusable components and a responsive user experience.

### 2.4.2 Operational Feasibility

The interface is straightforward and suited for day-to-day users. Product operations and stock transactions are presented through forms and action buttons, which reduces learning effort.

### 2.4.3 Economic Feasibility

No proprietary tools are required for development or deployment in a local environment. Therefore the project is economically feasible for academic execution.

### 2.4.4 Schedule Feasibility

The implemented feature set fits well within a mini project timeline because it focuses on essential inventory operations without attempting a full enterprise-scale ERP solution.

## 2.5 Alternative Designs Considered

### Alternative 1: Spreadsheet-based Inventory Tracking

Advantages:
- Very low setup effort
- Familiar interface for many users

Disadvantages:
- Poor validation
- Difficult collaboration
- No centralized workflow
- Limited reporting and automation

### Alternative 2: Desktop Application

Advantages:
- Can run offline
- Potentially simple for a single-machine setup

Disadvantages:
- Limited portability
- Harder deployment and update process
- Less suitable for browser-based access

### Alternative 3: Web-Based Full-Stack Application

Advantages:
- Accessible through browser
- Easier separation of concerns
- Better future scalability
- Simple integration with database and exports

Disadvantages:
- Requires frontend-backend integration
- Depends on proper server and database setup

### Selected Design

The web-based full-stack application was selected because it provides the best balance of usability, extensibility, and academic value.

## 2.6 System Architecture

The architecture of the project is shown conceptually below.

```text
User
  |
  v
React Frontend (Vite + TypeScript)
  |
  v
REST API (Spring Boot Controllers)
  |
  v
Service Layer (Business Logic)
  |
  v
MongoDB Repositories
  |
  v
MongoDB Database
```

### Frontend Responsibilities

- Dashboard rendering
- Product listing and filters
- Form-based product input
- Stock movement dialogs
- Export buttons
- Notification messages

### Backend Responsibilities

- Product CRUD endpoints
- Stock-in and stock-out business logic
- Validation for insufficient stock in stock-out operation
- Storage of product and movement records

### Database Responsibilities

- Persistent storage of products
- Persistent storage of stock movement entries

## 2.7 Module Description

### 2.7.1 Product Management Module

This module supports:

- Adding new products
- Editing product name, price, quantity, and minimum stock
- Deleting products
- Displaying all products

### 2.7.2 Dashboard Module

This module provides:

- Total number of products
- Number of low-stock products
- Number of out-of-stock products
- Total inventory value
- Graphical bar chart of stock levels

### 2.7.3 Stock Management Module

This module supports:

- Stock-in updates
- Stock-out updates
- Automatic quantity change
- Validation against negative stock
- Creation of backend stock movement records

### 2.7.4 Reporting Module

This module supports:

- CSV export of filtered products
- PDF export of filtered products

## 2.8 Data Design

### Product Entity

| Field | Type | Description |
|---|---|---|
| `id` | String | Unique identifier |
| `name` | String | Product name |
| `price` | double | Unit price |
| `quantity` | int | Available stock |
| `minStock` | int | Minimum stock threshold |

### StockMovement Entity

| Field | Type | Description |
|---|---|---|
| `id` | String | Unique identifier |
| `productId` | String | Related product id |
| `type` | String | `IN` or `OUT` |
| `quantity` | int | Quantity moved |
| `date` | LocalDateTime | Date and time of operation |

## 2.9 API Design

The backend exposes the following major REST endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/products` | Create a product |
| `GET` | `/products` | Get all products |
| `GET` | `/products/{id}` | Get product by id |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |
| `POST` | `/products/{id}/stock-in?qty=n` | Increase stock |
| `POST` | `/products/{id}/stock-out?qty=n` | Decrease stock |

## 2.10 Flowchart

```text
Start
  |
  v
Open application
  |
  v
Choose action
  |
  +--> Add / Edit Product --> Validate input --> Save to database
  |
  +--> Stock In --> Fetch product --> Increase quantity --> Save product --> Save movement
  |
  +--> Stock Out --> Fetch product --> Check available quantity
                           |                     |
                           | yes                 | no
                           v                     v
                    Reduce quantity         Show error
                           |
                           v
                    Save product and movement
  |
  v
Refresh dashboard / table
  |
  v
Generate report if needed
  |
  v
End
```

## 2.11 Implementation Plan

The implementation was carried out in the following order:

1. Create MongoDB-linked backend models and repositories.
2. Implement product CRUD operations in service and controller layers.
3. Implement stock-in and stock-out business logic.
4. Build frontend pages for dashboard, product management, and stock operations.
5. Integrate frontend API services with backend endpoints.
6. Add filtering, search, and export functionality.
7. Test the complete workflow and prepare documentation.

---

# Chapter 3: Results, Analysis and Validation

## 3.1 Implementation Overview

The project has been implemented as a working full-stack inventory application. The backend is built in Java 21 using Spring Boot and exposes REST endpoints for product and stock management. The frontend is built using React with TypeScript and communicates with the backend through Axios-based API calls. MongoDB is used to store products and stock movement records.

## 3.2 Tools and Technologies Used

| Category | Tool / Technology |
|---|---|
| Programming Language | Java 21, TypeScript |
| Backend Framework | Spring Boot |
| Frontend Library | React |
| Build / Bundler | Maven, Vite |
| Database | MongoDB |
| Styling | Tailwind CSS |
| Data Fetching | Axios |
| Testing | JUnit / Spring test starter, Vitest |
| Reporting | jsPDF, jspdf-autotable |

## 3.3 Major Screens / Functional Results

### 3.3.1 Dashboard

The dashboard displays:

- Total product count
- Low-stock count
- Out-of-stock count
- Total inventory value
- Bar chart showing stock levels of up to ten products
- Quick low-stock and restock alerts

This screen helps users understand the overall status of inventory without reading detailed tables.

### 3.3.2 Product Page

The product page supports:

- Product search by name
- Filter by all, in-stock, low-stock, and out-of-stock states
- Add product dialog
- Edit product dialog
- Delete action with confirmation
- Stock-in and stock-out actions
- Export to CSV and PDF

This module provides the main operational workspace of the application.

### 3.3.3 Stock Movement Handling

When stock is added or removed, the backend updates product quantity and stores a movement entry in the `stock_movements` collection. This reflects proper inventory transaction handling at the service layer.

### 3.3.4 Reporting

Users can export the currently filtered product list as:

- CSV
- PDF

This is useful for documentation, sharing, and offline review.

## 3.4 Analysis of Results

The developed system successfully meets the core objectives of the mini project. The analysis of project performance is as follows:

### Accuracy

The backend ensures that product data is stored centrally in MongoDB. Quantity changes are reflected consistently when stock-in and stock-out operations are performed.

### Usability

The interface is simple, form-based, and organized into dashboard and product pages. Search, status badges, action icons, and toast notifications improve user interaction.

### Efficiency

The application reduces manual effort in product maintenance and stock calculation. Summary statistics and automatic low-stock detection reduce the time spent on repetitive checking.

### Maintainability

The project separates frontend, backend, and persistence concerns. This makes future improvements easier to implement.

## 3.5 Validation

The project was validated by checking the following scenarios:

| Test Scenario | Expected Result | Outcome |
|---|---|---|
| Add a product | Product appears in list | Successful |
| Edit a product | Updated values are shown | Successful |
| Delete a product | Product is removed | Successful |
| Stock in a product | Quantity increases | Successful |
| Stock out within available quantity | Quantity decreases | Successful |
| Stock out beyond available quantity | Error is raised | Successful |
| Search by product name | Matching items are shown | Successful |
| Filter by stock status | Correct subset is shown | Successful |
| Export products | File downloads successfully | Successful |

## 3.6 Limitations Observed

The current implementation has a few limitations:

- The frontend stock movements page currently shows demo-generated movement entries rather than fetching actual movement records from the backend.
- No authentication or authorization is implemented.
- Error handling can be improved with more user-friendly validation messages.
- There is no audit trail by user identity because user accounts are not present.

These limitations do not affect the demonstration of the core inventory workflow, but they should be addressed in an extended version of the project.

## 3.7 Sample Input and Output Discussion

### Sample Product Input

- Name: Rice Bag
- Price: 1200.00
- Quantity: 20
- Minimum Stock: 5

### Expected Output

- Product is stored in database
- Product appears in product table
- Dashboard counts are updated
- Inventory value increases accordingly

### Sample Stock-Out Operation

- Selected product: Rice Bag
- Stock-out quantity: 3

### Expected Output

- Product quantity becomes 17
- Movement record is stored as type `OUT`
- Dashboard values refresh

## 3.8 Educational Value of the Project

The project provided practical understanding of:

- REST API development
- CRUD and business-layer implementation
- Frontend component architecture
- Client-server communication
- NoSQL data modeling
- State management and user feedback
- Documentation of software engineering work

---

# Chapter 4: Conclusion and Future Work

## 4.1 Conclusion

The **Inventory Management System** developed in this mini project provides an effective solution for managing product records and stock operations in a digital environment. The system replaces manual inventory maintenance with a structured web application that supports product CRUD operations, stock-in and stock-out transactions, low-stock identification, dashboard analytics, and exportable reports.

The project successfully demonstrates the integration of modern full-stack technologies such as Spring Boot, React, TypeScript, and MongoDB to solve a real-world operational problem. The completed work meets the major objectives defined at the beginning of the project and serves as a strong foundation for future industrial-level extensions.

## 4.2 Deviations from Expected Outcome

The project achieved most of the intended functional goals. However, a full movement-history page based on backend data was not completed in the current frontend implementation. Instead, a demo-data view is present for stock movement display. This deviation does not affect the backend recording of stock movements, but it reduces traceability at the user interface level.

## 4.3 Future Work

The project can be extended in the following directions:

- Real-time stock movement history from backend data
- User login and role-based access control
- Barcode or QR code-based product identification
- Supplier and purchase order management
- Category-wise inventory grouping
- Reorder recommendation engine
- Email or SMS low-stock notifications
- Multi-store or multi-warehouse support
- Cloud deployment and backup
- Advanced analytics and forecasting dashboards

These enhancements can transform the current academic project into a production-oriented inventory platform.

---

# References

1. Spring Boot Documentation. *Spring Boot Reference Guide*. Available at: https://spring.io/projects/spring-boot
2. React Documentation. *React Developer Documentation*. Available at: https://react.dev/
3. MongoDB Documentation. *MongoDB Manual*. Available at: https://www.mongodb.com/docs/
4. Vite Documentation. *Vite Guide*. Available at: https://vite.dev/guide/
5. Axios Documentation. *Axios HTTP Client*. Available at: https://axios-http.com/
6. Tailwind CSS Documentation. *Tailwind CSS Documentation*. Available at: https://tailwindcss.com/docs
7. jsPDF Documentation. *Client-side PDF Generation Library*. Available at: https://github.com/parallax/jsPDF

---

# Appendix: User Manual

## A.1 Software Requirements

- Java 21
- Maven Wrapper
- Node.js and npm
- MongoDB running locally on port `27017`
- Modern web browser

## A.2 Project Structure

```text
inventory/
|-- src/main/java/com/inventory/...
|-- src/main/resources/application.properties
|-- inventory-hub/
|   |-- src/
|   |-- package.json
|-- pom.xml
```

## A.3 Database Configuration

The backend uses the following MongoDB connection:

```properties
spring.data.mongodb.uri=mongodb://localhost:27017/inventory_db
```

Ensure that MongoDB is installed and running before starting the backend.

## A.4 Steps to Run the Backend

1. Open a terminal in the project root.
2. Run the Spring Boot application using:

```powershell
.\mvnw.cmd spring-boot:run
```

3. Wait until the server starts on port `8080`.

## A.5 Steps to Run the Frontend

1. Open another terminal.
2. Move to the frontend folder:

```powershell
cd inventory-hub
```

3. Install dependencies if required:

```powershell
npm install
```

4. Start the frontend development server:

```powershell
npm run dev
```

5. Open the displayed local URL in a browser.

## A.6 How to Use the System

### Add Product

1. Open the **Products** page.
2. Click **Add Product**.
3. Enter product name, price, quantity, and minimum stock.
4. Click **Create**.

### Edit Product

1. Locate the product in the table.
2. Click the **Edit** icon.
3. Modify the details.
4. Click **Update**.

### Delete Product

1. Locate the product.
2. Click the **Delete** icon.
3. Confirm deletion.

### Stock In

1. Click the **Stock In** action for a product.
2. Enter the quantity.
3. Submit the form.

### Stock Out

1. Click the **Stock Out** action for a product.
2. Enter the quantity.
3. Submit the form.

If the entered quantity is greater than available stock, the operation will fail.

### Search and Filter

- Use the search box to find products by name.
- Use the stock status filter to view:
- All products
- In stock
- Low stock
- Out of stock

### Export

- Click **Export**
- Choose **Export CSV** or **Export PDF**

## A.7 Suggested Screenshots to Insert Before Final Submission

Add screenshots for the following pages in the final printed version:

- Home dashboard
- Product list page
- Add product dialog
- Edit product dialog
- Stock-in dialog
- Stock-out dialog
- Export output

## A.8 Viva Questions Preparation

Possible viva questions based on this project:

1. Why was MongoDB selected instead of a relational database?
2. What is the purpose of the service layer in Spring Boot?
3. How does the stock-out validation work?
4. What is the difference between frontend and backend responsibilities?
5. Why is React suitable for this application?
6. What are the future extensions of the project?

---

## Final Note

Before submission, replace every placeholder such as **[Student Name]**, **[Register Number]**, **[Guide Name]**, and **[College Name]** with your actual academic details. If your department requires certificate, declaration, or title pages in an exact institutional format, keep the chapter content from this report and adjust only the front matter wording and spacing.
