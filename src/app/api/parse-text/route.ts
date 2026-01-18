import { NextRequest, NextResponse } from 'next/server';
import Kuroshiro from 'kuroshiro';
import KuromojiAnalyzer from 'kuroshiro-analyzer-kuromoji';
import clientPromise from '@/lib/mongodb';

// Initialize Kuroshiro (singleton)
let kuroshiroInstance: Kuroshiro | null = null;

async function getKuroshiro() {
  if (!kuroshiroInstance) {
    kuroshiroInstance = new Kuroshiro();
    await kuroshiroInstance.init(new KuromojiAnalyzer());
  }
  return kuroshiroInstance;
}

// Common particles and words fallback
function getCommonWordMeaning(surface: string, baseForm: string, reading: string) {
  const commonWords: Record<string, { meanings: string[], pos: string[] }> = {
    'を': { meanings: ['trợ từ đánh dấu tân ngữ (object marker)'], pos: ['particle'] },
    'は': { meanings: ['trợ từ đánh dấu chủ đề (topic marker)'], pos: ['particle'] },
    'が': { meanings: ['trợ từ đánh dấu chủ ngữ (subject marker)'], pos: ['particle'] },
    'に': { meanings: ['trợ từ chỉ địa điểm, thời gian, hướng (location, time, direction)'], pos: ['particle'] },
    'で': { meanings: ['trợ từ chỉ địa điểm hành động, phương tiện (location of action, means)'], pos: ['particle'] },
    'と': { meanings: ['trợ từ "và", "với" (and, with)'], pos: ['particle'] },
    'の': { meanings: ['trợ từ sở hữu (possessive particle)'], pos: ['particle'] },
    'も': { meanings: ['trợ từ "cũng" (also, too)'], pos: ['particle'] },
    'や': { meanings: ['trợ từ liệt kê "và" (and, etc.)'], pos: ['particle'] },
    'か': { meanings: ['trợ từ nghi vấn (question particle)'], pos: ['particle'] },
    'ね': { meanings: ['trợ từ xác nhận (confirmation particle)'], pos: ['particle'] },
    'よ': { meanings: ['trợ từ nhấn mạnh (emphasis particle)'], pos: ['particle'] },
    'から': { meanings: ['từ, bởi vì (from, because)'], pos: ['particle'] },
    'まで': { meanings: ['đến, cho đến (until, to)'], pos: ['particle'] },
    'です': { meanings: ['là, thì (copula, polite)'], pos: ['auxiliary'] },
    'ます': { meanings: ['trợ động từ lịch sự (polite auxiliary verb)'], pos: ['auxiliary'] },
    'だ': { meanings: ['là, thì (copula, plain)'], pos: ['auxiliary'] },
    'た': { meanings: ['trợ từ quá khứ (past tense)'], pos: ['auxiliary'] },
    'て': { meanings: ['dạng te (te-form)'], pos: ['particle'] },
    'ている': { meanings: ['đang (progressive)'], pos: ['auxiliary'] },
    'ました': { meanings: ['đã (past tense, polite)'], pos: ['auxiliary'] },
    'でした': { meanings: ['đã là (past copula, polite)'], pos: ['auxiliary'] },
    'ない': { meanings: ['không (negative)'], pos: ['auxiliary'] },
    'ません': { meanings: ['không (negative, polite)'], pos: ['auxiliary'] },
    'する': { meanings: ['làm (to do)'], pos: ['verb'] },
    'いる': { meanings: ['có, ở (to exist - animate)'], pos: ['verb'] },
    'ある': { meanings: ['có, ở (to exist - inanimate)'], pos: ['verb'] },
    'なる': { meanings: ['trở thành (to become)'], pos: ['verb'] },
    'こと': { meanings: ['việc, điều (thing, matter)'], pos: ['noun'] },
    'もの': { meanings: ['vật, đồ (thing, object)'], pos: ['noun'] },
    '人': { meanings: ['người (person)'], pos: ['noun'] },
    '私': { meanings: ['tôi (I, me)'], pos: ['pronoun'] },
    'あなた': { meanings: ['bạn (you)'], pos: ['pronoun'] },
    '彼': { meanings: ['anh ấy, bạn trai (he, boyfriend)'], pos: ['pronoun'] },
    '彼女': { meanings: ['cô ấy, bạn gái (she, girlfriend)'], pos: ['pronoun'] },
    '彼ら': { meanings: ['họ (they - male/mixed)'], pos: ['pronoun'] },
    '彼女ら': { meanings: ['họ (they - female)'], pos: ['pronoun'] },
    '僕': { meanings: ['tôi (I - male, casual)'], pos: ['pronoun'] },
    '俺': { meanings: ['tao (I - male, rough)'], pos: ['pronoun'] },
    'わたし': { meanings: ['tôi (I, me)'], pos: ['pronoun'] },
    'ぼく': { meanings: ['tôi (I - male, casual)'], pos: ['pronoun'] },
    'おれ': { meanings: ['tao (I - male, rough)'], pos: ['pronoun'] },
    'かのじょ': { meanings: ['cô ấy, bạn gái (she, girlfriend)'], pos: ['pronoun'] },
    'かれ': { meanings: ['anh ấy, bạn trai (he, boyfriend)'], pos: ['pronoun'] },
    'これ': { meanings: ['cái này (this)'], pos: ['pronoun'] },
    'それ': { meanings: ['cái đó (that)'], pos: ['pronoun'] },
    'あれ': { meanings: ['cái kia (that over there)'], pos: ['pronoun'] },
    'ここ': { meanings: ['đây (here)'], pos: ['noun'] },
    'そこ': { meanings: ['đó (there)'], pos: ['noun'] },
    'あそこ': { meanings: ['kia (over there)'], pos: ['noun'] },
    'いつ': { meanings: ['khi nào (when)'], pos: ['noun'] },
    'どこ': { meanings: ['đâu (where)'], pos: ['noun'] },
    'だれ': { meanings: ['ai (who)'], pos: ['pronoun'] },
    '何': { meanings: ['gì, cái gì (what)'], pos: ['pronoun'] },
    'なに': { meanings: ['gì, cái gì (what)'], pos: ['pronoun'] },
    'どう': { meanings: ['như thế nào (how)'], pos: ['adverb'] },
    'なぜ': { meanings: ['tại sao (why)'], pos: ['adverb'] },
    'とても': { meanings: ['rất (very)'], pos: ['adverb'] },
    'もう': { meanings: ['đã, rồi (already)'], pos: ['adverb'] },
    'まだ': { meanings: ['vẫn, chưa (still, not yet)'], pos: ['adverb'] },
    // Common nouns
    '雨': { meanings: ['mưa (rain)'], pos: ['noun'] },
    '明日': { meanings: ['ngày mai (tomorrow)'], pos: ['noun'] },
    '今日': { meanings: ['hôm nay (today)'], pos: ['noun'] },
    '昨日': { meanings: ['hôm qua (yesterday)'], pos: ['noun'] },
    '朝': { meanings: ['buổi sáng (morning)'], pos: ['noun'] },
    '昼': { meanings: ['buổi trưa (noon, daytime)'], pos: ['noun'] },
    '夜': { meanings: ['buổi tối, đêm (night, evening)'], pos: ['noun'] },
    '時間': { meanings: ['thời gian (time)'], pos: ['noun'] },
    '日': { meanings: ['ngày, mặt trời (day, sun)'], pos: ['noun'] },
    '月': { meanings: ['tháng, mặt trăng (month, moon)'], pos: ['noun'] },
    '年': { meanings: ['năm (year)'], pos: ['noun'] },
    '水': { meanings: ['nước (water)'], pos: ['noun'] },
    '火': { meanings: ['lửa (fire)'], pos: ['noun'] },
    '木': { meanings: ['cây (tree, wood)'], pos: ['noun'] },
    '金': { meanings: ['vàng, tiền (gold, money)'], pos: ['noun'] },
    '土': { meanings: ['đất (earth, soil)'], pos: ['noun'] },
    '本': { meanings: ['sách (book)'], pos: ['noun'] },
    '学校': { meanings: ['trường học (school)'], pos: ['noun'] },
    '先生': { meanings: ['giáo viên (teacher)'], pos: ['noun'] },
    '学生': { meanings: ['học sinh, sinh viên (student)'], pos: ['noun'] },
    '友達': { meanings: ['bạn bè (friend)'], pos: ['noun'] },
    '家': { meanings: ['nhà (house, home)'], pos: ['noun'] },
    '部屋': { meanings: ['phòng (room)'], pos: ['noun'] },
    '車': { meanings: ['xe hơi (car)'], pos: ['noun'] },
    '電車': { meanings: ['tàu điện (train)'], pos: ['noun'] },
    '駅': { meanings: ['ga, nhà ga (station)'], pos: ['noun'] },
    '店': { meanings: ['cửa hàng (shop, store)'], pos: ['noun'] },
    '食べ物': { meanings: ['đồ ăn (food)'], pos: ['noun'] },
    '飲み物': { meanings: ['đồ uống (drink, beverage)'], pos: ['noun'] },
    'お金': { meanings: ['tiền (money)'], pos: ['noun'] },
    '時': { meanings: ['giờ, lúc (time, hour)'], pos: ['noun'] },
    '分': { meanings: ['phút (minute)'], pos: ['noun'] },
    '秒': { meanings: ['giây (second)'], pos: ['noun'] },
    '週': { meanings: ['tuần (week)'], pos: ['noun'] },
    '国': { meanings: ['nước, quốc gia (country)'], pos: ['noun'] },
    '町': { meanings: ['thị trấn (town)'], pos: ['noun'] },
    '市': { meanings: ['thành phố (city)'], pos: ['noun'] },
    '山': { meanings: ['núi (mountain)'], pos: ['noun'] },
    '川': { meanings: ['sông (river)'], pos: ['noun'] },
    '海': { meanings: ['biển (sea, ocean)'], pos: ['noun'] },
    '空': { meanings: ['bầu trời (sky)'], pos: ['noun'] },
    '風': { meanings: ['gió (wind)'], pos: ['noun'] },
    '雪': { meanings: ['tuyết (snow)'], pos: ['noun'] },
    '花': { meanings: ['hoa (flower)'], pos: ['noun'] },
    '木': { meanings: ['cây (tree)'], pos: ['noun'] },
    '犬': { meanings: ['chó (dog)'], pos: ['noun'] },
    '猫': { meanings: ['mèo (cat)'], pos: ['noun'] },
    '鳥': { meanings: ['chim (bird)'], pos: ['noun'] },
    '魚': { meanings: ['cá (fish)'], pos: ['noun'] },
    '肉': { meanings: ['thịt (meat)'], pos: ['noun'] },
    '野菜': { meanings: ['rau (vegetable)'], pos: ['noun'] },
    'ご飯': { meanings: ['cơm, bữa ăn (rice, meal)'], pos: ['noun'] },
    'パン': { meanings: ['bánh mì (bread)'], pos: ['noun'] },
    '牛乳': { meanings: ['sữa (milk)'], pos: ['noun'] },
    'お茶': { meanings: ['trà (tea)'], pos: ['noun'] },
    'コーヒー': { meanings: ['cà phê (coffee)'], pos: ['noun'] },
    // Common verbs
    '見る': { meanings: ['nhìn, xem (to see, to watch)'], pos: ['verb'] },
    '見て': { meanings: ['nhìn, xem (te-form of 見る)'], pos: ['verb'] },
    '見ている': { meanings: ['đang nhìn, đang xem (to be watching)'], pos: ['verb'] },
    '見ています': { meanings: ['đang nhìn, đang xem (to be watching - polite)'], pos: ['verb'] },
    '聞く': { meanings: ['nghe (to listen, to hear)'], pos: ['verb'] },
    '話す': { meanings: ['nói (to speak, to talk)'], pos: ['verb'] },
    '読む': { meanings: ['đọc (to read)'], pos: ['verb'] },
    '書く': { meanings: ['viết (to write)'], pos: ['verb'] },
    '食べる': { meanings: ['ăn (to eat)'], pos: ['verb'] },
    '飲む': { meanings: ['uống (to drink)'], pos: ['verb'] },
    '行く': { meanings: ['đi (to go)'], pos: ['verb'] },
    '来る': { meanings: ['đến (to come)'], pos: ['verb'] },
    '帰る': { meanings: ['về (to return, to go home)'], pos: ['verb'] },
    '買う': { meanings: ['mua (to buy)'], pos: ['verb'] },
    '売る': { meanings: ['bán (to sell)'], pos: ['verb'] },
    '作る': { meanings: ['làm, tạo (to make)'], pos: ['verb'] },
    '使う': { meanings: ['sử dụng (to use)'], pos: ['verb'] },
    '勉強': { meanings: ['học tập (study)'], pos: ['noun'] },
    '勉強する': { meanings: ['học (to study)'], pos: ['verb'] },
    '働く': { meanings: ['làm việc (to work)'], pos: ['verb'] },
    '休む': { meanings: ['nghỉ ngơi (to rest)'], pos: ['verb'] },
    '寝る': { meanings: ['ngủ (to sleep)'], pos: ['verb'] },
    '起きる': { meanings: ['thức dậy (to wake up, to get up)'], pos: ['verb'] },
    '立つ': { meanings: ['đứng (to stand)'], pos: ['verb'] },
    '座る': { meanings: ['ngồi (to sit)'], pos: ['verb'] },
    '歩く': { meanings: ['đi bộ (to walk)'], pos: ['verb'] },
    '走る': { meanings: ['chạy (to run)'], pos: ['verb'] },
    '泳ぐ': { meanings: ['bơi (to swim)'], pos: ['verb'] },
    '降る': { meanings: ['rơi, mưa (to fall, to rain)'], pos: ['verb'] },
    // Common adjectives
    '良い': { meanings: ['tốt (good)'], pos: ['adjective'] },
    'いい': { meanings: ['tốt (good)'], pos: ['adjective'] },
    '悪い': { meanings: ['xấu, tồi (bad)'], pos: ['adjective'] },
    '大きい': { meanings: ['to, lớn (big, large)'], pos: ['adjective'] },
    '小さい': { meanings: ['nhỏ (small, little)'], pos: ['adjective'] },
    '高い': { meanings: ['cao, đắt (high, tall, expensive)'], pos: ['adjective'] },
    '安い': { meanings: ['rẻ (cheap, inexpensive)'], pos: ['adjective'] },
    '新しい': { meanings: ['mới (new)'], pos: ['adjective'] },
    '古い': { meanings: ['cũ (old)'], pos: ['adjective'] },
    '暑い': { meanings: ['nóng (hot - weather)'], pos: ['adjective'] },
    '寒い': { meanings: ['lạnh (cold - weather)'], pos: ['adjective'] },
    '熱い': { meanings: ['nóng (hot - temperature)'], pos: ['adjective'] },
    '冷たい': { meanings: ['lạnh (cold - temperature)'], pos: ['adjective'] },
    '美味しい': { meanings: ['ngon (delicious)'], pos: ['adjective'] },
    '美しい': { meanings: ['đẹp (beautiful)'], pos: ['adjective'] },
    '楽しい': { meanings: ['vui (fun, enjoyable)'], pos: ['adjective'] },
    '嬉しい': { meanings: ['vui mừng (happy, glad)'], pos: ['adjective'] },
    '悲しい': { meanings: ['buồn (sad)'], pos: ['adjective'] },
    '難しい': { meanings: ['khó (difficult)'], pos: ['adjective'] },
    '易しい': { meanings: ['dễ (easy)'], pos: ['adjective'] },
    '忙しい': { meanings: ['bận (busy)'], pos: ['adjective'] },
  };

  const word = surface.toLowerCase();
  const base = baseForm.toLowerCase();
  
  if (commonWords[word]) {
    return {
      word: surface,
      reading: reading,
      meanings: commonWords[word].meanings,
      pos: commonWords[word].pos,
    };
  }
  
  if (commonWords[base]) {
    return {
      word: surface,
      reading: reading,
      meanings: commonWords[base].meanings,
      pos: commonWords[base].pos,
    };
  }
  
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Initialize Kuroshiro
    const kuroshiro = await getKuroshiro();

    // Tokenize and get furigana
    const tokens = await kuroshiro._analyzer.parse(text);

    // Get dictionary data from MongoDB
    const client = await clientPromise;
    const dictionaryDb = client.db('dictionary_db');
    const jmdict = dictionaryDb.collection('jmdict');

    // Process each token
    const processedTokens = await Promise.all(
      tokens.map(async (token: any) => {
        const surface = token.surface_form;
        const reading = token.reading || token.pronunciation || '';
        const baseForm = token.basic_form || surface;

        // Look up in dictionary
        let meaning = null;
        try {
          const dictEntry = await jmdict.findOne({
            $or: [
              { 'kanji.text': surface },
              { 'kanji.text': baseForm },
              { 'kana.text': reading },
            ],
          });

          if (dictEntry) {
            meaning = {
              word: surface,
              reading: reading,
              meanings: dictEntry.sense
                ?.slice(0, 3)
                .map((s: any) => s.gloss?.map((g: any) => g.text).join(', '))
                .filter(Boolean) || [],
              pos: dictEntry.sense?.[0]?.pos || [],
            };
          } else {
            // Fallback to common particles and words
            meaning = getCommonWordMeaning(surface, baseForm, reading);
          }
        } catch (error) {
          console.error('Dictionary lookup error:', error);
          // Try fallback on error
          meaning = getCommonWordMeaning(surface, baseForm, reading);
        }

        return {
          surface,
          reading,
          baseForm,
          pos: token.pos,
          meaning,
        };
      })
    );

    // Generate furigana HTML
    const furiganaHtml = processedTokens
      .map((token) => {
        if (token.reading && token.reading !== token.surface) {
          return `<ruby>${token.surface}<rt>${token.reading}</rt></ruby>`;
        }
        return token.surface;
      })
      .join('');

    return NextResponse.json({
      tokens: processedTokens,
      furiganaHtml,
      originalText: text,
    });
  } catch (error: any) {
    console.error('Parse text error:', error);
    return NextResponse.json(
      { error: error.message || 'Error parsing text' },
      { status: 500 }
    );
  }
}
