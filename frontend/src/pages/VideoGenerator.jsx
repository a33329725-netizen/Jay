import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth, useTheme, API } from "@/App";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Sparkles, 
  Image as ImageIcon, 
  Video, 
  History, 
  Settings,
  LogOut,
  Menu,
  Sun,
  Moon,
  Coins,
  Download,
  RefreshCw,
  Wand2,
  Clock,
  Film,
  Monitor,
  Smartphone,
  Square,
  Play,
  Pause
} from "lucide-react";
import { toast } from "sonner";

const durations = [
  { id: 4, name: "4 seconds", credits: 30 },
  { id: 8, name: "8 seconds", credits: 50 },
  { id: 12, name: "12 seconds", credits: 80 },
];

const sizes = [
  { id: "1280x720", name: "HD (16:9)", icon: Monitor },
  { id: "1024x1024", name: "Square (1:1)", icon: Square },
  { id: "1024x1792", name: "Portrait (9:16)", icon: Smartphone },
];

const videoPromptTemplates = [
  "A cat playing piano in a jazz club, cinematic lighting",
  "Ocean waves crashing on a beach at sunset, slow motion",
  "Astronaut walking on Mars, dust particles floating",
  "A magical forest with glowing fireflies at night",
  "City traffic at night, neon reflections on wet streets",
  "A butterfly emerging from a cocoon, macro shot",
];

