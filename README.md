# DevOps API

![CI](https://github.com/Janderscj/devops-api/actions/workflows/ci.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/Tested_with-Jest-C21325?logo=jest&logoColor=white)
![Last commit](https://img.shields.io/github/last-commit/Janderscj/devops-api)
![License](https://img.shields.io/badge/license-ISC-blue)

A Node.js REST API with JWT authentication and role-based user management, built to practice the DevOps side of shipping a service: containerization, CI/CD that gates every merge, and image publishing to a registry.

## Highlights

- **Multi-stage Docker image** with separate dev and production targets. Production installs runtime dependencies only, runs as the non-root `node` user, and has a built-in healthcheck on `/health`.
- **CI that protects `main`.** Every pull request must pass lint, formatting, tests and a Docker image build before it can merge. Only pushes to `main` publish the image to GitHub Container Registry (GHCR).
- **Disposable dev databases.** Docker Compose runs [Neon Local](https://neon.com/docs/local/neon-local), which creates a temporary branch of the Neon Postgres database for each dev session and deletes it on shutdown.
- **JWT auth with role-based access.** Users can only read and edit their own record; listing and deleting users is admin-only. New accounts can never choose their own role.
- **Request protection with [Arcjet](https://arcjet.com):** attack shielding, bot detection and rate limiting.
- **Tests that don't need a database.** Auth and routing are tested with Jest and Supertest against the Express app directly.

## Tech Stack

- Node.js 20, Express 5 (ES modules)
- PostgreSQL on [Neon](https://neon.tech) with Drizzle ORM and drizzle-kit migrations
- JWT (httpOnly cookie or Bearer header), bcrypt, Zod validation
- Helmet, CORS, Arcjet
- Winston and Morgan logging (JSON to stdout in production), Swagger UI docs
- Docker, Docker Compose, GitHub Actions, GHCR
- Jest and Supertest, ESLint and Prettier

## API Endpoints

| Method | Path                 | Access        | Description     |
| ------ | -------------------- | ------------- | --------------- |
| GET    | `/health`            | Public        | Health check    |
| GET    | `/api`               | Public        | API status      |
| GET    | `/docs`              | Public        | Swagger UI      |
| POST   | `/api/auth/sign-up`  | Public        | Register a user |
| POST   | `/api/auth/sign-in`  | Public        | Sign in         |
| POST   | `/api/auth/sign-out` | Public        | Sign out        |
| GET    | `/api/users`         | Admin         | List users      |
| GET    | `/api/users/:id`     | Self or admin | Get a user      |
| PUT    | `/api/users/:id`     | Self or admin | Update a user   |
| DELETE | `/api/users/:id`     | Admin         | Delete a user   |

### Authentication

Signing up or signing in returns a JWT in the response body and also sets it as an httpOnly `token` cookie. Protected routes accept either the cookie or an `Authorization: Bearer <token>` header. Tokens expire after 1 day.

New accounts always get the `user` role. Only an admin can change a role, so the first admin is created by editing the user's `role` to `admin` in the database (for example with `npm run db:studio`).

### Request protection

Every request except `/health` and `/docs` goes through Arcjet:

- **Shield** blocks common attacks such as SQL injection (403).
- **Bot detection** blocks automated clients, but allows search engines, link previews and API tools such as curl and Postman (403).
- **Rate limiting** allows 100 requests per minute per client (429).

### Example

```bash
# Register (returns a token)
curl -X POST http://localhost:3000/api/auth/sign-up \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"secret123"}'

# Read your own record with the token
curl http://localhost:3000/api/users/<your-id> \
  -H "Authorization: Bearer <token>"
```

## Getting Started

### Prerequisites

- Docker Desktop (or Docker Engine with Compose)
- Node.js 20 (for running lint and tests outside Docker)
- A [Neon](https://neon.tech) project: API key, project ID and parent branch ID
- An [Arcjet](https://arcjet.com) site key

### Environment variables

Create `.env.development` in the project root:

```
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug
DATABASE_URL=postgres://neon:npg@neon-local:5432/neondb?sslmode=require
DATABASE_NAME=neondb
NEON_API_KEY=<your key>
NEON_PROJECT_ID=<your project id>
PARENT_BRANCH_ID=<your branch id>
DELETE_BRANCH=true
JWT_SECRET=<a strong secret>
ARCJET_KEY=<your key>
```

`DATABASE_URL` points at the Neon Local container, not the internet; `neon:npg` is Neon Local's built-in default login. Generate `JWT_SECRET` with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The app refuses to start if `JWT_SECRET` is missing.

### Run with Docker (development)

```
npm run dev:docker
```

This starts Neon Local and the app with hot reload, applies the Drizzle migrations inside the app container, then follows the app logs. The API is available at `http://localhost:3000`. Stop everything with `docker compose down`.

### Run in production

CI publishes the production image to GHCR. On a server, `docker-compose.prod.yml` pulls that image instead of building it:

```
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

It needs a `.env` next to it with new secrets, never the local ones: `DATABASE_URL` (the Neon production branch), `JWT_SECRET` and `ARCJET_KEY`. Compose refuses to start if any of them is missing.

## Scripts

| Command                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `npm run dev:docker`   | Start the full dev environment in Docker             |
| `npm run dev`          | Start with file watching (used inside the container) |
| `npm start`            | Start the server                                     |
| `npm test`             | Run Jest tests                                       |
| `npm run lint`         | Run ESLint                                           |
| `npm run lint:fix`     | Fix ESLint issues                                    |
| `npm run format`       | Format with Prettier                                 |
| `npm run format:check` | Check Prettier formatting                            |
| `npm run db:generate`  | Generate Drizzle migrations from the schema          |
| `npm run db:migrate`   | Apply migrations                                     |
| `npm run db:studio`    | Open Drizzle Studio                                  |

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

1. **lint**: ESLint and a Prettier format check
2. **test**: Jest and Supertest
3. **docker**: builds the production image. On pull requests the image is built but not pushed, so a broken Dockerfile fails the PR. On pushes to `main` it is pushed to GHCR as `ghcr.io/janderscj/devops-api`, tagged with the commit SHA and `latest`.

Each job only runs if the previous one passed, and branch protection requires all three before a pull request can merge. Pushing to GHCR uses the built-in `GITHUB_TOKEN`; the only repository secret needed is `ARCJET_KEY`.

## Project Structure

```
src/
  config/       database, logger, Arcjet, Swagger
  controllers/  request handlers
  middleware/   auth (JWT and roles), Arcjet protection, error handler
  models/       Drizzle schemas
  routes/       route definitions
  services/     business logic and database access
  utils/        JWT, cookies, validation error formatting
  validations/  Zod schemas
tests/          Jest and Supertest tests
docs/           OpenAPI files served by Swagger UI
drizzle/        generated SQL migrations
scripts/        dev environment startup script
```

## Next Steps

- Integration tests for the auth and users endpoints against a test database
- Document the users endpoints in the OpenAPI spec
- Deploy the production image to a cloud host
