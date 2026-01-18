'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, BookOpen, Plus, Volume2 } from 'lucide-react';

interface Token {
  surface: string;
  reading: string;
  baseForm: string;
  pos: string;
  meaning: {
    word: string;
    reading: string;
    meanings: string[];
    pos: string[];
  } | null;
}

export default function TextParserPage() {
  const [inputText, setInputText] = useState('');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [furiganaHtml, setFuriganaHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);

  const exampleTexts = [
    '私は毎日日本語を勉強しています。',
    '明日は雨が降るでしょう。',
    '彼女は美しい花を見ています。',
    'この本はとても面白いです。',
  ];

  const handleParse = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/parse-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setTokens(data.tokens || []);
      setFuriganaHtml(data.furiganaHtml || '');
    } catch (error: any) {
      console.error('Parse error:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  };

  const addToFlashcards = async (token: Token) => {
    if (!token.meaning) {
      alert('No dictionary entry found for this word');
      return;
    }

    try {
      const response = await fetch('/api/user-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          type: 'vocabulary',
          itemId: `vocab-${Date.now()}`,
          content: {
            front: token.surface,
            reading: token.reading,
            back: token.meaning.meanings.join('; '),
            isCustom: true,
          },
        }),
      });

      if (response.ok) {
        alert('✓ Added to Flashcards!');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to add flashcard');
      }
    } catch (error) {
      console.error('Add flashcard error:', error);
      alert('Failed to add flashcard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Trang chủ
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Text Parser 📖</h1>
          <p className="text-gray-600">
            Phân tích văn bản tiếng Nhật - Hiển thị furigana và nghĩa từng từ
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nhập văn bản tiếng Nhật:
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="例: 私は毎日日本語を勉強しています。"
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
          />

          {/* Example Texts */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-sm text-gray-600">Examples:</span>
            {exampleTexts.map((text, index) => (
              <button
                key={index}
                onClick={() => setInputText(text)}
                className="text-sm px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full transition"
              >
                {text.substring(0, 15)}...
              </button>
            ))}
          </div>

          <button
            onClick={handleParse}
            disabled={loading || !inputText.trim()}
            className="mt-4 w-full py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Parsing...
              </>
            ) : (
              <>
                <BookOpen className="w-5 h-5" />
                Parse Text
              </>
            )}
          </button>
        </div>

        {/* Furigana Display */}
        {furiganaHtml && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">With Furigana:</h2>
            <div
              className="text-2xl leading-relaxed"
              dangerouslySetInnerHTML={{ __html: furiganaHtml }}
              style={{
                fontFamily: 'serif',
              }}
            />
            <button
              onClick={() => playAudio(inputText)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
            >
              <Volume2 className="w-5 h-5" />
              Play Audio
            </button>
          </div>
        )}

        {/* Tokens Display */}
        {tokens.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold mb-4">Word Breakdown:</h2>
            <div className="flex flex-wrap gap-2">
              {tokens.map((token, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedToken(token)}
                  className={`px-4 py-2 rounded-lg border-2 transition ${
                    token.meaning
                      ? 'border-blue-300 bg-blue-50 hover:bg-blue-100'
                      : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="text-lg font-medium">{token.surface}</div>
                  {token.reading && token.reading !== token.surface && (
                    <div className="text-xs text-gray-600">{token.reading}</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Word Details Modal */}
        {selectedToken && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedToken(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold">{selectedToken.surface}</h3>
                <button
                  onClick={() => setSelectedToken(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {selectedToken.reading && (
                <div className="mb-4">
                  <span className="text-lg text-gray-600">
                    {selectedToken.reading}
                  </span>
                  <button
                    onClick={() => playAudio(selectedToken.surface)}
                    className="ml-2 p-1 text-blue-500 hover:bg-blue-50 rounded"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {selectedToken.meaning ? (
                <>
                  <div className="mb-4">
                    <div className="text-sm font-semibold text-gray-700 mb-2">
                      Meanings:
                    </div>
                    <ul className="space-y-1">
                      {selectedToken.meaning.meanings.map((meaning, i) => (
                        <li key={i} className="text-gray-700">
                          • {meaning}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedToken.meaning.pos.length > 0 && (
                    <div className="mb-4">
                      <div className="text-sm font-semibold text-gray-700 mb-2">
                        Part of Speech:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedToken.meaning.pos.map((pos, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                          >
                            {pos}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => addToFlashcards(selectedToken)}
                    className="w-full py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Add to Flashcards
                  </button>
                </>
              ) : (
                <div className="text-gray-500 text-center py-4">
                  No dictionary entry found
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
