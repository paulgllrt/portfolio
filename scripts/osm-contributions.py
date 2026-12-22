#!/usr/bin/env python3
"""Récupère les changesets OpenStreetMap de mes comptes et écrit src/content/osm.json.

Lancement : python3 scripts/osm-contributions.py
Bibliothèque standard uniquement. Les données sont figées : le site ne contacte pas l'API.
"""

import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

# (pseudo, contexte, couleur = variable CSS de src/styles/tokens.css)
COMPTES = [
    ("Paul_geovelo", "Stage chez Geovelo", "--c-osm-geovelo"),
    ("paul_sncf_connect", "SNCF Connect & Tech", "--c-osm-sncf"),
    ("Paul Glllrt", "Compte perso", "--c-osm-perso"),
]

API = "https://api.openstreetmap.org/api/0.6/changesets.json"
PROFIL = "https://www.openstreetmap.org/user/"
USER_AGENT = "portfolio-osm-stats/1.0"
PAUSE = 1.0
# Au-delà, la bbox couvre une région entière (import) : exclue de la carte, gardée dans les totaux.
BBOX_MAX = 1.0
SORTIE = Path(__file__).resolve().parent.parent / "src" / "content" / "osm.json"

_derniere_requete = 0.0


def requete(params):
    global _derniere_requete
    attente = PAUSE - (time.monotonic() - _derniere_requete)
    if attente > 0:
        time.sleep(attente)
    url = f"{API}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=60) as rep:
            return json.load(rep)
    finally:
        _derniere_requete = time.monotonic()


def editeur(created_by):
    """« JOSM/1.5 (19253 fr) » → « JOSM », « iD 2.30.4 » → « iD »."""
    if not created_by:
        return "Inconnu"
    # Les greffons se placent devant l'éditeur hôte : « reverter_plugin/36447;JOSM/1.5 ».
    hote = created_by.split(";")[-1].strip()
    nom = re.split(r"[ /]v?\d", hote, maxsplit=1)[0]
    return nom.strip() or "Inconnu"


def resume(cs):
    sortie = {
        "id": cs["id"],
        "created_at": cs["created_at"][:10],
        "changes_count": cs.get("changes_count", 0),
        "editeur": editeur(cs.get("tags", {}).get("created_by")),
        "lat": None,
        "lon": None,
        "taille": None,
    }
    if all(k in cs for k in ("min_lat", "max_lat", "min_lon", "max_lon")):
        sortie["lat"] = round((cs["min_lat"] + cs["max_lat"]) / 2, 3)
        sortie["lon"] = round((cs["min_lon"] + cs["max_lon"]) / 2, 3)
        sortie["taille"] = max(cs["max_lat"] - cs["min_lat"], cs["max_lon"] - cs["min_lon"])
    return sortie


def changesets(pseudo):
    """Tous les changesets fermés du compte, du plus récent au plus ancien."""
    vus = {}
    params = {"display_name": pseudo, "closed": "true", "limit": 100}
    while True:
        lot = requete(params).get("changesets", [])
        nouveaux = [cs for cs in lot if cs["id"] not in vus]
        if not nouveaux:
            break
        for cs in nouveaux:
            vus[cs["id"]] = resume(cs)
        plus_ancien = min(cs["created_at"] for cs in lot)
        params["time"] = f"2000-01-01T00:00:00Z,{plus_ancien}"
        print(f"  {pseudo} : {len(vus)} changesets (jusqu'au {plus_ancien[:10]})", file=sys.stderr)
    return sorted(vus.values(), key=lambda cs: cs["id"], reverse=True)


def main():
    comptes = []
    jours = {}
    points = {}
    for index, (pseudo, contexte, couleur) in enumerate(COMPTES):
        liste = changesets(pseudo)
        editeurs = {}
        for cs in liste:
            editeurs[cs["editeur"]] = editeurs.get(cs["editeur"], 0) + 1
            jour = jours.setdefault(cs["created_at"], {})
            jour[pseudo] = jour.get(pseudo, 0) + cs["changes_count"]
            if cs["taille"] is not None and cs["taille"] <= BBOX_MAX:
                # Changesets au même centre fusionnés : liste plus compacte, même poids sur la carte.
                cle = (cs["lat"], cs["lon"], index)
                points[cle] = points.get(cle, 0) + cs["changes_count"]
        dates = [cs["created_at"] for cs in liste]
        comptes.append(
            {
                "pseudo": pseudo,
                "contexte": contexte,
                "couleur": couleur,
                "profil": PROFIL + urllib.parse.quote(pseudo),
                "premier": min(dates) if dates else None,
                "dernier": max(dates) if dates else None,
                "changesets": len(liste),
                "modifications": sum(cs["changes_count"] for cs in liste),
                "editeurs": dict(sorted(editeurs.items(), key=lambda e: (-e[1], e[0]))),
            }
        )

    donnees = {
        "genere": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "comptes": comptes,
        "jours": {jour: jours[jour] for jour in sorted(jours)},
        "points": [[lat, lon, m, i] for (lat, lon, i), m in sorted(points.items())],
    }
    SORTIE.write_text(
        json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8"
    )
    for c in comptes:
        print(f"{c['pseudo']} : {c['changesets']} changesets, {c['modifications']} modifications")
    print(f"{len(donnees['points'])} points, {len(jours)} jours → {SORTIE}")


if __name__ == "__main__":
    main()
