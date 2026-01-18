import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// GET - Lấy danh sách custom decks của user hoặc 1 deck cụ thể
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId') || 'demo-user';
    const deckId = searchParams.get('id');

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const customDecks = db.collection('custom_decks');

    // Nếu có deckId, lấy deck cụ thể
    if (deckId) {
      const deck = await customDecks.findOne({ _id: new ObjectId(deckId) });
      if (!deck) {
        return NextResponse.json(
          { error: 'Deck không tồn tại' },
          { status: 404 }
        );
      }
      return NextResponse.json({ deck });
    }

    // Nếu không, lấy tất cả decks của user
    const decks = await customDecks
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      decks,
      total: decks.length,
    });
  } catch (error) {
    console.error('Get custom decks error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi lấy decks' },
      { status: 500 }
    );
  }
}

// POST - Tạo custom deck mới
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId = 'demo-user', name, description, type, cards } = body;

    if (!name || !cards || cards.length === 0) {
      return NextResponse.json(
        { error: 'Thiếu thông tin deck' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const customDecks = db.collection('custom_decks');

    const newDeck = {
      userId,
      name,
      description: description || '',
      type: type || 'mixed',
      cards,
      cardCount: cards.length,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await customDecks.insertOne(newDeck);

    return NextResponse.json({
      success: true,
      deck: { ...newDeck, _id: result.insertedId },
    });
  } catch (error) {
    console.error('Create custom deck error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi tạo deck' },
      { status: 500 }
    );
  }
}

// PUT - Cập nhật custom deck
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { deckId, name, description, cards } = body;

    if (!deckId) {
      return NextResponse.json(
        { error: 'Thiếu deck ID' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const customDecks = db.collection('custom_decks');

    const updateData: any = {
      updatedAt: new Date(),
    };

    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (cards) {
      updateData.cards = cards;
      updateData.cardCount = cards.length;
    }

    await customDecks.updateOne(
      { _id: new ObjectId(deckId) },
      { $set: updateData }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update custom deck error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi cập nhật deck' },
      { status: 500 }
    );
  }
}

// DELETE - Xóa custom deck
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const deckId = searchParams.get('id');

    if (!deckId) {
      return NextResponse.json(
        { error: 'Thiếu deck ID' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('zenRelationshipsAutomated');
    const customDecks = db.collection('custom_decks');

    await customDecks.deleteOne({ _id: new ObjectId(deckId) });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete custom deck error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi xóa deck' },
      { status: 500 }
    );
  }
}
