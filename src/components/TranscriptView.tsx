"use strict";
import React from 'react';
import { Download } from 'lucide-react';
import { YouTubeVideo } from '../types';

interface TranscriptViewProps {
    transcripts: Record<string, string>;
    videos: YouTubeVideo[];
    onBack: () => void;
}

export default function TranscriptView({ transcripts, videos, onBack }: TranscriptViewProps) {
    const handleDownloadCSV = () => {
        // Generate CSV content
        const headers = ['Video ID', 'Title', 'Channel', 'Published At', 'Transcript'];
        const rows = Object.entries(transcripts).map(([videoId, text]) => {
            const video = videos.find(v => v.id === videoId);
            if (!video) return [];

            // Escape CSV fields
            const escape = (field: string) => `"${field.replace(/"/g, '""')}"`;

            return [
                escape(videoId),
                escape(video.title),
                escape(video.channelTitle),
                escape(video.publishedAt),
                escape(text) // Transcript text might be long
            ];
        }).filter(row => row.length > 0);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        // Trigger download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `youtube_transcripts_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const transcriptCount = Object.keys(transcripts).length;

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <button
                    onClick={onBack}
                    className="text-gray-600 hover:text-black font-medium transition-colors"
                >
                    &larr; Back to Videos
                </button>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600 font-medium">Loaded {transcriptCount} Transcripts</span>
                    <button
                        onClick={handleDownloadCSV}
                        className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition-colors"
                    >
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {Object.entries(transcripts).map(([videoId, text]) => {
                    const video = videos.find(v => v.id === videoId);
                    if (!video) return null;

                    return (
                        <div key={videoId} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="bg-gray-50 border-b border-gray-100 p-4">
                                <h3 className="font-semibold text-gray-900">{video.title}</h3>
                                <p className="text-sm text-gray-500">ID: {videoId} • {new Date(video.publishedAt).toLocaleDateString()}</p>
                            </div>
                            <div className="p-4 max-h-60 overflow-y-auto bg-slate-50">
                                <p className="text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
                                    {text}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
