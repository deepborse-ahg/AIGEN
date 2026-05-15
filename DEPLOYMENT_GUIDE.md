# GEN-SERV Deployment Guide

This guide provides a comprehensive step-by-step walkthrough to deploy the GEN-SERV MERN stack application online for FREE using **Vercel** (Frontend), **Render** (Backend), and **MongoDB Atlas** (Database).

## Overview of Architecture

*   **Frontend**: React + Vite deployed on Vercel
*   **Backend**: Node.js + Express deployed on Render
*   **Database**: MongoDB hosted on MongoDB Atlas
*   **AI Service**: Google Gemini API

---

## Phase 1: MongoDB Atlas Setup

Since the system relies on MongoDB, the database must be set up first to provide the `MONGO_URI` connection string for the backend.

1.  Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up/log in.
2.  Create a new **Free Shared Cluster** (M0 tier). Select the region closest to you.
3.  Under **Database Access**, create a new database user. Give them a secure password.
    > [!IMPORTANT]
    > Save this username and password; you'll need it for the connection string.
4.  Under **Network Access**, click "Add IP Address" and select **Allow Access from Anywhere** (`0.0.0.0/0`). This allows Render to connect.
5.  Click **Connect** on your cluster, choose **Connect your application**, and copy the connection string.
    > Format: `mongodb+srv://<username>:<password>@cluster.mongodb.net/genserv?retryWrites=true&w=majority`

---

## Phase 2: Render Backend Deployment

We will deploy the backend using the pre-configured `render.yaml` file located in your project root.

1.  Push your entire codebase to a GitHub repository.
2.  Log in to [Render](https://render.com/).
3.  Click **New +** and select **Blueprint**.
4.  Connect your GitHub repository.
5.  Render will automatically detect the `render.yaml` file and prompt you to provide the following environment variables:

### Required Backend Environment Variables
| Variable | Description | Example |
| :--- | :--- | :--- |
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | The port the server listens to | `5000` |
| `MONGO_URI` | Your MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | A secure 32+ character random string | `super_secret_jwt_key_12345` |
| `CORS_ORIGINS` | Permitted frontend URLs (add Vercel URL later) | `https://your-frontend.vercel.app` |
| `GEMINI_API_KEY` | Your Google Gemini API Key | `AIzaSy...` |
| `CLIENT_URL` | Used for redirect links/emails | `https://your-frontend.vercel.app` |

> [!NOTE]
> *Cold Starts:* On Render's free tier, the backend spins down after inactivity. The first request may take 30-50 seconds. We have configured the frontend Axios timeout to 30000ms to handle this gracefully.

---

## Phase 3: Vercel Frontend Deployment

Deploy the `client-user` folder (which now acts as the unified SPA) to Vercel.

1.  Log in to [Vercel](https://vercel.com/) and click **Add New Project**.
2.  Import your GitHub repository.
3.  **Crucial Step:** In the "Root Directory" section, click **Edit** and select the `client-user` folder. Vercel will now deploy only the frontend.
4.  Open the **Environment Variables** tab and add:
    *   `VITE_API_URL`: Your deployed Render backend URL (e.g., `https://gen-serv-api.onrender.com/api`)
5.  Click **Deploy**.
    > Vercel will automatically use the `vercel.json` we created to correctly handle React Router path rewrites, preventing 404 errors on page refresh.

---

## Phase 4: Final Connection

1.  Once Vercel gives you the live frontend URL (e.g., `https://genserv.vercel.app`), copy it.
2.  Go back to your **Render** dashboard, select your Web Service, go to **Environment**, and update the `CORS_ORIGINS` and `CLIENT_URL` values to include your new Vercel URL.
3.  Save the changes (Render will automatically redeploy the backend).

---

## Production Testing Checklist

Before the demo, run through this checklist to ensure stability:

- [ ] **Cold Start Check:** Open the frontend after 15 minutes of inactivity. Ensure the initial loading spinner stays active until the Render backend wakes up (approx. 30s).
- [ ] **AI Fallback Check:** Temporarily change the `GEMINI_API_KEY` to something invalid in Render, restart, and submit a problem. Verify the app successfully falls back to the keyword heuristic without crashing.
- [ ] **Refresh Test:** Go to a deep link (e.g., `/dashboard/technician`), refresh the page. Ensure it reloads correctly without a 404 error (thanks to `vercel.json`).
- [ ] **Auth Flow:** Log in as a User, log in as a Technician. Ensure JWTs are correctly stored and sent in production.
- [ ] **WebSocket Test:** Make a booking and enter the chat room. Ensure messages send in real-time. (Sockets are configured to handle `CORS_ORIGINS`).

## Troubleshooting Guide

### 1. CORS Errors in Console
*   **Cause:** The frontend domain isn't in the backend's `CORS_ORIGINS`.
*   **Fix:** Ensure `CORS_ORIGINS` in Render exactly matches the Vercel URL without a trailing slash (e.g., `https://genserv.vercel.app`).

### 2. "Failed to fetch" on first load
*   **Cause:** Render Cold Start.
*   **Fix:** Wait 30 seconds and try again. Axios interceptors are set up to handle brief network interruptions, but a cold start may occasionally timeout the first request.

### 3. Vercel Page Refresh gives 404
*   **Cause:** SPA routing isn't configured.
*   **Fix:** Verify that `client-user/vercel.json` is present and correctly routing `/(.*)` to `/index.html`.

### 4. Database Connection Fails
*   **Cause:** IP not whitelisted on Atlas, or incorrect URI.
*   **Fix:** Ensure Network Access in Atlas is set to `0.0.0.0/0`. Verify the password in the URI does not contain unescaped special characters.
