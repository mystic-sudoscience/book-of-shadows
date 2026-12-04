"""Load the YAML data in data/ into a PostgreSQL database.

Tables (recreated on every run, inside one transaction, so re-running is safe):

    items            one row per entry and per sub-entry (variety, shade, month).
                     id is "<collection>:<name>" or "<parent id>/<sub-name>".
                     Fields other than the ones below are kept as JSONB in `fields`.
    correspondences  what each item names: (item_id, collection, name, target_id).
                     target_id is the matching item, or NULL when the name has
                     no entry yet (e.g. a deity without a file).
    intentions       every allowed property (scripts/intentions.py)
    intention_groups (intention, specific): broad intention -> more specific wording
    sources          the bibliography, keyed by the ids used in `citations`

Only the tables above are dropped and recreated; nothing else in the database is touched.

Usage:
    python scripts/load_db.py [--url URL]

DATABASE_URL can be set in the environment or a .env file (see .env.example).
"""

import argparse
import os
from datetime import date

import psycopg
from dotenv import load_dotenv
from psycopg.types.json import Jsonb

from data_files import read_collection
from intentions import INTENTIONS
from items import build_items, intention_groups

load_dotenv()

SCHEMA = """
DROP TABLE IF EXISTS correspondences, intention_groups, intentions, items, sources CASCADE;

CREATE TABLE items (
    id              text PRIMARY KEY,
    collection      text NOT NULL,
    name            text NOT NULL,
    parent_id       text REFERENCES items(id),
    relation        text,          -- varieties, shades or months, for sub-entries
    properties      text[] NOT NULL,   -- own plus inherited from the parent
    core_properties text[] NOT NULL,
    own_properties  text[] NOT NULL,
    citations       text[] NOT NULL,
    fields          jsonb NOT NULL     -- everything else in the entry (type, notes, toxicity, ...)
);
CREATE INDEX items_collection ON items (collection);
CREATE INDEX items_properties ON items USING gin (properties);

CREATE TABLE correspondences (
    item_id    text NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    collection text NOT NULL,
    name       text NOT NULL,
    target_id  text REFERENCES items(id),
    position   int NOT NULL,
    PRIMARY KEY (item_id, collection, name)
);
CREATE INDEX correspondences_target ON correspondences (target_id);

CREATE TABLE intentions (name text PRIMARY KEY);

CREATE TABLE intention_groups (
    intention text NOT NULL,
    specific  text NOT NULL,
    PRIMARY KEY (intention, specific)
);

CREATE TABLE sources (
    id       text PRIMARY KEY,
    citation text,
    data     jsonb NOT NULL
);
"""


def jsonable(value):
    """YAML parses 2026-11-23 as a date, which JSON cannot encode; use an ISO string."""
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, dict):
        return {str(k): jsonable(v) for k, v in value.items()}
    if isinstance(value, list):
        return [jsonable(v) for v in value]
    return value


def load(conn):
    items = build_items()
    # Parents before children, so the parent_id foreign key is satisfied.
    ordered = sorted(items.values(), key=lambda it: it["parent"] is not None)
    with conn.cursor() as cur:
        cur.execute(SCHEMA)
        cur.executemany(
            "INSERT INTO items VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
            [(it["id"], it["type"], it["name"], it["parent"], it["relation"], it["properties"], it["core"],
              it["own"], it["citations"], Jsonb(jsonable(it["fields"]))) for it in ordered],
        )
        cur.executemany(
            "INSERT INTO correspondences VALUES (%s, %s, %s, %s, %s)",
            [(it["id"], coll, c["name"], c["id"], i)
             for it in items.values() for coll, names in it["correspondences"].items() for i, c in enumerate(names)],
        )
        cur.executemany("INSERT INTO intentions VALUES (%s)", [(i,) for i in INTENTIONS])
        cur.executemany(
            "INSERT INTO intention_groups VALUES (%s, %s) ON CONFLICT DO NOTHING",
            [(g, s) for g, specifics in intention_groups().items() for s in specifics],
        )
        sources = read_collection("bibliography")
        cur.executemany(
            "INSERT INTO sources VALUES (%s, %s, %s)",
            [(k, (v or {}).get("citation"), Jsonb(jsonable(v or {}))) for k, v in sources.items()],
        )
        for table in ("items", "correspondences", "intentions", "intention_groups", "sources"):
            cur.execute(f"SELECT count(*) FROM {table}")
            print(f"{table}: {cur.fetchone()[0]} rows")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default=os.getenv("DATABASE_URL", "postgresql://localhost/book_of_shadows"),
                        help="PostgreSQL connection URL (default: $DATABASE_URL)")
    args = parser.parse_args()
    with psycopg.connect(args.url) as conn:  # commits on success, rolls back on error
        load(conn)


if __name__ == "__main__":
    main()
