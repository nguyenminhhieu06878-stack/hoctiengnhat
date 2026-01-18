'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { updateStats } from '@/lib/updateStats';

interface Kanji {
  _id: string;
  kanji: string;
  reading?: string;
  onYomi?: string;
  kunYomi?: string;
  k_audio?: string;
  exampleWord?: string;
  exampleReading?: string;
  translation?: string;
  audio?: string;
  p_tag?: string;
  s_tag?: string;
}

export default function KanjiStudyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tag = searchParams.get('tag') || 'JLPT_N5';
  
  const [kanjis, setKanjis] = useState<Kanji[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMeaning, setShowMeaning] = useState(false);
  const [addingToFlashcards, setAddingToFlashcards] = useState(false);
  const [addedToFlashcards, setAddedToFlashcards] = useState(false);

  useEffect(() => {
    fetchKanjis();
  }, [tag]);

  const fetchKanjis = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/kanji?limit=1000`);
      const data = await response.json();
      
      // Filter by JLPT level
      const filtered = (data.kanji || []).filter((k: Kanji) => k.p_tag === tag);
      setKanjis(filtered);
    } catch (error) {
      console.error('Error fetching kanji:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentKanji = kanjis[currentIndex];

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowMeaning(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < kanjis.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowMeaning(false);
      // Update stats when moving to next kanji
      updateStats('kanji', 1);
    }
  };

  const playAudio = (text: string) => {
    // Use Web Speech API for Japanese text-to-speech
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech không được hỗ trợ trên trình duyệt này');
    }
  };

  const addToMyFlashcards = async () => {
    if (!currentKanji) return;

    setAddingToFlashcards(true);
    try {
      const response = await fetch('/api/user-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          type: 'kanji',
          itemId: currentKanji._id,
          content: {
            kanji: currentKanji.kanji,
            reading: currentKanji.reading,
            translation: currentKanji.translation,
            exampleWord: currentKanji.exampleWord,
            exampleReading: currentKanji.exampleReading,
          },
        }),
      });

      if (response.ok) {
        setAddedToFlashcards(true);
        setTimeout(() => setAddedToFlashcards(false), 3000);
      } else {
        const data = await response.json();
        alert(data.error || 'Lỗi khi thêm flashcard');
      }
    } catch (error) {
      console.error('Error adding to flashcards:', error);
      alert('Lỗi khi thêm flashcard');
    } finally {
      setAddingToFlashcards(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!currentKanji) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">No kanji found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Close button and Add button */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.push('/flashcards')}
            className="p-2 hover:bg-white/50 rounded-full transition"
          >
            <X className="w-6 h-6" />
          </button>
          
          <button
            onClick={addToMyFlashcards}
            disabled={addingToFlashcards || addedToFlashcards}
            className={`px-6 py-2 rounded-lg transition font-medium ${
              addedToFlashcards
                ? 'bg-green-500 text-white'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {addedToFlashcards ? '✓ Added!' : addingToFlashcards ? 'Adding...' : '+ Add to Flashcards'}
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-12">
          {/* Kanji Display */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-4 mb-6">
              <h1 className="text-9xl font-bold text-gray-800">
                {currentKanji.kanji}
              </h1>
              <button
                onClick={() => playAudio(currentKanji.kanji)}
                className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
                title="Play pronunciation"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            </div>

            {/* Readings */}
            {currentKanji.reading && (
              <div className="text-2xl text-gray-600 mb-4">
                {currentKanji.reading}
              </div>
            )}

            {/* Show/Hide Meaning Button */}
            {!showMeaning && (
              <button
                onClick={() => setShowMeaning(true)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Show Meaning
              </button>
            )}

            {/* Meaning - shown when button clicked */}
            {showMeaning && currentKanji.translation && (
              <div className="text-xl text-gray-700 italic">
                {currentKanji.translation}
              </div>
            )}
          </div>

          {/* Examples */}
          {showMeaning && currentKanji.exampleWord && (
            <div className="mb-8 bg-blue-50 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Example:</h2>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl font-bold text-gray-800">
                      {currentKanji.exampleWord}
                    </span>
                    <button
                      onClick={() => playAudio(currentKanji.exampleWord!)}
                      className="p-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-sm text-gray-600">
                    {currentKanji.exampleReading}
                  </div>
                  <div className="text-sm text-gray-700 italic">
                    {currentKanji.translation}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation and Difficulty */}
          <div className="space-y-4">
            {/* Difficulty Buttons */}
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-3">Select Difficulty</p>
              <div className="flex justify-center gap-3">
                <button 
                  onClick={handleNext}
                  className="px-6 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition font-medium"
                >
                  Easy
                </button>
                <button 
                  onClick={handleNext}
                  className="px-6 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition font-medium"
                >
                  Medium
                </button>
                <button 
                  onClick={handleNext}
                  className="px-6 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition font-medium"
                >
                  Hard
                </button>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4">
              <button
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
                Previous
              </button>

              <div className="text-sm text-gray-500">
                {currentIndex + 1} / {kanjis.length}
              </div>

              <button
                onClick={handleNext}
                disabled={currentIndex === kanjis.length - 1}
                className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Close Flashcard Button */}
            <button
              onClick={() => router.push('/flashcards')}
              className="w-full py-3 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition font-medium"
            >
              Close Flashcard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
