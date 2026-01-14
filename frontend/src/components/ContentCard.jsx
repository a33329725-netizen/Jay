import React from 'react';
import { Play } from 'lucide-react';

const ContentCard = ({ item, onClick }) => {
  const isArtist = item.type === 'artist';

  return (
    <div
      onClick={onClick}
      className="group bg-[#181818] p-4 rounded-md hover:bg-[#282828] transition-all duration-300 cursor-pointer relative"
    >
      {/* Image Container */}
      <div className="relative mb-4">
        <img
          src={item.image}
          alt={item.name}
          className={`w-full aspect-square object-cover shadow-lg ${
            isArtist ? 'rounded-full' : 'rounded-md'
          }`}
        />
        {/* Play Button */}
        <button
          className="absolute bottom-2 right-2 w-12 h-12 bg-[#1db954] rounded-full flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105 hover:bg-[#1ed760]"
          onClick={(e) => {
            e.stopPropagation();
            // Play functionality
          }}
        >
          <Play size={24} className="text-black fill-black ml-1" />
        </button>
      </div>

      {/* Text Content */}
      <div className="min-h-[62px]">
        <h3 className="text-white font-bold text-base truncate mb-1">{item.name}</h3>
        {isArtist ? (
          <p className="text-[#b3b3b3] text-sm">Artist</p>
        ) : item.artist ? (
          <p className="text-[#b3b3b3] text-sm truncate">{item.artist}</p>
        ) : item.description ? (
          <p className="text-[#b3b3b3] text-sm line-clamp-2">{item.description}</p>
        ) : null}
      </div>
    </div>
  );
};

export default ContentCard;