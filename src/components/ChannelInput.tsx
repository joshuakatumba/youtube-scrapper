"use strict";
import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface ChannelInputProps {
    onSearch: (url: string, limit: number) => void;
    isLoading: boolean;
}

export default function ChannelInput({ onSearch, isLoading }: ChannelInputProps) {
    const [url, setUrl] = useState('');
    const [limit, setLimit] = useState(10);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url.trim()) {
            onSearch(url.trim(), limit);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto mb-8">
            <div className="flex gap-4">
                <div className="relative flex-grow">
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Enter YouTube Channel URL (e.g. @Channel)"
                        className="w-full px-4 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        disabled={isLoading}
                    />
                </div>
                <div className="w-24 flex-shrink-0">
                    <input
                        type="number"
                        min="1"
                        max="500"
                        value={limit}
                        onChange={(e) => setLimit(Number(e.target.value))}
                        className="w-full px-3 py-3 text-gray-900 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-center"
                        title="Max Videos"
                        disabled={isLoading}
                    />
                </div>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-48 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center font-semibold"
                >
                    {isLoading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    ) : (
                        <>
                            <span className="mr-2">Download</span>
                            <Search size={20} />
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
