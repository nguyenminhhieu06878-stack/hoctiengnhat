import json
import os
import glob

INPUT_DIR = "seed-data/01_content_reference/derived/grammar_tagged/"
OUTPUT_FILE = "seed-data/01_content_reference/derived/grammar_bunpro_tagged_master.json"
SCHEMA_VERSION = "grammar_tags_v5"

def main():
    tagged_files = glob.glob(os.path.join(INPUT_DIR, "grammar_tagged_*.json"))
    tagged_files.sort()
    
    all_data = []
    processed_indices = []
    
    print(f"Merging tagged files from {INPUT_DIR}...")
    
    for file_path in tagged_files:
        with open(file_path, 'r', encoding='utf-8') as f:
            try:
                data = json.load(f)
                meta = data.get("meta", {})
                
                # Only merge the target schema version
                if meta.get("schema_version") != SCHEMA_VERSION:
                    continue
                
                slice_idx = meta.get("slice_index")
                items = data.get("data", [])
                
                all_data.extend(items)
                processed_indices.append(slice_idx)
                # print(f"  Added slice {slice_idx}: {len(items)} items")
            except Exception as e:
                print(f"  Error reading {file_path}: {e}")
                
    processed_indices.sort()
    total_expected = 38
    missing = [i for i in range(1, total_expected + 1) if i not in processed_indices]
    
    if missing:
        print(f"WARNING: Missing slices: {missing}")
    else:
        print(f"All {total_expected} slices successfully merged.")
        
    output_data = {
        "meta": {
            "merged_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()) if 'time' in globals() else "2026-01-16T21:35:00Z",
            "total_items": len(all_data),
            "schema_version": SCHEMA_VERSION,
            "slices_merged": processed_indices
        },
        "data": all_data
    }
    
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)
        
    print(f"Master file created: {OUTPUT_FILE}")
    print(f"Total items: {len(all_data)}")

if __name__ == "__main__":
    main()
