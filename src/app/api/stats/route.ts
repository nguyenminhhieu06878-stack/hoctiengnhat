import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('japanese_learning');
    
    // Get user stats
    const user = await db.collection('users').findOne({ email: userId });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const stats = user.stats || {
      wordsLearned: 0,
      kanjiLearned: 0,
      streak: 0,
      totalPoints: 0,
      lastStudyDate: null,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, count = 1 } = body; // type: 'word', 'kanji', 'grammar', 'points'

    const client = await clientPromise;
    const db = client.db('japanese_learning');
    
    const user = await db.collection('users').findOne({ email: userId });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const currentStats = user.stats || {
      wordsLearned: 0,
      kanjiLearned: 0,
      streak: 0,
      totalPoints: 0,
      lastStudyDate: null,
    };

    // Update streak
    const today = new Date().toDateString();
    const lastStudy = currentStats.lastStudyDate ? new Date(currentStats.lastStudyDate).toDateString() : null;
    
    if (lastStudy !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();
      
      if (lastStudy === yesterdayStr) {
        currentStats.streak += 1;
      } else if (lastStudy !== today) {
        currentStats.streak = 1;
      }
      currentStats.lastStudyDate = new Date();
    }

    // Update specific stat
    switch (type) {
      case 'word':
        currentStats.wordsLearned += count;
        currentStats.totalPoints += count * 10;
        break;
      case 'kanji':
        currentStats.kanjiLearned += count;
        currentStats.totalPoints += count * 15;
        break;
      case 'grammar':
        currentStats.totalPoints += count * 20;
        break;
      case 'points':
        currentStats.totalPoints += count;
        break;
    }

    // Update in database
    await db.collection('users').updateOne(
      { email: userId },
      { $set: { stats: currentStats } }
    );

    return NextResponse.json(currentStats);
  } catch (error) {
    console.error('Error updating stats:', error);
    return NextResponse.json({ error: 'Failed to update stats' }, { status: 500 });
  }
}
