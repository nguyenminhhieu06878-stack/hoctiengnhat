'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

interface VocabCard {
  character: string;
  reading: string;
  meaning: string;
  level: number;
}

interface QuizQuestion {
  card: VocabCard;
  options: string[];
  correctAnswer: string;
}

export default function VocabQuizPage() {
  const router = useRouter();
  const params = useParams();
  const level = params.level as string;
  
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [quizComplete, setQuizComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVocabCards();
  }, [level]);

  const fetchVocabCards = async () => {
    try {
      const response = await fetch(`/api/seed-vocabulary?level=${level}&limit=100`);
      const data = await response.json();
      if (data.vocabulary && data.vocabulary.length > 0) {
        const allCards = data.vocabulary;
        const shuffled = [...allCards].sort(() => Math.random() - 0.5);
        const quizCards = shuffled.slice(0, 10);
        
        // Generate questions with multiple choice options
        const quizQuestions: QuizQuestion[] = quizCards.map(card => {
          const correctAnswer = `${card.reading} - ${card.meaning}`;
          
          // Get 3 random wrong answers
          const wrongOptions = allCards
            .filter(c => c.character !== card.character)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map(c => `${c.reading} - ${c.meaning}`);
          
          // Combine and shuffle options
          const options = [correctAnswer, ...wrongOptions].sort(() => Math.random() - 0.5);
          
          return {
            card,
            options,
            correctAnswer,
          };
        });
        
        setQuestions(quizQuestions);
      }
    } catch (error) {
      console.error('Error fetching vocab:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    const currentQuestion = questions[currentIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    setAnswers([...answers, isCorrect]);
    if (isCorrect) setScore(score + 1);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer('');
      setShowResult(false);
    } else {
      setQuizComplete(true);
      saveQuizResult();
    }
  };

  const saveQuizResult = async () => {
    try {
      await fetch('/api/quiz-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          deckId: `vocab-${level}`,
          deckType: 'vocabulary',
          score: score + (showResult && answers[answers.length - 1] ? 1 : 0),
          total: questions.length,
          date: new Date(),
        }),
      });
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
  }

  if (quizComplete) {
    const finalScore = score;
    const percentage = Math.round((finalScore / questions.length) * 100);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${
            percentage >= 80 ? 'bg-green-100' : percentage >= 60 ? 'bg-yellow-100' : 'bg-red-100'
          }`}>
            <span className="text-4xl font-bold">
              {percentage >= 80 ? '🎉' : percentage >= 60 ? '👍' : '📚'}
            </span>
          </div>
          
          <h2 className="text-3xl font-bold mb-2">Quiz hoàn thành!</h2>
          <p className="text-gray-600 mb-6">Vocabulary Level {level}</p>
          
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <div className="text-5xl font-bold text-blue-600 mb-2">
              {finalScore}/{questions.length}
            </div>
            <div className="text-2xl font-semibold text-gray-700">
              {percentage}%
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              href="/flashcards"
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium"
            >
              Về Flashcards
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Làm lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentCard = currentQuestion.card;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
          <div className="text-sm font-medium text-gray-600">
            Câu {currentIndex + 1}/{questions.length} • Level {level}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <div className="flex gap-1">
            {questions.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-full ${
                  idx < currentIndex ? (answers[idx] ? 'bg-green-500' : 'bg-red-500') :
                  idx === currentIndex ? 'bg-blue-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="text-6xl font-bold text-gray-900 mb-4">
              {currentCard.character}
            </div>
            <div className="text-sm text-gray-500">💡 Level {currentCard.level}</div>
          </div>

          {!showResult ? (
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedAnswer(option)}
                  className={`w-full px-6 py-4 text-left rounded-xl border-2 transition ${
                    selectedAnswer === option
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === option
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === option && (
                        <div className="w-3 h-3 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-lg">{option}</span>
                  </div>
                </button>
              ))}
              <button
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg mt-4"
              >
                Kiểm tra
              </button>
            </div>
          ) : (
            <div>
              <div className={`p-6 rounded-xl mb-4 ${
                answers[answers.length - 1] ? 'bg-green-50 border-2 border-green-500' : 'bg-red-50 border-2 border-red-500'
              }`}>
                <div className="flex items-center gap-3 mb-3">
                  {answers[answers.length - 1] ? (
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-600" />
                  )}
                  <span className={`text-xl font-bold ${
                    answers[answers.length - 1] ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {answers[answers.length - 1] ? 'Chính xác!' : 'Chưa đúng'}
                  </span>
                </div>
                <div className="text-gray-700">
                  <div className="font-semibold mb-1">Đáp án đúng:</div>
                  <div className="text-lg">{currentQuestion.correctAnswer}</div>
                  {!answers[answers.length - 1] && (
                    <div className="mt-2 text-sm text-gray-600">
                      Bạn đã chọn: {selectedAnswer}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={handleNext}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg"
              >
                {currentIndex < questions.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả'}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-gray-600">
          Điểm hiện tại: {score}/{currentIndex + (showResult ? 1 : 0)}
        </div>
      </main>
    </div>
  );
}
