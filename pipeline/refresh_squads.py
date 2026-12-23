"""Brings the Premiership squads up to date from Wikipedia. Run every week by .github/workflows/squads.yml.

    python3 pipeline/refresh_squads.py            fetch, and write what changed
    python3 pipeline/refresh_squads.py --dry-run  fetch, and only say what would change

data/game/squads.json has a row for each spell a player's details held:
    [name, club, role, nation, born, shirt, from, until]
`from` and `until` are day numbers, `until` being the first day it no longer held. Both are left off a
row that has always held, and `until` off one that still does. Changes hold from tomorrow, so the day
being played and those before it are marked as they always were.

Anyone can edit Wikipedia, so a club whose list looks wrong keeps the one it had, and a birthday or a
nation that changes is only reported. `born` is empty for someone whose birthday isn't on Wikipedia: he can
be guessed, but is never the answer.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
SQUADS = ROOT / "data/game/squads.json"
NAMES = ROOT / "public/names/now.json"
# The clubs in the Premiership this season: change these each summer
CLUBS = {
    "Aberdeen": "Aberdeen",
    "Celtic": "Celtic",
    "Dundee": "Dundee",
    "Dundee United": "Dundee United",
    "Falkirk": "Falkirk",
    "Hearts": "Heart of Midlothian",
    "Hibs": "Hibernian",
    "Kilmarnock": "Kilmarnock",
    "Motherwell": "Motherwell",
    "Rangers": "Rangers",
    "St Johnstone": "St Johnstone",
    "St Mirren": "St Mirren",
}
NATIONS = dict(
    pair.split(":")
    for pair in (
        "SCO:Scotland|ENG:England|WAL:Wales|NIR:N Ireland|IRL:Ireland|ALB:Albania|ALG:Algeria|ANG:Angola|ARG:Argentina|ARM:Armenia"
        "|AUS:Australia|AUT:Austria|BEL:Belgium|BEN:Benin|BFA:Burkina Faso|BIH:Bosnia|BRA:Brazil|BUL:Bulgaria|BDI:Burundi|CAN:Canada"
        "|CHI:Chile|CHN:China|CIV:Ivory Coast|CMR:Cameroon|COD:DR Congo|COL:Colombia|CGO:Congo|CPV:Cape Verde|CRC:Costa Rica|CRO:Croatia"
        "|CUW:Curaçao|CYP:Cyprus|CZE:Czechia|DEN:Denmark|DOM:Dominican Rep|ECU:Ecuador|EGY:Egypt|EQG:Eq Guinea|ESP:Spain|EST:Estonia"
        "|FIN:Finland|FRA:France|FRO:Faroe Islands|GAB:Gabon|GAM:Gambia|GEO:Georgia|GER:Germany|GHA:Ghana|GNB:Guinea-Bissau|GRE:Greece"
        "|GRN:Grenada|GUI:Guinea|GUY:Guyana|HAI:Haiti|HON:Honduras|HUN:Hungary|IDN:Indonesia|IRN:Iran|IRQ:Iraq|ISL:Iceland|ISR:Israel"
        "|ITA:Italy|JAM:Jamaica|JOR:Jordan|JPN:Japan|KEN:Kenya|KOR:South Korea|KOS:Kosovo|KVX:Kosovo|LBR:Liberia|LTU:Lithuania|LUX:Luxembourg"
        "|LVA:Latvia|MAD:Madagascar|MAR:Morocco|MDA:Moldova|MEX:Mexico|MKD:N Macedonia|MLI:Mali|MLT:Malta|MNE:Montenegro|MOZ:Mozambique"
        "|MTN:Mauritania|MWI:Malawi|NED:Netherlands|NGA:Nigeria|NOR:Norway|NZL:New Zealand|PAN:Panama|PAR:Paraguay|PER:Peru"
        "|PHI:Philippines|POL:Poland|POR:Portugal|ROU:Romania|RSA:South Africa|RUS:Russia|RWA:Rwanda|SEN:Senegal|SKN:St Kitts & Nevis"
        "|SLE:Sierra Leone|SRB:Serbia|SUI:Switzerland|SUR:Suriname|SVK:Slovakia|SVN:Slovenia|SWE:Sweden|TAN:Tanzania|TOG:Togo"
        "|TRI:Trinidad|TUN:Tunisia|TUR:Turkey|UGA:Uganda|UKR:Ukraine|URU:Uruguay|USA:USA|VEN:Venezuela|ZAM:Zambia|ZIM:Zimbabwe"
    ).split("|")
)
NOT_THE_SQUAD = re.compile(r"loan|develop|academy|under|youth|reserve|retired|women|former|notable|staff|b team", re.I)
FEWEST, MOST = 16, 45
# Other names people know a player by, typed as the name box reads them
ALSO = {"Cammy Devlin": "cameron devlin", "Matty Todd": "matthew todd"}


def templates(text, names):
    """The parameters of each {{name|...}} in the text, with where it starts. Templates inside it are left whole."""
    for m in re.finditer(r"\{\{\s*(?:" + names + r")\s*(?=[|}])", text, re.I):
        depth, i, parts, part = 0, m.start(), [], ""
        while i < len(text):
            two = text[i : i + 2]
            if two in ("{{", "[["):
                depth += 1
                part += two
                i += 2
            elif two in ("}}", "]]"):
                depth -= 1
                i += 2
                if depth == 0:
                    break
                part += two
            elif text[i] == "|" and depth == 1:
                parts.append(part)
                part = ""
                i += 1
            else:
                part += text[i]
                i += 1
        yield m.start(), [p.strip() for p in [*parts, part]][1:]


def squad_of(page):
    """Who's in a club page's first-team lists: name, link if he has a page, role, nation code and shirt number."""
    page = re.sub(r"<!--.*?-->", "", page, flags=re.S)
    heads = [(m.start(), m[1]) for m in re.finditer(r"^==+\s*([^=\n]+?)\s*==+", page, re.M)]
    for at, params in templates(page, "fs player|football squad player"):
        section = next((title for start, title in reversed(heads) if start < at), "")
        if NOT_THE_SQUAD.search(section):
            continue
        said = dict((k.strip().lower(), v.strip()) for k, v in (p.split("=", 1) for p in params if "=" in p))
        listed = said.get("name", "")
        link = re.search(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]", listed)
        number = re.match(r"\d+", said.get("no", ""))
        role = said.get("pos", "").upper()
        name = re.sub(r"<ref.*|\{\{.*|\s*\(.*?\)|'''?", "", (link[2] or link[1]) if link else listed, flags=re.S).strip()
        # Without a page of his own, it has to read as a name
        real = link or re.fullmatch(r"[^\W\d_][^\W\d_'’.-]*(?: [^\W\d_][^\W\d_]*(?:['’.-][^\W\d_]+)*\.?){1,4}", name)
        # No shirt number means no clue
        if real and number and role in ("GK", "DF", "MF", "FW"):
            yield {"name": name, "link": link[1].strip() if link else None, "role": role, "nation": said.get("nat", "").upper(), "shirt": int(number[0])}


def born(page):
    """The birthday in a player's infobox, or None."""
    for _, params in templates(page, r"birth[ -]date(?: and age2?)?|bda|dob"):
        got = [int(p) for p in params if re.fullmatch(r"\d{1,4}", p)]
        if len(got) >= 3:
            # "birth date and age2" gives the date it's worked out for first
            year, month, day = next((got[i : i + 3] for i in range(len(got) - 3, -1, -1) if got[i] > 1900), got[:3])
            try:
                return dt.date(year, month, day).isoformat()
            except ValueError:
                return None
    return None


