import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import readline from 'readline';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '50');
  const level = searchParams.get('level'); // 1, 2, 3, etc.

  try {
    const filePath = path.join(process.cwd(), 'seed-data/01_content_reference/raw/vocabulary_details.jsonl');
    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    const vocabulary: any[] = [];
    
    for await (const line of rl) {
      if (line.trim()) {
        const item = JSON.parse(line);
        
        // Filter by level if specified
        if (level && item.level !== parseInt(level)) {
          continue;
        }
        
        vocabulary.push({
          character: item.character,
          reading: item.readings?.primary || '',
          meaning: item.meanings?.primary?.[0] || '',
          level: item.level,
        });
        
        if (vocabulary.length >= limit) break;
      }
    }

    return NextResponse.json({ vocabulary, count: vocabulary.length });
  } catch (error) {
    console.error('Error reading vocabulary:', error);
    return NextResponse.json({ error: 'Failed to load vocabulary' }, { status: 500 });
  }
}
