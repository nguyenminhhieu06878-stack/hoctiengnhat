'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Edit, Trash2 } from 'lucide-react';

interface CustomDeck {
  _id: string;
  name: string;
  description: string;
  type: 'kanji' | 'vocabulary' | 'grammar';
  cards: any[];
  createdAt: string;
}

export default function FlashcardsPage() {
  const [customDecks, setCustomDecks] = useState<CustomDeck[]>([]);
  const [loading, setLoading] = useState(true);
  const [vocabLevels, setVocabLevels] = useState<number[]>([]);
  const [kanjiLevels, setKanjiLevels] = useState<number[]>([]);
  const [grammarSlices, setGrammarSlices] = useState<number>(0);

  useEffect(() => {
    fetchCustomDecks();
    fetchAvailableLevels();
  }, []);

  const fetchCustomDecks = async () => {
    try {
      const response = await fetch('/api/custom-decks?userId=demo-user');
      const data = await response.json();
      setCustomDecks(data.decks || []);
    } catch (error) {
      console.error('Error fetching custom decks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableLevels = async () => {
    try {
      const [vocabRes, kanjiRes, grammarRes] = await Promise.all([
        fetch('/api/seed-vocabulary?limit=10000'),
        fetch('/api/seed-kanji?limit=10000'),
        fetch('/api/seed-grammar')
      ]);
      
      const vocabData = await vocabRes.json();
      const kanjiData = await kanjiRes.json();
      const grammarData = await grammarRes.json();
      
      // Get unique levels
      const vocabLvls = [...new Set(vocabData.vocabulary?.map((v: any) => v.level) || [])].sort((a: number, b: number) => a - b) as number[];
      const kanjiLvls = [...new Set(kanjiData.kanji?.map((k: any) => k.level) || [])].sort((a: number, b: number) => a - b) as number[];
      
      setVocabLevels(vocabLvls);
      setKanjiLevels(kanjiLvls);
      setGrammarSlices(grammarData.total || 0);
    } catch (error) {
      console.error('Error fetching levels:', error);
    }
  };

  const deleteDeck = async (id: string) => {
    if (!confirm('Xóa deck này?')) return;
    try {
      await fetch(`/api/custom-decks?id=${id}`, { method: 'DELETE' });
      fetchCustomDecks();
    } catch (error) {
      console.error('Error deleting deck:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white shadow-sm sticky top-16 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-slate-800 font-semibold mb-3 group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Trang chủ
              </Link>
              <h1 className="text-4xl font-black mb-2 text-slate-800">
                Flashcards
              </h1>
              <p className="text-gray-600">
                {vocabLevels.length + kanjiLevels.length + grammarSlices} decks • Vocabulary, Kanji & Grammar
              </p>
            </div>
            <Link
              href="/flashcards/create-deck"
              className="btn-primary px-6 py-3 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Tạo Deck Mới
            </Link>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-10 max-w-7xl">
        {/* Custom Decks Section */}
        {customDecks.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-3xl border-2 border-purple-300 flex items-center justify-center">
                <div className="w-10 h-10 border-3 border-purple-400 rounded-2xl"></div>
              </div>
              <div>
                <h2 className="text-3xl font-black text-gray-900">Deck Tùy Chỉnh</h2>
                <p className="text-gray-600 text-base">Deck do bạn tạo</p>
              </div>
              <span className="ml-auto px-5 py-2.5 bg-slate-700 text-white rounded-2xl font-black text-xl shadow-lg">
                {customDecks.length}
              </span>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {customDecks.map((deck) => (
                <div
                  key={deck._id}
                  className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border-2 border-gray-200 hover:border-slate-300 hover:-translate-y-2"
                >
                  <div className="flex justify-between items-start mb-5">
                    <h3 className="font-black text-xl text-gray-900 group-hover:text-slate-800 transition line-clamp-1">
                      {deck.name}
                    </h3>
                    <div className="px-4 py-2 bg-slate-700 text-white rounded-xl text-base font-black shrink-0 shadow-md">
                      {deck.cards.length}
                    </div>
                  </div>
                  <p className="text-gray-600 text-base mb-6 line-clamp-2 min-h-[48px]">
                    {deck.description || 'Không có mô tả'}
                  </p>
                  <div className="flex gap-3">
                    <Link
                      href={`/flashcards/study-deck/${deck._id}`}
                      className="flex-1 px-5 py-3 bg-slate-700 text-white rounded-xl hover:shadow-lg hover:shadow-slate-500/50 transition-all duration-300 text-center text-base font-bold"
                    >
                      Học
                    </Link>
                    <Link
                      href={`/flashcards/quiz/${deck._id}`}
                      className="flex-1 px-5 py-3 bg-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-orange-500/50 transition-all duration-300 text-center text-base font-bold"
                    >
                      Quiz
                    </Link>
                    <Link
                      href={`/flashcards/edit-deck/${deck._id}`}
                      className="p-3 text-slate-700 hover:bg-slate-50 rounded-xl transition-all border-2 border-transparent hover:border-slate-300"
                      title="Chỉnh sửa"
                    >
                      <Edit className="w-6 h-6" />
                    </Link>
                    <button
                      onClick={() => deleteDeck(deck._id)}
                      className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all border-2 border-transparent hover:border-red-300"
                      title="Xóa"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pre-built Decks */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-blue-200 rounded-3xl border-2 border-cyan-300 flex items-center justify-center">
                <div className="w-10 h-10 border-3 border-cyan-400 rounded-2xl"></div>
              </div>
              <div>
                <h2 className="text-3xl font-black text-gray-900">Deck Có Sẵn</h2>
                <p className="text-gray-600 text-base">Học theo cấp độ JLPT</p>
              </div>
            </div>
            
            {/* Jump to Level */}
            <div className="flex items-center gap-3">
              <span className="text-base font-bold text-gray-600">Jump to:</span>
              {[1, 5, 10, 20, 30, 40, 50, 60].map((level) => (
                <button
                  key={level}
                  onClick={() => {
                    const element = document.getElementById(`level-${level}`);
                    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="px-4 py-2 text-base font-bold bg-white border-2 border-gray-200 rounded-xl hover:bg-slate-50 hover:border-slate-400 transition-all shadow-sm hover:shadow-md"
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Mixed Decks (Vocab + Kanji + Grammar) */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 mb-6 px-6 py-3 bg-slate-50 rounded-2xl border-2 border-slate-200">
              <span className="text-2xl">🎯</span>
              <span className="text-slate-800 font-black text-base">Mixed Decks (Vocab + Kanji + Grammar)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {Array.from({ length: Math.min(vocabLevels.length, 60) }, (_, i) => i + 1).map((level) => (
                <div
                  key={`mixed-${level}`}
                  id={`level-${level}`}
                  className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border-2 border-slate-200 hover:border-slate-400 hover:-translate-y-2"
                >
                  <div className="text-center">
                    <div className="text-5xl font-black mb-3 text-slate-800">
                      {level}
                    </div>
                    <div className="text-sm text-gray-500 mb-4 font-semibold">Mixed</div>
                    <div className="flex flex-col gap-2.5">
                      <Link
                        href={`/flashcards/mixed-deck/${level}`}
                        className="text-sm bg-slate-700 text-white py-3 px-4 rounded-xl font-bold hover:shadow-lg hover:shadow-slate-500/50 transition-all duration-300"
                      >
                        Học
                      </Link>
                      <Link
                        href={`/flashcards/quiz-vocab/${level}`}
                        className="text-sm bg-orange-600 text-white py-3 px-4 rounded-xl font-bold hover:shadow-lg hover:shadow-orange-500/50 transition-all duration-300"
                      >
                        Quiz
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
