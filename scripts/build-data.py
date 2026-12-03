import json
import time
import urllib.request
from pathlib import Path

BASE = "https://raw.githubusercontent.com/PokeAPI/api-data/master/data/api/v2/pokemon/{}/index.json"
OUT = Path("public/pokemon.json")
MAX_ID = 1025

def generation_for(pid):
    bounds = [(151,1),(251,2),(386,3),(493,4),(649,5),(721,6),(809,7),(905,8),(1025,9)]
    for upper, gen in bounds:
        if pid <= upper:
            return gen
    return 9

def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    records = []
    for pid in range(1, MAX_ID + 1):
        url = BASE.format(pid)
        req = urllib.request.Request(url, headers={"User-Agent": "Pokemon-Random-API-data-builder"})
        with urllib.request.urlopen(req, timeout=30) as response:
            raw = json.load(response)
        sprites = raw.get("sprites") or {}
        official = ((sprites.get("other") or {}).get("official-artwork") or {}).get("front_default")
        image = official or sprites.get("front_default")
        records.append({
            "id": raw["id"],
            "name": raw["name"],
            "generation": generation_for(pid),
            "height": raw.get("height"),
            "weight": raw.get("weight"),
            "types": [x["type"]["name"] for x in raw.get("types", [])],
            "abilities": [x["ability"]["name"] for x in raw.get("abilities", [])],
            "image": image,
            "sprite": sprites.get("front_default"),
            "stats": {x["stat"]["name"]: x["base_stat"] for x in raw.get("stats", [])}
        })
        if pid % 100 == 0:
            print(f"Descargados {pid}/{MAX_ID}")
        time.sleep(0.03)
    OUT.write_text(json.dumps(records, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Generado {OUT}: {len(records)} Pokémon")

if __name__ == "__main__":
    main()
