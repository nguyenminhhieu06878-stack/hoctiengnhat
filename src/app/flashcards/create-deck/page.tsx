'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, Search, X } from 'lucide-react';

interface SearchItem {
  type: 'vocabulary' | 'kanji' | 'grammar';
  character?: string;
  reading?: string;
  onyomi?: string;
  kunyomi?: string;
  meaning?: string;
  title?: string;
  titleWithFurigana?: string;
  slug?: string;
  patterns?: string[];
  level?: number;
}

interface Card {
  front: string;
  back: string;
  hint?: string;
  sourceType?: string;
  sourceData?: any;
}

export default function CreateDeckPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cards, setCards] = useState<Card[]>([]);
  const [saving, setSaving] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'vocabulary' | 'kanji' | 'grammar'>('vocabulary');
  const [selectedLevel, setSelectedLevel] = useState<number | 'all'>('all');
  const [searchResults, setSearchResults] = useState<SearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [browseItems, setBrowseItems] = useState<SearchItem[]>([]);
  const [loadingBrowse, setLoadingBrowse] = useState(true);

  const loadBrowseItems = async () => {
    setLoadingBrowse(true);
    try {
      let items: SearchItem[] = [];
      
      if (searchType === 'vocabulary' || searchType === 'all') {
        const url = selectedLevel === 'all' 
          ? '/api/seed-vocabulary?limit=100'
          : `/api/seed-vocabulary?level=${selectedLevel}&limit=100`;
        const response = await fetch(url);
        const data = await response.json();
        items = [...items, ...(data.vocabulary || []).map((v: any) => ({
          type: 'vocabulary' as const,
          character: v.character,
          reading: v.reading,
          meaning: v.meaning,
          level: v.level,
        }))];
      }
      
      if (searchType === 'kanji' || searchType === 'all') {
        const url = selectedLevel === 'all'
          ? '/api/seed-kanji?limit=100'
          : `/api/seed-kanji?level=${selectedLevel}&limit=100`;
        const response = await fetch(url);
        const data = await response.json();
        items = [...items, ...(data.kanji || []).map((k: any) => ({
          type: 'kanji' as const,
          character: k.character,
          onyomi: k.onyomi,
          kunyomi: k.kunyomi,
          meaning: k.meaning,
          level: k.level,
        }))];
      }
      
      if (searchType === 'grammar' || searchType === 'all') {
        const slice = selectedLevel === 'all' ? 1 : Math.min(Number(selectedLevel), 38);
        const response = await fetch(`/api/seed-grammar?slice=${slice}&limit=50`);
        const data = await response.json();
        items = [...items, ...(data.grammar || []).map((g: any) => ({
          type: 'grammar' as const,
          slug: g.slug,
          title: g.title,
          titleWithFurigana: g.titleWithFurigana,
          patterns: g.patterns,
        }))];
      }
      
      setBrowseItems(items);
    } catch (error) {
      console.error('Error loading browse items:', error);
    } finally {
      setLoadingBrowse(false);
    }
  };

  // Load initial browse items
  useEffect(() => {
    loadBrowseItems();
  }, [searchType, selectedLevel]);

  const handleSearch = async () => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    
    setSearching(true);
    try {
      const response = await fetch(`/api/search-items?q=${encodeURIComponent(searchQuery)}&type=${searchType}&limit=50`);
      const data = await response.json();
      setSearchResults(data.items || []);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  // Reload browse items when type changes
  const handleTypeChange = (newType: typeof searchType) => {
    setSearchType(newType);
    setSearchQuery('');
    setSearchResults([]);
  };

  const displayItems = searchQuery.length >= 2 ? searchResults : browseItems;

  const addItemToCards = (item: SearchItem) => {
    let newCard: Card;

    if (item.type === 'vocabulary') {
      newCard = {
        front: item.character || '',
        back: `${item.reading}\n${item.meaning}`,
        hint: `Level ${item.level}`,
        sourceType: 'vocabulary',
        sourceData: item,
      };
    } else if (item.type === 'kanji') {
      newCard = {
        front: item.character || '',
        back: item.meaning || '',
        hint: `音: ${item.onyomi} | 訓: ${item.kunyomi}`,
        sourceType: 'kanji',
        sourceData: item,
      };
    } else {
      newCard = {
        front: item.title || '',
        back: item.titleWithFurigana || '',
        hint: item.patterns?.[0] || '',
        sourceType: 'grammar',
        sourceData: item,
      };
    }

    setCards([...cards, newCard]);
  };

  const removeCard = (index: number) => {
    setCards(cards.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('Vui lòng nhập tên deck');
      return;
    }

    if (cards.length === 0) {
      alert('Vui lòng thêm ít nhất 1 thẻ');
      return;
    }

    setSaving(true);
    try {
      await fetch('/api/custom-decks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          name,
          description,
          type: 'mixed',
          cards,
        }),
      });
      
      router.push('/flashcards');
    } catch (error) {
      console.error('Error creating deck:', error);
      alert('Có lỗi xảy ra');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/flashcards" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-8">Tạo Deck Mới</h1>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Deck Info & Cards */}
          <div className="space-y-6">
            {/* Deck Info */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <h2 className="text-xl font-bold mb-4">Thông Tin Deck</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Tên Deck *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="VD: Từ vựng về ẩm thực"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Mô tả</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Mô tả ngắn về deck này"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Cards List */}
            <div className="bg-white rounded-xl shadow-sm p-6 border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Thẻ đã thêm ({cards.length})</h2>
              </div>

              {cards.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Chưa có thẻ nào. Tìm kiếm và thêm từ bên phải →</p>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {cards.map((card, index) => (
                    <div key={index} className="border rounded-lg p-3 flex items-start justify-between hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{card.front}</div>
                        <div className="text-sm text-gray-600 mt-1">{card.back}</div>
                        {card.hint && (
                          <div className="text-xs text-gray-500 mt-1">💡 {card.hint}</div>
                        )}
                      </div>
                      <button
                        onClick={() => removeCard(index)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded transition ml-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={saving || cards.length === 0}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              {saving ? 'Đang lưu...' : `Tạo Deck (${cards.length} thẻ)`}
            </button>
          </div>

          {/* Right: Search */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border sticky top-4">
              <h2 className="text-xl font-bold mb-4">Tìm kiếm & Thêm thẻ</h2>

              {/* Search Box */}
              <div className="space-y-3 mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Tìm từ vựng, kanji, grammar..."
                  />
                  <button
                    onClick={handleSearch}
                    disabled={searching || searchQuery.length < 2}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={searchType}
                    onChange={(e) => handleTypeChange(e.target.value as any)}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="vocabulary">Vocabulary</option>
                    <option value="kanji">Kanji</option>
                    <option value="grammar">Grammar</option>
                  </select>

                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">Tất cả levels</option>
                    {searchType === 'grammar' ? (
                      // Grammar slices 1-38
                      Array.from({ length: 38 }, (_, i) => i + 1).map(slice => (
                        <option key={slice} value={slice}>Slice {slice}</option>
                      ))
                    ) : (
                      // Vocabulary/Kanji levels 1-60
                      Array.from({ length: 60 }, (_, i) => i + 1).map(level => (
                        <option key={level} value={level}>Level {level}</option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Browse/Search Results */}
              <div>
                <div className="text-sm text-gray-600 mb-2">
                  {searchQuery.length >= 2 
                    ? `Kết quả tìm kiếm (${displayItems.length})`
                    : `Duyệt ${searchType} (${displayItems.length})`
                  }
                </div>
                <div className="max-h-[600px] overflow-y-auto">
                  {loadingBrowse || searching ? (
                    <div className="text-center py-8 text-gray-600">Đang tải...</div>
                  ) : displayItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      {searchQuery.length >= 2 ? 'Không tìm thấy kết quả' : 'Không có dữ liệu'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {displayItems.map((item, index) => (
                        <div
                          key={index}
                          className="border rounded-lg p-3 hover:bg-blue-50 cursor-pointer transition"
                          onClick={() => addItemToCards(item)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-lg">
                                  {item.character || item.title}
                                </span>
                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  item.type === 'vocabulary' ? 'bg-orange-100 text-orange-700' :
                                  item.type === 'kanji' ? 'bg-blue-100 text-blue-700' :
                                  'bg-green-100 text-green-700'
                                }`}>
                                  {item.type}
                                </span>
                                {item.level && (
                                  <span className="text-xs text-gray-500">Lv.{item.level}</span>
                                )}
                              </div>
                              <div className="text-sm text-gray-600">
                                {item.reading || item.titleWithFurigana}
                              </div>
                              <div className="text-sm text-gray-700 mt-1">
                                {item.meaning}
                              </div>
                            </div>
                            <button className="p-1 text-blue-600 hover:bg-blue-100 rounded">
                              <Plus className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
