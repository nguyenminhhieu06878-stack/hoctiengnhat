'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Volume2 } from 'lucide-react';

interface VocabItem {
  _id: string;
  word: string;
  reading: string;
  translation: string;
  audio?: string;
}

export default function QuickVocabPage() {
  const [activeLevel, setActiveLevel] = useState('JLPT_N5');
  const [vocabs, setVocabs] = useState<VocabItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReadings, setShowReadings] = useState(true);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchVocabs();
  }, [activeLevel]);

  const fetchVocabs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/vocabulary?tag=${activeLevel}&limit=100`);
      const data = await response.json();
      
      // If no data from API, use sample data
      if (!data.vocabulary || data.vocabulary.length === 0) {
        setVocabs(getSampleVocabs(activeLevel));
      } else {
        setVocabs(data.vocabulary || []);
      }
    } catch (error) {
      console.error('Error fetching vocabulary:', error);
      // Use sample data on error
      setVocabs(getSampleVocabs(activeLevel));
    } finally {
      setLoading(false);
    }
  };

  const getSampleVocabs = (level: string): VocabItem[] => {
    const samples: Record<string, VocabItem[]> = {
      'JLPT_N5': [
        { _id: '1', word: 'こんにちは', reading: 'こんにちは', translation: 'xin chào (buổi chiều)' },
        { _id: '2', word: 'ありがとう', reading: 'ありがとう', translation: 'cảm ơn' },
        { _id: '3', word: '学生', reading: 'がくせい', translation: 'học sinh, sinh viên' },
        { _id: '4', word: '先生', reading: 'せんせい', translation: 'giáo viên' },
        { _id: '5', word: '日本', reading: 'にほん', translation: 'Nhật Bản' },
        { _id: '6', word: '食べる', reading: 'たべる', translation: 'ăn' },
        { _id: '7', word: '飲む', reading: 'のむ', translation: 'uống' },
        { _id: '8', word: '見る', reading: 'みる', translation: 'nhìn, xem' },
        { _id: '9', word: '聞く', reading: 'きく', translation: 'nghe' },
        { _id: '10', word: '話す', reading: 'はなす', translation: 'nói' },
        { _id: '11', word: '読む', reading: 'よむ', translation: 'đọc' },
        { _id: '12', word: '書く', reading: 'かく', translation: 'viết' },
        { _id: '13', word: '行く', reading: 'いく', translation: 'đi' },
        { _id: '14', word: '来る', reading: 'くる', translation: 'đến' },
        { _id: '15', word: '帰る', reading: 'かえる', translation: 'về' },
        { _id: '16', word: '買う', reading: 'かう', translation: 'mua' },
        { _id: '17', word: '売る', reading: 'うる', translation: 'bán' },
        { _id: '18', word: '作る', reading: 'つくる', translation: 'làm, tạo' },
        { _id: '19', word: '使う', reading: 'つかう', translation: 'sử dụng' },
        { _id: '20', word: '勉強', reading: 'べんきょう', translation: 'học tập' },
      ],
      'JLPT_N4': [
        { _id: '21', word: '会社', reading: 'かいしゃ', translation: 'công ty' },
        { _id: '22', word: '仕事', reading: 'しごと', translation: 'công việc' },
        { _id: '23', word: '電話', reading: 'でんわ', translation: 'điện thoại' },
        { _id: '24', word: '手紙', reading: 'てがみ', translation: 'thư' },
        { _id: '25', word: '写真', reading: 'しゃしん', translation: 'ảnh' },
        { _id: '26', word: '映画', reading: 'えいが', translation: 'phim' },
        { _id: '27', word: '音楽', reading: 'おんがく', translation: 'âm nhạc' },
        { _id: '28', word: '料理', reading: 'りょうり', translation: 'nấu ăn, món ăn' },
        { _id: '29', word: '旅行', reading: 'りょこう', translation: 'du lịch' },
        { _id: '30', word: '運動', reading: 'うんどう', translation: 'vận động, thể dục' },
      ],
      'JLPT_N3': [
        { _id: '31', word: '経験', reading: 'けいけん', translation: 'kinh nghiệm' },
        { _id: '32', word: '意見', reading: 'いけん', translation: 'ý kiến' },
        { _id: '33', word: '説明', reading: 'せつめい', translation: 'giải thích' },
        { _id: '34', word: '準備', reading: 'じゅんび', translation: 'chuẩn bị' },
        { _id: '35', word: '予定', reading: 'よてい', translation: 'kế hoạch, lịch trình' },
        { _id: '36', word: '約束', reading: 'やくそく', translation: 'hứa, hẹn' },
        { _id: '37', word: '連絡', reading: 'れんらく', translation: 'liên lạc' },
        { _id: '38', word: '相談', reading: 'そうだん', translation: 'tư vấn, bàn bạc' },
        { _id: '39', word: '確認', reading: 'かくにん', translation: 'xác nhận' },
        { _id: '40', word: '決定', reading: 'けってい', translation: 'quyết định' },
      ],
    };
    
    return samples[level] || samples['JLPT_N5'];
  };

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleCard = (id: string) => {
    const newFlipped = new Set(flippedCards);
    if (newFlipped.has(id)) {
      newFlipped.delete(id);
    } else {
      newFlipped.add(id);
    }
    setFlippedCards(newFlipped);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
          Quick JLPT Vocabulary
        </h1>
        <p className="text-gray-600 mb-4">
          Ôn tập nhanh từ vựng JLPT. Click vào thẻ để xem nghĩa, click icon loa để nghe phát âm.
        </p>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          {/* Level Tabs */}
          <div className="flex border-b overflow-x-auto">
            {['JLPT_N5', 'JLPT_N4', 'JLPT_N3', 'JLPT_N2', 'JLPT_N1'].map((level) => (
              <button
                key={level}
                className={`px-4 py-2 text-sm font-medium whitespace-nowrap ${
                  activeLevel === level
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
                onClick={() => setActiveLevel(level)}
              >
                {level.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Toggle Readings */}
          <button
            onClick={() => setShowReadings(!showReadings)}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border rounded-lg"
          >
            {showReadings ? 'Ẩn' : 'Hiện'} cách đọc
          </button>
        </div>

        {/* Vocabulary Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">Đang tải...</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {vocabs.map((item) => {
              const isFlipped = flippedCards.has(item._id);
              return (
                <div
                  key={item._id}
                  className="relative aspect-square cursor-pointer"
                  onClick={() => toggleCard(item._id)}
                >
                  {/* Front */}
                  <div
                    className={`absolute inset-0 bg-white rounded-lg shadow-md border border-gray-200 p-4 flex flex-col items-center justify-center transition-opacity ${
                      isFlipped ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    {showReadings && (
                      <span className="text-xs text-gray-500 mb-2">[{item.reading}]</span>
                    )}
                    <span className="text-2xl font-bold text-gray-900 text-center">
                      {item.word}
                    </span>
                  </div>

                  {/* Back */}
                  <div
                    className={`absolute inset-0 bg-slate-200 rounded-lg shadow-md border border-gray-300 p-4 flex flex-col items-center justify-center transition-opacity ${
                      isFlipped ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <span className="text-xs text-gray-600 mb-1">[{item.reading}]</span>
                    <span className="text-xl font-bold text-gray-900 mb-2 text-center">
                      {item.word}
                    </span>
                    <span className="text-sm text-gray-700 text-center line-clamp-3">
                      {item.translation}
                    </span>

                    {/* Audio Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playAudio(item.word);
                      }}
                      className="absolute bottom-2 right-2 p-2 bg-white rounded-full hover:bg-gray-100"
                    >
                      <Volume2 className="w-4 h-4 text-gray-600" />
                    </button>

                    {/* Dictionary Link */}
                    <Link
                      href={`https://jisho.org/search/${encodeURIComponent(item.word)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2 left-2 p-2 bg-white rounded-full hover:bg-gray-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                        <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                      </svg>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {vocabs.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Không có dữ liệu từ vựng cho cấp độ này.</p>
          </div>
        )}
      </main>
    </div>
  );
}
