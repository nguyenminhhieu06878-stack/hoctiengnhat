'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface KanjiItem {
  _id: string;
  kanji: string;
  reading?: string;
  onYomi?: string;
  kunYomi?: string;
  translation?: string;
  p_tag?: string;
}

export default function QuickKanjiPage() {
  const [activeTab, setActiveTab] = useState('JLPT_N5');
  const [kanjis, setKanjis] = useState<KanjiItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchKanjis();
  }, [activeTab]);

  const fetchKanjis = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/kanji?tag=${activeTab}&limit=100`);
      const data = await response.json();
      
      // If no data from API, use sample data
      if (!data.kanji || data.kanji.length === 0) {
        setKanjis(getSampleKanjis(activeTab));
      } else {
        setKanjis(data.kanji || []);
      }
    } catch (error) {
      console.error('Error fetching kanji:', error);
      // Use sample data on error
      setKanjis(getSampleKanjis(activeTab));
    } finally {
      setLoading(false);
    }
  };

  const getSampleKanjis = (level: string): KanjiItem[] => {
    const samples: Record<string, KanjiItem[]> = {
      'JLPT_N5': [
        { _id: '1', kanji: '一', reading: 'いち', translation: 'một', p_tag: 'JLPT_N5' },
        { _id: '2', kanji: '二', reading: 'に', translation: 'hai', p_tag: 'JLPT_N5' },
        { _id: '3', kanji: '三', reading: 'さん', translation: 'ba', p_tag: 'JLPT_N5' },
        { _id: '4', kanji: '四', reading: 'し/よん', translation: 'bốn', p_tag: 'JLPT_N5' },
        { _id: '5', kanji: '五', reading: 'ご', translation: 'năm', p_tag: 'JLPT_N5' },
        { _id: '6', kanji: '六', reading: 'ろく', translation: 'sáu', p_tag: 'JLPT_N5' },
        { _id: '7', kanji: '七', reading: 'しち/なな', translation: 'bảy', p_tag: 'JLPT_N5' },
        { _id: '8', kanji: '八', reading: 'はち', translation: 'tám', p_tag: 'JLPT_N5' },
        { _id: '9', kanji: '九', reading: 'きゅう', translation: 'chín', p_tag: 'JLPT_N5' },
        { _id: '10', kanji: '十', reading: 'じゅう', translation: 'mười', p_tag: 'JLPT_N5' },
        { _id: '11', kanji: '日', reading: 'にち', translation: 'ngày, mặt trời', p_tag: 'JLPT_N5' },
        { _id: '12', kanji: '月', reading: 'がつ', translation: 'tháng, mặt trăng', p_tag: 'JLPT_N5' },
        { _id: '13', kanji: '火', reading: 'か', translation: 'lửa, thứ ba', p_tag: 'JLPT_N5' },
        { _id: '14', kanji: '水', reading: 'すい', translation: 'nước, thứ tư', p_tag: 'JLPT_N5' },
        { _id: '15', kanji: '木', reading: 'もく', translation: 'cây, thứ năm', p_tag: 'JLPT_N5' },
        { _id: '16', kanji: '金', reading: 'きん', translation: 'vàng, thứ sáu', p_tag: 'JLPT_N5' },
        { _id: '17', kanji: '土', reading: 'ど', translation: 'đất, thứ bảy', p_tag: 'JLPT_N5' },
        { _id: '18', kanji: '人', reading: 'じん', translation: 'người', p_tag: 'JLPT_N5' },
        { _id: '19', kanji: '本', reading: 'ほん', translation: 'sách, gốc', p_tag: 'JLPT_N5' },
        { _id: '20', kanji: '学', reading: 'がく', translation: 'học', p_tag: 'JLPT_N5' },
        { _id: '21', kanji: '生', reading: 'せい', translation: 'sống, sinh', p_tag: 'JLPT_N5' },
        { _id: '22', kanji: '先', reading: 'せん', translation: 'trước, trước đây', p_tag: 'JLPT_N5' },
        { _id: '23', kanji: '年', reading: 'ねん', translation: 'năm', p_tag: 'JLPT_N5' },
        { _id: '24', kanji: '時', reading: 'じ', translation: 'giờ, thời gian', p_tag: 'JLPT_N5' },
        { _id: '25', kanji: '分', reading: 'ふん', translation: 'phút, phần', p_tag: 'JLPT_N5' },
      ],
      'JLPT_N4': [
        { _id: '26', kanji: '会', reading: 'かい', translation: 'gặp, hội', p_tag: 'JLPT_N4' },
        { _id: '27', kanji: '社', reading: 'しゃ', translation: 'công ty', p_tag: 'JLPT_N4' },
        { _id: '28', kanji: '員', reading: 'いん', translation: 'nhân viên', p_tag: 'JLPT_N4' },
        { _id: '29', kanji: '電', reading: 'でん', translation: 'điện', p_tag: 'JLPT_N4' },
        { _id: '30', kanji: '話', reading: 'わ', translation: 'nói, chuyện', p_tag: 'JLPT_N4' },
        { _id: '31', kanji: '写', reading: 'しゃ', translation: 'chụp, sao', p_tag: 'JLPT_N4' },
        { _id: '32', kanji: '真', reading: 'しん', translation: 'thật, chân', p_tag: 'JLPT_N4' },
        { _id: '33', kanji: '映', reading: 'えい', translation: 'phản chiếu', p_tag: 'JLPT_N4' },
        { _id: '34', kanji: '画', reading: 'が', translation: 'tranh, hình', p_tag: 'JLPT_N4' },
        { _id: '35', kanji: '音', reading: 'おん', translation: 'âm thanh', p_tag: 'JLPT_N4' },
      ],
      'JLPT_N3': [
        { _id: '36', kanji: '経', reading: 'けい', translation: 'trải qua', p_tag: 'JLPT_N3' },
        { _id: '37', kanji: '験', reading: 'けん', translation: 'thử nghiệm', p_tag: 'JLPT_N3' },
        { _id: '38', kanji: '意', reading: 'い', translation: 'ý nghĩa', p_tag: 'JLPT_N3' },
        { _id: '39', kanji: '見', reading: 'けん', translation: 'nhìn, thấy', p_tag: 'JLPT_N3' },
        { _id: '40', kanji: '説', reading: 'せつ', translation: 'giải thích', p_tag: 'JLPT_N3' },
        { _id: '41', kanji: '明', reading: 'めい', translation: 'sáng, rõ', p_tag: 'JLPT_N3' },
        { _id: '42', kanji: '準', reading: 'じゅん', translation: 'chuẩn', p_tag: 'JLPT_N3' },
        { _id: '43', kanji: '備', reading: 'び', translation: 'chuẩn bị', p_tag: 'JLPT_N3' },
        { _id: '44', kanji: '予', reading: 'よ', translation: 'trước', p_tag: 'JLPT_N3' },
        { _id: '45', kanji: '定', reading: 'てい', translation: 'định, quyết định', p_tag: 'JLPT_N3' },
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Quick Kanji
        </h1>
        <p className="text-gray-600 mb-8">
          Học nhanh Kanji theo cấp độ JLPT. Mỗi Kanji được chọn lọc với một cách đọc chính, 
          giúp bạn dễ dàng ghi nhớ và đọc hiểu văn bản tiếng Nhật.
        </p>

        {/* Tabs */}
        <div className="flex border-b mb-6 overflow-x-auto">
          {['JLPT_N5', 'JLPT_N4', 'JLPT_N3', 'JLPT_N2', 'JLPT_N1'].map((level) => (
            <button
              key={level}
              className={`px-6 py-3 text-lg font-medium whitespace-nowrap ${
                activeTab === level
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
              onClick={() => setActiveTab(level)}
            >
              {level.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Kanji Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">Đang tải...</div>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
            {kanjis.map((item) => (
              <div
                key={item._id}
                className="group relative aspect-square cursor-pointer"
                onClick={() => playAudio(item.kanji)}
              >
                {/* Front */}
                <div className="absolute inset-0 bg-white rounded-lg shadow-md border border-gray-200 flex items-center justify-center transition-opacity group-hover:opacity-0">
                  <span className="text-3xl font-bold text-gray-900">{item.kanji}</span>
                </div>
                
                {/* Back */}
                <div className="absolute inset-0 bg-slate-200 rounded-lg shadow-md border border-gray-300 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-2">
                  <span className="text-xl font-medium text-gray-700 mb-1">
                    {item.reading || item.onYomi || item.kunYomi}
                  </span>
                  {item.translation && (
                    <span className="text-xs text-gray-600 text-center line-clamp-2">
                      {item.translation}
                    </span>
                  )}
                  
                  {/* Dictionary Link */}
                  <Link
                    href={`https://jisho.org/search/${encodeURIComponent(item.kanji)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-1 right-1 p-1 bg-white rounded-full hover:bg-gray-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                      <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {kanjis.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Không có dữ liệu Kanji cho cấp độ này.</p>
          </div>
        )}
      </main>
    </div>
  );
}
