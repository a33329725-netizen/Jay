import React, { useState, useRef, useEffect } from 'react';
import Navbar from './Navbar';
import ContentCard from './ContentCard';
import QuickPlayCard from './QuickPlayCard';
import { playlists, recentlyPlayed, artists, albums } from '../data/mockData';

const HomePage = () => {
  const [scrolled, setScrolled] = useState(false);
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

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto bg-gradient-to-b from-[#1e3a5f] to-[#121212] rounded-lg m-2 mr-0"
    >
      <Navbar scrolled={scrolled} />

      <div className="px-6 pb-8">
        {/* Greeting */}
        <h1 className="text-3xl font-bold text-white mb-6">{getGreeting()}</h1>

        {/* Quick Play Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          {recentlyPlayed.slice(0, 8).map((item) => (
            <QuickPlayCard key={item.id} item={item} />
          ))}
        </div>

        {/* Made For You Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">Made For You</h2>
            <button className="text-[#b3b3b3] text-sm font-bold hover:underline">Show all</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {playlists.slice(0, 6).map((playlist) => (
              <ContentCard key={playlist.id} item={playlist} />
            ))}
          </div>
        </section>

        {/* Popular Artists Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">Popular Artists</h2>
            <button className="text-[#b3b3b3] text-sm font-bold hover:underline">Show all</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {artists.slice(0, 6).map((artist) => (
              <ContentCard key={artist.id} item={artist} />
            ))}
          </div>
        </section>

        {/* Recently Played Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">Recently Played</h2>
            <button className="text-[#b3b3b3] text-sm font-bold hover:underline">Show all</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {recentlyPlayed.map((item) => (
              <ContentCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* New Releases Section */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">New Releases</h2>
            <button className="text-[#b3b3b3] text-sm font-bold hover:underline">Show all</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {albums.slice(0, 6).map((album) => (
              <ContentCard key={album.id} item={album} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;