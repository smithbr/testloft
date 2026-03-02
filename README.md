# Testloft

Open-source test case management with Git-based storage. A self-hosted alternative to TestRail/Testmo where your test cases live as Markdown files in your own GitHub or GitLab repository.

## Features

- **Git-native storage** — test cases are `.md` files with YAML frontmatter committed to your repo
- **GitHub & GitLab OAuth** — authenticate with your existing account, no separate sign-up
- **Full CRUD** — create, read, update, and delete test suites and test cases
- **Rich metadata** — status, priority, type, automation status, tags, preconditions, expected results
- **Markdown body** — write test steps in freeform Markdown
- **Light theme UI** — clean, minimal design
- **Zero database** — stateless JWT sessions, no PostgreSQL or Redis required

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Redux Toolkit + RTK Query, Styled Components, Formik |
| Backend | Node.js, Express, TypeScript |
| Auth | GitHub/GitLab OAuth → stateless JWT in HttpOnly cookie |
| Git | `@octokit/rest` (GitHub), `axios` (GitLab) |
| Storage | Your own repo — `testloft/suites/<suite>/<test-case>.md` |
| Package manager | Yarn workspaces |
| Testing | Vitest (unit/integration), Playwright (e2e) |

## Quick Start

### Prerequisites

- Node.js 20+
- Yarn (`npm install -g yarn`)
- A GitHub or GitLab OAuth App (see below)

### 1. Clone & install

```bash
git clone https://github.com/your-org/testloft.git
cd testloft
yarn install
```

### 2. Create OAuth Apps

**GitHub**: Go to [github.com/settings/developers](https://github.com/settings/developers) → New OAuth App
- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3001/auth/github/callback`

**GitLab** (optional): Go to GitLab → User Settings → Applications
- Redirect URI: `http://localhost:3001/auth/gitlab/callback`
- Scopes: `api`, `read_user`

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your OAuth credentials. Generate the required secrets with:

```bash
openssl rand -hex 32  # run twice — once for JWT_SECRET, once for ENCRYPTION_SECRET
```

### 4. Run in development

```bash
# Terminal 1 — build shared types and watch
yarn workspace @testloft/shared dev

# Terminal 2 — backend
yarn workspace @testloft/backend build && node packages/backend/dist/index.js

# Terminal 3 — frontend dev server (proxies /auth and /api to :3001)
yarn workspace @testloft/frontend dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Run with Docker

```bash
cp .env.example .env
# Fill in .env values
docker-compose up --build
```

### 6. Run tests

```bash
# Unit + integration tests (all packages)
yarn test

# E2e tests
yarn test:e2e
```

## File Format

Test cases are stored as Markdown files with YAML frontmatter:

```
testloft/suites/<suite-slug>/<test-case-slug>.md
```

```markdown
---
id: "tc_01h8x9y2z3"
title: "Login with valid credentials"
suite: "authentication"
status: "active"
priority: "high"
type: "functional"
tags: ["smoke"]
automationStatus: "manual"
preconditions: "User exists in system"
expectedResult: "User redirected to dashboard"
createdAt: "2024-01-15T10:30:00Z"
updatedAt: "2024-01-15T14:22:00Z"
createdBy: "octocat"
---

## Steps

1. Navigate to /login
2. Enter valid email and password
3. Click "Sign In"
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | ✅ | Secret for signing JWTs (32+ chars) |
| `ENCRYPTION_SECRET` | ✅ | AES-256 key for encrypting OAuth tokens |
| `GITHUB_CLIENT_ID` | If using GitHub | OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | If using GitHub | OAuth App client secret |
| `GITLAB_CLIENT_ID` | If using GitLab | OAuth Application ID |
| `GITLAB_CLIENT_SECRET` | If using GitLab | OAuth Application secret |
| `BACKEND_URL` | No | Backend base URL (default: `http://localhost:3001`) |
| `FRONTEND_URL` | No | Frontend base URL (default: `http://localhost:3000`) |
| `PORT` | No | Backend port (default: `3001`) |

## API Reference

### Auth
| Method | Path | Description |
|--------|------|-------------|
| GET | `/auth/github` | Redirect to GitHub OAuth |
| GET | `/auth/gitlab` | Redirect to GitLab OAuth |
| GET | `/auth/me` | Get current user |
| POST | `/auth/logout` | Clear session |
| POST | `/auth/repo` | Save repo config |

### Suites
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/suites` | List suites |
| POST | `/api/suites` | Create suite |
| DELETE | `/api/suites/:name` | Delete suite |

### Test Cases
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/test-cases?suite=:name` | List test cases |
| GET | `/api/test-cases/:filePath` | Get test case |
| POST | `/api/test-cases` | Create test case |
| PUT | `/api/test-cases/:filePath` | Update test case |
| DELETE | `/api/test-cases/:filePath` | Delete test case |

## License

MIT
