#!/usr/bin/env python3
"""
Seed Content Reference Data into MongoDB
Database: hanachan_content
Collections: kanji, vocabulary, grammar, radicals
"""

import json
import os
from pathlib import Path
from pymongo import MongoClient
from datetime import datetime

# Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = "hanachan_content"
RAW_DIR = Path(__file__).parent / "raw"


def get_db():
    client = MongoClient(MONGO_URI)
    return client[DB_NAME]


def load_jsonl(filepath: Path) -> list:
    """Load JSONL file."""
    data = []
    with open(filepath, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                data.append(json.loads(line))
    return data


def load_json(filepath: Path) -> list:
    """Load JSON file."""
    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
        # Handle Bunpro wrapper format
        if isinstance(data, dict) and "data" in data:
            return data["data"]
        return data


def seed_collection(db, collection_name: str, data: list, unique_field: str = None):
    """Seed a collection with data."""
    collection = db[collection_name]
    
    # Drop existing data
    collection.drop()
    print(f"  Dropped existing {collection_name} collection")
    
    if not data:
        print(f"  No data to seed for {collection_name}")
        return 0
    
    # Add metadata
    for item in data:
        item["_seeded_at"] = datetime.utcnow()
    
    # Insert data
    result = collection.insert_many(data)
    count = len(result.inserted_ids)
    print(f"  ✓ Inserted {count} documents into {collection_name}")
    
    # Create index on unique field if specified
    if unique_field:
        collection.create_index(unique_field, unique=True, sparse=True)
        print(f"  ✓ Created index on {unique_field}")
    
    return count


def main():
    print("=" * 60)
    print("Seeding Content Reference Data")
    print("=" * 60)
    
    db = get_db()
    stats = {}
    
    # 1. Seed Kanji
    print("\n[1/4] Seeding Kanji...")
    kanji_file = RAW_DIR / "kanji_details.jsonl"
    if kanji_file.exists():
        kanji_data = load_jsonl(kanji_file)
        stats["kanji"] = seed_collection(db, "kanji", kanji_data, "slug")
    else:
        print(f"  File not found: {kanji_file}")
    
    # 2. Seed Vocabulary
    print("\n[2/4] Seeding Vocabulary...")
    vocab_file = RAW_DIR / "vocabulary_details.jsonl"
    if vocab_file.exists():
        vocab_data = load_jsonl(vocab_file)
        stats["vocabulary"] = seed_collection(db, "vocabulary", vocab_data, "slug")
    else:
        print(f"  File not found: {vocab_file}")
    
    # 3. Seed Grammar
    print("\n[3/4] Seeding Grammar...")
    grammar_file = RAW_DIR / "grammar_bunpro.json"
    if grammar_file.exists():
        grammar_data = load_json(grammar_file)
        stats["grammar"] = seed_collection(db, "grammar", grammar_data, "slug")
    else:
        print(f"  File not found: {grammar_file}")
    
    # 4. Seed Radicals
    print("\n[4/4] Seeding Radicals...")
    radicals_file = RAW_DIR / "radicals_linked.json"
    if radicals_file.exists():
        radicals_data = load_json(radicals_file)
        stats["radicals"] = seed_collection(db, "radicals", radicals_data, "slug")
    else:
        print(f"  File not found: {radicals_file}")
    
    # Summary
    print("\n" + "=" * 60)
    print("Seeding Complete!")
    print("=" * 60)
    for name, count in stats.items():
        print(f"  {name}: {count} documents")
    print(f"\nDatabase: {DB_NAME}")


if __name__ == "__main__":
    main()
