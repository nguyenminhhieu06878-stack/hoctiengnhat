# /// script
# dependencies = [
#   "pymongo",
#   "tqdm",
# ]
# ///
"""
Seed JMdict + JMnedict into MongoDB
Database: hanachan_dictionary
Collection: entries

Combines:
- JMdict (general vocabulary ~200k entries)
- JMnedict (named entities ~670k entries)
"""

import json
import os
import glob
from pymongo import MongoClient, ASCENDING, TEXT
from datetime import datetime
from tqdm import tqdm

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = "hanachan_dictionary"
COLLECTION_NAME = "entries"

JMDICT_DIR = "seed-data/02_jmdict/raw/jmdict"
JMNEDICT_DIR = "seed-data/02_jmdict/raw/jmnedict"


def parse_yomitan_entry(term, source: str):
    """
    Parse Yomitan term bank entry format:
    [expression, reading, tags, rules, priority, definitions, sequence, termTags]
    """
    return {
        "expression": term[0] if len(term) > 0 else "",
        "reading": term[1] if len(term) > 1 else "",
        "type": term[2] if len(term) > 2 else "",
        "meanings": term[5] if len(term) > 5 and isinstance(term[5], list) else [],
        "source": source,
        "_seeded_at": datetime.utcnow()
    }


def seed_from_directory(collection, directory: str, source: str) -> int:
    """Seed entries from a directory of term bank files."""
    files = sorted(glob.glob(os.path.join(directory, "term_bank_*.json")))
    
    if not files:
        print(f"  No term bank files found in {directory}")
        return 0
    
    total = 0
    for file_path in tqdm(files, desc=f"Processing {source}"):
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                terms = json.load(f)
            
            entries = [parse_yomitan_entry(term, source) for term in terms]
            
            if entries:
                collection.insert_many(entries, ordered=False)
                total += len(entries)
                
        except Exception as e:
            print(f"  Error processing {file_path}: {e}")
    
    return total


def main():
    print("=" * 60)
    print("Seeding Comprehensive Dictionary (JMdict + JMnedict)")
    print("=" * 60)
    
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    collection = db[COLLECTION_NAME]
    
    # Drop existing collection
    print("\nDropping existing collection...")
    collection.drop()
    
    stats = {}
    
    # Seed JMdict (general vocabulary)
    print("\n[1/2] Seeding JMdict (general vocabulary)...")
    if os.path.exists(JMDICT_DIR):
        stats["jmdict"] = seed_from_directory(collection, JMDICT_DIR, "jmdict")
        print(f"  ✓ Inserted {stats['jmdict']:,} JMdict entries")
    else:
        print(f"  Directory not found: {JMDICT_DIR}")
        stats["jmdict"] = 0
    
    # Seed JMnedict (named entities)
    print("\n[2/2] Seeding JMnedict (named entities)...")
    if os.path.exists(JMNEDICT_DIR):
        stats["jmnedict"] = seed_from_directory(collection, JMNEDICT_DIR, "jmnedict")
        print(f"  ✓ Inserted {stats['jmnedict']:,} JMnedict entries")
    else:
        print(f"  Directory not found: {JMNEDICT_DIR}")
        stats["jmnedict"] = 0
    
    # Create indexes
    print("\nCreating indexes...")
    collection.create_index([("expression", ASCENDING)])
    collection.create_index([("reading", ASCENDING)])
    collection.create_index([("source", ASCENDING)])
    collection.create_index([
        ("expression", TEXT),
        ("reading", TEXT)
    ], default_language="none")
    print("  ✓ Indexes created")
    
    # Summary
    total = stats.get("jmdict", 0) + stats.get("jmnedict", 0)
    print("\n" + "=" * 60)
    print("Seeding Complete!")
    print("=" * 60)
    print(f"  JMdict:   {stats.get('jmdict', 0):,} entries")
    print(f"  JMnedict: {stats.get('jmnedict', 0):,} entries")
    print(f"  Total:    {total:,} entries")
    print(f"\nDatabase: {DB_NAME}.{COLLECTION_NAME}")


if __name__ == "__main__":
    main()
