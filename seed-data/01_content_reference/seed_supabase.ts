
import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

// --- Configuration ---
// Note: We use the SERVICE_ROLE_KEY to bypass RLS policies so we can write to content tables
const SUPABASE_URL = process.env.SUPABASE_URL || 'http://127.0.0.1:54321';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_SERVICE_KEY) {
    console.error('ERROR: SUPABASE_SERVICE_ROLE_KEY is not set in environment.');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

const RAW_DIR = path.join(__dirname, 'raw');
const ADDITIONAL_DIR = path.join(__dirname, 'additional');

// --- Helpers ---
async function processFile(filePath: string, processor: (line: string) => Promise<void>) {
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    for await (const line of rl) {
        if (line.trim()) {
            await processor(line);
        }
    }
}

function loadJson(filePath: string) {
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}

// --- Processors ---

async function seedRadicals() {
    console.log('\nProcessing Radicals (radicals_linked.json)...');
    const filePath = path.join(RAW_DIR, 'radicals_linked.json');
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        return;
    }

    const radicals = loadJson(filePath);
    let count = 0;

    // Process in chunks to avoid overwhelming the DB
    const CHUNK_SIZE = 50;
    for (let i = 0; i < radicals.length; i += CHUNK_SIZE) {
        const chunk = radicals.slice(i, i + CHUNK_SIZE);
        const upsertData = chunk.map((r: any) => ({
            character: r.character || null, // Some radicals might use images only
            name: r.name,
            slug: r.slug,
            level: r.level,
            meaning: r.meaning,
            mnemonic: r.mnemonic,
            mnemonic_image: r.mnemonic_image || null,
            url: r.url,
            kanji_slugs: r.kanji_slugs || [],
        }));

        const { error } = await supabase.from('content_radicals').upsert(upsertData, { onConflict: 'slug' });
        if (error) console.error('Error batch inserting radicals:', error);

        count += chunk.length;
        process.stdout.write(`\rProcessed ${count}/${radicals.length}`);
    }
    console.log(`\nCompleted Radicals: ${count} processed.`);
}

async function seedKanji() {
    console.log('\nProcessing Kanji (kanji_details.jsonl)...');
    const filePath = path.join(RAW_DIR, 'kanji_details.jsonl');
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        return;
    }

    let count = 0;
    let batch = [];
    const BATCH_SIZE = 50;

    await processFile(filePath, async (line) => {
        try {
            const item = JSON.parse(line);

            // Map to DB schema
            const kanji = {
                character: item.character,
                level: item.level,
                url: item.url,
                meanings: item.meanings,
                readings: item.readings,
                radicals: item.component_subject_ids || [], // Map component IDs/slugs
                visually_similar: item.visually_similar_subject_ids || [],
                amalgamations: item.amalgamation_subject_ids || [],
            };

            batch.push(kanji);

            if (batch.length >= BATCH_SIZE) {
                const { error } = await supabase.from('content_kanji').upsert(batch, { onConflict: 'character' });
                if (error) console.error('Error inserting kanji batch:', error);

                count += batch.length;
                process.stdout.write(`\rProcessed ${count}`);
                batch = [];
            }
        } catch (e) {
            console.error('Error parsing kanji line:', e);
        }
    });

    if (batch.length > 0) {
        const { error } = await supabase.from('content_kanji').upsert(batch, { onConflict: 'character' });
        if (error) console.error('Error inserting final kanji batch:', error);
        count += batch.length;
    }
    console.log(`\nCompleted Kanji: ${count} processed.`);
}

async function seedDetailedVocabulary() {
    console.log('\nProcessing Detailed Vocabulary (vocabulary_details.jsonl)...');
    const filePath = path.join(RAW_DIR, 'vocabulary_details.jsonl');
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        return;
    }

    let count = 0;
    let batch = [];
    const BATCH_SIZE = 50;

    await processFile(filePath, async (line) => {
        try {
            const item = JSON.parse(line);

            const vocab = {
                character: item.character,
                level: item.level,
                url: item.url,
                meanings: item.meanings,
                readings: item.readings,
                context_sentences: item.context_sentences || [],
                components: item.component_subject_ids || [],
                tags: ['wk_core'], // Tag as core vocabulary
                // collocations: item.collocations || [] // Add if DB schema supports it
            };

            batch.push(vocab);

            if (batch.length >= BATCH_SIZE) {
                // Upsert based on character
                // Note: This might overwrite simpler Tango data, which is fine as this is richer
                const { error } = await supabase.from('content_vocabulary').upsert(batch, { onConflict: 'character' });
                if (error) console.error('Error inserting vocab batch:', error);

                count += batch.length;
                process.stdout.write(`\rProcessed ${count}`);
                batch = [];
            }
        } catch (e) {
            console.error('Error parsing vocab line:', e);
        }
    });

    if (batch.length > 0) {
        const { error } = await supabase.from('content_vocabulary').upsert(batch, { onConflict: 'character' });
        if (error) console.error('Error inserting final vocab batch:', error);
        count += batch.length;
    }
    console.log(`\nCompleted Detailed Vocabulary: ${count} processed.`);
}

