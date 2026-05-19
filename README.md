# OSS Quality Assessment

Full-stack OSS quality model demo application.

## Prerequisites

- Docker with Compose
- Java 17+
- Node.js 20+
- npm

## Start The Database

```bash
docker compose up -d
```

PostgreSQL runs on `localhost:5432` with the default local credentials in `.env.example`.

## Start The Backend

```bash
cd ossBackend
./mvnw spring-boot:run
```

Backend API: `http://localhost:8080/api`

The backend reads these environment variables:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `FRONTEND_ORIGIN`

Copy `.env.example` to `.env` only for local overrides. Do not commit `.env`.

## Database Migrations

Flyway runs automatically on backend startup.

Migration files live in:

```text
ossBackend/src/main/resources/db/migration
```

The initial schema is:

```text
V1__init.sql
```

Developers should not manually edit database tables. Add schema changes as new migrations such as `V2__add_example_table.sql`.

## Start The Frontend

```bash
cd ossFrontend
npm install
npm run dev
```

Frontend URL: `http://127.0.0.1:3000`

The frontend API base URL is configured with:

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

## Tests

Backend tests:

```bash
cd ossBackend
./mvnw test
```

Frontend unit/component tests:

```bash
cd ossFrontend
npm run test
```

Frontend production build:

```bash
cd ossFrontend
npm run build
```

Playwright E2E tests require the database and backend to be running:

```bash
docker compose up -d
cd ossBackend
./mvnw spring-boot:run
```

Then, in another terminal:

```bash
cd ossFrontend
npm run e2e
```

## Demo Accounts

No demo accounts are seeded yet. Use the registration screen to create a local user. New passwords are stored with BCrypt.

## Troubleshooting

- If Docker cannot pull images because `docker-credential-desktop` is missing, fix Docker Desktop credential helper configuration or use an available local `postgres:16` image.
- If port `8080` is already used, start the backend with `SERVER_PORT=8081 ./mvnw spring-boot:run` and run the frontend with `VITE_API_BASE_URL=http://localhost:8081/api npm run dev`.
- If CORS blocks the frontend, set `FRONTEND_ORIGIN` to the exact frontend origin, for example `http://127.0.0.1:3000`.
- If E2E browsers are missing, run `cd ossFrontend && npx playwright install chromium`.
