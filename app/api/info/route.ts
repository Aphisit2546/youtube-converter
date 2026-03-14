import { NextResponse } from 'next/server';
import { create } from 'youtube-dl-exec';
import path from 'path';

// ชี้เป้าไปที่ไฟล์ yt-dlp.exe ที่เราโหลดมาใส่ไว้ในโฟลเดอร์ bin
const ytDlpPath = path.join(process.cwd(), 'bin', 'yt-dlp.exe');
const youtubedl = create(ytDlpPath);

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    try {
        const info = await youtubedl(url, {
            dumpSingleJson: true,
            noWarnings: true,
            noCheckCertificates: true,
            preferFreeFormats: true,
            youtubeSkipDashManifest: true,
        });

        return NextResponse.json({
            title: info.title,
            thumbnail: info.thumbnail
        });
    } catch (error: any) {
        console.error("yt-dlp Info Error:", error.message || error);
        return NextResponse.json(
            { error: 'Failed to fetch video info', details: error.message },
            { status: 500 }
        );
    }
}