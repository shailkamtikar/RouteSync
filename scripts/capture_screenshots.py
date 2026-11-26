"""Take the README screenshots (docs/screenshots) from the running application.

Start the API and website, seed the network and start the fleet simulator first (see HOW_TO_RUN.md),
then run:
    apps/api/.venv/Scripts/python scripts/capture_screenshots.py
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _common import DEFAULT_API, ROOT, signed_in


def main() -> None:
    client = signed_in(DEFAULT_API, "owner1@routesync.test")
    services = client.call("GET", "/services")
    service = next(
        s
        for s in services
        if (s["origin_name"], s["destination_name"]) == ("Pune", "Nanded")
    )
    journeys = client.call("GET", "/journeys")
    pick = {}
    for journey in journeys:
        pick.setdefault(journey["status"], journey["id"])
    live = next(j for j in journeys if j["status"] == "in_progress")
    token = client.call("POST", f"/journeys/{live['id']}/tracking-link")["token"]
    ids = {
        "service": service["id"],
        "ready": pick["ready"],
        "in_progress": live["id"],
        "token": token,
    }
    with tempfile.NamedTemporaryFile(
        "w", suffix=".json", delete=False, encoding="utf-8"
    ) as handle:
        json.dump(ids, handle)
    subprocess.run(
        ["node", str(ROOT / "scripts" / "capture_screenshots.cjs"), handle.name],
        check=True,
    )
    Path(handle.name).unlink(missing_ok=True)


if __name__ == "__main__":
    main()
