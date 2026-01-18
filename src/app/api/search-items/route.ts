import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.toLowerCase() || '';
  const type = searchParams.get('type') || 'all'; // vocabulary, kanji, grammar, all
  const limit = parseInt(searchParams.get('limit') || '50');

  if (!query || query.length < 2) {
    return NextResponse.json({ items: [], message: 'Query too short' });
  }

  try {
    const results: any[] = [];

    // Search Vocabulary
    if (type === 'vocabulary' || type === 'all') {
      const vocabPath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/vocabulary_details.jsonl');
      const vocabStream = fs.createReadStream(vocabPath);
      const vocabRl = readline.createInterface({ input: vocabStream, crlfDelay: Infinity });

      for await (const line of vocabRl) {
        if (line.trim() && results.length < limit) {
          const item = JSON.parse(line);
          const character = item.character?.toLowerCase() || '';
          const reading = item.readings?.primary?.toLowerCase() || '';
          const meaning = item.meanings?.primary?.[0]?.toLowerCase() || '';

          if (character.includes(query) || reading.includes(query) || meaning.includes(query)) {
            results.push({
              type: 'vocabulary',
              character: item.character,
              reading: item.readings?.primary || '',
              meaning: item.meanings?.primary?.[0] || '',
              level: item.level,
            });
          }
        }
      }
    }

    // Search Kanji
    if (type === 'kanji' || type === 'all') {
      const kanjiPath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/kanji_details.jsonl');
      const kanjiStream = fs.createReadStream(kanjiPath);
      const kanjiRl = readline.createInterface({ input: kanjiStream, crlfDelay: Infinity });

      for await (const line of kanjiRl) {
        if (line.trim() && results.length < limit) {
          const item = JSON.parse(line);
          const character = item.character?.toLowerCase() || '';
          const meaning = item.meanings?.primary?.[0]?.toLowerCase() || '';

          if (character.includes(query) || meaning.includes(query)) {
            results.push({
              type: 'kanji',
              character: item.character,
              onyomi: item.readings?.onyomi?.join(', ') || '',
              kunyomi: item.readings?.kunyomi?.join(', ') || '',
              meaning: item.meanings?.primary?.[0] || '',
              level: item.level,
            });
          }
        }
      }
    }

    // Search Grammar
    if (type === 'grammar' || type === 'all') {
      for (let i = 1; i <= 38 && results.length < limit; i++) {
        const sliceNum = String(i).padStart(3, '0');
        const grammarPath = path.join(process.cwd(), `seed-data/01_content_reference/derived/grammar_slices/grammar_slice_${sliceNum}.json`);
        
        if (fs.existsSync(grammarPath)) {
          const grammarData = JSON.parse(fs.readFileSync(grammarPath, 'utf-8'));
          
          for (const item of grammarData.data) {
            if (results.length >= limit) break;
            
            const title = item.title?.toLowerCase() || '';
            const slug = item.slug?.toLowerCase() || '';
            
            if (title.includes(query) || slug.includes(query)) {
              results.push({
                type: 'grammar',
                slug: item.slug,
                title: item.title,
                titleWithFurigana: item.title_with_furigana,
                patterns: item.patterns || [],
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ items: results, count: results.length, query });
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
