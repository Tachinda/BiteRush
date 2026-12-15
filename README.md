BiteRush – Food Delivery Platform

BiteRush is a full-stack food delivery platform that connects customers with restaurants. Customers can explore restaurants, order meals, and track their orders, while restaurants can manage their menus and customer orders.

 Features

 Customer
- Register and log in securely.
- Browse restaurants and available meals.
- Explore meals by category.
- Add meals to a shopping cart.
- Place orders using Cash on Delivery.
- Manage personal profile information.
- View and track orders.
- Clear completed or rejected orders.

 Restaurant
- Manage restaurant profiles.
- Upload restaurant logos and meal images.
- Add, edit, and delete meals.
- Manage meal availability.
- Accept, reject, and update customer orders.
- View dashboard statistics and sales analytics.

 Admin
- Manage customers and restaurants.
- View and manage orders.
- Activate and deactivate accounts.
- View platform statistics and analytics.

 Technologies Used

Frontend
- React
- Vite
- CSS

Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

 Project Structure

food-delivery-platform/
├── client/
│   └── React frontend
├── server/
│   └── Express backend
├── .gitignore
└── README.md

 Installation and Setup

 1. Clone the repository


git clone YOUR_GITHUB_REPOSITORY_URL


 2. Install backend dependencies


cd server
npm install


Create a `.env` file in the server folder and configure your MongoDB connection string, JWT secret, and other required environment variables.

 3. Start the backend


npm run dev


 4. Install frontend dependencies

Open another terminal:

cd client
npm install


 5. Start the frontend

npm run dev


Open the local URL provided by Vite in your browser.

 Database

BiteRush uses MongoDB Atlas to store application data.

 Payment Method

The platform currently supports Cash on Delivery.

 




