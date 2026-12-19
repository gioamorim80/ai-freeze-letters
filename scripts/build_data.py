"""Build the static data snapshots that the officials-directory and datacenters modules own.

Sources (all free, all on GitHub so the build runs anywhere GitHub is reachable):
  - unitedstates/congress-legislators  legislators-current.yaml  (Congress, DC offices, contact forms)
  - openstates/people                  data/<state>/{legislature,executive,municipalities}
  - ringmast4r/global-data-center-map  datacenters.geojson     (existing sites, city-level coordinates)

Usage:
  python scripts/build_data.py --raw /path/to/raw
where /path/to/raw holds legislators-current.yaml, openstates-people/ and dcmap/.
"""

import argparse
import datetime as dt
import json
import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
OFFICIALS_DATA = ROOT / "src/modules/officials-directory/data"
DATACENTER_DATA = ROOT / "src/modules/datacenters/data"
TODAY = dt.date.today().isoformat()


def is_current(role: dict) -> bool:
    """A role is current when it has started and has no end date in the past."""
    start = str(role.get("start_date") or "0000")
    end = role.get("end_date")
    return start <= TODAY and (end is None or str(end) >= TODAY)


def split_address(raw: str) -> list[str]:
    """Turn a one-line or semicolon-separated address into printable envelope lines."""
    parts = [p.strip() for p in re.split(r";|\n", raw) if p.strip()]
    if len(parts) > 1:
        return parts
    # Congress addresses look like "511 Hart Senate Office Building Washington DC 20510".
    m = re.match(r"^(.*?)\s+(Washington)\s+(DC)\s+([\d-]+)$", raw.strip())
    if m:
        return [m.group(1), f"Washington, DC {m.group(4)}"]
    return [raw.strip()]


def build_federal(raw: Path) -> list[dict]:
    """Members of Congress with their DC office address and web contact form."""
    people = yaml.safe_load((raw / "legislators-current.yaml").read_text())
    out = []
    for p in people:
        term = p["terms"][-1]
        chamber = "senate" if term["type"] == "sen" else "house"
        name = p["name"].get("official_full") or f"{p['name']['first']} {p['name']['last']}"
        out.append(
            {
                "id": f"us-{p['id']['bioguide']}",
                "name": name,
                "lastName": p["name"]["last"],
                "chamber": chamber,
                "state": term["state"],
                "district": term.get("district"),
                "party": term.get("party"),
                "contactForm": term.get("contact_form") or term.get("url"),
                "postal": split_address(term["address"]) if term.get("address") else None,
                "phone": term.get("phone"),
            }
        )
    return out


def first_office(person: dict, prefer: str) -> dict | None:
    """Pick the preferred office (capitol, primary) and fall back to any office."""
    offices = person.get("offices") or []
    for o in offices:
        if o.get("classification") == prefer and o.get("address"):
            return o
    return next((o for o in offices if o.get("address")), None)


def build_states(raw: Path) -> dict[str, dict]:
    """State legislators, governors and big-city mayors, one file per state."""
    base = raw / "openstates-people/data"
    states: dict[str, dict] = {}
    for sdir in sorted(p for p in base.iterdir() if p.is_dir() and len(p.name) == 2 and p.name != "us"):
        code = sdir.name.upper()
        bucket = {"legislators": [], "executives": [], "mayors": []}
        places = {}
        muni_index = sdir / "municipalities.yml"
        if muni_index.exists():
            for m in yaml.safe_load(muni_index.read_text()) or []:
                places[m["id"]] = m["name"]
        for kind in ("legislature", "executive", "municipalities"):
            kdir = sdir / kind
            if not kdir.exists():
                continue
            for f in kdir.glob("*.yml"):
                p = yaml.safe_load(f.read_text())
                roles = [r for r in p.get("roles", []) if is_current(r)]
                if not roles:
                    continue
                role = roles[0]
                office = first_office(p, "capitol" if kind != "municipalities" else "primary")
                rec = {
                    "id": p["id"].replace("ocd-person/", "os-"),
                    "name": p["name"],
                    "lastName": p.get("family_name") or p["name"].split()[-1],
                    "email": p.get("email"),
                    "postal": split_address(office["address"]) if office else None,
                }
                if kind == "legislature":
                    if role["type"] not in ("upper", "lower", "legislature"):
                        continue
                    rec.update(chamber=role["type"], district=str(role.get("district", "")))
                    bucket["legislators"].append(rec)
                elif kind == "executive":
                    if role["type"] != "governor":
                        continue
                    rec.update(office="governor")
                    bucket["executives"].append(rec)
                else:
                    if role["type"] != "mayor":
                        continue
                    rec.update(place=places.get(role.get("jurisdiction"), ""))
                    bucket["mayors"].append(rec)
        states[code] = bucket
    return states


def build_datacenters(raw: Path) -> list[dict]:
    """US data center sites with coordinates. Coordinates in this source are city-level."""
    g = json.loads((raw / "dcmap/datacenters.geojson").read_text())
    out = []
    for f in g["features"]:
        props = f["properties"]
        if props.get("country") not in ("United States", "US", "USA") or not f.get("geometry"):
            continue
        lon, lat = f["geometry"]["coordinates"]
        out.append(
            {
                "name": props.get("name") or "",
                "operator": props.get("company") or "",
                "city": props.get("city") or "",
                "state": props.get("state") or "",
                "lat": round(lat, 4),
                "lon": round(lon, 4),
                "status": "existing",
            }
        )
    return out


def main() -> None:
    """Write every snapshot plus a manifest with counts and the build date."""
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True, type=Path)
    raw = ap.parse_args().raw

    federal = build_federal(raw)
    (OFFICIALS_DATA / "federal.json").write_text(json.dumps(federal, separators=(",", ":")))

    states = build_states(raw)
    for code, bucket in states.items():
        (OFFICIALS_DATA / "states" / f"{code}.json").write_text(json.dumps(bucket, separators=(",", ":")))

    sites = build_datacenters(raw)
    (DATACENTER_DATA / "us-sites.json").write_text(json.dumps(sites, separators=(",", ":")))

    manifest = {
        "builtOn": TODAY,
        "federal": len(federal),
        "stateLegislators": sum(len(b["legislators"]) for b in states.values()),
        "stateLegislatorsWithEmail": sum(1 for b in states.values() for p in b["legislators"] if p["email"]),
        "governors": sum(len(b["executives"]) for b in states.values()),
        "mayors": sum(len(b["mayors"]) for b in states.values()),
        "datacenterSites": len(sites),
    }
    (OFFICIALS_DATA / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
