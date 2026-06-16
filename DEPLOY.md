# Deploying DevFlow

DevFlow is a monorepo:

- `client/` — React 19 + Vite frontend → deploy to **Vercel**
- `server/` — Express 5 + Prisma backend → deploy to **Render** (or Railway) with a **PostgreSQL** database

Deploy the backend **first**, because the frontend needs the backend's URL.

---

## 1. Backend + database (Render)

1. Go to <https://dashboard.render.com> → **New** → **PostgreSQL**. Create a free database
   and copy its **Internal Database URL** (starts with `postgresql://`).
2. **New** → **Web Service** → connect the `jost9804/devflow` repo.
   - **Root Directory:** `server`
   - **Build Command:** `npm install && npm run build && npx prisma db push`
   - **Start Command:** `npm start`
3. Add **Environment Variables**:

   | Key              | Value                                                        |
   | ---------------- | ----------------------------------------------------------- |
   | `DATABASE_URL`   | the Postgres URL from step 1                                 |
   | `JWT_SECRET`     | a long random string                                        |
   | `GEMINI_API_KEY` | your key from <https://aistudio.google.com/apikey>          |
   | `CLIENT_URL`     | your Vercel frontend URL (fill in after step 2, then redeploy) |

4. Deploy. When it's live, copy the service URL, e.g. `https://devflow-api.onrender.com`.
5. (Optional) Seed demo data from the Render **Shell** tab: `npm run seed`.

> `npx prisma db push` creates the tables from `prisma/schema.prisma` without needing
> migration files (the old ones were SQLite-only).

## 2. Frontend (Vercel)

1. Go to <https://vercel.com/new> → import `jost9804/devflow`.
   - **Root Directory:** `client`
   - Framework preset: **Vite** (auto-detected)
2. Add an **Environment Variable**:

   | Key            | Value                                  |
   | -------------- | -------------------------------------- |
   | `VITE_API_URL` | the backend URL from step 1.4          |

3. Deploy. Copy the resulting URL, e.g. `https://devflow.vercel.app`.

## 3. Wire them together

1. Back in Render, set `CLIENT_URL` to the Vercel URL from step 2.3 and redeploy
   (this fixes CORS so the browser can call the API).
2. Open the Vercel URL, register a user, and you're live.

---

## Local development

```bash
# server
cd server
cp .env.example .env   # fill in a local Postgres URL + GEMINI_API_KEY
npm install
npm run db:push
npm run seed
npm run dev            # http://localhost:4000

# client
cd client
cp .env.example .env   # VITE_API_URL=http://localhost:4000
npm install
npm run dev            # http://localhost:5173
```

> Note: the database is now PostgreSQL (was SQLite). For local dev you need a Postgres
> instance — a free one from <https://neon.tech> works, or Docker:
> `docker run --name devflow-db -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=devflow -p 5432:5432 -d postgres`
