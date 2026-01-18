'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { updateStats } from '@/lib/updateStats';

interface GrammarExample {
  jp: string;
  romaji: string;
  en: string;
  grammar_audio?: string;
  _id?: string;
}

interface Grammar {
  _id: string;
  title: string;
  short_explanation: string;
  long_explanation: string;
  formation: string;
  examples: GrammarExample[];
  p_tag: string;
  s_tag: string;
}

export default function GrammarStudyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tag = searchParams.get('tag') || 'JLPT_N5';
  
  const [grammars, setGrammars] = useState<Grammar[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [expandedExamples, setExpandedExamples] = useState<Set<number>>(new Set());
  const [addingToFlashcards, setAddingToFlashcards] = useState(false);
  const [addedToFlashcards, setAddedToFlashcards] = useState(false);

  useEffect(() => {
    fetchGrammars();
  }, [tag]);

  const fetchGrammars = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/grammar?limit=1000`);
      const data = await response.json();
      
      const filtered = data.grammar.filter((g: any) => g.p_tag === tag);
      setGrammars(filtered);
    } catch (error) {
      console.error('Error fetching grammar:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentGrammar = grammars[currentIndex];

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setExpandedExamples(new Set());
    }
  };

  const handleNext = () => {
    if (currentIndex < grammars.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setExpandedExamples(new Set());
      // Update stats when moving to next grammar
      updateStats('grammar', 1);
    }
  };

  const toggleExample = (index: number) => {
    const newExpanded = new Set(expandedExamples);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedExamples(newExpanded);
  };

  const playAudio = (audioPath: string) => {
    // Try to load audio from hanabira.org server (port 8888)
    const fullPath = audioPath.startsWith('http') 
      ? audioPath 
      : `http://localhost:8888${audioPath}`;
    
    const audio = new Audio(fullPath);
    audio.play().catch(err => {
      console.log('Audio not available:', fullPath);
      alert('Audio file không có sẵn. Cần chạy hanabira.org server hoặc có audio files.');
    });
  };

  const addToMyFlashcards = async () => {
    if (!currentGrammar) return;

    setAddingToFlashcards(true);
    try {
      const response = await fetch('/api/user-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          type: 'grammar',
          itemId: currentGrammar._id,
          content: {
            title: currentGrammar.title,
            short_explanation: currentGrammar.short_explanation,
            formation: currentGrammar.formation,
            long_explanation: currentGrammar.long_explanation,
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!currentGrammar) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">No grammar found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Close button */}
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
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-6">
          {/* Title */}
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              {currentGrammar.title}
            </h1>
            <p className="text-lg text-gray-600 italic">
              {currentGrammar.short_explanation}
            </p>
          </div>

          {/* Formation */}
          <div className="mb-8 bg-blue-50 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Formation</h2>
            <p className="text-lg text-gray-700">{currentGrammar.formation}</p>
          </div>

          {/* Details */}
          <div className="mb-8 bg-gray-50 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Details</h2>
            <p className="text-base text-gray-700 leading-relaxed">
              {currentGrammar.long_explanation}
            </p>
          </div>

          {/* Example Sentences */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Example Sentence(s)</h2>
            <div className="space-y-3">
              {currentGrammar.examples.map((example, index) => (
                <div
                  key={index}
                  className="bg-blue-50 rounded-xl p-4 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-lg text-gray-800 font-medium">
                        {example.jp}
                      </p>
                      {expandedExamples.has(index) && (
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-gray-600">{example.romaji}</p>
                          <p className="text-sm text-gray-700">{example.en}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {example.grammar_audio && (
                        <button
                          onClick={() => playAudio(example.grammar_audio!)}
                          className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
                          title="Play audio (requires hanabira.org server)"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => toggleExample(index)}
                        className="p-2 hover:bg-blue-100 rounded-full transition"
                      >
                        <ChevronRight
                          className={`w-5 h-5 transition-transform ${
                            expandedExamples.has(index) ? 'rotate-90' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation and Difficulty */}
          <div className="flex items-center justify-between pt-6 border-t">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="flex items-center gap-2 px-6 py-3 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-2">Difficulty</p>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition">
                  Easy
                </button>
                <button className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition">
                  Medium
                </button>
                <button className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition">
                  Hard
                </button>
              </div>
            </div>

            <button
              onClick={handleNext}
              disabled={currentIndex === grammars.length - 1}
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Progress */}
          <div className="mt-4 text-center text-sm text-gray-500">
            {currentIndex + 1} / {grammars.length}
          </div>
        </div>
      </div>
    </div>
  );
}
