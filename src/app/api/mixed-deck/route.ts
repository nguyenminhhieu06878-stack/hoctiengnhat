import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const level = searchParams.get('level');

  if (!level) {
    return NextResponse.json({ error: 'Level required' }, { status: 400 });
  }

  try {
    const items: any[] = [];

    // Get Vocabulary
    const vocabPath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/vocabulary_details.jsonl');
    const vocabStream = fs.createReadStream(vocabPath);
    const vocabRl = readline.createInterface({ input: vocabStream, crlfDelay: Infinity });

    for await (const line of vocabRl) {
      if (line.trim()) {
        const item = JSON.parse(line);
        if (item.level === parseInt(level)) {
          items.push({
            type: 'vocabulary',
            character: item.character,
            reading: item.readings?.primary || '',
            meaning: item.meanings?.primary?.[0] || '',
            level: item.level,
          });
        }
      }
    }

    // Get Kanji
    const kanjiPath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/kanji_details.jsonl');
    const kanjiStream = fs.createReadStream(kanjiPath);
    const kanjiRl = readline.createInterface({ input: kanjiStream, crlfDelay: Infinity });

    for await (const line of kanjiRl) {
      if (line.trim()) {
        const item = JSON.parse(line);
        if (item.level === parseInt(level)) {
          items.push({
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

    // Get Grammar (use slice number as level)
    const sliceNum = Math.min(parseInt(level), 38);
    const grammarSlice = String(sliceNum).padStart(3, '0');
    const grammarPath = path.join(process.cwd(), `seed-data/01_content_reference/derived/grammar_slices/grammar_slice_${grammarSlice}.json`);
    
    if (fs.existsSync(grammarPath)) {
      const grammarData = JSON.parse(fs.readFileSync(grammarPath, 'utf-8'));
      const grammarItems = (grammarData.data || []).slice(0, 10).map((g: any) => ({
        type: 'grammar',
        slug: g.slug,
        title: g.title,
        titleWithFurigana: g.title_with_furigana,
        patterns: g.patterns || [],
      }));
      items.push(...grammarItems);
    }

    // Shuffle items
    const shuffled = items.sort(() => Math.random() - 0.5);

    return NextResponse.json({ 
      items: shuffled, 
      count: shuffled.length,
      level: parseInt(level),
      breakdown: {
        vocabulary: items.filter(i => i.type === 'vocabulary').length,
        kanji: items.filter(i => i.type === 'kanji').length,
        grammar: items.filter(i => i.type === 'grammar').length,
      }
    });
  } catch (error) {
    console.error('Error loading mixed deck:', error);
    return NextResponse.json({ error: 'Failed to load deck' }, { status: 500 });
  }
}
