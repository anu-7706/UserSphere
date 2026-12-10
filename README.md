# **UserSphere** – User Management System

A modern and responsive full-stack User Management System built to manage users, profiles, and workspace activities.

About the Project

UserSphere is a web-based application that provides a simple and organized platform for user management. It includes secure authentication, role-based access, and an interactive dashboard.

Features

- User Registration and Login
- Secure Authentication using JWT
- Admin and Member Roles
- User Management (Create, Read, Update, Delete)
- User Profile Management
- Search and Pagination
- User Status Management
- Responsive Dashboard
- Mobile-Friendly Interface

Tech Stack

Frontend

- HTML5
- CSS3
- JavaScript

Backend

- Node.js
- Express.js

Database

- MongoDB
- Mongoose

Authentication

- JSON Web Token (JWT)
- bcrypt

Project Structure

UserSphere/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   ├── middleware/
│   ├── models/
│   └── routes/
├── scripts/
├── server.js
├── package.json
└── README.md

Installation and Setup

1. Clone the repository:

git clone https://github.com/anu-7706/UserSphere.git

2. Open the project folder:

cd UserSphere

3. Install dependencies:

npm install

4. Create a ".env" file in the root folder and configure:

PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
ADMIN_NAME=UserSphere Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_password

5. Create the admin account:

npm run seed:admin

6. Start the development server:

npm run dev

7. Open in your browser:

http://localhost:5000

Future Improvements

- Cloud Database Integration
- Deployment and Hosting
- Enhanced Dashboard Analytics

Author

Developed as a Full Stack Web Development Project.
