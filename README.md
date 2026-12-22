# SoloDesk: Phase 1 setup
You need Node.js 22 or newer and Git, on a computer.

## 1. Supabase
1. Create a project at supabase.com (the Mumbai region is closest to you).
2. SQL Editor: paste all of `supabase/migrations/0001_core.sql` and run it once, on the new, empty project.
3. Copy the Project URL and the publishable key from the project's API settings.
   Never use the secret or service_role key in this app.

## 2. Run
    npm install
    # Create .env locally with VITE_SUPABASE_URL and
    # VITE_SUPABASE_PUBLISHABLE_KEY (a local .env.example can be used as a reference).
    # Do not commit .env or .env.example.
    npm run dev

## 3. Test
- The page says "Connected. The database is locked to signed-out visitors."
- In Supabase, Table Editor shows 10 tables, each with RLS enabled.
- At 375px width (browser device toolbar) nothing scrolls sideways.

## 4. GitHub (create an empty private repository first)
    git init
    git add .
    git commit -m "Phase 1 foundation"
    git branch -M main
    git remote add origin <your-repository-url>
    git push -u origin main
Check that `.env` and other environment/credential files are not in the repository. Commit `package-lock.json`.

## shadcn/ui
`components.json` is ready. In Phase 2: `npx shadcn@latest add button input card`
