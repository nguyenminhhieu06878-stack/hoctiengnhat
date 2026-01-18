'use client';

import Link from 'next/link';

const radicals = [
  {no: 1, symbol: '一', strokeCount: 1, meaning: 'one', readings: 'いち (ichi)', frequency: 42, examples: '七三丈不丘世'},
  {no: 2, symbol: '丨', strokeCount: 1, meaning: 'line, stick', readings: 'ぼう (bō)', frequency: 21, examples: '中'},
  {no: 3, symbol: '丶', strokeCount: 1, meaning: 'dot', readings: 'てん (ten)', frequency: 10, examples: '丸主'},
  {no: 4, symbol: '丿', strokeCount: 1, meaning: 'bend', readings: 'の (no)', frequency: 33, examples: '久之乎'},
  {no: 5, symbol: '乙', strokeCount: 1, meaning: 'second', readings: 'おつ (otsu)', frequency: 42, examples: '九也'},
  {no: 9, symbol: '人', strokeCount: 2, meaning: 'human', readings: 'ひと (hito)', frequency: 794, examples: '仁休位今'},
  {no: 18, symbol: '刀', strokeCount: 2, meaning: 'sword', readings: 'かたな (katana)', frequency: 377, examples: '分切初利'},
  {no: 19, symbol: '力', strokeCount: 2, meaning: 'power', readings: 'ちから (chikara)', frequency: 163, examples: '加助勉'},
  {no: 30, symbol: '口', strokeCount: 3, meaning: 'mouth', readings: 'くち (kuchi)', frequency: 1146, examples: '古可名君'},
  {no: 32, symbol: '土', strokeCount: 3, meaning: 'earth', readings: 'つち (tsuchi)', frequency: 580, examples: '在地型城'},
  {no: 37, symbol: '大', strokeCount: 3, meaning: 'big', readings: 'だい (dai)', frequency: 132, examples: '天奈奧'},
  {no: 38, symbol: '女', strokeCount: 3, meaning: 'woman', readings: 'おんな (onna)', frequency: 681, examples: '好妻姉始'},
  {no: 39, symbol: '子', strokeCount: 3, meaning: 'child', readings: 'こ (ko)', frequency: 83, examples: '孔字學'},
  {no: 40, symbol: '宀', strokeCount: 3, meaning: 'roof', readings: 'うかんむり (ukanmuri)', frequency: 246, examples: '守家寒實'},
  {no: 46, symbol: '山', strokeCount: 3, meaning: 'mountain', readings: 'やま (yama)', frequency: 636, examples: '岡岩島'},
  {no: 61, symbol: '心', strokeCount: 4, meaning: 'heart', readings: 'こころ (kokoro)', frequency: 1115, examples: '忙性悪情'},
  {no: 64, symbol: '手', strokeCount: 4, meaning: 'hand', readings: 'て (te)', frequency: 1203, examples: '才挙拜拳'},
  {no: 72, symbol: '日', strokeCount: 4, meaning: 'sun, day', readings: 'にち (nichi)', frequency: 453, examples: '白百明的'},
  {no: 74, symbol: '月', strokeCount: 4, meaning: 'moon, month', readings: 'つき (tsuki)', frequency: 69, examples: '有服青朝'},
  {no: 75, symbol: '木', strokeCount: 4, meaning: 'tree', readings: 'き (ki)', frequency: 1369, examples: '板相根森'},
  {no: 85, symbol: '水', strokeCount: 4, meaning: 'water', readings: 'みず (mizu)', frequency: 1595, examples: '永泳決治'},
  {no: 86, symbol: '火', strokeCount: 4, meaning: 'fire', readings: 'ひ (hi)', frequency: 639, examples: '灯烈焦然'},
  {no: 93, symbol: '牛', strokeCount: 4, meaning: 'cow', readings: 'うし (ushi)', frequency: 233, examples: '告牧物特'},
  {no: 94, symbol: '犬', strokeCount: 4, meaning: 'dog', readings: 'いぬ (inu)', frequency: 444, examples: '犯狂狙狗'},
  {no: 96, symbol: '王', strokeCount: 4, meaning: 'king, jade', readings: 'おう (ō)', frequency: 473, examples: '玉主皇理'},
  {no: 102, symbol: '田', strokeCount: 5, meaning: 'field', readings: 'た (ta)', frequency: 192, examples: '町思留略'},
  {no: 109, symbol: '目', strokeCount: 5, meaning: 'eye', readings: 'め (me)', frequency: 647, examples: '見具省眠'},
  {no: 112, symbol: '石', strokeCount: 5, meaning: 'stone', readings: 'いし (ishi)', frequency: 499, examples: '岩砂破碑'},
  {no: 113, symbol: '示', strokeCount: 5, meaning: 'altar', readings: 'しめす (shimesu)', frequency: 213, examples: '祭禁礼社'},
  {no: 115, symbol: '禾', strokeCount: 5, meaning: 'grain', readings: 'のぎ (nogi)', frequency: 431, examples: '私季和科'},
  {no: 117, symbol: '立', strokeCount: 5, meaning: 'stand', readings: 'たつ (tatsu)', frequency: 101, examples: '音産意新'},
  {no: 118, symbol: '竹', strokeCount: 6, meaning: 'bamboo', readings: 'たけ (take)', frequency: 953, examples: '笑第等簡'},
  {no: 120, symbol: '糸', strokeCount: 6, meaning: 'thread', readings: 'いと (ito)', frequency: 823, examples: '級紙素細'},
  {no: 128, symbol: '耳', strokeCount: 6, meaning: 'ear', readings: 'みみ (mimi)', frequency: 172, examples: '取聞職'},
  {no: 130, symbol: '肉', strokeCount: 6, meaning: 'meat', readings: 'にく (niku)', frequency: 674, examples: '肖股胃'},
  {no: 140, symbol: '艹', strokeCount: 3, meaning: 'grass', readings: 'くさ (kusa)', frequency: 1902, examples: '花英苦草'},
  {no: 142, symbol: '虫', strokeCount: 6, meaning: 'insect', readings: 'むし (mushi)', frequency: 1067, examples: '強触蟻蟹'},
  {no: 145, symbol: '衣', strokeCount: 6, meaning: 'clothes', readings: 'ころも (koromo)', frequency: 607, examples: '装裁被複'},
  {no: 149, symbol: '言', strokeCount: 7, meaning: 'speech', readings: 'げん (gen)', frequency: 861, examples: '詔評試詧'},
  {no: 154, symbol: '貝', strokeCount: 7, meaning: 'shell', readings: 'かい (kai)', frequency: 277, examples: '財賊賜貧'},
  {no: 157, symbol: '足', strokeCount: 7, meaning: 'foot', readings: 'あし (ashi)', frequency: 580, examples: '跑跨跟路'},
  {no: 159, symbol: '車', strokeCount: 7, meaning: 'car', readings: 'くるま (kuruma)', frequency: 361, examples: '軌軟較軍'},
  {no: 162, symbol: '辶', strokeCount: 3, meaning: 'walk', readings: 'しんにょう (shinnyō)', frequency: 381, examples: '巡迎通追'},
  {no: 163, symbol: '邑', strokeCount: 3, meaning: 'town', readings: 'むら (mura)', frequency: 350, examples: '那邦郎部'},
  {no: 167, symbol: '金', strokeCount: 8, meaning: 'metal, gold', readings: 'かね (kane)', frequency: 806, examples: '銀銅釘銳'},
  {no: 169, symbol: '門', strokeCount: 8, meaning: 'gate', readings: 'もん (mon)', frequency: 246, examples: '間閑関闘'},
  {no: 170, symbol: '阜', strokeCount: 3, meaning: 'mound', readings: 'こざとへん (kozatohen)', frequency: 348, examples: '阪防阻陆'},
  {no: 172, symbol: '隹', strokeCount: 8, meaning: 'old bird', readings: 'ふるとり (furutori)', frequency: 233, examples: '雀集雁难'},
  {no: 173, symbol: '雨', strokeCount: 8, meaning: 'rain', readings: 'あめ (ame)', frequency: 298, examples: '雪霜雲霧'},
  {no: 184, symbol: '食', strokeCount: 9, meaning: 'eat, food', readings: 'しょく (shoku)', frequency: 403, examples: '飯飲餓餘'},
];

