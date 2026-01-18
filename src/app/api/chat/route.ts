import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import clientPromise from '@/lib/mongodb';
import { checkLimit, resetDailyLimits, UserSubscription } from '@/lib/subscription';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { message, type, userStats } = await request.json();
    const userId = request.headers.get('x-user-id') || 'demo-user';

    // Check subscription limits
    const client = await clientPromise;
    const db = client.db('japanese_learning');
    
    let subscriptionDoc = await db.collection('subscriptions').findOne({ userId });
    
    let subscription: UserSubscription;
    
    if (!subscriptionDoc) {
      // Create default free subscription
      subscription = {
        tier: 'free',
        aiMessagesToday: 0,
        flashcardsToday: 0,
        youtubeVideosToday: 0,
        lastResetDate: new Date().toISOString().split('T')[0],
      };
      await db.collection('subscriptions').insertOne({
        userId,
        ...subscription,
      });
    } else {
      subscription = {
        tier: subscriptionDoc.tier as 'free' | 'premium',
        aiMessagesToday: subscriptionDoc.aiMessagesToday || 0,
        flashcardsToday: subscriptionDoc.flashcardsToday || 0,
        youtubeVideosToday: subscriptionDoc.youtubeVideosToday || 0,
        lastResetDate: subscriptionDoc.lastResetDate || new Date().toISOString().split('T')[0],
      };
    }

    // Reset daily limits if needed
    const updatedSubscription = resetDailyLimits(subscription);
    
    // Check AI message limit
    const limitCheck = checkLimit(updatedSubscription, 'aiMessagesPerDay');
    
    if (!limitCheck.allowed) {
      return NextResponse.json(
        {
          error: 'limit_reached',
          message: `Bạn đã hết lượt chat miễn phí hôm nay (${limitCheck.limit} tin nhắn/ngày). Nâng cấp lên Premium để chat không giới hạn!`,
          remaining: 0,
          limit: limitCheck.limit,
        },
        { status: 429 }
      );
    }

    let systemPrompt = '';
    
    switch (type) {
      case 'progress-tracker':
        systemPrompt = `You are an AI learning coach specializing in Japanese language education.
You have access to the user's learning statistics:
${userStats ? `
- Total Words Learned: ${userStats.totalWords}
- Total Kanji Mastered: ${userStats.totalKanji}
- Grammar Points Learned: ${userStats.totalGrammar}
- Study Streak: ${userStats.studyStreak} days
- Last Study Date: ${userStats.lastStudyDate}
` : 'No stats available yet'}

Your role is to:
1. Analyze their learning progress and provide insights
2. Identify strengths and areas for improvement
3. Suggest personalized study plans
4. Set realistic goals based on their current level
5. Motivate and encourage them
6. Compare their progress with JLPT requirements when asked
7. Recommend specific resources or study methods

Be supportive, specific, and actionable in your recommendations.
Always respond in Vietnamese for better understanding.`;
        break;

      case 'sentence-analysis':
        systemPrompt = `You are a Japanese language expert specializing in sentence analysis. 
When given a Japanese sentence, provide:
1. Word-by-word breakdown with readings (furigana)
2. Grammar structure analysis
3. Particle explanations
4. English translation
5. Key grammar points used

Format your response in a clear, educational way.`;
        break;

      case 'word-relations':
        systemPrompt = `You are a Japanese vocabulary expert specializing in word relationships.
When given a Japanese word, provide:
1. Synonyms (類義語)
2. Antonyms (反対語)
3. Related words (関連語)
4. Common collocations
5. Usage examples

Explain the nuances between similar words.`;
        break;

      case 'grammar-graph':
        systemPrompt = `You are a Japanese grammar expert specializing in grammar patterns.
When given a grammar point, provide:
1. Grammar structure and formation
2. Meaning and usage
3. JLPT level
4. Similar grammar patterns
5. Differences between similar patterns
6. Example sentences with translations

Focus on practical usage and common mistakes.`;
        break;

      default:
        systemPrompt = `You are a helpful Japanese language tutor. 
Help students learn Japanese by:
- Explaining grammar clearly
- Providing example sentences
- Breaking down complex concepts
- Answering questions about vocabulary, kanji, and culture
- Being encouraging and patient

Always provide examples in Japanese with romaji and English translations.`;
    }

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: message,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 2000,
    });

    const response = chatCompletion.choices[0]?.message?.content || 'No response';

    // Increment AI message count
    await db.collection('subscriptions').updateOne(
      { userId },
      { 
        $inc: { aiMessagesToday: 1 },
        $set: { lastResetDate: updatedSubscription.lastResetDate }
      }
    );

    return NextResponse.json({ 
      response,
      remaining: limitCheck.remaining - 1,
      limit: limitCheck.limit,
      tier: updatedSubscription.tier,
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: error.message || 'Error processing chat' },
      { status: 500 }
    );
  }
}
