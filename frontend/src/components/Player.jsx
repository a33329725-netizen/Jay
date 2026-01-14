import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Mic2,
  ListMusic,
  Laptop2,
  Maximize2,
  Heart
} from 'lucide-react';
import { Slider } from './ui/slider';
import { currentTrack as initialTrack } from '../data/mockData';

const Player = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTrack.currentTime);
  const [volume, setVolume] = useState(70);
  const [previousVolume, setPreviousVolume] = useState(70);
  const [isLiked, setIsLiked] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0); // 0: off, 1: all, 2: one
  const intervalRef = useRef(null);

  const track = initialTrack;
  const duration = track.duration;

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, duration]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVolumeToggle = () => {
    if (volume > 0) {
      setPreviousVolume(volume);
      setVolume(0);
    } else {
      setVolume(previousVolume);
    }
  };

  const handleRepeatClick = () => {
    setRepeatMode((prev) => (prev + 1) % 3);
  };

  return (
    <div className="h-[90px] bg-black border-t border-[#282828] px-4 flex items-center justify-between">
      {/* Left - Current Track */}
      <div className="flex items-center gap-4 w-[30%] min-w-[180px]">
        <img
          src={track.image}
          alt={track.name}
          className="w-14 h-14 rounded object-cover"
        />
        <div className="flex flex-col min-w-0">
          <span className="text-white text-sm font-medium truncate hover:underline cursor-pointer">
            {track.name}
          </span>
          <span className="text-[#b3b3b3] text-xs truncate hover:underline cursor-pointer hover:text-white">
            {track.artist}
          </span>
        </div>
        <button
          onClick={() => setIsLiked(!isLiked)}
          className={`p-2 transition-colors ${isLiked ? 'text-[#1db954]' : 'text-[#b3b3b3] hover:text-white'}`}
        >
          <Heart size={16} className={isLiked ? 'fill-current' : ''} />
        </button>
      </div>

      {/* Center - Player Controls */}
      <div className="flex flex-col items-center gap-2 w-[40%] max-w-[722px]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsShuffle(!isShuffle)}
            className={`p-2 transition-colors ${isShuffle ? 'text-[#1db954]' : 'text-[#b3b3b3] hover:text-white'}`}
          >
            <Shuffle size={18} />
          </button>
          <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
            <SkipBack size={20} className="fill-current" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause size={18} className="text-black fill-black" />
            ) : (
              <Play size={18} className="text-black fill-black ml-0.5" />
            )}
          </button>
          <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
            <SkipForward size={20} className="fill-current" />
          </button>
          <button
            onClick={handleRepeatClick}
            className={`p-2 transition-colors relative ${
              repeatMode > 0 ? 'text-[#1db954]' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Repeat size={18} />
            {repeatMode === 2 && (
              <span className="absolute -top-1 -right-1 text-[10px] font-bold text-[#1db954]">1</span>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center gap-2 w-full">
          <span className="text-[#b3b3b3] text-xs w-10 text-right">{formatTime(currentTime)}</span>
          <div className="flex-1 group">
            <Slider
              value={[currentTime]}
              max={duration}
              step={1}
              onValueChange={(value) => setCurrentTime(value[0])}
              className="cursor-pointer"
            />
          </div>
          <span className="text-[#b3b3b3] text-xs w-10">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right - Volume & Other Controls */}
      <div className="flex items-center gap-2 justify-end w-[30%] min-w-[180px]">
        <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
          <Mic2 size={16} />
        </button>
        <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
          <ListMusic size={16} />
        </button>
        <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
          <Laptop2 size={16} />
        </button>
        <div className="flex items-center gap-2 group">
          <button
            onClick={handleVolumeToggle}
            className="p-2 text-[#b3b3b3] hover:text-white transition-colors"
          >
            {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <div className="w-24">
            <Slider
              value={[volume]}
              max={100}
              step={1}
              onValueChange={(value) => setVolume(value[0])}
              className="cursor-pointer"
            />
          </div>
        </div>
        <button className="p-2 text-[#b3b3b3] hover:text-white transition-colors">
          <Maximize2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default Player;