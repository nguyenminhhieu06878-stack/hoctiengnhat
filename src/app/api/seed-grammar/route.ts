import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slice = searchParams.get('slice'); // 1-38
  const limit = parseInt(searchParams.get('limit') || '25');

  try {
    // If no slice specified, return list of all slices
    if (!slice) {
      const slices = [];
      for (let i = 1; i <= 38; i++) {
        slices.push({
          slice: i,
          name: `Grammar Slice ${i}`,
          href: `/flashcards/grammar-deck/${i}`
        });
      }
      return NextResponse.json({ slices, total: 38 });
    }

    const sliceNum = String(slice).padStart(3, '0');
    const filePath = path.join(process.cwd(), `seed-data/01_content_reference/derived/grammar_slices/grammar_slice_${sliceNum}.json`);
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Slice not found' }, { status: 404 });
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const jsonData = JSON.parse(fileContent);
    
    const grammar = jsonData.data.slice(0, limit).map((item: any) => ({
      slug: item.slug,
      title: item.title,
      titleWithFurigana: item.title_with_furigana,
      patterns: item.patterns || [],
      variants: item.variants || {},
    }));

    return NextResponse.json({ 
      grammar, 
      count: grammar.length,
      slice: parseInt(slice),
      meta: jsonData.meta 
    });
  } catch (error) {
    console.error('Error reading grammar:', error);
    return NextResponse.json({ error: 'Failed to load grammar' }, { status: 500 });
  }
}
