import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Lấy flashcards của user
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId') || 'demo-user'; // TODO: Get from auth
    const type = searchParams.get('type'); // kanji, grammar, vocabulary
    const dueOnly = searchParams.get('dueOnly') === 'true';

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const userFlashcards = db.collection('user_flashcards');

    const query: any = { userId };
    if (type) query.type = type;
    if (dueOnly) {
      query.nextReview = { $lte: new Date() };
    }

    const flashcards = await userFlashcards
      .find(query)
      .sort({ nextReview: 1 })
      .toArray();

    return NextResponse.json({
      flashcards,
      total: flashcards.length,
    });
  } catch (error) {
    console.error('Get user flashcards error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi lấy flashcards' },
      { status: 500 }
    );
  }
}

// POST - Tạo flashcard mới
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId = 'demo-user',
      type, // kanji, grammar, vocabulary
      itemId, // ID của kanji/grammar/vocab trong database
      content, // Nội dung flashcard
    } = body;

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const userFlashcards = db.collection('user_flashcards');

    // Check if already exists
    const existing = await userFlashcards.findOne({ userId, itemId, type });
    if (existing) {
      return NextResponse.json(
        { error: 'Flashcard đã tồn tại' },
        { status: 400 }
      );
    }

    // Create new flashcard with SRS data
    const newFlashcard = {
      userId,
      type,
      itemId,
      content,
      // SRS fields
      interval: 0, // days
      repetitions: 0,
      easeFactor: 2.5,
      nextReview: new Date(),
      lastReview: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await userFlashcards.insertOne(newFlashcard);

    return NextResponse.json({
      success: true,
      flashcard: { ...newFlashcard, _id: result.insertedId },
    });
  } catch (error) {
    console.error('Create flashcard error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi tạo flashcard' },
      { status: 500 }
    );
  }
}

// PUT - Cập nhật SRS sau khi review
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { flashcardId, quality } = body; // quality: 0-5 (0=fail, 5=perfect)

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const userFlashcards = db.collection('user_flashcards');

    const flashcard = await userFlashcards.findOne({
      _id: new ObjectId(flashcardId),
    });

    if (!flashcard) {
      return NextResponse.json(
        { error: 'Flashcard không tồn tại' },
        { status: 404 }
      );
    }

    // SM-2 Algorithm for SRS
    let { interval, repetitions, easeFactor } = flashcard;

    if (quality >= 3) {
      // Correct answer
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
    } else {
      // Wrong answer - reset
      repetitions = 0;
      interval = 1;
    }

    // Update ease factor
    easeFactor = Math.max(
      1.3,
      easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    await userFlashcards.updateOne(
      { _id: new ObjectId(flashcardId) },
      {
        $set: {
          interval,
          repetitions,
          easeFactor,
          nextReview,
          lastReview: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      nextReview,
      interval,
    });
  } catch (error) {
    console.error('Update flashcard error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi cập nhật flashcard' },
      { status: 500 }
    );
  }
}

// DELETE - Xóa flashcard
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const flashcardId = searchParams.get('id');

    if (!flashcardId) {
      return NextResponse.json(
        { error: 'Thiếu flashcard ID' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const userFlashcards = db.collection('user_flashcards');

    await userFlashcards.deleteOne({ _id: new ObjectId(flashcardId) });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete flashcard error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi xóa flashcard' },
      { status: 500 }
    );
  }
}
