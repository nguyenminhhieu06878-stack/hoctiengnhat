import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('japanese_learning');
    
    // Initialize stats for user if not exists
    const result = await db.collection('users').updateOne(
      { email },
      {
        $setOnInsert: {
          stats: {
            wordsLearned: 0,
            kanjiLearned: 0,
            streak: 0,
            totalPoints: 0,
            lastStudyDate: null,
          }
        }
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Error initializing stats:', error);
    return NextResponse.json({ error: 'Failed to initialize stats' }, { status: 500 });
  }
}
