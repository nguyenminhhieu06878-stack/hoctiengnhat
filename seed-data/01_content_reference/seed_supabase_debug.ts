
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

const DATA_DIR = path.join(__dirname, 'additional');

// --- Types ---
interface TangoItem {
    character: string;
    level: number;
    meanings: { primary: string[]; alternatives: string[];[key: string]: any };
    readings: { primary: string;[key: string]: any };
    context_sentences: { ja: string; en: string }[];
    components?: any[];
    source?: string;
    [key: string]: any;
}

interface MinnaItem {
    lesson: number;
    kanji: string | null;
    kana: string; // This is the reading
    meaning: string;
    source: string;
}

interface DBVocabulary {
    character: string;
    level: number;
    meanings: any;
    readings: any;
    context_sentences: any[];
    components: any[];
    tags: string[];
    url: string;
}

// --- Helpers ---
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

// --- Processors ---

async function seedTango(filename: string, tagName: string) {
    console.log(`\nProcessing ${filename}...`);
    let count = 0;
    let errors = 0;

    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        return;
    }

    await processFile(filePath, async (line) => {
        try {
            const item: TangoItem = JSON.parse(line);

            // Validate essential fields
            if (!item.character || !item.readings?.primary) return;

            // Strict level check (1-60)
            const level = Math.max(1, Math.min(60, item.level));

            // Prepare DB object
            const vocab: DBVocabulary = {
                character: item.character,
                level: level,
                meanings: item.meanings,
                readings: item.readings,
                context_sentences: item.context_sentences || [],
                components: item.components || [],
                tags: [tagName], // Initial tag
                url: item.url || ''
            };

            // 1. Try to fetch existing content
            const { data: existing, error: fetchError } = await supabase
                .from('content_vocabulary')
                .select('*')
                .eq('character', vocab.character)
                .maybeSingle();

            if (fetchError) throw fetchError;

            if (existing) {
                // UPDATE STRATEGY
                const existingTags = Array.isArray(existing.tags) ? existing.tags : [];
                const newTags = Array.from(new Set([...existingTags, tagName]));

                // Merge sentences (don't duplicate)
                const existingSentences = Array.isArray(existing.context_sentences) ? existing.context_sentences : [];
                // Simple merge based on 'ja' text to avoid duplicates
                const mergedSentences = [...existingSentences];
                for (const s of vocab.context_sentences) {
                    if (!mergedSentences.some((es: any) => es.ja === s.ja)) {
                        mergedSentences.push(s);
                    }
                }

                await supabase
                    .from('content_vocabulary')
                    .update({
                        tags: newTags,
                        context_sentences: mergedSentences,
                        // We trust Tango metadata more, so we can enrich missing fields if needed
                        components: existing.components?.length ? existing.components : vocab.components
                    })
                    .eq('id', existing.id);
            } else {
                // INSERT STRATEGY
                await supabase.from('content_vocabulary').insert(vocab);
            }

            count++;
            if (count % 100 === 0) process.stdout.write('.');

        } catch (e) {
            errors++;
            console.error(`Error processing line: ${line.substring(0, 50)}...`, e);
        }
    });

    console.log(`\nCompleted ${filename}: ${count} processed, ${errors} errors.`);
}

async function seedMinna(filename: string, tagName: string) {
    console.log(`\nProcessing ${filename}...`);
    let count = 0;
    let errors = 0;

    const filePath = path.join(DATA_DIR, filename);
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        return;
    }

    await processFile(filePath, async (line) => {
        try {
            const item: MinnaItem = JSON.parse(line);

            // 1. Determine Character (Kanji > Kana)
            const character = item.kanji || item.kana;
            if (!character) return;

            // 2. Map Lesson to Level (1-50 -> 1-30)
            // Strategy: Compress beginner material slightly
            // Math.ceil(lesson * 0.6) yields approx range 1-30 for 50 lessons
            const level = Math.max(1, Math.min(60, Math.ceil(item.lesson * 0.6)));

            // Prepare DB object
            const vocab: DBVocabulary = {
                character: character,
                level: level,
                meanings: {
                    primary: [item.meaning],
                    alternatives: []
                },
                readings: {
                    primary: item.kana
                },
                context_sentences: [],
                components: [],
                tags: [tagName, `minna_lesson_${item.lesson}`], // Add generic tag + specific lesson tag
                url: ''
            };

            // 1. Try to fetch existing content
            const { data: existing, error: fetchError } = await supabase
                .from('content_vocabulary')
                .select('id, tags')
                .eq('character', vocab.character)
                .maybeSingle();

            if (fetchError) throw fetchError;

            if (existing) {
                // UPDATE STRATEGY: Only add tag, DO NOT overwrite data (Minna data is leaner)
                const existingTags = Array.isArray(existing.tags) ? existing.tags : [];
                const newTags = Array.from(new Set([...existingTags, ...vocab.tags]));

                await supabase
                    .from('content_vocabulary')
                    .update({ tags: newTags })
                    .eq('id', existing.id);
            } else {
                // INSERT STRATEGY
                await supabase.from('content_vocabulary').insert(vocab);
            }

            count++;
            if (count % 100 === 0) process.stdout.write('.');

        } catch (e) {
            errors++;
        }
    });

    console.log(`\nCompleted ${filename}: ${count} processed, ${errors} errors.`);
}

// --- Main ---
async function main() {
    console.log('=== Starting Content Reference Seed (Supabase) ===');
    console.log(`Target URL: ${SUPABASE_URL}`);

    // Order matters: High quality first
    await seedTango('jlpt_tango_n3.jsonl', 'jlpt_n3');
    await seedTango('jlpt_tango_n2.jsonl', 'jlpt_n2');
    await seedTango('jlpt_tango_n1.jsonl', 'jlpt_n1');

    // Lower priority, filler content
    await seedMinna('minna_no_nihongo.jsonl', 'minna_no_nihongo');

    console.log('\n=== Seeding Complete ===');
}

main().catch(console.error);
