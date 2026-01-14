import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth, useTheme } from "@/App";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Video, 
  Image as ImageIcon, 
  Zap, 
  Star, 
  ChevronRight,
  Sun,
  Moon,
  Menu,
  X
} from "lucide-react";

const showcaseImages = [
  {
    url: "https://images.pexels.com/photos/3389817/pexels-photo-3389817.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Cyberpunk city at night"
  },
  {
    url: "https://images.pexels.com/photos/2128042/pexels-photo-2128042.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Neon light tunnels"
  },
  {
    url: "https://images.pexels.com/photos/8108092/pexels-photo-8108092.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Futuristic technology"
  },
  {
    url: "https://images.pexels.com/photos/1629236/pexels-photo-1629236.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Abstract colorful art"
  },
  {
    url: "https://images.pexels.com/photos/2693212/pexels-photo-2693212.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Fantasy landscape"
  },
  {
    url: "https://images.pexels.com/photos/3617500/pexels-photo-3617500.jpeg?auto=compress&cs=tinysrgb&w=800",
    prompt: "Space nebula"
  },
];

const features = [
  {
    icon: ImageIcon,
    title: "Text-to-Image",
    description: "Generate stunning images from text descriptions using GPT Image 1.5"
  },
  {
    icon: Video,
    title: "Text-to-Video",
    description: "Create cinematic videos with Sora 2 AI video generation"
  },
  {
    icon: Sparkles,
    title: "Multiple Styles",
    description: "Realistic, Anime, 3D, Cyberpunk, Fantasy and more"
  },
  {
    icon: Zap,
    title: "Real-time Generation",
    description: "Fast generation with live progress updates"
  },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      login();
    }
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl">GenAI Studio</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </Link>
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                data-testid="theme-toggle"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              {user ? (
                <Button onClick={() => navigate("/dashboard")} data-testid="dashboard-btn">
                  Dashboard
                </Button>
              ) : (
                <Button onClick={login} data-testid="login-btn">
                  Sign In with Google
                </Button>
              )}
            </div>

            {/* Mobile menu button */}
            <button 
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden glass border-t border-border"
          >
            <div className="px-4 py-4 space-y-4">
              <Link to="/pricing" className="block text-muted-foreground hover:text-foreground">
                Pricing
              </Link>
              <button 
                onClick={toggleTheme}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                Toggle Theme
              </button>
              {user ? (
                <Button onClick={() => navigate("/dashboard")} className="w-full">
                  Dashboard
                </Button>
              ) : (
                <Button onClick={login} className="w-full">
                  Sign In with Google
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
              <Star className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Powered by GPT Image 1.5 & Sora 2</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-black mb-6 tracking-tight">
              Create Stunning AI
              <span className="gradient-text block">Images & Videos</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Transform your ideas into reality with state-of-the-art AI generation. 
              From text to breathtaking visuals in seconds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="btn-glow text-lg px-8 py-6 rounded-full glow-primary"
                data-testid="get-started-btn"
              >
                Get Started Free
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate("/pricing")}
                className="text-lg px-8 py-6 rounded-full"
                data-testid="view-pricing-btn"
              >
                View Pricing
              </Button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              100 free credits on signup • No credit card required
            </p>
          </motion.div>
        </div>
      </section>

      {/* Showcase Gallery */}
      <section className="py-16 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {showcaseImages.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * index }}
                className="flex-shrink-0 w-72 snap-center image-card rounded-xl overflow-hidden border border-border"
              >
                <img 
                  src={image.url} 
                  alt={image.prompt}
                  className="w-full h-80 object-cover"
                />
                <div className="overlay flex items-end p-4">
                  <p className="text-sm font-medium text-white">{image.prompt}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
              Powerful AI Generation
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Everything you need to create stunning visual content with AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors hover-lift"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-br from-primary/20 via-card to-secondary/10 border border-border">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
              Ready to Create?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join thousands of creators using GenAI Studio to bring their ideas to life.
            </p>
            <Button 
              size="lg" 
              onClick={handleGetStarted}
              className="btn-glow text-lg px-8 py-6 rounded-full"
              data-testid="cta-get-started-btn"
            >
              Start Creating Now
              <Sparkles className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading font-bold">GenAI Studio</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2025 GenAI Studio. Powered by OpenAI & Sora.
          </p>
        </div>
      </footer>
    </div>
  );
};
