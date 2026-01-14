import React, { useState, useRef, useEffect } from 'react';
import { Search, Grid3X3, List, Plus, Heart, Play, Clock } from 'lucide-react';
import Navbar from './Navbar';
import { playlists, artists, albums, tracks } from '../data/mockData';

const LibraryPage = () => {
  const [scrolled, setScrolled] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrolled(container.scrollTop > 20);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'playlists', label: 'Playlists' },
    { id: 'artists', label: 'Artists' },
    { id: 'albums', label: 'Albums' }
  ];

  const getFilteredItems = () => {
    switch (activeFilter) {
      case 'playlists':
        return playlists;
      case 'artists':
        return artists;
      case 'albums':
        return albums;
      default:
        return [...playlists, ...artists, ...albums];
    }
  };

  const items = getFilteredItems();

  if (selectedPlaylist) {
    return (
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto bg-gradient-to-b from-[#535353] to-[#121212] rounded-lg m-2 mr-0"
      >
        <Navbar scrolled={scrolled} />

        <div className="px-6 pb-8">
          {/* Playlist Header */}
          <div className="flex items-end gap-6 mb-6">
            <img
              src={selectedPlaylist.image}
              alt={selectedPlaylist.name}
              className="w-56 h-56 object-cover shadow-2xl rounded"
            />
            <div>
              <p className="text-white text-sm font-medium mb-2">Playlist</p>
              <h1 className="text-white text-6xl font-bold mb-6">{selectedPlaylist.name}</h1>
              <p className="text-[#b3b3b3] text-sm mb-2">{selectedPlaylist.description || 'Your favorite tracks'}</p>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white font-bold">Spotify</span>
                <span className="text-[#b3b3b3]">• {tracks.length} songs</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-6 mb-6">
            <button className="w-14 h-14 bg-[#1db954] rounded-full flex items-center justify-center hover:scale-105 hover:bg-[#1ed760] transition-all shadow-lg">
              <Play size={28} className="text-black fill-black ml-1" />
            </button>
            <button className="text-[#b3b3b3] hover:text-white transition-colors hover:scale-105">
              <Heart size={32} />
            </button>
          </div>

          {/* Track List Header */}
          <div className="grid grid-cols-[16px_4fr_3fr_2fr_minmax(80px,1fr)] gap-4 px-4 py-2 border-b border-[#282828] text-[#b3b3b3] text-sm mb-2">
            <span>#</span>
            <span>Title</span>
            <span>Album</span>
            <span>Date added</span>
            <span className="flex justify-end"><Clock size={16} /></span>
          </div>

          {/* Tracks */}
          <div className="flex flex-col">
            {tracks.map((track, index) => (
              <div
                key={track.id}
                className="grid grid-cols-[16px_4fr_3fr_2fr_minmax(80px,1fr)] gap-4 px-4 py-2 rounded-md hover:bg-[#ffffff1a] group cursor-pointer items-center"
              >
                <span className="text-[#b3b3b3] group-hover:hidden">{index + 1}</span>
                <Play size={14} className="hidden group-hover:block text-white fill-white" />
                <div className="flex items-center gap-3 min-w-0">
                  <img src={track.image} alt={track.name} className="w-10 h-10 rounded flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate hover:underline cursor-pointer">{track.name}</p>
                    <p className="text-[#b3b3b3] text-sm truncate hover:underline cursor-pointer hover:text-white">{track.artist}</p>
                  </div>
                </div>
                <span className="text-[#b3b3b3] text-sm truncate hover:underline cursor-pointer hover:text-white">{track.album}</span>
                <span className="text-[#b3b3b3] text-sm">5 days ago</span>
                <span className="text-[#b3b3b3] text-sm text-right">{track.duration}</span>
              </div>
            ))}
          </div>

          {/* Back Button */}
          <button
            onClick={() => setSelectedPlaylist(null)}
            className="mt-6 px-6 py-2 bg-[#1db954] text-black font-bold rounded-full hover:scale-105 transition-transform"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto bg-[#121212] rounded-lg m-2 mr-0"
    >
      <Navbar scrolled={scrolled} />

      <div className="px-6 pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Your Library</h1>
          <div className="flex items-center gap-4">
            <button className="p-2 text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a] rounded-full transition-colors">
              <Search size={20} />
            </button>
            <button className="p-2 text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a] rounded-full transition-colors">
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  activeFilter === filter.id
                    ? 'bg-white text-black'
                    : 'bg-[#232323] text-white hover:bg-[#2a2a2a]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
              }`}
            >
              <List size={20} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
              }`}
            >
              <Grid3X3 size={20} />
            </button>
          </div>
        </div>

        {/* Liked Songs Card */}
        <div
          onClick={() => setSelectedPlaylist({ name: 'Liked Songs', description: 'Your favorite tracks', image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop', isLiked: true })}
          className="mb-6 group bg-gradient-to-r from-[#450af5] to-[#8e8ee5] p-4 rounded-lg flex items-center gap-4 cursor-pointer hover:from-[#5b1fff] hover:to-[#a0a0f0] transition-all"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-[#450af5] to-[#c4efd9] rounded flex items-center justify-center">
            <Heart size={20} className="text-white fill-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-bold">Liked Songs</h3>
            <p className="text-white/70 text-sm">325 songs</p>
          </div>
          <button className="w-12 h-12 bg-[#1db954] rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 shadow-xl transition-all hover:scale-105">
            <Play size={24} className="text-black fill-black ml-1" />
          </button>
        </div>

        {/* Content Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => item.type !== 'artist' && setSelectedPlaylist(item)}
                className="group bg-[#181818] p-4 rounded-md hover:bg-[#282828] transition-all duration-300 cursor-pointer relative"
              >
                <div className="relative mb-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`w-full aspect-square object-cover shadow-lg ${
                      item.type === 'artist' ? 'rounded-full' : 'rounded-md'
                    }`}
                  />
                  <button className="absolute bottom-2 right-2 w-12 h-12 bg-[#1db954] rounded-full flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105 hover:bg-[#1ed760]">
                    <Play size={24} className="text-black fill-black ml-1" />
                  </button>
                </div>
                <h3 className="text-white font-bold text-base truncate mb-1">{item.name}</h3>
                <p className="text-[#b3b3b3] text-sm truncate">
                  {item.type === 'artist' ? 'Artist' : item.artist || item.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => item.type !== 'artist' && setSelectedPlaylist(item)}
                className="flex items-center gap-4 p-2 rounded-md hover:bg-[#1a1a1a] transition-colors cursor-pointer group"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className={`w-12 h-12 object-cover ${
                    item.type === 'artist' ? 'rounded-full' : 'rounded'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">{item.name}</h3>
                  <p className="text-[#b3b3b3] text-sm truncate">
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)} {item.artist && `• ${item.artist}`}
                  </p>
                </div>
                <button className="w-10 h-10 bg-[#1db954] rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play size={18} className="text-black fill-black ml-0.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryPage;