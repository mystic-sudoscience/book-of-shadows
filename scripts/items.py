"""Turn the YAML data into linked items. Used by export_json.py and load_db.py.

Every entry in every collection becomes an item with an id of
"<collection>:<name>". Sub-entries (crystal varieties, color shades, full
moons by month) become items of their own with a `parent` id like
"crystals:salt/sea", and they inherit their parent's properties as well as
having their own.

Items name each other through their `correspondences` (and the older
single-value fields in FIELD_LINKS, such as a plant's `planet` or `element`).
build_items() resolves each name to an item id where one exists. Names
with no matching item (a deity without a file yet) stay as text with no id.
"""

import sys

from data_files import COLLECTION_BY_KIND, collection_names, read_collection

# Keys whose value is a dict of sub-entries, each becoming its own item.
CHILD_KEYS = ("varieties", "shades", "months")

# Files in data/ that describe the data rather than hold items.
NOT_ITEMS = {"bibliography", "compounds", "herbalism-actions", "herbalism-energetics", "intention_groups", "intention_relations"}

# Keys handled separately rather than kept as plain fields.
SPECIAL_KEYS = {"properties", "core properties", "citation", "correspondences", *CHILD_KEYS}

# Single-value fields that also name items of another kind.
FIELD_LINKS = {"planet": "planet", "ruling planet": "planet", "element": "element", "zodiac sign": "zodiac",
               "chakra": "chakra", "moon phase": "moon", "holiday": "holiday", "color": "color"}


def as_list(value):
    if value is None:
        return []
    return value if isinstance(value, list) else [value]


def make_item(collection, name, entry, parent=None):
    entry = entry or {}
    own = as_list(entry.get("properties"))
    inherited = [p for p in parent["properties"] if p not in own] if parent else []
    # `core properties` when given, else the full list; varieties inherit the parent's core.
    own_core = as_list(entry.get("core properties")) or own
    inherited_core = [p for p in parent["core"] if p not in own_core] if parent else []
    item = {
        "id": f"{collection}:{name}" if not parent else f"{parent['id']}/{name}",
        "name": name if not parent else f"{parent['name']} ({name})",
        "type": collection,
        "parent": parent["id"] if parent else None,
        "relation": None,
        "properties": sorted(set(own) | set(inherited)),
        "core": sorted(set(own_core) | set(inherited_core)),
        "own": sorted(own),
        "fields": {k: v for k, v in entry.items() if k not in SPECIAL_KEYS},
        "citations": as_list(entry.get("citation")) or (parent["citations"] if parent else []),
        "children": [],
        "correspondences": {c: [str(n) for n in as_list(v)] for c, v in (entry.get("correspondences") or {}).items()},
    }
    for field, coll in FIELD_LINKS.items():
        for value in as_list(entry.get(field)):
            for v in str(value).split(","):
                if v.strip():
                    item["correspondences"].setdefault(coll, []).append(v.strip().lower())
    return item


def item_id(collection, name, items):
    """'cattle (cow)' -> 'animals:cattle/cow' when that variety exists, else 'animals:cattle'."""
    name = name.lower().strip()
    if f"{collection}:{name}" in items:
        return f"{collection}:{name}"
    if "(" in name:
        base, sub = name.split("(", 1)
        base, sub = base.strip(), sub.rstrip(")").strip()
        for candidate in (f"{collection}:{base}/{sub}", f"{collection}:{base}"):
            if candidate in items:
                return candidate
    return None


def resolve(kind, name, items):
    """Find the item a correspondence names; `imagery` also covers the animals collection."""
    collections = [COLLECTION_BY_KIND.get(kind, kind)] + (["animals"] if kind == "imagery" else [])
    return next((i for c in collections if (i := item_id(c, name, items))), None)


def link_items(items):
    """Resolve each correspondence name to {name, id}; id is None when no item matches.

    Links are stored once, on the item that names them. The reverse direction
    (what names this item) is left for the reader to build.
    """
    for item in items.values():
        item["correspondences"] = {
            coll: [{"name": n, "id": resolve(coll, n, items)} for n in dict.fromkeys(names)]
            for coll, names in item["correspondences"].items()
        }


def build_items():
    """{item id: item} for every collection, with correspondences resolved."""
    items = {}
    for collection in collection_names():
        if collection in NOT_ITEMS:
            continue
        for name, entry in read_collection(collection).items():
            if entry is not None and not isinstance(entry, dict):
                print(f"warning: skipping {collection}: '{name}' is not a mapping", file=sys.stderr)
                continue
            item = make_item(collection, str(name), entry)
            items[item["id"]] = item
            for key in CHILD_KEYS:
                for child_name, child_entry in ((entry or {}).get(key) or {}).items():
                    child = make_item(collection, str(child_name), child_entry, parent=item)
                    child["relation"] = key
                    items[child["id"]] = child
                    item["children"].append(child["id"])
    link_items(items)
    return items


def intention_groups():
    if "intention_groups" not in collection_names():
        return {}
    return {k: v or [] for k, v in read_collection("intention_groups").items()}
