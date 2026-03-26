# TaskFlow - Full-Stack Serverless Task Management App

A full-stack task management application built with React, AWS Lambda, DynamoDB, and Cognito authentication, deployed via Serverless Framework with GitHub Actions CI/CD.

## Architecture

```
                    ┌─────────────┐
                    │   React App │  (Vercel / S3 + CloudFront)
                    │  Tailwind   │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │ API Gateway │  (HTTP API with JWT Auth)
                    │   (CORS)    │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
        ┌─────▼───┐  ┌────▼────┐  ┌───▼─────┐
        │ Lambda  │  │ Lambda  │  │ Lambda  │  x5 CRUD handlers
        │ Create  │  │  Read   │  │ Delete  │
        └─────┬───┘  └────┬────┘  └───┬─────┘
              │            │            │
              └────────────┼────────────┘
                           │
                    ┌──────▼──────┐
                    │  DynamoDB   │  (Pay-per-request)
                    │ Tasks Table │
                    └─────────────┘

                    ┌─────────────┐
                    │  Cognito    │  (User Pool + Client)
                    │  User Auth  │
                    └─────────────┘
```

## Tech Stack

### Backend
- **Runtime:** Node.js 20.x
- **Framework:** Serverless Framework v3
- **Database:** Amazon DynamoDB (pay-per-request)
- **API:** Amazon API Gateway (HTTP API)
- **Auth:** Amazon Cognito (User Pool + JWT)
- **Functions:** 5 AWS Lambda functions (CRUD)

### Frontend
- **Framework:** React 19 + Vite
- **Styling:** Tailwind CSS v4
- **Routing:** React Router v7
- **Auth SDK:** amazon-cognito-identity-js
- **HTTP Client:** Axios
- **Icons:** react-icons
- **Notifications:** react-hot-toast

### CI/CD
- **Pipeline:** GitHub Actions
- **Stages:** dev → prod (multi-stage)
- **Triggers:** Push to `master`/`main` branch

## Project Structure

```
taskflow/
├── backend/
│   ├── serverless.yml          # IaC - Lambda, API GW, DynamoDB, Cognito
│   ├── src/
│   │   ├── handlers/
│   │   │   ├── createTask.js   # POST /tasks
│   │   │   ├── getTasks.js     # GET /tasks
│   │   │   ├── getTask.js      # GET /tasks/{id}
│   │   │   ├── updateTask.js   # PUT /tasks/{id}
│   │   │   └── deleteTask.js   # DELETE /tasks/{id}
│   │   └── utils/
│   │       ├── dynamodb.js     # DynamoDB client
│   │       └── response.js     # Response helpers
│   ├── tests/
│   │   └── handlers.test.js    # Unit tests (Jest)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Login, Signup, Dashboard
│   │   ├── context/            # Auth context (React Context)
│   │   ├── services/           # API + Auth service layers
│   │   └── config.js           # Environment config
│   ├── .env.example
│   └── package.json
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD pipeline (test → dev → prod)
└── README.md
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/tasks` | Create a new task | JWT |
| GET | `/tasks` | Get all user's tasks | JWT |
| GET | `/tasks/{id}` | Get a single task | JWT |
| PUT | `/tasks/{id}` | Update a task | JWT |
| DELETE | `/tasks/{id}` | Delete a task | JWT |

### Task Schema

```json
{
  "taskId": "uuid",
  "userId": "cognito-sub",
  "title": "string (required)",
  "description": "string",
  "status": "todo | in-progress | done",
  "priority": "low | medium | high",
  "dueDate": "ISO 8601 date or null",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

## Getting Started

### Prerequisites
- Node.js 20+
- AWS CLI configured with credentials
- Serverless Framework (`npm i -g serverless`)

### Backend Setup

```bash
cd backend
npm install

# Deploy to dev
npx serverless deploy --stage dev

# Note the outputs: API URL, User Pool ID, Client ID
```

### Frontend Setup

```bash
cd frontend
npm install

# Copy env example and fill in values from backend deploy output
cp .env.example .env.local

# Start development server
npm run dev
```

### Running Tests

```bash
cd backend
npm test
```

## CI/CD Pipeline

The GitHub Actions pipeline (`.github/workflows/deploy.yml`) runs on push to `master`/`main`:

1. **Test** - Runs backend unit tests + frontend build check
2. **Deploy Dev** - Deploys backend to `dev` stage
3. **Deploy Prod** - Deploys backend to `prod` stage (requires approval)

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret key |

## Responsive Design

The frontend supports 4 device sizes:
- **Mobile** (< 640px) - Single column layout
- **Tablet** (640px - 1024px) - Two column task grid
- **Laptop** (1024px - 1280px) - Three column task grid
- **Desktop** (> 1280px) - Full width with sidebar-friendly layout

## Features

- User signup/login with email verification (Cognito)
- Create, read, update, delete tasks
- Filter tasks by status (All / To Do / In Progress / Done)
- Search tasks by title or description
- Set task priority (Low / Medium / High)
- Set due dates
- Inline status change from task cards
- Real-time toast notifications
- Animated loading states
- Fully responsive design
