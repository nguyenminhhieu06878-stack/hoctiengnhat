'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Play, BookmarkPlus, Loader2 } from 'lucide-react';

interface Subtitle {
  start: number;
  duration: number;
  text: string;
  translation: string;
}

export default function YouTubePage() {
  const [videoUrl, setVideoUrl] = useState('');
  const [videoId, setVideoId] = useState('');
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordMeaning, setWordMeaning] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/youtube/parse?url=${encodeURIComponent(videoUrl)}&lang=ja`);
      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Lỗi khi phân tích video');
        return;
      }

      if (data.transcript && data.transcript.length > 0) {
        setVideoId(extractVideoId(videoUrl) || '');
        // Process subtitles here
      } else {
        alert('Video không có phụ đề tiếng Nhật');
      }
    } catch (error) {
      console.error('Parse error:', error);
      alert('Lỗi kết nối, vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleWordClick = async (word: string) => {
    setSelectedWord(word);
    
    try {
      const response = await fetch(`/api/dictionary/search?q=${encodeURIComponent(word)}&limit=1`);
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        setWordMeaning(data.results[0]);
      } else {
        setWordMeaning({ error: 'Không tìm thấy từ này' });
      }
    } catch (error) {
      console.error('Dictionary search error:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-primary transition">
            <ArrowLeft className="w-5 h-5" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
          YouTube Immersion
        </h1>
        <p className="text-gray-600 mb-8">Học tiếng Nhật qua video YouTube với phụ đề tương tác</p>

        {/* URL Input */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Nhập URL video YouTube... (vd: https://www.youtube.com/watch?v=...)"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={isLoading || !videoUrl}
              className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Đang tải...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Phân tích
                </>
              )}
            </button>
          </form>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              {videoId ? (
                <div className="aspect-video">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="rounded-lg"
                  ></iframe>
                </div>
              ) : (
                <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Play className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Nhập URL YouTube và nhấn "Phân tích"</p>
                  </div>
                </div>
              )}
            </div>

            {/* Subtitle Section */}
            {subtitles.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-semibold mb-4">Phụ đề tương tác</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {subtitles.map((sub, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm text-gray-500">{formatTime(sub.start)}</span>
                        <button className="text-gray-400 hover:text-red-500 transition">
                          <BookmarkPlus className="w-5 h-5" />
                        </button>
                      </div>
                      <p className="text-lg mb-1 cursor-pointer hover:text-red-600 transition">
                        {sub.text.split('').map((char, idx) => (
                          <span
                            key={idx}
                            onClick={() => handleWordClick(char)}
                            className="hover:bg-yellow-200 rounded px-0.5"
                          >
                            {char}
                          </span>
                        ))}
                      </p>
                      <p className="text-sm text-gray-600">{sub.translation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Word Details Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-4">Chi tiết từ</h3>
              
              {selectedWord ? (
                <div>
                  <div className="text-4xl font-bold text-center mb-4 text-red-600">
                    {selectedWord}
                  </div>
                  
                  {wordMeaning ? (
                    wordMeaning.error ? (
                      <p className="text-gray-500 text-center">{wordMeaning.error}</p>
                    ) : (
                      <div className="space-y-3">
                        {wordMeaning.reading && (
                          <div>
                            <p className="text-sm text-gray-500">Đọc</p>
                            <p className="text-lg text-primary">{wordMeaning.reading.text}</p>
                          </div>
                        )}
                        {wordMeaning.sense && wordMeaning.sense[0] && (
                          <div>
                            <p className="text-sm text-gray-500">Nghĩa</p>
                            <p className="text-gray-800">{wordMeaning.sense[0].gloss?.[0]?.text || 'N/A'}</p>
                          </div>
                        )}
                      </div>
                    )
                  ) : (
                    <div className="flex justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-center">Click vào từ trong phụ đề để xem nghĩa</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
