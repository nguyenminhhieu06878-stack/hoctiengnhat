import json
import os
import sys

# --- CONFIGURATION ---
INPUT_FILE = "seed-data/01_content_reference/raw/grammar_bunpro.json"
OUTPUT_DIR = "seed-data/01_content_reference/derived/grammar_slices/"
BATCH_SIZE = 25
OVERWRITE = True  # Set to False to prevent overwriting existing slices

def extract_fields(item):
    """Extract only the required fields from a grammar item."""
    structure = item.get("structure", {})
    variants = structure.get("variants", {})
    
    return {
        "slug": item.get("slug"),
        "title": item.get("title"),
        "title_with_furigana": item.get("title_with_furigana"),
        "patterns": structure.get("patterns"),
        "variants": {
            "standard": variants.get("standard"),
            "polite": variants.get("polite")
        }
    }

def main():
    # Ensure input file exists
    if not os.path.exists(INPUT_FILE):
        print(f"Error: Input file {INPUT_FILE} not found.")
        sys.exit(1)

    # Ensure output directory exists
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Load source data
    print(f"Loading {INPUT_FILE}...")
    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        source_data = json.load(f)

    full_data = source_data.get("data", [])
    total_items = len(full_data)
    
    # Calculate number of slices
    num_slices = (total_items + BATCH_SIZE - 1) // BATCH_SIZE

    print(f"Total grammar items: {total_items}")
    print(f"Batch size: {BATCH_SIZE}")
    print(f"Number of slice files to create: {num_slices}")

    # Process slices
    for i in range(num_slices):
        slice_index = i + 1
        start_idx = i * BATCH_SIZE
        end_idx = min(start_idx + BATCH_SIZE, total_items)
        
        batch_items = full_data[start_idx:end_idx]
        
        # Extract and transform fields
        processed_data = [extract_fields(item) for item in batch_items]
        
        # Prepare slice content
        slice_output = {
            "meta": {
                "slice_index": slice_index,
                "items_per_slice": BATCH_SIZE,
                "total_items": total_items
            },
            "data": processed_data
        }
        
        # Define output filename
        file_name = f"grammar_slice_{slice_index:03d}.json"
        file_path = os.path.join(OUTPUT_DIR, file_name)
        
        # Check if file exists and handle overwrite rule
        if os.path.exists(file_path) and not OVERWRITE:
            print(f"Skipping {file_name} (already exists and OVERWRITE is False)")
            continue
            
        # Write slice to file
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(slice_output, f, ensure_ascii=False, indent=2)
            
    print(f"Successfully created {num_slices} slice files in {OUTPUT_DIR}")

if __name__ == "__main__":
    main()
