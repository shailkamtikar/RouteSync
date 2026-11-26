# How to run RouteSync on your computer

Follow this when you want to start and see the app without any help. Everything runs locally. The database is the hosted Supabase project `routesync-dev`, so you need internet.

You need two terminals (three if you want the buses to move). Open each one in the folder `C:\Users\HP\projects\RouteSync`.

## 1. Start the API (terminal 1)

```bash
cd apps/api
.venv/Scripts/python -m uvicorn app.main:app --port 8010
```

Wait for the line `Application startup complete`. Leave this terminal open.

Check it: open http://127.0.0.1:8010/healthz in a browser. It should show `{"status":"ok"}`.

## 2. Start the website (terminal 2)

```bash
cd apps/web
npm run dev
```

Wait for `Ready`. Leave this terminal open. The first page load takes a few seconds while it compiles.

## 3. Open it

Go to **http://localhost:3000** and click "Operator sign in".

- Email: `owner1@routesync.test`
- Password: the value of `SEED_USER_PASSWORD` in the file `apps/api/.env` (open the file in an editor and copy it from there)

Other accounts: `dispatcher1@routesync.test` (same company, dispatcher role) and `owner2@routesync.test` (a second company; the browser tests use this one).

## 4. Make the buses move (optional, terminal 3)

```bash
apps/api/.venv/Scripts/python scripts/fleet_simulator.py --speedup 30
```

Every journey that is on the road now moves along its route. Open **Overview** to see them on the map, or open a journey's **Live monitor**. Press `Ctrl+C` to stop it.

## 5. See a passenger's view (optional)

```bash
apps/api/.venv/Scripts/python scripts/demo_setup.py --out demo.json
```

Open `demo.json` and copy the `tracking_url` into a private window or your phone browser. The `monitor_url` opens the operator's live monitor for the same journey. Running this again does not create anything new.

## 6. Stop everything

Press `Ctrl+C` in each terminal.

If a port is still busy afterwards:

```bash
netstat -ano | findstr ":8010"
netstat -ano | findstr ":3000"
taskkill /F /PID <the number in the last column>
```

## If something is wrong

| What you see | What to do |
|---|---|
| `Address already in use` or a port error | Something else uses the port. Stop it with the commands above. Port 8000 is used by another project on this computer, which is why RouteSync uses 8010. |
| The website says the API is unavailable | The API terminal is not running, or it is not on port 8010. Start step 1 again. |
| Sign-in fails | Check you copied the password from `apps/api/.env` exactly, without quotes. |
| `.venv` or `node_modules` is missing | In `apps/api`: `python -m venv .venv` then `.venv/Scripts/pip install -r requirements-dev.txt`. In `apps/web`: `npm install`. |
| Maps are blank | `NEXT_PUBLIC_MAP_KEY` is missing in `apps/web/.env.local`, or the MapTiler quota is used up. |
| Route drawing fails when you add a route option | The openrouteservice daily limit may be used up. Try again tomorrow. |
| `apps/api/.env` or `apps/web/.env.local` is missing | They hold the keys and are never committed. Copy `.env.example` and fill in the values, as described in `README.md`. |

## Starting fresh (only when you want to wipe the demo data)

This deletes every journey, bus and service of the test companies and builds the Maharashtra network again. It takes about ten minutes because every road is drawn once.

```bash
apps/api/.venv/Scripts/python scripts/reset_dev_data.py --yes
apps/api/.venv/Scripts/python scripts/seed_network.py
```

## Running the tests

```bash
cd apps/api && .venv/Scripts/python -m pytest -q          # API unit tests
cd apps/web && npm test                                    # website unit tests
cd apps/web && npx playwright test                         # browser tests (start nothing first; it starts both servers)
```

More detail is in `README.md` and `docs/demo-script.md`.
