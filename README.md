# LaTeX CV Maker (LCM)

LaTeX CV Maker is a web application that helps you build a professional resume from a simple form and compile it to LaTeX and PDF without writing any LaTeX code.

You fill in your details section by section (basic info, skills, experience, education, languages, portfolio, references, and extras), preview the generated PDF next to the form, and keep your work either as an anonymous draft or as a saved resume in your account.

![Screenshot](./public/scr.png)

## Features

- **Form-based resume editor** with separate tabs for each resume section.
- **Live PDF preview** shown beside the form on desktop and in a floating overlay on smaller screens.
- **Anonymous editor** at `/` with a draft saved in the browser (`localStorage`) and a temporary session cookie.
- **User accounts** with sign up, sign in, and sign out.
- **Resume dashboard** at `/dashboard` to create, rename, duplicate, and delete saved resumes.
- **Resume templates** (default, petrol, banner, editorial, margin, mono, timeline) selectable from the compile button.
- **Save and compile** to a LaTeX backend service that returns the generated PDF.
- **LaTeX source download** as an archive from the editor header.
- **Light and dark theme** that follows the system preference and can be toggled; the choice is saved in `localStorage`.
- **Validation** of every field before saving and compiling, with inline error hints.
- **PDF viewer** with page navigation, zoom, text search, and download.
- **Responsive layout** with a compact action menu on small screens for save, compile, download LaTeX, theme switch, and account actions.
- **Automatic workspace cleanup** for old or anonymous compilation workspaces.

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, TypeScript) |
| Styling | Tailwind CSS 4, Untitled UI components, Heroicons, Lucide, shadcn/ui, ReUI phone input |
| Database and backend | Convex (queries, mutations, cron jobs) |
| Authentication | Custom session cookies + RS256 JWT for Convex (`jose`), password hashing with bcrypt |
| PDF | `pdfjs-dist` (PDF.js) with a custom viewer, PDF served by the compile service |
| Validation | Custom validation atoms and molecules |
| Package manager | pnpm |

## Architecture

The repository contains the Next.js application and the Convex backend functions:

- **`app/`** contains the pages, API routes, React components, contexts, hooks, validation, and server actions.
- **`convex/`** contains the database schema, queries, mutations, and cron jobs for users, sessions, and resumes.
- **The LaTeX compilation backend is a separate service.** This app sends the form data to it and reads the compiled PDF from it. Configure the service URLs with the environment variables below.
- **`latex/`** and **`string_templates/`** contain the LaTeX templates and the string helpers used when rendering resume data.
- **`lib/`** contains authentication helpers, JWT signing for Convex, workspace cleanup, and file utilities.
- **`untitledui/`, `components/`, and `styles/`** contain the UI kit, shared components, and theme files.

### Resume flow

1. **Public editor (`/`)** – The form is filled from `initialValues`. Changes are saved to a localStorage draft named `TempData` after 5 seconds of inactivity. Compiling sends the values to the compile service through `saveAndCompileRemote`.
2. **Private editor (`/dashboard/[id]`)** – Requires an authenticated user. The resume is loaded from Convex by id. Saving writes to the database (`editResume`) and to the compile service.
3. **Templates** – The compile action lets the user pick one of the templates listed in `app/types/templates.ts`. Compiling sends `{ sessionId, data, templateId }` to the compile service.
4. **PDF preview** – `PdfComponent` fetches the latest PDF from `${NEXT_PUBLIC_COMPILE_API_ROUTE}/resume` whenever the PDF version changes and shows it in `CustomViewer`, a custom viewer built on `pdfjs-dist` (canvas pages, pdf.js text layer, and custom link overlays). The app also exposes its own `/api/resume` route that serves the PDF from the local workspace folder.
5. **LaTeX source** – `downloadLatexFiles` asks the compile service for the generated LaTeX files and returns them as a file download.
6. **Cleanup** – `instrumentation.ts` starts an hourly job (node runtime only) that asks the compile service to delete workspaces whose sessions are no longer active.

## Project structure

```
app/
  actions/            Server actions (auth, accounts)
  api/                Route handlers for auth, public session, resumes, and PDF
  components/         App components (forms, PDF viewer, headers, UI)
  context/            React contexts (auth, notifications, PDF, modals, validation, theme)
  dashboard/          Dashboard and resume editor pages
  hooks/              Client hooks (drafts, PDF fetch, click-to-close, breakpoints)
  types/              Shared TypeScript types for resume data, templates, and errors
  validation/         Field and form validation
  globals.css         Global styles import
  styles.css          Shared CSS helpers
convex/               Convex schema, functions, auth config, and cron jobs
latex/                LaTeX resume template and section files
latex_commands/       Server actions that call the compile service (compile, LaTeX download)
lib/                  Auth, JWT, workspace, and file helpers
scripts/              Key generation helper
string_templates/     Helpers that turn resume data into LaTeX strings
styles/               Theme, typography, and Untitled UI tokens
untitledui/           Untitled UI component library
```

## Getting started

### Prerequisites

