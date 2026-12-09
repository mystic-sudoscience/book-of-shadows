"""Export all the data as one JSON file, with links between items resolved.

Output shape:
    intentions   every allowed property (scripts/intentions.py)
    groups       {broad intention: [more specific intentions]}
    items        {item id: item} (see items.py): id, name, type, parent, relation,
                 properties, core, own, fields, citations, children,
                 correspondences {collection: [{name, id or null}]}

Each link is written once, on the item that names it. To find what names an
item, build a reverse index when loading (see "Using the data" in README.md).
    bibliography {source id: full bibliography entry}
    herbalism    {actions, energetics}: the vocabularies plants' `herbal actions`
                 and `energetics` use (data/herbalism-*.yml)
    fieldLinks   which single-value fields name items in which collection

Usage: python scripts/export_json.py [output path]   (default: dist/data.json)
"""

import json
import sys
from datetime import date
from pathlib import Path

from data_files import read_collection
from intentions import INTENTIONS
from items import FIELD_LINKS, build_items, intention_groups

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = ROOT / "dist" / "data.json"


def build():
    items = build_items()
    unknown = sorted({p for it in items.values() for p in it["properties"]} - set(INTENTIONS))
    if unknown:
        print(f"warning: {len(unknown)} properties not in INTENTIONS: {', '.join(unknown[:10])}", file=sys.stderr)
    return {
        "intentions": INTENTIONS,
        "groups": intention_groups(),
        "items": items,
        "bibliography": read_collection("bibliography"),
        "herbalism": {"actions": read_collection("herbalism-actions"),
                      "energetics": read_collection("herbalism-energetics")},
        "fieldLinks": FIELD_LINKS,
    }


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUT
    out.parent.mkdir(parents=True, exist_ok=True)
    data = build()
    # YAML dates (bibliography `accessed`) become ISO strings.
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"),
                              default=lambda v: v.isoformat() if isinstance(v, date) else str(v)))
    print(f"wrote {len(data['items'])} items to {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}")


if __name__ == "__main__":
    main()
