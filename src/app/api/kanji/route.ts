import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = parseInt(searchParams.get('skip') || '0');

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const kanji = db.collection('kanji'); // Collection name is 'kanji' not 'kanjis'

    const result = await kanji.find({}).skip(skip).limit(limit).toArray();

    const total = await kanji.countDocuments();

    return NextResponse.json({
      kanji: result,
      total,
      hasMore: skip + limit < total,
    });
  } catch (error) {
    console.error('Get kanji error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi lấy dữ liệu kanji' },
      { status: 500 }
    );
  }
}