interface RadicalCardProps {
  radical: typeof radicals[0];
}

function RadicalCard({ radical }: RadicalCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-gray-600">No. {radical.no}</span>
        <span className="text-xs text-gray-500">{radical.strokeCount} strokes</span>
      </div>
      
      <div className="flex flex-col items-center mb-3">
        <div className="text-5xl mb-2">{radical.symbol}</div>
        <div className="text-lg font-semibold text-gray-800 mb-1">{radical.meaning}</div>
        <div className="text-sm text-gray-600 mb-2">{radical.readings}</div>
      </div>
      
      <div className="text-xs text-gray-700 mb-2">
        <strong>Examples:</strong> {radical.examples}
      </div>
      
      <div className="flex justify-between text-xs text-gray-500">
        <span>Frequency: {radical.frequency}</span>
      </div>
    </div>
  );
}

export default function RadicalsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-4xl font-bold mb-4 text-center bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent">
          Kanji Radicals
        </h1>
        <p className="text-gray-600 text-center mb-8 max-w-3xl mx-auto">
          Học các bộ thủ Kanji (radicals) giúp bạn phân tích và ghi nhớ Kanji dễ dàng hơn. 
          Bộ thủ là các thành phần cơ bản tạo nên chữ Kanji phức tạp.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {radicals.map((radical) => (
            <RadicalCard key={radical.no} radical={radical} />
          ))}
        </div>
      </main>
    </div>
  );
}
