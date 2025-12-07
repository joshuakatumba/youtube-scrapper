"use client";

import React, { useState } from 'react';
import ChannelInput from '@/components/ChannelInput';
import TranscriptView from '@/components/TranscriptView';
import { YouTubeService } from '@/services/youtube';
import { YouTubeVideo, YouTubeChannel } from '@/types';

const youtubeService = new YouTubeService();

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchProgress, setFetchProgress] = useState<string>('');

  const [channel, setChannel] = useState<YouTubeChannel | null>(null);
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [transcripts, setTranscripts] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  // Helper to trigger CSV download
  const triggerCSVDownload = (videos: YouTubeVideo[], transcripts: Record<string, string>, channelTitle: string) => {
    const headers = ['Video ID', 'Title', 'Channel', 'Published At', 'Transcript'];
    const rows = Object.entries(transcripts).map(([videoId, text]) => {
      const video = videos.find(v => v.id === videoId);
      if (!video) return [];

      const escape = (field: string) => `"${field.replace(/"/g, '""')}"`;
      return [
        escape(videoId),
        escape(video.title),
        escape(video.channelTitle),
        escape(video.publishedAt),
        escape(text)
      ];
    }).filter(row => row.length > 0);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${channelTitle.replace(/\s+/g, '_')}_transcripts.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleProcess = async (url: string, limit: number) => {
    setLoading(true);
    setError(null);
    setShowResults(false);
    setFetchProgress('Resolving channel...');
    setTranscripts({});
    setVideos([]);

    try {
      // 1. Resolve Channel
      const resolvedChannel = await youtubeService.resolveChannel(url);
      if (!resolvedChannel) {
        throw new Error('Could not resolve channel. Check the URL or API Limit.');
      }
      setChannel(resolvedChannel);

      // 2. Fetch Videos
      setFetchProgress(`Fetching last ${limit} videos...`);
      const fetchedVideos = await youtubeService.getChannelVideos(resolvedChannel.uploadsPlaylistId, limit);
      setVideos(fetchedVideos);

      if (fetchedVideos.length === 0) {
        throw new Error('No videos found for this channel.');
      }

      // 3. Fetch Transcripts for ALL videos
      const newTranscripts: Record<string, string> = {};
      let completed = 0;
      setFetchProgress(`Getting transcripts (0/${fetchedVideos.length})...`);

      for (const video of fetchedVideos) {
        try {
          const text = await youtubeService.getVideoTranscript(video.id);
          newTranscripts[video.id] = text;
        } catch (err) {
          newTranscripts[video.id] = "[Failed to fetch transcript]";
        }
        completed++;
        setFetchProgress(`Getting transcripts (${completed}/${fetchedVideos.length})...`);
      }

      setTranscripts(newTranscripts);
      setShowResults(true);

      // 4. Auto Download CSV
      triggerCSVDownload(fetchedVideos, newTranscripts, resolvedChannel.title);

    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
      setFetchProgress('');
    }
  };

  const handleBack = () => {
    setShowResults(false);
    setChannel(null);
    setVideos([]);
    setTranscripts({});
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-blue-900 tracking-tight">
            YouTube Transcript Scraper
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Official API • Clean & Simple • One-Click CSV
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 max-w-2xl mx-auto">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Always show input unless we are viewing detailed results? 
            Or keep it at top? The user wants a form. Let's keep form at top always. */}
        <ChannelInput onSearch={handleProcess} isLoading={loading} />

        {loading && (
          <div className="text-center p-8 bg-white rounded-lg shadow-sm border border-gray-100 max-w-xl mx-auto">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-lg font-medium text-gray-700">{fetchProgress}</p>
          </div>
        )}

        {showResults && !loading && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-8 text-center">
              <p className="text-green-800 font-medium">
                Success! Scraped {Object.keys(transcripts).length} videos.
              </p>
              <p className="text-green-700 text-sm mt-1">
                CSV Download should have started automatically.
              </p>
            </div>

            <TranscriptView
              transcripts={transcripts}
              videos={videos}
              onBack={handleBack}
            />
          </div>
        )}

      </div>
    </main>
  );
}
