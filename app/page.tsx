import YoutubeDownloader from '@/components/YoutubeDownloader';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <YoutubeDownloader />
    </main>
  );
}