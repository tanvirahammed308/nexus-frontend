# NexaCart Frontend

A modern and responsive e-commerce frontend built with **Next.js**, **TypeScript**, **Redux Toolkit**, and **Tailwind CSS**. NexaCart provides a seamless online shopping experience with product browsing, authentication, cart management, wishlists, checkout, and order tracking.

## Tech Stack

- **Next.js** – React framework
- **React** – UI library
- **TypeScript** – Type-safe JavaScript
- **Tailwind CSS** – Styling
- **Redux Toolkit** – Global state management
- **Axios** – HTTP requests
- **React Icons** – Icons
- **SweetAlert2** – Alerts and notifications
- **Stripe** – Online payment integration

## Features

- Responsive and modern user interface
- User registration and login
- User authentication and protected routes
- Product browsing and product details
- Product search and filtering
- Category-based product filtering
- Shopping cart management
- Wishlist management
- Checkout and payment integration
- Order history and tracking
- User profile management
- Admin dashboard
- Product and category management
- Order management for administrators
- API integration with the NexaCart backend

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── products/
│   │   ├── cart/
│   │   ├── wishlist/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── dashboard/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── lib/
│   │   ├── features/
│   │   └── Axios.ts
│   ├── store/
│   └── types/
├── .env.local
├── package.json
└── README.md
```

*The structure is illustrative. Adjust it to match your actual project folders.*

## Installation

### 1. Clone the repository

```bash
git clone YOUR_FRONTEND_REPOSITORY_URL
```

### 2. Navigate to the frontend folder

```bash
cd frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the frontend root directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:7000/api
```

For production, configure your deployed backend URL:

```env
NEXT_PUBLIC_API_URL=https://nest-test-api-d.vercel.app/api
```

**Important:** Never put private API keys or secret credentials in `NEXT_PUBLIC_` variables. These variables are exposed to the browser.

## Run the Application

### Development mode

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

### Production build

```bash
npm run build
```

### Start production server

```bash
npm run start
```

## Backend Integration

NexaCart frontend communicates with the NestJS backend through REST APIs.

**Local API:**

```text
http://localhost:7000/api
```

**Production API:**

```text
https://nest-test-api-d.vercel.app/api
```

Axios is used to handle API requests, while Redux Toolkit manages application state.

## State Management

Redux Toolkit manages shared application data, including:

- Authentication state
- Product state
- Category state
- Shopping cart state
- Wishlist state
- Order state

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

## Deployment

The frontend is deployed using Vercel.

### Deployment steps

1. Push your frontend code to GitHub.
2. Import the repository into Vercel.
3. Configure `NEXT_PUBLIC_API_URL` in Vercel environment variables.
4. Deploy the project.
5. Test authentication, product browsing, cart, checkout, and API integration.

## Security

- Authentication tokens are handled by the application.
- Protected pages restrict unauthorized access.
- Admin dashboard access is role-based.
- API requests communicate with the backend.
- Private credentials are not exposed through public environment variables.

## Author

**Tanvir Ahammed**

GitHub: [tanvirahammed308](https://github.com/tanvirahammed308)

---

**NexaCart** – Your modern online shopping platform.
