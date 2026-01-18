# /// script
# dependencies = [
#   "pymongo",
# ]
# ///

import json
import os
import glob
from pymongo import MongoClient
from datetime import datetime

# Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = "hanachan_content"
COLLECTION_NAME = "grammar"
TAGGED_DIR = "seed-data/01_content_reference/derived/grammar_tagged"
SCHEMA_VERSION = "grammar_tags_v5"

def main():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    collection = db[COLLECTION_NAME]
    
    tagged_files = glob.glob(os.path.join(TAGGED_DIR, "grammar_tagged_*.json"))
    tagged_files.sort()
    
    total_updated = 0
    total_items_found = 0
    
    print(f"Updating grammar tags in MongoDB ({DB_NAME}.{COLLECTION_NAME})...")
    
    for file_path in tagged_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            try:
                data = json.load(f)
                meta = data.get("meta", {})
                
                # Check schema version
                if meta.get("schema_version") != SCHEMA_VERSION:
                    # Optional: skip if not v5
                    continue
                
                items = data.get("data", [])
                for item in items:
                    slug = item.get("slug")
                    tags = item.get("tags")
                    
                    if slug and tags:
                        total_items_found += 1
                        # Update the document in MongoDB matching by slug
                        result = collection.update_one(
                            {"slug": slug},
                            {"$set": {"tags": tags, "_updated_at": datetime.utcnow()}}
                        )
                        if result.modified_count > 0:
                            total_updated += 1
                        elif result.matched_count > 0:
                            # Already has same tags? Or matched but no change
                            pass
                            
            except Exception as e:
                print(f"  Error processing {file_path}: {e}")
                
    print(f"Seeding complete!")
    print(f"  Items found in tagged files: {total_items_found}")
    print(f"  Documents updated in MongoDB: {total_updated}")
    
    # Check current count of documents with tags
    tagged_count = collection.count_documents({"tags": {"$exists": True}})
    print(f"  Total grammar documents with tags: {tagged_count}/{collection.count_documents({})}")

if __name__ == "__main__":
    main()
