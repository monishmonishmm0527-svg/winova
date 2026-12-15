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

## Render deployment

The Render Blueprint declares `MONGODB_URI` as a secret environment variable. In the Render dashboard, open the `chemstock-backend` service's **Environment** settings and set it to your Atlas connection string, for example:

`mongodb+srv://monishmonishmm0527_db_user:<URL-encoded-password>@cluster0.ax9o7lj.mongodb.net/chemstock?retryWrites=true&w=majority`

Replace `<URL-encoded-password>` with the database user's password (URL-encode special characters). Keep the URI in Render's environment settings rather than committing it to the repository. Confirm your Atlas network access settings allow connections from the Render service. The backend will not start if this variable is missing or MongoDB cannot be reached.

## Reset a staff password

The Atlas database user's credentials are separate from staff login credentials. To reset an existing staff account without putting its password in a command or chat:

1. Make sure `backend/.env` has the same `MONGODB_URI` as Render, including the intended database name.
2. From the `backend` directory, run `npm run reset-password` in an interactive terminal.
3. Enter the staff email and the new password twice. Password input is hidden. The script updates only that account's bcrypt password hash.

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
