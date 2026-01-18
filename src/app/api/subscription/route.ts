import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { resetDailyLimits, UserSubscription } from '@/lib/subscription';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id') || 'demo-user';

    const client = await clientPromise;
    const db = client.db('japanese_learning');

    let subscription = await db
      .collection('subscriptions')
      .findOne({ userId });

    if (!subscription) {
      // Create default free subscription
      const newSubscription: UserSubscription = {
        tier: 'free',
        aiMessagesToday: 0,
        flashcardsToday: 0,
        youtubeVideosToday: 0,
        lastResetDate: new Date().toISOString().split('T')[0],
      };

      await db.collection('subscriptions').insertOne({
        userId,
        ...newSubscription,
      });

      return NextResponse.json(newSubscription);
    }

    // Reset daily limits if needed
    const updatedSubscription = resetDailyLimits(subscription as UserSubscription);
    
    if (updatedSubscription.lastResetDate !== subscription.lastResetDate) {
      await db.collection('subscriptions').updateOne(
        { userId },
        { $set: updatedSubscription }
      );
    }

    return NextResponse.json(updatedSubscription);
  } catch (error) {
    console.error('Error fetching subscription:', error);
    // Return default free subscription on error
    return NextResponse.json({
      tier: 'free',
      aiMessagesToday: 0,
      flashcardsToday: 0,
      youtubeVideosToday: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id') || 'demo-user';
    const { action, type } = await request.json();

    const client = await clientPromise;
    const db = client.db('japanese_learning');

    if (action === 'increment') {
      const updateField =
        type === 'ai'
          ? 'aiMessagesToday'
          : type === 'flashcard'
          ? 'flashcardsToday'
          : 'youtubeVideosToday';

      await db.collection('subscriptions').updateOne(
        { userId },
        { $inc: { [updateField]: 1 } },
        { upsert: true }
      );

      return NextResponse.json({ success: true });
    }

    if (action === 'upgrade') {
      await db.collection('subscriptions').updateOne(
        { userId },
        { $set: { tier: 'premium' } },
        { upsert: true }
      );

      return NextResponse.json({ success: true, message: 'Upgraded to premium!' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to update subscription' },
      { status: 500 }
    );
  }
}
