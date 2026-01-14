import React from 'react';
import { Play, Heart } from 'lucide-react';

const QuickPlayCard = ({ item }) => {
  const isLiked = item.isLiked;

  return (
    <div className="group flex items-center bg-[#ffffff12] hover:bg-[#ffffff26] rounded overflow-hidden transition-colors cursor-pointer">
      {/* Image */}
      <div className="w-12 h-12 flex-shrink-0">
        {isLiked ? (
          <div className="w-full h-full bg-gradient-to-br from-[#450af5] to-[#c4efd9] flex items-center justify-center">
            <Heart size={16} className="text-white fill-white" />
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Title */}
      <div className="flex-1 px-4 min-w-0">
        <span className="text-white font-bold text-sm truncate block">{item.name}</span>
      </div>

      {/* Play Button */}
      <button
        className="w-8 h-8 bg-[#1db954] rounded-full flex items-center justify-center mr-4 opacity-0 group-hover:opacity-100 shadow-lg transition-opacity hover:scale-105 hover:bg-[#1ed760]"
        onClick={(e) => e.stopPropagation()}
      >
        <Play size={16} className="text-black fill-black ml-0.5" />
      </button>
    </div>
  );
};

export default QuickPlayCard;