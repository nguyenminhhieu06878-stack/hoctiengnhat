/**
 * Seed JMdict Data into MongoDB
 * Database: jmdictDatabase
 * Collection: entries
 */

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Configuration
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hanachan_dictionary';
const RAW_DIR = path.join(__dirname, 'raw', 'jmdict_json_data_simplified');

// Schema
const EntrySchema = new mongoose.Schema({
    expression: { type: String, index: true },
    reading: { type: String, index: true },
    type: String,
    meanings: [String],
    _seeded_at: { type: Date, default: Date.now }
});

const Entry = mongoose.model('Entry', EntrySchema);

async function seedDatabase() {
    console.log('='.repeat(60));
    console.log('Seeding JMdict Data');
    console.log('='.repeat(60));

    try {
        await mongoose.connect(MONGO_URI);
        console.log('✓ Connected to MongoDB');

        // Drop existing collection
        await Entry.collection.drop().catch(() => console.log('  Collection does not exist, creating new'));
        console.log('  Dropped existing entries collection');

        // Read all JSON files
        const files = fs.readdirSync(RAW_DIR).filter(f => f.endsWith('.json'));
        console.log(`\nFound ${files.length} term bank files`);

        let totalInserted = 0;

        for (const file of files) {
            const filePath = path.join(RAW_DIR, file);
            const fileContents = fs.readFileSync(filePath, 'utf8');
            const entries = JSON.parse(fileContents);

            // Add seeded timestamp
            const entriesWithMeta = entries.map(e => ({
                ...e,
                _seeded_at: new Date()
            }));

            await Entry.insertMany(entriesWithMeta, { ordered: false });
            totalInserted += entries.length;
            process.stdout.write(`\r  Processed: ${file} (${totalInserted} total)`);
        }

        console.log(`\n\n✓ Inserted ${totalInserted} entries into jmdictDatabase.entries`);

        // Create indexes
        console.log('\nCreating indexes...');
        await Entry.collection.createIndex({ expression: 1 });
        await Entry.collection.createIndex({ reading: 1 });
        await Entry.collection.createIndex({ expression: 'text', reading: 'text', meanings: 'text' });
        console.log('✓ Indexes created');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n' + '='.repeat(60));
        console.log('Seeding Complete!');
        console.log('='.repeat(60));
    }
}

seedDatabase();
