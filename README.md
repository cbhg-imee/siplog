# SipLog 

Coffee & matcha tracker. React + Vite + Supabase (email/password auth, Postgres with RLS).

## Local setup
1. `npm install`
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. `npm run dev` → http://localhost:5173

The anon key is public by design; Row Level Security keeps each user's rows private.
Never put a `service_role` key in this project.

## Deploy on Render (Static Site)
1. Push the repo to GitHub, then Render → New → Static Site → pick the repo.
2. **Build Command:** `npm run build`  **Publish Directory:** `dist`
3. **Environment variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
   (they are baked in at build time, so redeploy after changing them).
4. Optional rewrite (Redirects/Rewrites tab): source `/*` → destination `/index.html`, action *Rewrite*.
5. Supabase → Authentication → URL Configuration:
   - **Site URL:** your `https://<name>.onrender.com`
   - **Redirect URLs:** add `https://<name>.onrender.com`, `https://<name>.onrender.com/**` and `http://localhost:5173`