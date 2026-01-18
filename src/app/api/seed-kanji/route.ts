import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '50');
  const level = searchParams.get('level'); // 1, 2, 3, etc.

  try {
    const filePath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/kanji_details.jsonl');
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    const kanji: any[] = [];
    
    for await (const line of rl) {
      if (line.trim()) {
        const item = JSON.parse(line);
        
        // Filter by level if specified
        if (level && item.level !== parseInt(level)) {
          continue;
        }
        
        kanji.push({
          character: item.character,
          onyomi: item.readings?.onyomi?.join(', ') || '',
          kunyomi: item.readings?.kunyomi?.join(', ') || '',
          meaning: item.meanings?.primary?.[0] || '',
          level: item.level,
        });
        
        if (kanji.length >= limit) break;
      }
    }

    return NextResponse.json({ kanji, count: kanji.length });
  } catch (error) {
    console.error('Error reading kanji:', error);
    return NextResponse.json({ error: 'Failed to load kanji' }, { status: 500 });
  }
}
