# OJTI Refresher (ATC 333) · Exercises site

A standalone site on Cloudflare Workers + D1 (outside Claude).

- `/` – trainee page: choose the course, choose your name, enter your ID, then do Exercises 1, 2, 3, 6, 9, 11 and the review. Every answer is saved to the course record.
- `/admin.html` – instructor console (PIN): create courses (number + start date), register trainees, course report, item analysis, report per trainee, CSV download, print/PDF.

## Files
- `public/index.html` trainee page · `public/admin.html` instructor console · `public/exercises.js` exercise content and keys
- `src/worker.js` API · `schema.sql` database tables · `wrangler.toml` Cloudflare settings

## Deploy (summary)
1. Create a D1 database named `ojti_refresher`; copy its Database ID into `wrangler.toml` (`database_id`).
2. Run `schema.sql` once in the D1 console (or `npx wrangler d1 execute ojti_refresher --remote --file=schema.sql`).
3. Push this folder to a GitHub repository and connect it as a Worker (Workers & Pages → Create → Import a repository), or run `npx wrangler deploy`.
4. In the Worker settings add the secret `ADMIN_PIN` (Variables and Secrets → Add → Secret).
5. Open `/admin.html`, sign in with the PIN, create the course and register the trainees.

## Local test
`npm install`, put `ADMIN_PIN="1234"` in `.dev.vars`, run `npx wrangler d1 execute ojti_refresher --local --file=schema.sql`, then `npx wrangler dev`.
