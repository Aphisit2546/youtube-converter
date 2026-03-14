'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import { Loader2, Download, Search } from 'lucide-react';

export default function YoutubeDownloader() {
    const [url, setUrl] = useState('');
    const [format, setFormat] = useState('mp4');
    const [loadingInfo, setLoadingInfo] = useState(false);
    const [isConverting, setIsConverting] = useState(false);
    const [error, setError] = useState('');
    const [videoInfo, setVideoInfo] = useState<{ title: string; thumbnail: string } | null>(null);

    const validateUrl = (url: string) => {
        const pattern = /^(https?\:\/\/)?(www\.youtube\.com|youtu\.?be)\/.+$/;
        return pattern.test(url);
    };

    const handleFetchInfo = async () => {
        if (!validateUrl(url)) {
            setError('กรุณาใส่ YouTube URL ให้ถูกต้อง');
            return;
        }
        setError('');
        setLoadingInfo(true);
        try {
            const res = await fetch(`/api/info?url=${encodeURIComponent(url)}`);
            const data = await res.json();
            if (res.ok) {
                setVideoInfo(data);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
        } finally {
            setLoadingInfo(false);
        }
    };

    const handleConvert = (e: FormEvent) => {
        e.preventDefault();
        if (!validateUrl(url)) {
            setError('กรุณาใส่ YouTube URL ให้ถูกต้อง');
            return;
        }

        setIsConverting(true);

        // ใช้วิธีเปลี่ยน href เพื่อให้ Browser จัดการการ Download Stream
        const downloadUrl = `/api/convert?url=${encodeURIComponent(url)}&format=${format}`;
        window.location.href = downloadUrl;

        // ตั้งหน่วงเวลาปลอมๆ ให้ปุ่มกลับมาเป็นปกติ
        setTimeout(() => setIsConverting(false), 3000);
    };

    return (
        <div className="w-full max-w-xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white">
                YouTube Converter
            </h2>

            <div className="space-y-4">
                {/* Input URL */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        YouTube Link
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-900 dark:border-gray-600 dark:text-white"
                        />
                        <button
                            onClick={handleFetchInfo}
                            disabled={loadingInfo || !url}
                            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-lg transition disabled:opacity-50"
                        >
                            {loadingInfo ? <Loader2 className="animate-spin w-5 h-5" /> : <Search className="w-5 h-5" />}
                        </button>
                    </div>
                    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                </div>

                {/* Video Info Card */}
                {videoInfo && (
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg flex gap-4 items-center">
                        <div className="relative w-32 h-20 rounded-md overflow-hidden flex-shrink-0">
                            <Image
                                src={videoInfo.thumbnail}
                                alt="thumbnail"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <p className="font-semibold text-gray-800 dark:text-white line-clamp-2">
                            {videoInfo.title}
                        </p>
                    </div>
                )}

                {/* Select Format & Convert */}
                <div className="flex gap-4 items-end mt-6">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Format
                        </label>
                        <select
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-900 dark:border-gray-600 dark:text-white"
                        >
                            <option value="mp4">MP4 (Video)</option>
                            <option value="mp3">MP3 (Audio)</option>
                        </select>
                    </div>

                    <button
                        onClick={handleConvert}
                        disabled={!videoInfo || isConverting}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition disabled:bg-blue-400"
                    >
                        {isConverting ? (
                            <>
                                <Loader2 className="animate-spin w-5 h-5" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <Download className="w-5 h-5" />
                                Convert & Download
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}