import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const jlptLevel = searchParams.get('jlpt'); // n1, n2, n3
  const limit = parseInt(searchParams.get('limit') || '100');

  if (!jlptLevel) {
    return NextResponse.json({ error: 'JLPT level required' }, { status: 400 });
  }

  try {
    const filePath = path.join(process.cwd(), `seed-data/01_content_reference/additional/jlpt_tango_${jlptLevel}.jsonl`);
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    const vocabulary: any[] = [];
    
    for await (const line of rl) {
      if (line.trim()) {
        const item = JSON.parse(line);
        
        vocabulary.push({
          character: item.character,
          reading: item.readings?.primary || '',
          meaning: item.meanings?.primary?.[0] || '',
          level: item.level,
          jlpt: jlptLevel.toUpperCase(),
        });
        
        if (vocabulary.length >= limit) break;
      }
    }

    return NextResponse.json({ vocabulary, count: vocabulary.length, jlpt: jlptLevel });
  } catch (error) {
    console.error('Error reading JLPT vocabulary:', error);
    return NextResponse.json({ error: 'Failed to load vocabulary' }, { status: 500 });
  }
}
