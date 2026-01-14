import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth, useTheme, API } from "@/App";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Trash2,
  Eye,
  Clock,
  Filter,
  Grid,
  List
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Gallery = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [generations, setGenerations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchGenerations();
  }, [activeTab]);

  const fetchGenerations = async () => {
    setLoading(true);
    try {
      const type = activeTab === "all" ? "" : activeTab;
      const response = await axios.get(
        `${API}/generations${type ? `?type=${type}` : ""}`,
        { withCredentials: true }
      );
      setGenerations(response.data);
    } catch (error) {
      console.error("Error fetching generations:", error);
      toast.error("Failed to load creations");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (generationId) => {
    try {
      await axios.delete(`${API}/generations/${generationId}`, { withCredentials: true });
      setGenerations(prev => prev.filter(g => g.generation_id !== generationId));
      toast.success("Deleted successfully");
      setSelectedItem(null);
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const handleDownload = (generation) => {
    if (!generation.result_base64) return;
    
    const link = document.createElement("a");
    const isVideo = generation.type === "video";
    link.href = `data:${isVideo ? "video/mp4" : "image/png"};base64,${generation.result_base64}`;
    link.download = `genai-${generation.type}-${Date.now()}.${isVideo ? "mp4" : "png"}`;
    link.click();
    toast.success("Downloaded!");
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
    <div className="min-h-screen bg-background flex" data-testid="gallery">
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
                <History className="w-5 h-5 text-primary" />
                <h1 className="text-xl font-heading font-bold">My Creations</h1>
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
          {/* Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
              <TabsList>
                <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
                <TabsTrigger value="image" data-testid="tab-image">Images</TabsTrigger>
                <TabsTrigger value="video" data-testid="tab-video">Videos</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                data-testid="view-grid"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
                data-testid="view-list"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Gallery Grid */}
          {loading ? (
            <div className={viewMode === "grid" ? "masonry-grid" : "space-y-4"}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className={`skeleton rounded-xl ${viewMode === "grid" ? "aspect-square" : "h-24"}`} />
              ))}
            </div>
          ) : generations.length > 0 ? (
            <div className={viewMode === "grid" ? "masonry-grid" : "space-y-4"}>
              {generations.map((gen, index) => (
                <motion.div
                  key={gen.generation_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                  className={`image-card rounded-xl overflow-hidden border border-border bg-card cursor-pointer ${
                    viewMode === "grid" ? "aspect-square" : "flex items-center gap-4 p-4"
                  }`}
                  onClick={() => setSelectedItem(gen)}
                  data-testid={`gallery-item-${gen.generation_id}`}
                >
                  {viewMode === "grid" ? (
                    <>
                      {gen.result_base64 ? (
                        gen.type === "image" ? (
                          <img 
                            src={`data:image/png;base64,${gen.result_base64}`}
                            alt={gen.prompt}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <video 
                            src={`data:video/mp4;base64,${gen.result_base64}`}
                            className="w-full h-full object-cover"
                            muted
                          />
                        )
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Clock className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                      <div className="overlay flex flex-col items-start justify-end p-4">
                        <span className="text-xs bg-primary/80 px-2 py-1 rounded mb-2 capitalize">
                          {gen.type}
                        </span>
                        <p className="text-sm font-medium text-white line-clamp-2">
                          {gen.prompt}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                        {gen.result_base64 ? (
                          gen.type === "image" ? (
                            <img 
                              src={`data:image/png;base64,${gen.result_base64}`}
                              alt={gen.prompt}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <video 
                              src={`data:video/mp4;base64,${gen.result_base64}`}
                              className="w-full h-full object-cover"
                              muted
                            />
                          )
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Clock className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{gen.prompt}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span className="capitalize">{gen.type}</span>
                          <span>•</span>
                          <span>{gen.credits_used} credits</span>
                          <span>•</span>
                          <span className="capitalize">{gen.status}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {gen.type === "image" ? (
                          <ImageIcon className="w-5 h-5 text-primary" />
                        ) : (
                          <Video className="w-5 h-5 text-accent" />
                        )}
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="py-16">
              <CardContent className="flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <History className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">No creations yet</h3>
                <p className="text-muted-foreground mb-6">Start generating to see your creations here</p>
                <div className="flex gap-3">
                  <Button onClick={() => navigate("/generate/image")} data-testid="create-image-btn">
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Create Image
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/generate/video")} data-testid="create-video-btn">
                    <Video className="w-4 h-4 mr-2" />
                    Create Video
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="truncate pr-8">{selectedItem?.prompt}</DialogTitle>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden bg-muted/20 max-h-[60vh]">
                {selectedItem.result_base64 ? (
                  selectedItem.type === "image" ? (
                    <img 
                      src={`data:image/png;base64,${selectedItem.result_base64}`}
                      alt={selectedItem.prompt}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <video 
                      src={`data:video/mp4;base64,${selectedItem.result_base64}`}
                      className="w-full h-full object-contain"
                      controls
                      autoPlay
                    />
                  )
                ) : (
                  <div className="h-64 flex items-center justify-center">
                    <Clock className="w-12 h-12 text-muted-foreground" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="capitalize">{selectedItem.type}</span>
                  {selectedItem.style && (
                    <>
                      <span>•</span>
                      <span className="capitalize">{selectedItem.style}</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{selectedItem.credits_used} credits</span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={() => handleDelete(selectedItem.generation_id)}
                    data-testid="delete-item-btn"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => handleDownload(selectedItem)}
                    disabled={!selectedItem.result_base64}
                    data-testid="download-item-btn"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
