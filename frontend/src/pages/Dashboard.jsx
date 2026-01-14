import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth, useTheme, API } from "@/App";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  Sparkles, 
  Image as ImageIcon, 
  Video, 
  History, 
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Coins,
  Plus,
  TrendingUp,
  Clock,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";

export const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentGenerations, setRecentGenerations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ images: 0, videos: 0, total: 0 });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [genResponse] = await Promise.all([
        axios.get(`${API}/generations?limit=6`, { withCredentials: true })
      ]);
      
      setRecentGenerations(genResponse.data);
      
      // Calculate stats
      const images = genResponse.data.filter(g => g.type === "image").length;
      const videos = genResponse.data.filter(g => g.type === "video").length;
      setStats({ images, videos, total: genResponse.data.length });
      
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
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
    <div className="min-h-screen bg-background flex" data-testid="dashboard">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl">GenAI Studio</span>
            </div>
          </div>

          {/* Navigation */}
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
                data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* User section */}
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
                <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-muted-foreground"
              onClick={handleLogout}
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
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
                data-testid="mobile-sidebar-btn"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-heading font-bold">Dashboard</h1>
            </div>

            <div className="flex items-center gap-4">
              {/* Credits display */}
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                <Coins className="w-4 h-4 text-secondary" />
                <span className="font-mono font-medium">{user?.credits || 0}</span>
                <span className="text-sm text-muted-foreground">credits</span>
              </div>

              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                data-testid="dashboard-theme-toggle"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="p-4 lg:p-8 space-y-8">
          {/* Welcome section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h2 className="text-2xl font-heading font-bold mb-1">
                Welcome back, {user?.name?.split(" ")[0]}!
              </h2>
              <p className="text-muted-foreground">
                Ready to create something amazing today?
              </p>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={() => navigate("/generate/image")}
                className="flex-1 sm:flex-none"
                data-testid="quick-image-btn"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Generate Image
              </Button>
              <Button 
                onClick={() => navigate("/generate/video")}
                variant="outline"
                className="flex-1 sm:flex-none"
                data-testid="quick-video-btn"
              >
                <Video className="w-4 h-4 mr-2" />
                Generate Video
              </Button>
            </div>
          </motion.div>

          {/* Stats cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Credits</p>
                      <p className="text-2xl font-bold font-mono">{user?.credits || 0}</p>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                      <Coins className="w-6 h-6 text-secondary" />
                    </div>
                  </div>
                  <Button 
                    variant="link" 
                    className="p-0 mt-2 h-auto text-secondary"
                    onClick={() => navigate("/pricing")}
                  >
                    Buy more credits
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Images Created</p>
                      <p className="text-2xl font-bold">{stats.images}</p>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Videos Created</p>
                      <p className="text-2xl font-bold">{stats.videos}</p>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                      <Video className="w-6 h-6 text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="hover-lift">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Plan</p>
                      <p className="text-2xl font-bold capitalize">{user?.plan || "Free"}</p>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  {user?.plan === "free" && (
                    <Button 
                      variant="link" 
                      className="p-0 mt-2 h-auto text-primary"
                      onClick={() => navigate("/pricing")}
                    >
                      Upgrade to Pro
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Recent creations */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-semibold">Recent Creations</h3>
              <Button 
                variant="ghost" 
                onClick={() => navigate("/gallery")}
                data-testid="view-all-btn"
              >
                View all
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl skeleton" />
                ))}
              </div>
            ) : recentGenerations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentGenerations.slice(0, 6).map((gen, index) => (
                  <motion.div
                    key={gen.generation_id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 * index }}
                    className="image-card aspect-square rounded-xl overflow-hidden border border-border bg-card"
                  >
                    {gen.result_base64 ? (
                      <>
                        {gen.type === "image" ? (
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
                            loop
                            onMouseEnter={(e) => e.target.play()}
                            onMouseLeave={(e) => e.target.pause()}
                          />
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
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                        <Clock className="w-8 h-8 mb-2" />
                        <span className="text-sm capitalize">{gen.status}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="py-12">
                <CardContent className="flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-heading font-semibold text-lg mb-2">No creations yet</h3>
                  <p className="text-muted-foreground mb-4">Start generating amazing images and videos!</p>
                  <Button onClick={() => navigate("/generate/image")} data-testid="first-creation-btn">
                    <Plus className="w-4 h-4 mr-2" />
                    Create your first image
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
