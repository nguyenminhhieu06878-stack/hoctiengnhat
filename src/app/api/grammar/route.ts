import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = parseInt(searchParams.get('skip') || '0');

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const grammar = db.collection('grammars');

    const result = await grammar
      .find({})
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await grammar.countDocuments();

    // Transform data to match frontend expectations
    const transformedGrammar = result.map((item: any) => ({
      ...item,
      grammar_point: item.title,
      meaning: item.short_explanation,
      reading: item.formation,
    }));

    return NextResponse.json({
      grammar: transformedGrammar,
      total,
      hasMore: skip + limit < total,
    });
  } catch (error) {
    console.error('Get grammar error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi lấy dữ liệu ngữ pháp' },
      { status: 500 }
    );
  }
}
