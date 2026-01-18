import { NextRequest, NextResponse } from 'next/server';
import { getDictionaryDb } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!query) {
      return NextResponse.json(
        { error: 'Vui lòng nhập từ khóa tìm kiếm' },
        { status: 400 }
      );
    }

    const db = await getDictionaryDb();
    const entries = db.collection('entries');

    // Search in kanji or reading fields
    const results = await entries
      .find({
        $or: [
          { 'kanji.text': { $regex: query, $options: 'i' } },
          { 'reading.text': { $regex: query, $options: 'i' } },
        ],
      })
      .limit(limit)
      .toArray();

    return NextResponse.json({
      results,
      count: results.length,
    });
  } catch (error) {
    console.error('Dictionary search error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi tìm kiếm từ điển' },
      { status: 500 }
    );
  }
}