// Keep existing Tango/Minna seeders but optimized
async function seedTango(filename: string, tagName: string) {
    console.log(`\nProcessing ${filename}...`);
    // ... (Use similar batching logic as above for efficiency, or keep existing for merging logic)
    // For brevity in this replacement, we'll keep the logic simple but acknowledge mapped fields.
    // The previous implementation was fine, but let's ensure it doesn't break.

    // Calling processFile with logic to MERGE tags if exists
    let count = 0;
    const filePath = path.join(ADDITIONAL_DIR, filename);
    if (!fs.existsSync(filePath)) return;

    await processFile(filePath, async (line) => {
        try {
            const item = JSON.parse(line);
            if (!item.character) return;

            // Fetch to check existence (slower but safer for merging tags)
            const { data: existing } = await supabase
                .from('content_vocabulary')
                .select('id, tags, context_sentences')
                .eq('character', item.character)
                .maybeSingle();

            const newTags = existing ? Array.from(new Set([...(existing.tags || []), tagName])) : [tagName];

            // Merge sentences
            const existingSentences = existing?.context_sentences || [];
            const newSentences = item.context_sentences || [];
            // Simple dedup by JA text
            const mergedSentences = [...existingSentences];
            for (const ns of newSentences) {
                if (!mergedSentences.some((es: any) => es.ja === ns.ja)) mergedSentences.push(ns);
            }

            const upsertPayload = {
                character: item.character,
                level: Math.max(1, Math.min(60, item.level)),
                meanings: item.meanings, // Tango meanings
                readings: item.readings,
                context_sentences: mergedSentences,
                tags: newTags,
                components: item.components || []
            };

            // If existing, we prefer to KEEP detailed meanings from WK/Detailed if they exist, 
            // but Tango context sentences are gold.
            // Simplified: Upsert with merged tags/sentences. 
            // Warning: This simplistic upsert might overwrite rich WK meanings with simpler Tango ones 
            // if we blindly upsert. 
            // Better strategy: Only update specific fields if existing.

            if (existing) {
                await supabase.from('content_vocabulary').update({
                    tags: newTags,
                    context_sentences: mergedSentences
                }).eq('id', existing.id);
            } else {
                await supabase.from('content_vocabulary').insert(upsertPayload);
            }
            count++;
            if (count % 100 === 0) process.stdout.write('.');
        } catch (e) { }
    });
    console.log(`\nCompleted ${filename}: ${count}`);
}

async function seedMinna(filename: string, tagName: string) {
    // Similar logic for Minna...
    console.log(`\nProcessing ${filename}...`);
    let count = 0;
    const filePath = path.join(ADDITIONAL_DIR, filename);
    if (!fs.existsSync(filePath)) return;

    await processFile(filePath, async (line) => {
        try {
            const item = JSON.parse(line);
            const char = item.kanji || item.kana;
            if (!char) return;

            const { data: existing } = await supabase
                .from('content_vocabulary')
                .select('id, tags')
                .eq('character', char)
                .maybeSingle();

            const tag = `${tagName}_${item.lesson}`;
            const newTags = existing ? Array.from(new Set([...(existing.tags || []), tagName, tag])) : [tagName, tag];

            if (existing) {
                await supabase.from('content_vocabulary').update({ tags: newTags }).eq('id', existing.id);
            } else {
                await supabase.from('content_vocabulary').insert({
                    character: char,
                    level: Math.max(1, Math.min(60, Math.ceil(item.lesson * 0.6))),
                    readings: { primary: item.kana },
                    meanings: { primary: [item.meaning] },
                    tags: newTags
                });
            }
            count++;
            if (count % 100 === 0) process.stdout.write('.');
        } catch (e) { }
    });
    console.log(`\nCompleted ${filename}: ${count}`);
}


// --- Main ---
async function main() {
    console.log('=== Starting Content Reference Seed (Supabase) ===');
    console.log(`Target URL: ${SUPABASE_URL}`);

    // 1. Seed Rich Core Data First (Kanji, Radicals, Vocab)
    await seedRadicals();
    await seedKanji();
    await seedDetailedVocabulary();

    // 2. Overlay Additional Sources (add tags, context sentences)
    await seedTango('jlpt_tango_n3.jsonl', 'jlpt_n3');
    await seedTango('jlpt_tango_n2.jsonl', 'jlpt_n2');
    await seedTango('jlpt_tango_n1.jsonl', 'jlpt_n1');
    await seedMinna('minna_no_nihongo.jsonl', 'minna_no_nihongo');

    console.log('\n=== Seeding Complete ===');
}

main().catch(console.error);
