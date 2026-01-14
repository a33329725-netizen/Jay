// Mock data for Spotify clone

export const playlists = [
  {
    id: 1,
    name: "Today's Top Hits",
    description: "Jung Kook is on top of the Hottest 50!",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    tracks: 50,
    type: "playlist"
  },
  {
    id: 2,
    name: "RapCaviar",
    description: "New music from Drake, Travis Scott and Lil Baby.",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&q=80",
    tracks: 50,
    type: "playlist"
  },
  {
    id: 3,
    name: "All Out 2010s",
    description: "The biggest songs of the 2010s.",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&h=300&fit=crop",
    tracks: 100,
    type: "playlist"
  },
  {
    id: 4,
    name: "Rock Classics",
    description: "Rock legends & icons.",
    image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&h=300&fit=crop",
    tracks: 75,
    type: "playlist"
  },
  {
    id: 5,
    name: "Chill Hits",
    description: "Kick back to the best new chill hits.",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop",
    tracks: 60,
    type: "playlist"
  },
  {
    id: 6,
    name: "Viva Latino",
    description: "Today's top Latin hits.",
    image: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop",
    tracks: 50,
    type: "playlist"
  }
];

export const recentlyPlayed = [
  {
    id: 7,
    name: "Liked Songs",
    description: "325 songs",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop",
    type: "playlist",
    isLiked: true
  },
  {
    id: 8,
    name: "Daily Mix 1",
    description: "The Weeknd, Drake, Post Malone and more",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
    type: "mix"
  },
  {
    id: 9,
    name: "Discover Weekly",
    description: "Your weekly mixtape of fresh music.",
    image: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop",
    type: "playlist"
  },
  {
    id: 10,
    name: "Release Radar",
    description: "Catch all the latest music from artists you follow.",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    type: "playlist"
  }
];

export const artists = [
  {
    id: 1,
    name: "The Weeknd",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    type: "artist"
  },
  {
    id: 2,
    name: "Taylor Swift",
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop",
    type: "artist"
  },
  {
    id: 3,
    name: "Drake",
    image: "https://images.unsplash.com/photo-1499364615650-ec38552f4f34?w=300&h=300&fit=crop",
    type: "artist"
  },
  {
    id: 4,
    name: "Billie Eilish",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop",
    type: "artist"
  },
  {
    id: 5,
    name: "Bad Bunny",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
    type: "artist"
  },
  {
    id: 6,
    name: "Ed Sheeran",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop",
    type: "artist"
  }
];

export const albums = [
  {
    id: 1,
    name: "After Hours",
    artist: "The Weeknd",
    image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&h=300&fit=crop",
    year: 2020,
    type: "album"
  },
  {
    id: 2,
    name: "Midnights",
    artist: "Taylor Swift",
    image: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=300&h=300&fit=crop",
    year: 2022,
    type: "album"
  },
  {
    id: 3,
    name: "Un Verano Sin Ti",
    artist: "Bad Bunny",
    image: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop",
    year: 2022,
    type: "album"
  },
  {
    id: 4,
    name: "Happier Than Ever",
    artist: "Billie Eilish",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop",
    year: 2021,
    type: "album"
  },
  {
    id: 5,
    name: "= (Equals)",
    artist: "Ed Sheeran",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop",
    year: 2021,
    type: "album"
  },
  {
    id: 6,
    name: "Certified Lover Boy",
    artist: "Drake",
    image: "https://images.unsplash.com/photo-1571609860754-01a5c2c2c048?w=300&h=300&fit=crop",
    year: 2021,
    type: "album"
  }
];

export const categories = [
  { id: 1, name: "Podcasts", color: "#274684", image: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=200&h=200&fit=crop" },
  { id: 2, name: "Made For You", color: "#1e3264", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop" },
  { id: 3, name: "Charts", color: "#8d67ab", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&h=200&fit=crop" },
  { id: 4, name: "New Releases", color: "#e8115b", image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&h=200&fit=crop" },
  { id: 5, name: "Discover", color: "#148a08", image: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=200&h=200&fit=crop" },
  { id: 6, name: "Concerts", color: "#509bf5", image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&h=200&fit=crop" },
  { id: 7, name: "Pop", color: "#148a08", image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=200&h=200&fit=crop" },
  { id: 8, name: "Hip-Hop", color: "#ba5d07", image: "https://images.unsplash.com/photo-1571609860754-01a5c2c2c048?w=200&h=200&fit=crop" },
  { id: 9, name: "Rock", color: "#e91429", image: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=200&h=200&fit=crop" },
  { id: 10, name: "Latin", color: "#dc148c", image: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=200&h=200&fit=crop" },
  { id: 11, name: "Dance/Electronic", color: "#8d67ab", image: "https://images.unsplash.com/photo-1571266028243-e4733b0f0bb0?w=200&h=200&fit=crop" },
  { id: 12, name: "Mood", color: "#477d95", image: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=200&h=200&fit=crop" }
];

export const tracks = [
  {
    id: 1,
    name: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: "3:20",
    image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=60&h=60&fit=crop"
  },
  {
    id: 2,
    name: "Anti-Hero",
    artist: "Taylor Swift",
    album: "Midnights",
    duration: "3:21",
    image: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=60&h=60&fit=crop"
  },
  {
    id: 3,
    name: "As It Was",
    artist: "Harry Styles",
    album: "Harry's House",
    duration: "2:47",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=60&h=60&fit=crop"
  },
  {
    id: 4,
    name: "Heat Waves",
    artist: "Glass Animals",
    album: "Dreamland",
    duration: "3:58",
    image: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=60&h=60&fit=crop"
  },
  {
    id: 5,
    name: "Stay",
    artist: "The Kid LAROI, Justin Bieber",
    album: "F*CK LOVE 3: OVER YOU",
    duration: "2:21",
    image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=60&h=60&fit=crop"
  },
  {
    id: 6,
    name: "Bad Habit",
    artist: "Steve Lacy",
    album: "Gemini Rights",
    duration: "3:52",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=60&h=60&fit=crop"
  },
  {
    id: 7,
    name: "Unholy",
    artist: "Sam Smith, Kim Petras",
    album: "Unholy",
    duration: "2:36",
    image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=60&h=60&fit=crop"
  },
  {
    id: 8,
    name: "About Damn Time",
    artist: "Lizzo",
    album: "Special",
    duration: "3:11",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=60&h=60&fit=crop"
  }
];

export const userPlaylists = [
  { id: 101, name: "My Playlist #1", tracks: 23 },
  { id: 102, name: "Workout Mix", tracks: 45 },
  { id: 103, name: "Chill Vibes", tracks: 67 },
  { id: 104, name: "Road Trip", tracks: 34 },
  { id: 105, name: "Study Session", tracks: 89 }
];

export const currentTrack = {
  id: 1,
  name: "Blinding Lights",
  artist: "The Weeknd",
  album: "After Hours",
  image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=60&h=60&fit=crop",
  duration: 200,
  currentTime: 45
};