def wrong_with(club, old, new):
    """Why a club's new list can't be believed, or None."""
    if not FEWEST <= len(new) <= MOST:
        return f"{len(new)} players"
    stayed = {r[0] for r in old} & {r[0] for r in new}
    if old and len(stayed) < len(old) / 2:
        return f"only {len(stayed)} of {len(old)} still there"
    if len({r[5] for r in new}) < len(new) - 2:
        return "shirt numbers shared"
    return None


def merge(rows, fetched, tomorrow):
    """The rows with what was fetched taken in from tomorrow. Returns them, and a line for each thing worth saying."""
    said = []
    now = {r[0]: r for r in rows if len(r) < 8}
    then = [r for r in rows if len(r) == 8]
    believed = {}
    for club in CLUBS:
        old = [r for r in now.values() if r[1] == club]
        why = wrong_with(club, old, fetched.get(club, []))
        if why:
            said.append(f"KEPT {club} as it was: {why}")
        believed[club] = old if why else fetched[club]
    new = {}
    for club, players in believed.items():
        for r in players:
            name = r[0]
            if name in new:
                # On two clubs' lists while a move goes through: wherever he wasn't before
                was = now.get(name)
                if was and new[name][1] != was[1]:
                    continue
            new[name] = r[:6]
    out = []
    for name, r in now.items():
        if name not in new:
            said.append(f"OUT  {name}, {r[1]}")
            out.append([*r[:6], r[6] if len(r) > 6 else 1, tomorrow])
    for name, r in new.items():
        was = now.get(name)
        if was is None:
            said.append(f"IN   {name}, {r[1]}")
            back = [z for z in then if z[0] == name and z[7] == tomorrow and z[:6] == r]
            if back:
                then.remove(back[0])
                out.append(back[0][:7])
            else:
                out.append([*r, tomorrow])
            continue
        for i, what in ((3, "nation"), (4, "birthday")):
            # A birthday found since is taken in, and one that's gone missing is kept
            if not was[i]:
                continue
            if r[i] != was[i]:
                if r[i]:
                    said.append(f"LEFT {name}'s {what} as {was[i]}, not {r[i]}")
                r[i] = was[i]
        if r == was[:6]:
            out.append(was)
            continue
        said.append(f"NEW  {name}: {was[1]} {was[2]} {was[5]} to {r[1]} {r[2]} {r[5]}")
        if len(was) == 7 and was[6] == tomorrow:
            out.append([*r, tomorrow])
        else:
            then.append([*was[:6], was[6] if len(was) > 6 else 1, tomorrow])
            out.append([*r, tomorrow])
    # Someone who came and went before a day was played was never there
    kept = [r for r in [*out, *then] if len(r) < 8 or r[6] < r[7]]
    return sorted(kept, key=lambda r: (r[1], r[5], r[0], r[6] if len(r) > 6 else 1)), said


