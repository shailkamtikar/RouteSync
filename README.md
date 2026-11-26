<div align="center">

<img src="docs/screenshots/logo.svg" alt="RouteSync" width="84" />

# RouteSync

**Intelligence behind every journey.**

Bus journey management, route optimisation and live passenger tracking for Maharashtra and beyond.

[![API tests](https://github.com/shailkamtikar/RouteSync/actions/workflows/api-tests.yml/badge.svg)](https://github.com/shailkamtikar/RouteSync/actions/workflows/api-tests.yml)
[![Web tests](https://github.com/shailkamtikar/RouteSync/actions/workflows/web-tests.yml/badge.svg)](https://github.com/shailkamtikar/RouteSync/actions/workflows/web-tests.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688?logo=fastapi&logoColor=white)
![PostGIS](https://img.shields.io/badge/Supabase-Postgres%20%2B%20PostGIS-3ecf8e?logo=supabase&logoColor=white)
![MapLibre](https://img.shields.io/badge/MapLibre-GL%20JS-396cb2)

<br />

<img src="docs/screenshots/03-overview.png" alt="The operator overview: live network map, buses on the road, next departures" width="920" />

</div>

<br />

An operator configures each departure (a service, a road, the confirmed passenger stops and the bookings). A journey-aware engine routes the bus through every confirmed stop and only changes the road when the change is clearly worth it. Passengers follow the bus on a public page that tells the truth about when it will arrive, and ask an assistant about that one journey.

## Highlights

| | |
|---|---|
| **A real Maharashtra network** | 218 towns and cities to choose from, 16 corridors, 33 named roads. Pune to Nanded has three different roads, each with its own stops. |
| **Routes that keep their promises** | Every confirmed stop is served, in order, inside an approved corridor. Nothing is added, nothing is skipped. |
| **Honest arrival times** | The arrival promised at booking always sits beside the live prediction, with a plain note when the bus runs late or its position is not live. |
| **Reroutes only when worth it** | Whole-journey candidates are scored. A change needs a meaningful saving confirmed twice, respects a cooldown and a cap, and every decision is logged. |
| **A tracking page, not an app** | One unguessable, revocable link. Live map, stop timeline, pass-through towns marked "No passenger stop". No account, no install, no passenger data. |
| **An assistant that knows one journey** | Gemini answers from that journey's live data only, through read-only tools, with the arithmetic done by the backend and answers scrubbed for private data. |

## A tour

<sub>The screenshots show the sample Maharashtra network that `scripts/seed_network.py` builds: real roads, sample journeys, buses and bookings.</sub>

### For the operator

<table>
<tr>
<td width="50%"><img src="docs/screenshots/04-services.png" alt="Services" /><br /><sub><b>Services.</b> Every origin and destination you operate, each with its roads.</sub></td>
<td width="50%"><img src="docs/screenshots/05-service-routes.png" alt="Route options" /><br /><sub><b>Route options.</b> Every road on one map, with distance, drive time and its own stops.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/11-new-service.png" alt="New service" /><br /><sub><b>Choose, do not type.</b> Search the Maharashtra catalog; known corridors come with their roads.</sub></td>
<td><img src="docs/screenshots/06-journeys.png" alt="Journeys" /><br /><sub><b>Journeys.</b> From the first draft to the last passenger dropped, grouped by stage.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/07-journey-plan.png" alt="Journey plan" /><br /><sub><b>One next step.</b> Progress steps, and a single primary action in the header.</sub></td>
<td><img src="docs/screenshots/08-bookings.png" alt="Bookings" /><br /><sub><b>Bookings.</b> Stops picked from the route's own list, CSV import, a live seat meter.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/09-monitor.png" alt="Live monitor" /><br /><sub><b>Live monitor.</b> Next stop, destination, promise against prediction, who is on board; record stop events, steer the route, add simulated traffic.</sub></td>
</tr>
</table>

### For the passenger

<table>
<tr>
<td width="62%"><img src="docs/screenshots/13-passenger-desktop.png" alt="Passenger page on a desktop" /></td>
<td width="19%"><img src="docs/screenshots/14-passenger-mobile.png" alt="Passenger page on a phone" /></td>
<td width="19%"><img src="docs/screenshots/15-passenger-mobile-stops.png" alt="Stop timeline and assistant on a phone" /></td>
</tr>
</table>

### And the rest

<table>
<tr>
<td width="50%"><img src="docs/screenshots/12-overview-dark.png" alt="Dark theme" /><br /><sub>Light and dark themes.</sub></td>
<td width="50%"><img src="docs/screenshots/10-buses.png" alt="Buses" /><br /><sub>The fleet, with number plates and what each bus is doing.</sub></td>
</tr>
<tr>
<td><img src="docs/screenshots/01-landing.png" alt="Home page" /><br /><sub>Home page.</sub></td>
<td><img src="docs/screenshots/02-login.png" alt="Sign in" /><br /><sub>Sign in.</sub></td>
</tr>
</table>

## How it fits together

```mermaid
flowchart LR
    subgraph Browser
      OP[Operator dashboard]
      PAX[Passenger page + Companion]
    end
    subgraph API["FastAPI (Python 3.12)"]
      DOM[Journey domain<br/>lifecycle, bookings, stops]
      OPT[Optimizer<br/>constraints, scoring, decisions]
      ETA[ETA engine<br/>one snapshot for every screen]
      AI[Companion<br/>read-only tools]
    end
    DB[(Supabase Postgres<br/>PostGIS, RLS)]
    ORS[openrouteservice]
    GEM[Gemini]
    DEV[GPS device<br/>or simulator]

    OP -->|JWT| DOM
    PAX -->|public link| ETA
    PAX --> AI
    DEV -->|device token| DOM
    DOM --> DB
    OPT --> ORS
    DOM --> OPT
    ETA --> DB
    AI --> GEM
    AI --> ETA
```

- **One source of truth for time.** Every screen reads the same stored ETA snapshot, so the numbers can never disagree.
- **Providers behind interfaces.** Routing, places and the language model are swappable, each with a deterministic fake for tests.
- **Isolation in the database.** Row level security and composite foreign keys keep every operator's journeys, bookings, stops, positions and links apart.
- **Privacy by construction.** The public view is an allowlist: no passenger names, bookings or seat numbers ever reach it.

## Stack

Next.js 16 (TypeScript, React 19) · FastAPI (Python 3.12, psycopg, PyJWT) · Supabase Postgres with PostGIS and row level security · MapLibre GL JS with MapTiler tiles (OpenStreetMap data) · openrouteservice (`api.heigit.org`) for road routing · Overpass for place suggestions · Gemini (`gemini-3.5-flash-lite`) for the assistant · Vitest and Playwright for tests.

## Run it on your computer

The short version (the full guide with troubleshooting is in **[HOW_TO_RUN.md](HOW_TO_RUN.md)**):

```bash
# terminal 1: the API
cd apps/api && .venv/Scripts/python -m uvicorn app.main:app --port 8010
# terminal 2: the website
cd apps/web && npm run dev
# terminal 3 (optional): keep every bus that is on the road moving
apps/api/.venv/Scripts/python scripts/fleet_simulator.py --speedup 30
```

Open http://localhost:3000 and sign in as `owner1@routesync.test`; the password is `SEED_USER_PASSWORD` in `apps/api/.env`.

### First-time setup

Requirements: Git, Node (latest), Python 3.12, a Supabase project, and keys for openrouteservice, MapTiler and Gemini.

```bash
git clone https://github.com/shailkamtikar/RouteSync.git && cd RouteSync
cp .env.example apps/api/.env          # fill in the server-side values
cp .env.example apps/web/.env.local    # keep only the NEXT_PUBLIC_* values here
```

```bash
cd apps/api && python -m venv .venv && .venv/Scripts/pip install -r requirements-dev.txt
npx supabase db push --remote="$DATABASE_URL"       # apply migrations
.venv/Scripts/python ../../scripts/seed_dev.py       # test operators and users
cd ../web && npm install
```

Then build the demo network (about ten minutes, because every road is drawn once):

```bash
apps/api/.venv/Scripts/python scripts/seed_network.py
```

That gives you 16 services, 33 route options, 20 buses and 20 journeys in every state from draft to completed. `scripts/demo_setup.py --out demo.json` prepares a journey for a live demo and writes its passenger link.

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DATABASE_URL` | api | Supabase session-pooler connection string |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | api | Auth key verification and admin user creation |
| `ORS_API_KEY` | api | openrouteservice |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | api | Assistant (backend only) |
| `PUBLIC_TOKEN_PEPPER` | api | Mixed into stored token hashes |
| `COMPANION_ENABLED`, `REROUTE_AUTOAPPLY`, `GPS_MAX_SPEED_KMH` | api | Behaviour switches |
| `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_MAP_KEY` | web | Browser-visible configuration only |

Never commit `.env` files; only `.env.example` is tracked. The API runs on port 8010 and the website on 3000, so they can sit beside other local projects that use 8000.

> **Note on the free database.** A free Supabase project pauses after about a week without use, and the app cannot sign in or load data until you press **Restore project** on its dashboard.

## Repository

```
apps/web        Next.js app: operator dashboard, public tracking page, Companion panel;
                src/data holds the Maharashtra place catalog and the named road corridors
apps/api        FastAPI service: domain logic, optimizer, ETA engine, providers, Companion
supabase        SQL migrations (schema, RLS, triggers, retention)
scripts         seed_network.py, fleet_simulator.py, demo_setup.py, gps_simulator.py,
                capture_screenshots.py, seed_dev.py, retention.py, reset_dev_data.py
docs            Knowledge document, playbook, design, ADRs, ERD, scenarios, security, runbooks
.github         CI (api-tests, web-tests), keep-alive and retention schedules
```

## Tests

```bash
cd apps/api && .venv/Scripts/python -m pytest -q            # unit tests (no network)
cd apps/api && .venv/Scripts/python -m pytest -q -m db      # against the dev database (rolled back)
cd apps/api && .venv/Scripts/python -m app.companion.eval --live --report ../../docs/eval/report.md
cd apps/web && npm test                                      # component and unit tests
cd apps/web && npx playwright test                           # 43 browser tests; starts both servers
```

The browser tests sign in as the second operator, so they never touch the demo network of the first. CI runs lint, type checks, unit tests and the web build on every push.

## Documents

- [`docs/design.md`](docs/design.md): the interface principles, building blocks and screens
- [`docs/RouteSync_Knowledge.md`](docs/RouteSync_Knowledge.md): product requirements (the source of truth)
- [`docs/RouteSync_Playbook.md`](docs/RouteSync_Playbook.md): phase-by-phase development playbook
- [`docs/demo-script.md`](docs/demo-script.md): an eight-minute walkthrough
- [`docs/adr/`](docs/adr): decisions on database access, tiles, routing and the assistant model
- [`docs/scenarios.md`](docs/scenarios.md), [`docs/edge-cases.md`](docs/edge-cases.md), [`docs/security.md`](docs/security.md), [`docs/perf.md`](docs/perf.md)
- [`docs/runbooks/`](docs/runbooks): deploy, incident, rollback
- [`docs/eval/report.md`](docs/eval/report.md): the assistant's latest live evaluation

## Attribution and licences

Map data © OpenStreetMap contributors (ODbL). Tiles © MapTiler. Routing by openrouteservice (HeiGIT). Place suggestions via the Overpass API. These credits are shown in the application.
