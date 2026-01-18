import { NextRequest, NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const url = searchParams.get('url');
    const lang = searchParams.get('lang') || 'ja';

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    console.log(`Fetching transcript for: ${url}, lang: ${lang}`);

    try {
      const transcript = await YoutubeTranscript.fetchTranscript(url, {
        lang: lang,
      });

      console.log(`Transcript fetched: ${transcript.length} items`);
      return NextResponse.json({ transcript });
    } catch (transcriptError: any) {
      console.error('YoutubeTranscript error:', transcriptError.message);
      
      // Return empty transcript instead of error for better UX
      return NextResponse.json({ 
        transcript: [],
        warning: `Không tìm thấy phụ đề ${lang}. Video có thể không có phụ đề này.`
      });
    }
  } catch (error: any) {
    console.error('Transcript fetch error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transcript' },
      { status: 500 }
    );
  }
}