- Node.js 20 or newer (this project was developed on Node 24).
- pnpm 12 (run it through `corepack pnpm ...` if pnpm is not installed globally).
- A Convex deployment (development or production).
- A running LaTeX compile service compatible with the routes used by this app (see below).

### 1. Install dependencies

```bash
corepack pnpm install --frozen-lockfile
```

### 2. Configure environment variables

Create a `.env.local` file in the project root. The app reads these variables:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_CONVEX_URL` | Yes | Public URL of the Convex deployment. Used in the browser and by server helpers. |
| `COMPILE_API_ROUTE` | Yes | Base URL of the compile service, called on the server (for example `http://localhost:4001`). |
| `COMPILE_SECRET` | Yes | Bearer secret sent with server calls to `/compile` and `/clean-up`. |
| `NEXT_PUBLIC_COMPILE_API_ROUTE` | Yes | Public base URL used by the browser to load the PDF (`.../resume`). |
| `LCM_WORKSPACES_PATH` | Yes | Local folder where the compile service stores per-session workspaces. Used by `/api/resume`. |
| `LCM_CLEANUP_SECRET` | Yes | Shared secret that authorizes the cleanup call to Convex (`getActiveIds`). |
| `CONVEX_AUTH_PRIVATE_KEY` | Production only | RS256 private key in PEM format used to sign Convex JWTs. In development the app reads `private.pem` from the project root instead. |

Notes:

- `private.pem`, `public.pem`, `.env*`, and workspace output folders are ignored by Git. Never commit private keys or secrets.
- Variables starting with `NEXT_PUBLIC_` are visible in the browser. Keep those values safe to share.

### 3. Set up Convex

The Convex functions live in `convex/`. Authenticated Convex requests use a custom JWT generated by the app:

1. Generate an RS256 key pair (`private.pem` and `public.pem`) in the project root for development, or use your existing production key.
2. Run the JWKS helper and copy the printed `data:application/json;base64,...` URL into `convex/auth.config.ts`:

   ```bash
   node scripts/generate-jwks.mjs
   ```

3. Start or deploy the Convex functions from the Convex CLI, for example `npx convex dev` during development.

`convex/cron.ts` registers daily jobs at 02:00 UTC that delete expired private and public sessions.

### 4. Run the app

```bash
corepack pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Use `/dashboard` for the private area (after signing up) and `/` for the anonymous editor.

### Build and production

```bash
corepack pnpm build
corepack pnpm start
```

Required environment variables must be set at build time for `NEXT_PUBLIC_*` values.

## Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Start the development server. |
| `build` | `next build` | Create a production build. |
| `start` | `next start` | Start the production server. |
| `lint` | `eslint` | Run ESLint. |

## API routes

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/login` | `POST` | Verify credentials and set the session cookie. |
| `/api/auth/logout` | `POST` | Clear the session cookie and clean up. |
| `/api/auth/convex-token` | `GET` | Return a short-lived signed JWT for Convex for the signed-in user. |
| `/api/public_session` | `GET` | Create, refresh or read the anonymous `public_session_id` cookie. |
| `/api/resume` | `GET` | Serve the compiled PDF for the current session from the local workspace. |
| `/api/resumes/get` | `GET` | List the current user's resumes. |
| `/api/resumes/[id]` | `GET` | Get a single resume (owner check applies). |
| `/api/resumes/create` | `POST` | Create a resume for the current user. |
| `/api/resumes/[id]/edit` | `POST` | Update a resume's data. |
| `/api/resumes/[id]/rename` | `POST` | Rename a resume. |
| `/api/resumes/[id]/duplicate` | `POST` | Duplicate a resume. |

## Data model

Convex stores four tables in `convex/schema.ts`:

- **`users`** – username, email, optional first and last name, password hash, verification timestamp, timestamps.
- **`sessions`** – user id, hashed token, expiration, and last activity.
- **`publicSessions`** – hashed public session id, expiration, and last activity.
- **`resumes`** – owner id, name, and resume data.

Resume data contains:

- Basic info (names, job title, location, email, two phone numbers, summary).
- Skills (skillsets with a name and a list of skills).
- Experience (position, company, location, dates, current-position flag, mission descriptions).
- Education (degree, school, location, graduation date).
- Languages (language and level).
- Portfolio (type and link).
- References (name, title, company, phone, email).
- Extras (title and description).
- `includedSections` flags that control which sections are used when compiling.

## Compile service contract

This app expects an external service at `COMPILE_API_ROUTE` with:

- `POST /compile` – body `{ sessionId, data, templateId }`, authorized with `Authorization: Bearer <COMPILE_SECRET>`. Builds the LaTeX source and PDF for the session using the selected template (defaults to `default`).
- `POST /download-latex` – body `{ sessionId }`, authorized with the same bearer secret. Returns the generated LaTeX files as a binary response.
- `POST /clean-up` – body `{ activeSessions: string[] }`, authorized with the same bearer secret. Deletes workspaces whose session id is not in the active list.

The session id is the authenticated session token when a user is signed in, or the `public_session_id` cookie otherwise. The cleanup call sends the hashes of active private and public sessions, and the compile service hashes workspace folder names before it compares them.

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE).
