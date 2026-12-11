# Inka

Inka is a family-history website concept: a welcoming public introduction to
the project and a prototype family space for connecting relatives, preserving
memories, and exploring cultural traditions and places.

The current experience is a **prototype**, not a production genealogy or
storage service. The family space uses fictional sample data and in-memory
interactions. It does not authenticate users, save changes between visits, or
send invitations.

## What is included

- **Public landing page (`/`)** describing Inka, how it works, and its values.
- **Family space prototype (`/vault`)** with a modern generation-based family
  tree, people profiles, stories, a traditions library, migration map, and
  sample viewer-approval flow.
- **Cultural object gallery** featuring licensed regional soapstone-craft
  photographs with creator and license links.
- **Responsive layouts**, English interface, dark appearance and larger-text
  options in the prototype.
- **Supabase foundations**: a PostgreSQL migration, row-level security
  policies, and a browser client helper for future integration. The current UI
  is not connected to these backend foundations.

The Donate link currently points to the support information on the landing
page. No donation provider or payment processing is configured.

## Run locally

Requirements: Node.js and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Next.js (usually <http://localhost:3000>).

Supabase credentials are not required to run the prototype. To prepare local
environment variables for future integration:

```bash
cp .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` only when
connecting the browser client. Never put a Supabase service-role key in the
browser, a `NEXT_PUBLIC_*` variable, or source control. `.env.local` is ignored
by Git.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public Inka landing page |
| `/vault` | Family-space prototype |

## Checks

```bash
npm run typecheck
npm test
npm run build
```

## Cultural image credits

The cultural background and gallery use photographs from Wikimedia Commons.
They are regional references, not identified as artefacts belonging to the
fictional sample family.

| Image | Creator | License and source |
| --- | --- | --- |
| `public/soapstone-maker.jpg` | Jen Watson | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Person_hand-carving_carving_soapstone_trinket_box,_Tabaka_Hills,_Kenya.jpg) |
| `public/soapstone-shop.jpg` | Engdamian | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Soapstone_Carvings_Shop_Kisii.jpg) |
| `public/soapstone-artifacts.jpg` | Susangesare | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) · [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Soapstone_artistic_carvings.jpg) |

The source and license are also linked alongside each image in the gallery.

## Supabase foundation

The initial schema and authorization rules are in
[`supabase/migrations/202612110001_lineage_vault.sql`](./supabase/migrations/202612110001_lineage_vault.sql).
Review the migration and configure a Supabase project before applying it.
Authentication, durable family data, uploads, invitations, and donation
processing still require application integration.

The database approval policy is designed around verified, active adult family
members who have claimed a profile. Its approval threshold is
`max(2, ceil(0.20 * eligible voters))`. Access-request expiry is handled by the
database function `expire_access_requests()`, which requires a scheduled job
when the backend is deployed. These database foundations do not make the
prototype approval interface an active access-control system.

## Project structure

```text
src/app/       Next.js routes and UI
src/lib/       Supabase and phone/approval helpers with unit tests
public/        UI and cultural-image assets
supabase/      Database migrations
```

## Current limitations

- Family-space content and edits are temporary and reset when the page reloads.
- No sign-in, authorization UI integration, or persistent family storage is
  connected.
- Recording, uploads, and approval interactions are prototype behavior; they
  do not create durable media or grant live access.
- The coordinate map and sample family are illustrative.
- Donation processing is not configured.
