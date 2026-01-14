import React from 'react';
import { ChevronLeft, ChevronRight, Bell, User, ExternalLink } from 'lucide-react';

const Navbar = ({ scrolled }) => {
  return (
    <div
      className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 transition-colors duration-300 ${
        scrolled ? 'bg-[#121212]' : 'bg-transparent'
      }`}
    >
      {/* Navigation Arrows */}
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-black/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          <ChevronLeft size={22} />
        </button>
        <button className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center text-white hover:bg-black/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-2">
        <button className="px-4 py-2 bg-white text-black rounded-full text-sm font-bold hover:scale-105 transition-transform flex items-center gap-1">
          <ExternalLink size={16} />
          Explore Premium
        </button>
        <button className="px-4 py-2 bg-black/70 text-white rounded-full text-sm font-bold hover:bg-black/90 transition-colors">
          Install App
        </button>
        <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
          <Bell size={20} />
        </button>
        <button className="w-8 h-8 bg-[#282828] rounded-full flex items-center justify-center text-white hover:bg-[#3e3e3e] transition-colors">
          <User size={18} />
        </button>
      </div>
    </div>
  );
};

export default Navbar;