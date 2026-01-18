'use client';

import { useState, useEffect } from 'react';
import { Volume2, BookmarkPlus, X } from 'lucide-react';

interface WordDetailsProps {
  word: string | null;
  onClose: () => void;
}

export default function WordDetailsSidebar({ word, onClose }: WordDetailsProps) {
  const [wordData, setWordData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const handlePlayAudio = () => {
    if ('speechSynthesis' in window && word) {
      setAudioPlaying(true);
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'ja-JP';
      utterance.onend = () => setAudioPlaying(false);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Trình duyệt không hỗ trợ phát âm thanh');
    }
  };

  const handleMarkAsKnown = () => {
    if (word) {
      const known = JSON.parse(localStorage.getItem('knownWords') || '[]');
      if (!known.includes(word)) {
        known.push(word);
        localStorage.setItem('knownWords', JSON.stringify(known));
        alert(`Đã đánh dấu "${word}" là đã biết!`);
      } else {
        alert(`"${word}" đã có trong danh sách từ đã biết`);
      }
    }
  };

  const handleAddToStudy = async () => {
    if (word && wordData) {
      try {
        // Save to Flashcards (database)
        const response = await fetch('/api/user-flashcards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            front: word,
            back: wordData.sense?.[0]?.gloss?.map((g: any) => g.text).join(', ') || 'No translation',
            reading: wordData.reading?.text || '',
            tags: ['youtube-immersion', 'vocabulary'],
            source: 'YouTube Immersion',
          }),
        });

        if (response.ok) {
          alert(`✅ Đã thêm "${word}" vào Flashcards!`);
          
          // Also save to localStorage as backup
          const studyList = JSON.parse(localStorage.getItem('studyList') || '[]');
          const newItem = {
            word,
            addedAt: new Date().toISOString(),
            data: wordData,
          };
          studyList.push(newItem);
          localStorage.setItem('studyList', JSON.stringify(studyList));
        } else {
          throw new Error('Failed to save');
        }
      } catch (error) {
        console.error('Error adding to study:', error);
        alert('❌ Có lỗi xảy ra. Vui lòng thử lại!');
      }
    }
  };

  useEffect(() => {
    if (word) {
      fetchWordDetails(word);
    }
  }, [word]);

  const fetchWordDetails = async (searchWord: string) => {
    setLoading(true);
    try {
      // Try to search for the character/word
      const response = await fetch(`/api/dictionary/search?q=${encodeURIComponent(searchWord)}&limit=5`);
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        // Find best match
        const exactMatch = data.results.find((r: any) => 
          r.kanji?.text === searchWord || r.reading?.text === searchWord
        );
        setWordData(exactMatch || data.results[0]);
      } else {
        // Show basic info even if not found in dictionary
        setWordData({ 
          basic: true,
          kanji: { text: searchWord },
          message: `Từ "${searchWord}" - Tra cứu cơ bản`
        });
      }
    } catch (error) {
      console.error('Error fetching word details:', error);
      setWordData({ 
        basic: true,
        kanji: { text: searchWord },
        message: 'Hiển thị thông tin cơ bản'
      });
    } finally {
      setLoading(false);
    }
  };

  if (!word) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500 p-6 text-center">
        <p>Click vào từ trong phụ đề để xem chi tiết</p>
      </div>
    );
  }

  const tabs = ['Word Details', 'Create Flashcard', 'Kanji', 'Grammar'];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="text-lg font-semibold">Chi tiết từ</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 rounded transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b overflow-x-auto">
        {tabs.map((tab, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
              activeTab === index
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Word Details</h2>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Đang tra từ...</p>
              </div>
            ) : wordData?.error ? (
              <div className="text-center py-8 text-gray-500">
                {wordData.error}
              </div>
            ) : wordData?.basic ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {word}
                  </div>
                  <p className="text-gray-600">{wordData.message}</p>
                  <button 
                    onClick={handlePlayAudio}
                    disabled={audioPlaying}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <Volume2 className="w-4 h-4" />
                    {audioPlaying ? 'Đang phát...' : 'Play Audio'}
                  </button>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800">
                    💡 <strong>Tip:</strong> Từ này có thể là:
                  </p>
                  <ul className="text-sm text-yellow-700 mt-2 space-y-1">
                    <li>• Một phần của từ ghép</li>
                    <li>• Kanji đơn lẻ</li>
                    <li>• Ký tự ngữ pháp (が, は, を...)</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Thông tin cơ bản:</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-500">Ký tự:</span>
                      <p className="text-2xl">{word}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Loại:</span>
                      <p>Kanji/Hiragana/Katakana</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={handleMarkAsKnown}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                  >
                    Mark as Known
                  </button>
                  <button 
                    onClick={handleAddToStudy}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                    Add to Study
                  </button>
                </div>
              </div>
            ) : wordData ? (
              <div className="space-y-6">
                {/* Word Display */}
                <div className="text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {word}
                  </div>
                  <button 
                    onClick={handlePlayAudio}
                    disabled={audioPlaying}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <Volume2 className="w-4 h-4" />
                    {audioPlaying ? 'Đang phát...' : 'Play Audio'}
                  </button>
                </div>

                {/* English Translation */}
                {wordData.sense && wordData.sense[0] && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">English:</h3>
                    <p className="text-lg">
                      {wordData.sense[0].gloss?.map((g: any) => g.text).join(', ') || 'N/A'}
                    </p>
                  </div>
                )}

                {/* JapanDict.com */}
                <div>
                  <h3 className="text-lg font-semibold mb-2">JapanDict.com:</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Original:</span>
                      <p className="text-blue-600">{word}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Dictionary:</span>
                      <p className="text-blue-600">{word}</p>
                    </div>
                  </div>
                </div>

                {/* Mecab Data */}
                {wordData.reading && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Mecab Data:</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Original:</span>
                        <p>{word}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Dictionary:</span>
                        <p>{word}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Furigana:</span>
                        <p>{wordData.reading.text || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <p>unknown</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* JMDICT Data */}
                <div>
                  <h3 className="text-lg font-semibold mb-2">JMDICT Data:</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-500">Japanese:</span>
                      <p>{word}</p>
                    </div>
                    {wordData.reading && (
                      <div>
                        <span className="text-gray-500">Simplified:</span>
                        <p>{wordData.reading.text}</p>
                      </div>
                    )}
                    {wordData.sense && wordData.sense[0] && (
                      <div>
                        <span className="text-gray-500">English:</span>
                        <p>{wordData.sense[0].gloss?.map((g: any) => g.text).join(', ')}</p>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    We should add a hook to get translations from JMDICT, so we have quick info about the clicked word.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button 
                    onClick={handleMarkAsKnown}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                  >
                    Mark as Known
                  </button>
                  <button className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition">
                    Mark as Unknown
                  </button>
                  <button className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">
                    Mark as Seen
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Chọn một từ để xem chi tiết
              </div>
            )}
          </div>
        )}

        {activeTab === 1 && (
          <div className="text-center py-8 text-gray-500">
            <BookmarkPlus className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>Create Flashcard feature</p>
            <p className="text-sm mt-2">Coming soon...</p>
          </div>
        )}

        {activeTab === 2 && (
          <div className="text-center py-8 text-gray-500">
            <p>Kanji information</p>
            <p className="text-sm mt-2">Coming soon...</p>
          </div>
        )}

        {activeTab === 3 && (
          <div className="text-center py-8 text-gray-500">
            <p>Grammar explanation</p>
            <p className="text-sm mt-2">Coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
}