def suggestions(rows):
    """What the name box offers: each name, and the days it's offered for if that isn't always. No clubs, as these go to the browser."""
    spells = {}
    for r in rows:
        spells.setdefault(r[0], []).append((r[6] if len(r) > 6 else 1, r[7] if len(r) > 7 else None))
    out = []
    for name in sorted(spells):
        ends = [until for _, until in spells[name]]
        first, last = min(start for start, _ in spells[name]), None if None in ends else max(ends)
        out.append({"n": name, **({"k": ALSO[name]} if name in ALSO else {}), **({"f": first} if first > 1 else {}), **({"u": last} if last else {})})
    return out


def write(path, items):
    path.write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in items) + "\n]\n")


def fetch():
    sys.path.insert(0, str(Path(__file__).parent))
    from wp import pages

    club_pages = pages([f"{full} F.C." for full in CLUBS.values()])
    listed = {club: list(squad_of(club_pages.get(f"{full} F.C.", ""))) for club, full in CLUBS.items()}
    links = sorted({p["link"][0].upper() + p["link"][1:] for squad in listed.values() for p in squad if p["link"]})
    bios = pages(links)
    moved = bios.pop("_red", {})
    fetched, said = {}, []
    for club, squad in listed.items():
        fetched[club] = []
        for p in squad:
            link = p["link"] and p["link"][0].upper() + p["link"][1:]
            birthday, nation = born(bios.get(moved.get(link, link), "")) or "", NATIONS.get(p["nation"])
            if nation:
                fetched[club].append([p["name"], club, p["role"], nation, birthday, p["shirt"]])
            else:
                said.append(f"SKIP {p['name']}, {club}: nation {p['nation']}")
    return fetched, said


def main():
    launch = re.search(r'LAUNCH = "([\d-]+)"', (ROOT / "lib/puzzle.ts").read_text())[1]
    today = dt.datetime.now(ZoneInfo("Europe/London")).date()
    tomorrow = (today - dt.date.fromisoformat(launch)).days + 2
    rows = json.loads(SQUADS.read_text())
    fetched, skipped = fetch()
    after, said = merge(rows, fetched, tomorrow)
    print("\n".join([*said, *skipped]) or "Nothing's changed.")
    if "--dry-run" not in sys.argv:
        write(SQUADS, after)
        write(NAMES, suggestions(after))
    if sum(line.startswith("KEPT") for line in said) > 3:
        sys.exit("Too many clubs' lists couldn't be believed.")


if __name__ == "__main__":
    main()
