import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth, useTheme, API } from "@/App";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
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
  Palette,
  Layers,
  Square,
  RectangleHorizontal,
  RectangleVertical,
  X,
  Copy,
  Check
} from "lucide-react";
import { toast } from "sonner";

const styles = [
  { id: "realistic", name: "Realistic", icon: "📸" },
  { id: "3d", name: "3D Render", icon: "🎲" },
  { id: "anime", name: "Anime", icon: "🎨" },
  { id: "cartoon", name: "Cartoon", icon: "🖼️" },
  { id: "cinematic", name: "Cinematic", icon: "🎬" },
  { id: "pixar", name: "Pixar", icon: "✨" },
  { id: "cyberpunk", name: "Cyberpunk", icon: "🌃" },
  { id: "fantasy", name: "Fantasy", icon: "🧙" },
  { id: "ultrahd", name: "Ultra HD", icon: "💎" },
];

const aspectRatios = [
  { id: "1:1", name: "Square", icon: Square },
  { id: "16:9", name: "Landscape", icon: RectangleHorizontal },
  { id: "9:16", name: "Portrait", icon: RectangleVertical },
];

const promptTemplates = [
  "A futuristic cyberpunk city at night with neon signs",
  "A majestic dragon flying over a medieval castle",
  "Beautiful anime character in a cherry blossom garden",
  "Astronaut floating in space with Earth in background",
  "Cute fluffy kitten with big eyes",
  "Magical forest with glowing mushrooms and fireflies",
];

export const ImageGenerator = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("realistic");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    if ((user?.credits || 0) < 10) {
      toast.error("Insufficient credits. Please purchase more.");
      navigate("/pricing");
      return;
    }

    setGenerating(true);
    setProgress(0);
    setResult(null);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 500);

    try {
      const response = await axios.post(
        `${API}/generate/image`,
        { prompt, style, aspect_ratio: aspectRatio },
        { withCredentials: true }
      );

      clearInterval(progressInterval);
      setProgress(100);

      if (response.data.image_base64) {
        setResult({
          image: `data:image/png;base64,${response.data.image_base64}`,
          generation_id: response.data.generation_id
        });
        toast.success("Image generated successfully!");
        refreshUser(); // Update credits
      }
    } catch (error) {
      clearInterval(progressInterval);
      console.error("Generation error:", error);
      toast.error(error.response?.data?.detail || "Generation failed");
    } finally {
      setGenerating(false);
      setProgress(0);
    }
  };

  const handleDownload = () => {
    if (!result?.image) return;
    
    const link = document.createElement("a");
    link.href = result.image;
    link.download = `genai-${Date.now()}.png`;
    link.click();
    toast.success("Image downloaded!");
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Prompt copied!");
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
    <div className="min-h-screen bg-background flex" data-testid="image-generator">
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
        {/* Top bar */}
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
                <ImageIcon className="w-5 h-5 text-primary" />
                <h1 className="text-xl font-heading font-bold">Image Generator</h1>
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

        {/* Generator content */}
        <div className="p-4 lg:p-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Control Panel */}
            <div className="xl:col-span-1 space-y-6">
              {/* Prompt Input */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Wand2 className="w-4 h-4 text-primary" />
                    <span className="font-medium">Prompt</span>
                  </div>
                  <Textarea
                    placeholder="Describe the image you want to create..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="prompt-input min-h-[120px] resize-none bg-muted/50"
                    data-testid="prompt-input"
                  />
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={handleCopyPrompt}
                      className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copied ? "Copied!" : "Copy"}
                    </button>
                    <span className="text-xs text-muted-foreground">{prompt.length} chars</span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Templates */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="font-medium">Quick Templates</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {promptTemplates.map((template, index) => (
                      <button
                        key={index}
                        onClick={() => setPrompt(template)}
                        className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 transition-colors truncate max-w-full"
                        data-testid={`template-${index}`}
                      >
                        {template.slice(0, 30)}...
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Style Selection */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Palette className="w-4 h-4 text-primary" />
                    <span className="font-medium">Style</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {styles.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setStyle(s.id)}
                        className={`style-chip p-2 rounded-lg border text-center transition-all ${
                          style === s.id 
                            ? "selected border-primary bg-primary text-white" 
                            : "border-border hover:border-primary/50"
                        }`}
                        data-testid={`style-${s.id}`}
                      >
                        <span className="text-lg block mb-1">{s.icon}</span>
                        <span className="text-xs">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Aspect Ratio */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Layers className="w-4 h-4 text-primary" />
                    <span className="font-medium">Aspect Ratio</span>
                  </div>
                  <div className="flex gap-2">
                    {aspectRatios.map((ar) => (
                      <button
                        key={ar.id}
                        onClick={() => setAspectRatio(ar.id)}
                        className={`flex-1 p-3 rounded-lg border flex flex-col items-center gap-1 transition-all ${
                          aspectRatio === ar.id 
                            ? "border-primary bg-primary/10" 
                            : "border-border hover:border-primary/50"
                        }`}
                        data-testid={`aspect-${ar.id}`}
                      >
                        <ar.icon className="w-5 h-5" />
                        <span className="text-xs">{ar.name}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Generate Button */}
              <Button 
                size="lg" 
                className="w-full h-14 text-lg glow-primary"
                onClick={handleGenerate}
                disabled={generating || !prompt.trim()}
                data-testid="generate-btn"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Image (10 credits)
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
                      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-pulse">
                        <Sparkles className="w-10 h-10 text-primary animate-spin" />
                      </div>
                      <h3 className="font-heading font-semibold text-lg mb-2">Creating your masterpiece...</h3>
                      <p className="text-muted-foreground mb-6 text-center max-w-md">
                        Our AI is generating your image. This usually takes 30-60 seconds.
                      </p>
                      <div className="w-full max-w-md">
                        <Progress value={progress} className="h-2" />
                        <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(progress)}%</p>
                      </div>
                    </div>
                  ) : result ? (
                    <div className="flex-1 flex flex-col">
                      <div className="flex-1 relative rounded-lg overflow-hidden bg-muted/20">
                        <motion.img
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          src={result.image}
                          alt="Generated"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground truncate max-w-[60%]">
                          {prompt}
                        </p>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            onClick={handleGenerate}
                            data-testid="regenerate-btn"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Regenerate
                          </Button>
                          <Button onClick={handleDownload} data-testid="download-btn">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-6">
                        <ImageIcon className="w-12 h-12 text-primary" />
                      </div>
                      <h3 className="font-heading font-semibold text-xl mb-2">Ready to Create</h3>
                      <p className="text-muted-foreground max-w-md mb-6">
                        Enter a prompt and choose your style to generate stunning AI images with GPT Image 1.5
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {["Photorealistic", "Artistic", "3D", "Anime"].map((tag) => (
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
