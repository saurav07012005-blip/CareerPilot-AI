# Deployment & Operations Guide — CareerPilot AI

## 1. Environments
Maintain completely separate `.env` files, database URIs, JWT secrets, and API keys for:
- **Local Development**: `NODE_ENV=development`
- **Staging**: `NODE_ENV=staging`
- **Production**: `NODE_ENV=production` (`COOKIE_SECURE=true`, HTTPS required)

## 2. Environment Variables Reference
### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development`, `staging`, or `production` |
| `PORT` | Yes | HTTP port (default `5000`) |
| `CLIENT_ORIGIN` | Yes | Comma-separated allowed CORS origins (e.g. `https://careerpilot.vercel.app`) |
| `MONGODB_URI` | Yes | MongoDB Atlas or local MongoDB connection string |
| `JWT_SECRET` | Yes | High-entropy 32+ character signing secret |
| `JWT_REFRESH_SECRET` | Yes | Separate signing secret for refresh token rotation |
| `COOKIE_SECURE` | Prod=true | Enables `Secure` cookie flag over HTTPS |
| `UPLOAD_DIR` | Yes | Private upload folder outside web root (`./uploads`) |
| `MAX_UPLOAD_MB` | Yes | Upload limit in MB (default `5`) |
| `GEMINI_API_KEY` | Optional | Enables AI resume review, matching, interviews, chat |
| `GEMINI_MODEL` | Optional | Default `gemini-2.0-flash` |
| `JUDGE0_API_URL` / `JUDGE0_API_KEY` | Optional | Enables isolated coding execution |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional | Enables email verification, resets, opted-in reminders |
| `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | Seed | Initial administrator account (never publicly registrable) |

### Frontend (`frontend/.env`)
- `VITE_API_BASE_URL=https://your-backend.onrender.com/api/v1`

## 3. Cloud Deployment (Render Backend + Vercel Frontend + MongoDB Atlas)

### MongoDB Atlas
1. Create an Atlas cluster and database user with read/write privileges scoped to the `careerpilot` database.
2. Restrict IP Network Access to Render's outbound IPs (or VPC peering) and enable automated daily snapshots.
3. Run `npm run seed` once against the target `MONGODB_URI` to create indexes and seed initial questions/admin account.

### Backend on Render
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- Verify `/api/v1/health/ready` returns `database.status === "up"`.

### Frontend on Vercel
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**: `VITE_API_BASE_URL` pointing to the Render HTTPS API URL.
- Add `vercel.json` or SPA rewrite rule (`/* -> /index.html`) so client routes resolve directly on refresh.

## 4. Troubleshooting
- **CORS blocked**: Ensure `CLIENT_ORIGIN` on backend exactly matches the frontend origin (no trailing slash).
- **AI unavailable**: Check `GEMINI_API_KEY` and `/api/v1/health/ready`. Deterministic ATS scoring continues to operate normally.
- **Coding Run/Submit disabled**: Configure `JUDGE0_API_URL` and `JUDGE0_API_KEY`. Local Node execution is intentionally prohibited.