export const VideoGenerator = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(4);
  const [size, setSize] = useState("1280x720");
  const [model, setModel] = useState("sora-2");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [playing, setPlaying] = useState(false);

  const currentCredits = durations.find(d => d.id === duration)?.credits || 30;
  const proCredits = Math.round(currentCredits * 0.5);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    const requiredCredits = user?.plan === "pro" ? proCredits : currentCredits;
    if ((user?.credits || 0) < requiredCredits) {
      toast.error("Insufficient credits. Please purchase more.");
      navigate("/pricing");
      return;
    }

    setGenerating(true);
    setProgress(0);
    setResult(null);

    // Simulate progress (video generation takes longer)
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 3;
      });
    }, 1000);

    try {
      const response = await axios.post(
        `${API}/generate/video`,
        { prompt, duration, size, model },
        { withCredentials: true, timeout: 700000 } // 10+ min timeout for video
      );

      clearInterval(progressInterval);
      setProgress(100);

      if (response.data.video_base64) {
        setResult({
          video: `data:video/mp4;base64,${response.data.video_base64}`,
          generation_id: response.data.generation_id
        });
        toast.success("Video generated successfully!");
        refreshUser();
      }
    } catch (error) {
      clearInterval(progressInterval);
      console.error("Generation error:", error);
      toast.error(error.response?.data?.detail || "Video generation failed. Please try again.");
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  };

  const handleDownload = () => {
    if (!result?.video) return;
    
    const link = document.createElement("a");
    link.href = result.video;
    link.download = `genai-video-${Date.now()}.mp4`;
    link.click();
    toast.success("Video downloaded!");
  };

  const togglePlay = () => {
    const video = document.getElementById("preview-video");
    if (video) {
      if (playing) {
        video.pause();
      } else {
        video.play();
      }
      setPlaying(!playing);
    }
  };

  const sidebarItems = [
    { icon: Sparkles, label: "Dashboard", path: "/dashboard" },
    { icon: ImageIcon, label: "Image Generator", path: "/generate/image" },
    { icon: Video, label: "Video Generator", path: "/generate/video" },
    { icon: History, label: "My Creations", path: "/gallery" },
    { icon: Coins, label: "Credits", path: "/pricing" },
    { icon: Settings, label: "Profile", path: "/profile" },
  ];

  return (
    <div className="min-h-screen bg-background flex" data-testid="video-generator">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-border">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl">GenAI Studio</span>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {sidebarItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path 
                    ? "active bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-border">
            <div className="flex items-center gap-3 mb-4">
              {user?.picture ? (
                <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="font-bold text-primary">{user?.name?.[0]}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user?.name}</p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Coins className="w-3 h-3" />
                  <span>{user?.credits || 0} credits</span>
                </div>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground"
              onClick={() => { logout(); navigate("/"); }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden p-2 rounded-lg hover:bg-muted"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-accent" />
                <h1 className="text-xl font-heading font-bold">Video Generator</h1>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                <Coins className="w-4 h-4 text-secondary" />
                <span className="font-mono font-medium">{user?.credits || 0}</span>
              </div>
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Control Panel */}
            <div className="xl:col-span-1 space-y-6">
              {/* Prompt Input */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Wand2 className="w-4 h-4 text-accent" />
                    <span className="font-medium">Video Prompt</span>
                  </div>
                  <Textarea
                    placeholder="Describe the video you want to create..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="prompt-input min-h-[120px] resize-none bg-muted/50"
                    data-testid="video-prompt-input"
                  />
                </CardContent>
              </Card>

              {/* Quick Templates */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <span className="font-medium">Quick Templates</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {videoPromptTemplates.map((template, index) => (
                      <button
                        key={index}
                        onClick={() => setPrompt(template)}
                        className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 transition-colors truncate max-w-full"
                      >
                        {template.slice(0, 30)}...
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Duration Selection */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-accent" />
                    <span className="font-medium">Duration</span>
                  </div>
                  <div className="flex gap-2">
                    {durations.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => setDuration(d.id)}
                        className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                          duration === d.id 
                            ? "border-accent bg-accent/10" 
                            : "border-border hover:border-accent/50"
                        }`}
                        data-testid={`duration-${d.id}`}
                      >
                        <span className="font-medium">{d.id}s</span>
                        <span className="text-xs text-muted-foreground">{d.credits} credits</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Size Selection */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Film className="w-4 h-4 text-accent" />
                    <span className="font-medium">Size</span>
                  </div>
                  <div className="flex gap-2">
                    {sizes.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSize(s.id)}
                        className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                          size === s.id 
                            ? "border-accent bg-accent/10" 
                            : "border-border hover:border-accent/50"
                        }`}
                        data-testid={`size-${s.id}`}
                      >
                        <s.icon className="w-5 h-5" />
                        <span className="text-xs">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Model Selection */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <span className="font-medium">Model</span>
                  </div>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger data-testid="model-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sora-2">Sora 2 (Standard)</SelectItem>
                      <SelectItem value="sora-2-pro">Sora 2 Pro (Higher Quality)</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Generate Button */}
              <Button 
                size="lg" 
                className="w-full h-14 text-lg bg-accent hover:bg-accent/90"
                onClick={handleGenerate}
                disabled={generating || !prompt.trim()}
                data-testid="generate-video-btn"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5 mr-2" />
                    Generate Video ({user?.plan === "pro" ? proCredits : currentCredits} credits)
                  </>
                )}
              </Button>
            </div>

            {/* Canvas / Preview */}
            <div className="xl:col-span-2">
              <Card className="h-full min-h-[500px]">
                <CardContent className="p-6 h-full flex flex-col">
                  {generating ? (
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mb-6">
                        <Video className="w-10 h-10 text-accent animate-pulse" />
                      </div>
                      <h3 className="font-heading font-semibold text-lg mb-2">Creating your video...</h3>
                      <p className="text-muted-foreground mb-6 text-center max-w-md">
                        Video generation takes 2-10 minutes depending on duration and quality.
                        Please do not close this page.
                      </p>
                      <div className="w-full max-w-md">
                        <Progress value={progress} className="h-2" />
                        <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(progress)}%</p>
                      </div>
                    </div>
                  ) : result ? (
                    <div className="flex-1 flex flex-col">
                      <div className="flex-1 relative rounded-lg overflow-hidden bg-black">
                        <motion.video
                          id="preview-video"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          src={result.video}
                          className="w-full h-full object-contain"
                          loop
                          onPlay={() => setPlaying(true)}
                          onPause={() => setPlaying(false)}
                        />
                        <button
                          onClick={togglePlay}
                          className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity"
                          data-testid="play-pause-btn"
                        >
                          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                            {playing ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
                          </div>
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground truncate max-w-[60%]">
                          {prompt}
                        </p>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            onClick={handleGenerate}
                            data-testid="regenerate-video-btn"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Regenerate
                          </Button>
                          <Button onClick={handleDownload} data-testid="download-video-btn">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center mb-6">
                        <Video className="w-12 h-12 text-accent" />
                      </div>
                      <h3 className="font-heading font-semibold text-xl mb-2">Ready to Create Videos</h3>
                      <p className="text-muted-foreground max-w-md mb-6">
                        Enter a prompt to generate stunning AI videos with Sora 2. 
                        Choose duration and quality to control your output.
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {["4K Quality", "Cinematic", "Smooth Motion", "AI Powered"].map((tag) => (
                          <span key={tag} className="px-3 py-1 rounded-full bg-muted text-sm">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
