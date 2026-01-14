import React, { useState } from 'react';
import { Home, Search, Library, Plus, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { userPlaylists } from '../data/mockData';

const Sidebar = ({ currentPage, setCurrentPage, isCollapsed, setIsCollapsed }) => {
  const [playlists] = useState(userPlaylists);

  return (
    <div className={`flex flex-col h-full bg-black transition-all duration-300 ${isCollapsed ? 'w-[72px]' : 'w-[280px]'}`}>
      {/* Main Navigation */}
      <div className="bg-[#121212] rounded-lg m-2 p-2">
        <nav className="flex flex-col gap-1">
          <button
            onClick={() => setCurrentPage('home')}
            className={`flex items-center gap-4 px-3 py-3 rounded-md transition-colors group ${
              currentPage === 'home' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Home size={24} className={currentPage === 'home' ? 'fill-current' : ''} />
            {!isCollapsed && <span className="font-bold">Home</span>}
          </button>
          <button
            onClick={() => setCurrentPage('search')}
            className={`flex items-center gap-4 px-3 py-3 rounded-md transition-colors group ${
              currentPage === 'search' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Search size={24} className={currentPage === 'search' ? 'stroke-[2.5px]' : ''} />
            {!isCollapsed && <span className="font-bold">Search</span>}
          </button>
        </nav>
      </div>

      {/* Library Section */}
      <div className="bg-[#121212] rounded-lg m-2 mt-0 flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 pb-2">
          <button
            onClick={() => setCurrentPage('library')}
            className={`flex items-center gap-3 transition-colors ${
              currentPage === 'library' ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Library size={24} />
            {!isCollapsed && <span className="font-bold">Your Library</span>}
          </button>
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <button className="p-2 text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a] rounded-full transition-colors">
                <Plus size={20} />
              </button>
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="p-2 text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a] rounded-full transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            </div>
          )}
        </div>

        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2 p-2">
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2 text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a] rounded-full transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <>
            {/* Filter Pills */}
            <div className="flex gap-2 px-4 pb-2 overflow-x-auto hide-scrollbar">
              <button className="px-3 py-1.5 bg-[#232323] text-white text-sm rounded-full hover:bg-[#2a2a2a] transition-colors whitespace-nowrap">
                Playlists
              </button>
              <button className="px-3 py-1.5 bg-[#232323] text-white text-sm rounded-full hover:bg-[#2a2a2a] transition-colors whitespace-nowrap">
                Artists
              </button>
              <button className="px-3 py-1.5 bg-[#232323] text-white text-sm rounded-full hover:bg-[#2a2a2a] transition-colors whitespace-nowrap">
                Albums
              </button>
            </div>

            {/* Playlists List */}
            <div className="flex-1 overflow-y-auto px-2 py-2 hide-scrollbar">
              {/* Liked Songs */}
              <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-[#1a1a1a] transition-colors group">
                <div className="w-12 h-12 rounded bg-gradient-to-br from-[#450af5] to-[#c4efd9] flex items-center justify-center flex-shrink-0">
                  <Heart size={16} className="text-white fill-white" />
                </div>
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-white text-sm font-medium truncate w-full text-left">Liked Songs</span>
                  <span className="text-[#b3b3b3] text-xs truncate w-full text-left">Playlist • 325 songs</span>
                </div>
              </button>

              {/* User Playlists */}
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-[#1a1a1a] transition-colors group"
                >
                  <div className="w-12 h-12 rounded bg-[#282828] flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-[#b3b3b3]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M15.25 8a.75.75 0 0 1-.75.75H8.75v5.75a.75.75 0 0 1-1.5 0V8.75H1.5a.75.75 0 0 1 0-1.5h5.75V1.5a.75.75 0 0 1 1.5 0v5.75h5.75a.75.75 0 0 1 .75.75z"></path>
                    </svg>
                  </div>
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-white text-sm font-medium truncate w-full text-left">{playlist.name}</span>
                    <span className="text-[#b3b3b3] text-xs truncate w-full text-left">Playlist • {playlist.tracks} songs</span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Sidebar;