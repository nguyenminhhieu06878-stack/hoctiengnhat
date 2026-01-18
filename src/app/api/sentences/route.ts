import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json(
        { error: 'Key is required' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('hanabira_db');
    const sentences = db.collection('sentences');

    const result = await sentences.find({ key }).limit(10).toArray();

    return NextResponse.json({
      sentences: result,
      count: result.length,
    });
  } catch (error) {
    console.error('Get sentences error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi lấy câu ví dụ' },
      { status: 500 }
    );
  }
}
