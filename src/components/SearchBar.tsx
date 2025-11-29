import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useBookmarkStore } from '@/store/bookmark-store';

export const SearchBar: React.FC = () => {
  const { searchFilters, setSearchFilters } = useBookmarkStore();
  const [query, setQuery] = useState(searchFilters.query || '');

  const handleSearch = (value: string) => {
    setQuery(value);
    setSearchFilters({ ...searchFilters, query: value });
  };

  const handleClear = () => {
    setQuery('');
    setSearchFilters({ ...searchFilters, query: '' });
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search bookmarks..."
        className="input pl-10 pr-10"
      />
      {query && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      )}
    </div>
  );
};
