# Perplexity Build

A Perplexity-inspired AI research assistant built with React, TypeScript, Bun, Express, OpenAI, Tavily, Supabase Auth, and Prisma. Ask questions, optionally search the web, view source links, and keep conversation history in PostgreSQL.

> This is an independent learning project inspired by Perplexity. It is not affiliated with or endorsed by Perplexity AI.

## Features

- **AI-powered answers** using OpenAI models.
- **Optional web search** powered by Tavily; web search is enabled by default.
- **Model selection**: GPT-4o mini, GPT-4.1 mini, and GPT-4.1.
- **Source links** displayed alongside answers when web search is enabled.
- **Google and GitHub sign-in** through Supabase OAuth.
- **Saved conversations and follow-up questions** stored in PostgreSQL with Prisma.
- **Streaming follow-up answers** so text appears while the model responds.
- **Search history and conversation navigation**.
- **Responsive React interface** with Tailwind CSS and reusable UI components.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Bun, Tailwind CSS 4, React Router, Axios, Lucide |
| Backend | Bun, TypeScript, Express 5, CORS |
| AI | OpenAI API, AI SDK, `@ai-sdk/openai` |
| Web search | Tavily |
| Authentication | Supabase Auth (Google and GitHub OAuth) |
| Database | PostgreSQL, Prisma ORM |

## Project Structure

```text
perplexity-build/
├── backend/
│   ├── index.ts                 # Express API and search endpoints
│   ├── middleware.ts            # Supabase token verification and user setup
│   ├── client.ts                # Supabase server client
│   ├── db.ts                    # Prisma/PostgreSQL client
│   ├── prompt.ts                # AI system and search prompt templates
│   ├── prisma/
│   │   ├── schema.prisma        # Database models
│   │   └── migrations/          # Database migrations
│   ├── .env.example             # Backend environment variable template
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Auth.tsx         # Google/GitHub sign-in page
    │   │   └── Dashboard.tsx    # Search, answers, sources, history
    │   ├── components/ui/       # Reusable UI components
    │   ├── lib/                 # API and Supabase client configuration
    │   ├── index.ts             # Bun frontend server and config route
    │   └── index.css
    └── package.json
```

## Prerequisites

Install the following before running the project:

- [Bun](https://bun.sh/) (the project uses Bun scripts and lockfiles)
- A PostgreSQL database (local or hosted)
- An OpenAI API key
- A Tavily API key if you want web search
- A Supabase project configured for Google and/or GitHub OAuth

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/tiwariaashish24/perplexity-build.git
cd perplexity-build
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Fill in the values in `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI API key used to generate answers |
| `TAVILY_API_KEY` | Tavily API key used when web search is enabled |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `SUPABASE_API_SECRET` | Server-side Supabase secret used to validate access tokens |
| `GITHUB_OAUTH_CLIENT_ID` | GitHub OAuth client ID, if required by your Supabase setup |
| `GITHUB_OAUTH_SECRET` | GitHub OAuth client secret, if required by your Supabase setup |

Keep this file private. Do not commit secrets or put backend API keys in frontend code.

Install backend dependencies:

```bash
bun install
```

Generate Prisma Client and apply database migrations:

```bash
bunx prisma generate
bunx prisma migrate deploy
```

For local schema development, use `bunx prisma migrate dev` instead of `migrate deploy` when creating a new migration.

Start the backend API:

```bash
bun run index.ts
```

By default, the backend listens on **http://localhost:3000**. You can check its health at [http://localhost:3000/health](http://localhost:3000/health).

### 3. Configure and run the frontend

Open a second terminal at the repository root:

```bash
cd frontend
bun install
```

The frontend server reads these environment variables to provide public Supabase configuration:

- `BUN_PUBLIC_SUPABASE_URL`
- `BUN_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Set them in the environment where you start the frontend, or configure them through your local environment setup. Use only the Supabase publishable key here—never expose the server-side Supabase secret.

Start the development server:

```bash
bun run dev
```

By default, the frontend runs on **http://localhost:3001**.

> The frontend API URL is currently configured as `http://localhost:3000` in `frontend/src/lib/config.ts`. If you change the backend port or deploy the application, update this value and configure CORS appropriately.

## Supabase OAuth Setup

1. Create or open your project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Enable Google and/or GitHub under **Authentication → Providers**.
3. Configure each provider's OAuth credentials.
4. Set the allowed redirect/callback URLs in Supabase and in the OAuth provider console.
5. Make sure the frontend's public Supabase URL and publishable key, and the backend's server-side Supabase secret, correspond to the same Supabase project.

The application requires a valid Supabase access token for protected API routes. On the first authenticated API request, the backend verifies the user and provisions or updates the local user record.

## API Overview

The backend defaults to port `3000`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Checks database connectivity and reports whether AI/web-search keys are configured |
| `GET` | `/conversations` | Lists the signed-in user's conversations |
| `GET` | `/conversations/:conversationId` | Retrieves a conversation and its messages |
| `POST` | `/Perplexity_ask` | Starts a search and saves the question/answer |
| `POST` | `/Perplexity_ask/follow_up` | Streams a follow-up answer into an existing conversation |

Protected endpoints expect a Supabase access token in the request header:

```http
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

### Search request example

```http
POST /Perplexity_ask
Content-Type: application/json
Authorization: Bearer <SUPABASE_ACCESS_TOKEN>
```

```json
{
  "query": "What is event sourcing?",
  "model": "gpt-4o-mini",
  "webSearch": true
}
```

Supported models are `gpt-4o-mini`, `gpt-4.1-mini`, and `gpt-4.1`. Set `webSearch` to `false` to generate an answer without Tavily search. When web search is enabled, configure `TAVILY_API_KEY`.

A successful initial search returns a conversation ID, the answer, and source metadata. Follow-up requests include the existing `conversationId`; their answer text is streamed in the response.

## Database Models

Prisma defines three main models:

- **User** — locally stored account details and sign-in provider.
- **Conversation** — a user's saved search thread.
- **Message** — user prompts and assistant responses associated with a conversation.

Conversation access is scoped to the authenticated user.

## Troubleshooting

- **Backend health check returns 503:** verify `DATABASE_URL`, database availability, Prisma Client generation, and migrations.
- **Authentication returns 401:** sign in again and ensure the frontend is sending a current Supabase access token.
- **AI requests fail:** verify `OPENAI_API_KEY` and check the OpenAI account/project permissions.
- **Web search fails:** verify `TAVILY_API_KEY`. Disable web search in the UI to test answers without Tavily.
- **Frontend cannot reach the API:** ensure the backend is running on port `3000` and check `frontend/src/lib/config.ts`.
- **OAuth redirect errors:** review the Supabase provider setup and the redirect URLs configured in the provider console.

## Security Notes

- Do not commit `.env` files, API keys, database URLs, or server-side Supabase secrets.
- Use a Supabase publishable key in the browser; keep server-side secrets in the backend environment.
- For production, restrict CORS to your deployed frontend origin, use HTTPS, and configure OAuth redirect URLs explicitly.
- Review your database provider's connection-string and network-access requirements before deployment.

## Contributing

Contributions and suggestions are welcome. For substantial changes, open an issue first to discuss the implementation.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes with a clear message.
4. Open a pull request.
