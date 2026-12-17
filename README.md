# Node.js Fundamentals & REST API Development

## Task 1 - Geetanjali canteen (port 3000)

    cd task1-canteen
    npm install
    npm start

Open http://localhost:3000, enter the student name and quantities, then click Generate bill.
Orders are saved to `orders.json`.

## Task 2 - Appointment booking REST API (port 5000)

    cd task2-appointments
    npm install
    npm start

Open http://localhost:5000

- `GET /api/doctors`
- `GET /api/appointments`
- `POST /api/appointments` returns 201 Created, 400 Bad request or 409 Conflict
