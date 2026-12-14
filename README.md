# ChemStock Backend

This backend supports the ChemStock Pro frontend API.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB Atlas connection string.
   Example:
   `MONGODB_URI=mongodb+srv://monishmonishmm0527_db_user:<db_password>@cluster0.ax9o7lj.mongodb.net/chemstock?retryWrites=true&w=majority`
3. Run `npm install`.
4. Run `npm run seed` to populate initial stock data.
5. Start the server with `npm start` or `npm run dev`.

## Available endpoints

- GET `/api/stock`
- POST `/api/stock`
- PUT `/api/stock/:id`
- DELETE `/api/stock/:id`
- GET `/api/stock/history`
- GET `/api/orders`
- POST `/api/orders`
- PATCH `/api/orders/:id`
- GET `/api/recipes`
- POST `/api/recipes`
