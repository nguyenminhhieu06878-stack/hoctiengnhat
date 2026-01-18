import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { essentialVerbs, suruVerbs, jlptN3Vocab } from '@/data/vocabulary-data';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const tag = searchParams.get('tag');
  
  try {
    const limit = parseInt(searchParams.get('limit') || '100');

    const client = await clientPromise;
    const db = client.db('japanese_learning');
    
    let query: any = {};
    if (tag) {
      query.p_tag = tag;
    }

    const words = await db
      .collection('words')
      .find(query)
      .limit(limit)
      .toArray();

    // If no data, return sample data
    if (words.length === 0) {
      return NextResponse.json({ words: getSampleWords(tag) });
    }

    return NextResponse.json({ words });
  } catch (error) {
    console.error('Error fetching words:', error);
    // Return sample data on error
    return NextResponse.json({ words: getSampleWords(tag) });
  }
}

function getSampleWords(tag: string | null) {
  let allWords = [...essentialVerbs, ...suruVerbs, ...jlptN3Vocab];

  if (tag) {
    return allWords.filter(w => w.p_tag === tag);
  }
  
  return allWords;
}
