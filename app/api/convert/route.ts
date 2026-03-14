import { NextResponse } from 'next/server';
import { create } from 'youtube-dl-exec';
import { spawn } from 'child_process';
import { Readable } from 'stream';
import path from 'path';

// ชี้เป้าไปที่ไฟล์ yt-dlp.exe
const ytDlpPath = path.join(process.cwd(), 'bin', 'yt-dlp.exe');
const youtubedl = create(ytDlpPath);

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');
    const format = searchParams.get('format');

    if (!url) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    try {
        const info = await youtubedl(url, {
            dumpSingleJson: true,
            noWarnings: true,
        });
        const title = info.title.replace(/[^\w\sก-๙]/gi, '');

        const flags = [
            url,
            '-o', '-',
            '--quiet',
            '--no-warnings',
        ];

        if (format === 'mp4') {
            flags.push('-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best');
        } else if (format === 'mp3') {
            flags.push('-f', 'bestaudio', '--extract-audio', '--audio-format', 'mp3');
        } else {
            return NextResponse.json({ error: 'Invalid format' }, { status: 400 });
        }

        // สังเกตตรงนี้: เราเปลี่ยนให้ spawn เรียกใช้ ytDlpPath โดยตรง
        const ytDlpProcess = spawn(ytDlpPath, flags);

        const stream = new Readable().wrap(ytDlpProcess.stdout);

        const contentType = format === 'mp4' ? 'video/mp4' : 'audio/mpeg';
        const extension = format === 'mp4' ? 'mp4' : 'mp3';

        // @ts-ignore
        return new Response(stream, {
            headers: {
                'Content-Disposition': `attachment; filename="${encodeURIComponent(title)}.${extension}"`,
                'Content-Type': contentType,
            },
        });

    } catch (error: any) {
        console.error("yt-dlp Convert Error:", error.message || error);
        return NextResponse.json(
            { error: 'Conversion failed', details: error.message },
            { status: 500 }
        );
    }
}