/**
 * Seed JMnedict Data into MongoDB
 * Database: hanachan_dictionary
 * Collection: entries
 */

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hanachan_dictionary';
const ZIP_PATH = path.join(__dirname, '..', '..', 'JMnedict.zip');
const EXTRACT_DIR = '/tmp/jmnedict_seeder';

// Schema (Matching existing EntrySchema but with source)
const EntrySchema = new mongoose.Schema({
    expression: { type: String, index: true },
    reading: { type: String, index: true },
    type: String, // Tags from Yomitan
    meanings: [String],
    source: { type: String, default: 'jmnedict', index: true },
    _seeded_at: { type: Date, default: Date.now }
});

const Entry = mongoose.model('Entry', EntrySchema);

async function seedDatabase() {
    console.log('='.repeat(60));
    console.log('Seeding JMnedict Data (Named Entities)');
    console.log('='.repeat(60));

    try {
        // 1. Extraction
        if (!fs.existsSync(EXTRACT_DIR)) {
            console.log(`Extracting ${ZIP_PATH} to ${EXTRACT_DIR}...`);
            fs.mkdirSync(EXTRACT_DIR, { recursive: true });
            execSync(`unzip -o "${ZIP_PATH}" -d "${EXTRACT_DIR}"`);
        }

        // 2. Database Connection
        await mongoose.connect(MONGO_URI);
        console.log('✓ Connected to MongoDB');

        // 3. Process Files
        const files = fs.readdirSync(EXTRACT_DIR).filter(f => f.startsWith('term_bank_') && f.endsWith('.json'));
        console.log(`\nFound ${files.length} term bank files`);

        let totalInserted = 0;

        for (const file of files) {
            const filePath = path.join(EXTRACT_DIR, file);
            const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

            // Map Yomitan format to our Schema
            // [expression, reading, tags, rules, priority, definitions, sequence, ""]
            const entries = data.map(term => ({
                expression: term[0],
                reading: term[1],
                type: term[2],
                meanings: term[5],
                source: 'jmnedict',
                _seeded_at: new Date()
            }));

            if (entries.length > 0) {
                await Entry.insertMany(entries, { ordered: false });
                totalInserted += entries.length;
            }
            process.stdout.write(`\r  Processed: ${file} (${totalInserted} total)`);
        }

        console.log(`\n\n✓ Global total: ${totalInserted} entries inserted into hanachan_dictionary.entries`);

        // 4. Create Indexes
        console.log('\nFinalizing indexes...');
        await Entry.collection.createIndex({ expression: 1 });
        await Entry.collection.createIndex({ reading: 1 });
        await Entry.collection.createIndex({ source: 1 });
        await Entry.collection.createIndex({ expression: 'text', reading: 'text', meanings: 'text' });
        console.log('✓ Indexes verified');

    } catch (error) {
        console.error('\nError during seeding:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n' + '='.repeat(60));
        console.log('Seeding Complete!');
        console.log('='.repeat(60));
    }
}

seedDatabase();
