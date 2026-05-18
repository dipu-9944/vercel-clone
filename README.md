# Vercel Clone MVP

This is a minimal prototype of a Vercel-like deployment platform built with Next.js, Node.js, Express, Docker, and Nginx.

## Features

1. **Authentication**: Simple mock email + password login.
2. **GitHub Integration**: Connect any public GitHub repository to be cloned by the backend.
3. **Docker Build Pipeline**: Automatically spins up an ephemeral Docker container to install dependencies, build the React/static app, and extract the built static files.
4. **Live Deployments**: Uses Nginx reverse proxy to serve deployed sites dynamically at `<project-id>.localhost`.

## Prerequisites

- Node.js (v18+)
- Local Docker Desktop (or engine) running
- Git installed on your system
- Nginx (can run via Docker or locally)

## Installation & Setup

### 1. Backend Setup

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:3001`.*

### 2. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The frontend will start on `http://localhost:3000`.*

### 3. Nginx Setup (for Live URLs)

The platform requires an Nginx server running locally to route dynamic subdomains (`*.localhost:8080` or `*.localhost`) to the built files in the `deployments` directory.

**Using Docker (Recommended):**
From the root of `vercel-clone`:
```bash
docker run -d --name proxy -p 8080:80 \
  -v ${PWD}/nginx/nginx.conf:/etc/nginx/nginx.conf:ro \
  -v ${PWD}/deployments:/var/www/deployments \
  nginx
```
*Note: Make sure to replace `${PWD}` with the absolute path in Windows Command Prompt, or just use Docker Desktop to mount it.*

## Usage

1. Open your browser and navigate to `http://localhost:3000`.
2. Log in with the mock credentials:
   - **Email**: `test@example.com`
   - **Password**: `password123`
3. Enter a valid GitHub repository URL (e.g., a simple Vite or React static site repository). Example: `https://github.com/StartB/calculator-react`
4. Click **Deploy Repository**.
5. The UI will indicate status (Queued -> Cloning -> Building -> Ready).
6. Once deployed, click the **Visit Site** button to view your live deployment. Note: you must access it via the port you exposed Nginx on (e.g., `http://<deployment-id>.localhost:8080`).

## Project Structure

- `frontend/`: The Next.js React Dashboard.
- `backend/`: The Express API and pipeline orchestrator.
   - `services/github.js`: Clones repositories.
   - `services/builder.js`: Wraps Docker to build the static code.
- `builder/`: Contains the `Dockerfile` template used for building repositories.
- `nginx/`: Contains the `nginx.conf` reverse proxy routing.
- `deployments/`: (Generated) Where the cloned source and resulting static files are stored.
