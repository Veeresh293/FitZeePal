import React, { useState } from 'react';
import { SearchIcon } from './icons';

interface ManualSearchProps {
    onSearch: (query: string) => void;
}

const ManualSearch: React.FC<ManualSearchProps> = ({ onSearch }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch(query);
    };

    return (
        <div className="mt-6 bg-white p-4 rounded-xl shadow-md">
            <h2 className="text-lg font-bold text-gray-700 mb-3 text-center">Or Search Manually</h2>
            <form onSubmit={handleSubmit} className="flex items-center space-x-2">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., 'A bowl of oatmeal with berries'"
                    className="flex-grow block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-full shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                />
                <button
                    type="submit"
                    className="p-3 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    aria-label="Search for food"
                    disabled={!query.trim()}
                >
                    <SearchIcon className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};

export default ManualSearch;