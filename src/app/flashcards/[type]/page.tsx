'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, PlayCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function FlashcardsByTypePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const type = params.type as string;
  const tag = searchParams.get('tag');

  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [expandedSentences, setExpandedSentences] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    fetchCards();
  }, [type, tag]);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const endpoint = type === 'kanji' ? '/api/kanji' : type === 'grammars' ? '/api/grammar' : '/api/words';
      
      // Build URL with tag parameter to fetch only what we need
      const url = tag ? `${endpoint}?tag=${tag}` : `${endpoint}?limit=100`;
      const response = await fetch(url);
      const data = await response.json();
      
      const key = type === 'kanji' ? 'kanji' : type === 'grammars' ? 'grammar' : 'words';
      const allCards = data[key] || [];
      
      setCards(allCards);
    } catch (error) {
      console.error('Error fetching cards:', error);
    } finally {
      setLoading(false);
    }
  };

  const openFlashcard = () => {
    if (cards.length > 0) {
      setCurrentIndex(0);
      setShowModal(true);
      setDifficulty(null);
      setExpandedSentences({});
    }
  };

  const handleNext = () => {
    setDifficulty(null);
    setExpandedSentences({});
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrevious = () => {
    setDifficulty(null);
    setExpandedSentences({});
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const playAudio = (audioUrl: string) => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  const toggleSentence = (index: number) => {
    setExpandedSentences((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const currentCard = cards[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Quay lại danh sách
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-2 text-center capitalize">{type} Flashcards</h1>
        <p className="text-gray-600 mb-8 text-center">{cards.length} flashcards • {tag || 'All'}</p>

        {cards.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không có flashcards nào
          </div>
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="text-2xl font-semibold text-orange-600 mb-2">{tag || 'All'}</div>
                <div className="text-lg text-gray-600">Essential vocabulary flashcards</div>
              </div>
              <button
                onClick={openFlashcard}
                className="w-full px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition font-semibold"
              >
                Open Flashcard
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Enhanced Modal - Hanabira.org style */}
      {showModal && currentCard && (
        <div className="fixed inset-0 bg-gray-500/75 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gray-100 rounded-lg max-w-2xl w-full p-8 my-8" onClick={(e) => e.stopPropagation()}>
            {/* Vocabulary Section */}
            <div className="bg-white rounded-lg shadow-md p-8 mb-6">
              <div className="mb-8">
                <div className="flex justify-start items-center space-x-4 w-full">
                  {/* Play Button */}
                  {currentCard.vocabulary_audio && (
                    <button
                      onClick={() => playAudio(currentCard.vocabulary_audio)}
                      className="flex-shrink-0 text-gray-800 hover:text-primary transition"
                    >
                      <PlayCircle className="w-8 h-8" />
                    </button>
                  )}

                  {/* Vocabulary Details */}
                  <div className="flex-grow text-center">
                    {currentCard.vocabulary_simplified && (
                      <div className="text-2xl font-bold text-gray-800">
                        {currentCard.vocabulary_simplified}
                      </div>
                    )}
                    <div className="text-6xl font-bold text-gray-600 my-2">
                      {currentCard.vocabulary_original || currentCard.word}
                    </div>
                    <div className="text-xl text-gray-600">
                      {currentCard.vocabulary_english || currentCard.meaning || currentCard.meanings?.[0]}
                    </div>
                  </div>
                </div>
              </div>

              {/* Example Sentences */}
              {currentCard.sentences && currentCard.sentences.length > 0 && (
                <div className="border-t pt-6">
                  <div className="text-base font-semibold text-gray-700 mb-4">
                    Example Sentence(s):
                  </div>
                  <div className="space-y-4">
                    {currentCard.sentences.slice(0, 2).map((sentence: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center space-x-2">
                          {sentence.sentence_audio && (
                            <button
                              onClick={() => playAudio(sentence.sentence_audio)}
                              className="flex-shrink-0 text-gray-800 hover:text-primary transition"
                            >
                              <PlayCircle className="w-5 h-5" />
                            </button>
                          )}
                          <div className="flex-grow flex justify-between items-center">
                            <div className="text-lg text-gray-800">
                              {sentence.sentence_original}
                            </div>
                            <button
                              onClick={() => toggleSentence(index)}
                              className="flex-shrink-0 text-gray-600 hover:text-gray-800"
                            >
                              {expandedSentences[index] ? (
                                <ChevronUp className="w-5 h-5" />
                              ) : (
                                <ChevronDown className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </div>
                        {expandedSentences[index] && (
                          <div className="space-y-1 text-left pl-7">
                            {sentence.sentence_romaji && (
                              <div className="text-sm text-gray-700">
                                {sentence.sentence_romaji}
                              </div>
                            )}
                            <div className="text-md italic text-gray-600">
                              {sentence.sentence_english}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation and Difficulty Selection */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex flex-col items-center space-y-1">
                <span className="text-xs font-medium text-gray-700 mb-1">Previous</span>
                <button
                  onClick={handlePrevious}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-md shadow-lg transition"
                >
                  ←
                </button>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-xs font-semibold text-gray-700 mb-2">Select Difficulty</span>
                <div className="flex space-x-3">
                  {['easy', 'medium', 'hard'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`py-3 px-6 rounded-md font-semibold text-sm transition shadow-md ${
                        difficulty === level
                          ? level === 'easy'
                            ? 'bg-blue-500 hover:bg-blue-600 text-white'
                            : level === 'medium'
                            ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                            : 'bg-red-500 hover:bg-red-600 text-white'
                          : 'bg-gray-300 hover:bg-gray-400 text-gray-800'
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center space-y-1">
                <span className="text-xs font-medium text-gray-700 mb-1">Next</span>
                <button
                  onClick={handleNext}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-md shadow-lg transition"
                >
                  →
                </button>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="w-full max-w-xs mx-auto block px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500 transition font-semibold"
            >
              Close Flashcard
            </button>

            {/* Progress Indicator */}
            <div className="text-center mt-4 text-sm text-gray-600">
              {currentIndex + 1} / {cards.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
