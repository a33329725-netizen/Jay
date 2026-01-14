import React, { useState, useRef, useEffect } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import Navbar from './Navbar';
import ContentCard from './ContentCard';
import { categories, playlists, artists, albums } from '../data/mockData';

const SearchPage = () => {
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrolled(container.scrollTop > 20);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const allItems = [...playlists, ...artists, ...albums];
  const filteredItems = searchQuery
    ? allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.artist && item.artist.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto bg-[#121212] rounded-lg m-2 mr-0"
    >
      <Navbar scrolled={scrolled} />

      <div className="px-6 pb-8">
        {/* Search Input */}
        <div className="mb-6">
          <div
            className={`relative max-w-[364px] transition-all ${
              isSearchFocused ? 'ring-2 ring-white' : ''
            } rounded-full`}
          >
            <SearchIcon
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#b3b3b3]"
            />
            <input
              ref={inputRef}
              type="text"
              placeholder="What do you want to play?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              className="w-full bg-[#242424] text-white text-sm py-3 pl-12 pr-10 rounded-full placeholder:text-[#b3b3b3] outline-none hover:bg-[#2a2a2a] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b3b3b3] hover:text-white"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Search Results or Browse Categories */}
        {searchQuery ? (
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Search Results</h2>
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {filteredItems.map((item) => (
                  <ContentCard key={`${item.type}-${item.id}`} item={item} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-white text-xl font-bold mb-2">
                  No results found for "{searchQuery}"
                </p>
                <p className="text-[#b3b3b3]">
                  Please make sure your words are spelled correctly, or use fewer or different keywords.
                </p>
              </div>
            )}
          </section>
        ) : (
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Browse all</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="relative aspect-square rounded-lg overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform"
                  style={{ backgroundColor: category.color }}
                >
                  <h3 className="absolute top-4 left-4 text-white text-xl font-bold z-10">
                    {category.name}
                  </h3>
                  <img
                    src={category.image}
                    alt={category.name}
                    className="absolute bottom-0 right-0 w-24 h-24 object-cover rotate-[25deg] translate-x-4 translate-y-2 shadow-lg rounded"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default SearchPage;