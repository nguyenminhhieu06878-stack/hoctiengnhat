'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';
import he from 'he';
import WordDetailsSidebar from '@/components/WordDetailsSidebar';

interface Subtitle {
  offset: number;
  duration: number;
  text: string;
}

export default function YouTubeImmersionPage() {
  const [inputUrl, setInputUrl] = useState('');
  const [finalInputUrl, setFinalInputUrl] = useState('');
  const [videoId, setVideoId] = useState('');
  const [japaneseSubtitles, setJapaneseSubtitles] = useState<Record<number, string>>({});
  const [englishSubtitles, setEnglishSubtitles] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [currentJapaneseSubtitle, setCurrentJapaneseSubtitle] = useState('');
  const [currentEnglishSubtitle, setCurrentEnglishSubtitle] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [currentSecond, setCurrentSecond] = useState(0);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputUrl(e.target.value.trim());
  };

  const handleSubmit = () => {
    if (isYouTubeUrl(inputUrl.trim())) {
      setFinalInputUrl(inputUrl.trim());
    } else {
      alert('Please enter a valid YouTube URL');
    }
  };

  const isYouTubeUrl = (url: string): boolean => {
    return /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/.test(url);
  };

  useEffect(() => {
    if (finalInputUrl) {
      const url = new URL(finalInputUrl);
      const vParam = url.searchParams.get('v');
      if (vParam) setVideoId(vParam);

      setLoading(true);
      fetchSubtitles();
    }
  }, [finalInputUrl]);

  const fetchSubtitles = async () => {
    const [japSubs, engSubs] = await Promise.all([
      getVideoSubtitles(finalInputUrl, 'ja'),
      getVideoSubtitles(finalInputUrl, 'en'),
    ]);

    if (japSubs.length === 0 && engSubs.length === 0) {
      const demoJa = generateDemoSubtitles('ja');
      const demoEn = generateDemoSubtitles('en');
      setSubtitles(demoJa, setJapaneseSubtitles);
      setSubtitles(demoEn, setEnglishSubtitles);
    } else {
      setSubtitles(japSubs, setJapaneseSubtitles);
      setSubtitles(engSubs, setEnglishSubtitles);
    }
    setLoading(false);
  };

  const setSubtitles = (
    subtitles: Subtitle[],
    setState: React.Dispatch<React.SetStateAction<Record<number, string>>>
  ) => {
    if (subtitles.length > 0) {
      const obj: Record<number, string> = {};
      subtitles.forEach((sub) => {
        const endTime = sub.offset + sub.duration;
        for (let i = Math.floor(sub.offset); i < Math.floor(endTime); i++) {
          obj[i] = sub.text;
        }
      });
      setState(obj);
    } else {
      setState({});
    }
  };

  const getVideoSubtitles = async (videoURL: string, lang: string): Promise<Subtitle[]> => {
    const cached = localStorage.getItem(`${videoURL}_${lang}`);
    if (cached) return JSON.parse(cached);

    try {
      const response = await axios.get(`/api/youtube/parse?url=${encodeURIComponent(videoURL)}&lang=${lang}`);
      if (response.data?.transcript) {
        localStorage.setItem(`${videoURL}_${lang}`, JSON.stringify(response.data.transcript));
        return response.data.transcript;
      }
    } catch (error) {
      console.error('Failed to fetch subtitles:', error);
    }
    return [];
  };

  const generateDemoSubtitles = (lang: string): Subtitle[] => {
    const texts = lang === 'ja'
      ? ['こんにちは、みなさん', '今日は日本語の勉強をします', 'よろしくお願いします', '私は学生です', '日本語が好きです', 'これは本です', 'あれは車です', '今日はいい天気ですね', 'ありがとうございます', 'さようなら']
      : ['Hello everyone', 'Today we will study Japanese', 'Nice to meet you', 'I am a student', 'I like Japanese', 'This is a book', 'That is a car', 'Nice weather today', 'Thank you very much', 'Goodbye'];

    return texts.map((text, i) => ({ offset: i * 5, duration: 5, text }));
  };

  useEffect(() => {
    if (videoId && Object.keys(japaneseSubtitles).length > 0) {
      const interval = setInterval(() => {
        setCurrentSecond((prev) => (prev + 1 > 50 ? 0 : prev + 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [videoId, japaneseSubtitles]);

  useEffect(() => {
    if (currentSecond >= 0) {
      setCurrentJapaneseSubtitle(he.decode(japaneseSubtitles[currentSecond] || ''));
      setCurrentEnglishSubtitle(he.decode(englishSubtitles[currentSecond] || ''));
    }
  }, [currentSecond, japaneseSubtitles, englishSubtitles]);

  const handleWordClick = (word: string) => {
    setSelectedWord(word);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-slate-800 transition">
            <ArrowLeft className="w-5 h-5" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h1 className="text-4xl font-bold mb-2 text-slate-800">
              YouTube Immersion
            </h1>
            <p className="text-gray-600 mb-6">Học tiếng Nhật qua video YouTube với phụ đề tương tác</p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-900 mb-2">📺 Demo Mode</h3>
              <p className="text-sm text-blue-800">
                Nhiều video không cho phép lấy subtitle qua API. App sẽ tự động dùng demo data để bạn thấy UI hoạt động.
              </p>
            </div>

            <div className="flex gap-4 mb-8">
              <div className="flex-1 flex items-center border border-gray-300 rounded bg-white">
                <span className="px-3 py-2 bg-gray-200 border-r">URL</span>
                <input
                  type="text"
                  value={inputUrl}
                  onChange={handleInputChange}
                  placeholder="YouTube video URL"
                  className="flex-1 px-3 py-2 focus:outline-none"
                />
              </div>
              <button onClick={handleSubmit} className="px-6 py-2 bg-slate-700 text-white rounded hover:bg-slate-800">
                Go
              </button>
            </div>

            {videoId && (
              <>
                <div className="mb-6">
                  <iframe
                    width="100%"
                    height="400"
                    src={`https://www.youtube.com/embed/${videoId}`}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="rounded-lg"
                  />
                </div>

                <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
                  <div className="flex border-b mb-4">
                    {['Japanese', 'English', 'Japanese+English'].map((tab, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveTab(i)}
                        className={`px-4 py-2 font-medium ${activeTab === i ? 'border-b-2 border-slate-700 text-slate-800' : 'text-gray-600'}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="min-h-[200px]">
                    {activeTab === 0 && (
                      <div className="text-4xl text-center bg-gray-100 p-4 rounded min-h-[160px]">
                        {currentJapaneseSubtitle.split('').map((char, i) => (
                          <span
                            key={i}
                            onClick={() => handleWordClick(char)}
                            className="hover:bg-yellow-200 cursor-pointer rounded px-1"
                          >
                            {char}
                          </span>
                        )) || '\u00A0'}
                      </div>
                    )}
                    {activeTab === 1 && (
                      <div className="text-2xl text-center bg-gray-100 p-4 rounded min-h-[100px]">
                        {currentEnglishSubtitle || '\u00A0'}
                      </div>
                    )}
                    {activeTab === 2 && (
                      <>
                        <div className="text-4xl text-center bg-gray-100 p-4 rounded min-h-[160px] mb-4">
                          {currentJapaneseSubtitle.split('').map((char, i) => (
                            <span
                              key={i}
                              onClick={() => handleWordClick(char)}
                              className="hover:bg-yellow-200 cursor-pointer rounded px-1"
                            >
                              {char}
                            </span>
                          )) || '\u00A0'}
                        </div>
                        <div className="text-2xl text-center bg-gray-100 p-4 rounded min-h-[100px]">
                          {currentEnglishSubtitle || '\u00A0'}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}

            {loading && <div className="text-center text-gray-600">Loading...</div>}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white rounded-xl shadow-lg border h-[calc(100vh-120px)] overflow-hidden">
              <WordDetailsSidebar word={selectedWord} onClose={() => setSelectedWord(null)} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
