import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth, useTheme, API } from "@/App";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  Check,
  Zap,
  Crown,
  Building,
  CreditCard
} from "lucide-react";
import { toast } from "sonner";

const creditPackages = [
  { credits: 100, price: 99, popular: false },
  { credits: 500, price: 399, popular: true },
  { credits: 1000, price: 699, popular: false },
  { credits: 5000, price: 2999, popular: false },
];

export const Pricing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, refreshUser, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [plans, setPlans] = useState([]);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get(`${API}/plans`);
      setPlans(response.data);
    } catch (error) {
      console.error("Error fetching plans:", error);
    }
  };

  const handlePurchaseCredits = async (pkg) => {
    if (!user) {
      login();
      return;
    }

    setPurchasing(true);
    try {
      // Create order
      const orderResponse = await axios.post(
        `${API}/credits/purchase`,
        { amount: pkg.price, credits: pkg.credits },
        { withCredentials: true }
      );

      const { order_id, amount, key_id } = orderResponse.data;

      // Open Razorpay checkout
      const options = {
        key: key_id,
        amount: amount * 100,
        currency: "INR",
        name: "GenAI Studio",
        description: `${pkg.credits} Credits`,
        order_id: order_id,
        handler: async (response) => {
          try {
            await axios.post(
              `${API}/credits/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );
            toast.success(`Successfully purchased ${pkg.credits} credits!`);
            refreshUser();
          } catch (error) {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#8B5CF6",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Purchase error:", error);
      toast.error("Failed to initiate purchase");
    } finally {
      setPurchasing(false);
    }
  };

  const getPlanIcon = (planId) => {
    switch (planId) {
      case "free": return Sparkles;
      case "pro": return Crown;
      case "enterprise": return Building;
      default: return Sparkles;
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

  // If user is not logged in, show public pricing page
  if (!user) {
    return (
      <div className="min-h-screen bg-background gradient-mesh" data-testid="pricing-public">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 glass">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-heading font-bold text-xl">GenAI Studio</span>
              </Link>

              <div className="flex items-center gap-4">
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                <Button onClick={login} data-testid="login-btn">
                  Sign In
                </Button>
              </div>
            </div>
          </div>
        </nav>

        <div className="pt-32 pb-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl sm:text-5xl font-heading font-bold mb-4">
                Simple, Transparent Pricing
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Choose the plan that works for you. Start free and scale as you grow.
              </p>
            </div>

            {/* Plans */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
              {plans.map((plan, index) => {
                const Icon = getPlanIcon(plan.id);
                const isPopular = plan.id === "pro";
                
                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Card className={`h-full relative ${isPopular ? "border-primary glow-primary" : ""}`}>
                      {isPopular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                          Most Popular
                        </div>
                      )}
                      <CardHeader className="text-center pb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <div className="mt-4">
                          <span className="text-4xl font-bold">₹{plan.price}</span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        <CardDescription className="mt-2">
                          {plan.credits_per_month} credits/month
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3 mb-6">
                          {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-primary flex-shrink-0" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button 
                          className="w-full" 
                          variant={isPopular ? "default" : "outline"}
                          onClick={login}
                          data-testid={`plan-${plan.id}-btn`}
                        >
                          Get Started
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Credit Packages */}
            <div className="text-center mb-10">
              <h2 className="text-2xl font-heading font-bold mb-2">Need More Credits?</h2>
              <p className="text-muted-foreground">Purchase credit packs anytime</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {creditPackages.map((pkg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className={`relative ${pkg.popular ? "border-secondary" : ""}`}>
                    {pkg.popular && (
                      <div className="absolute -top-2 right-4 px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                        Best Value
                      </div>
                    )}
                    <CardContent className="p-4 text-center">
                      <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                        <Coins className="w-5 h-5 text-secondary" />
                      </div>
                      <p className="text-2xl font-bold">{pkg.credits}</p>
                      <p className="text-sm text-muted-foreground mb-3">credits</p>
                      <p className="text-lg font-semibold mb-3">₹{pkg.price}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={login}
                        data-testid={`buy-${pkg.credits}-credits-btn`}
                      >
                        Buy Now
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Logged in user view with sidebar
  return (
    <div className="min-h-screen bg-background flex" data-testid="pricing">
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
                <Coins className="w-5 h-5 text-secondary" />
                <h1 className="text-xl font-heading font-bold">Credits & Plans</h1>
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

        <div className="p-4 lg:p-8 space-y-12">
          {/* Current Balance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="bg-gradient-to-br from-primary/10 via-card to-secondary/10">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
                    <p className="text-4xl font-bold font-mono">{user?.credits || 0}</p>
                    <p className="text-sm text-muted-foreground">credits available</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium capitalize">
                      {user?.plan || "Free"} Plan
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Credit Packages */}
          <div>
            <h2 className="text-xl font-heading font-bold mb-4">Buy Credits</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {creditPackages.map((pkg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className={`relative hover-lift ${pkg.popular ? "border-secondary" : ""}`}>
                    {pkg.popular && (
                      <div className="absolute -top-2 right-4 px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                        Best Value
                      </div>
                    )}
                    <CardContent className="p-4 text-center">
                      <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                        <Coins className="w-5 h-5 text-secondary" />
                      </div>
                      <p className="text-2xl font-bold">{pkg.credits}</p>
                      <p className="text-sm text-muted-foreground mb-3">credits</p>
                      <p className="text-lg font-semibold mb-3">₹{pkg.price}</p>
                      <Button 
                        variant={pkg.popular ? "default" : "outline"}
                        size="sm" 
                        className="w-full"
                        onClick={() => handlePurchaseCredits(pkg)}
                        disabled={purchasing}
                        data-testid={`purchase-${pkg.credits}-btn`}
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Buy Now
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Subscription Plans */}
          <div>
            <h2 className="text-xl font-heading font-bold mb-4">Subscription Plans</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan, index) => {
                const Icon = getPlanIcon(plan.id);
                const isPopular = plan.id === "pro";
                const isCurrentPlan = user?.plan === plan.id;
                
                return (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Card className={`h-full relative ${isPopular ? "border-primary glow-primary" : ""} ${isCurrentPlan ? "ring-2 ring-primary" : ""}`}>
                      {isPopular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                          Most Popular
                        </div>
                      )}
                      {isCurrentPlan && (
                        <div className="absolute -top-3 right-4 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                          Current Plan
                        </div>
                      )}
                      <CardHeader className="text-center pb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <div className="mt-4">
                          <span className="text-4xl font-bold">₹{plan.price}</span>
                          <span className="text-muted-foreground">/month</span>
                        </div>
                        <CardDescription className="mt-2">
                          {plan.credits_per_month} credits/month
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-3 mb-6">
                          {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-primary flex-shrink-0" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button 
                          className="w-full" 
                          variant={isCurrentPlan ? "secondary" : isPopular ? "default" : "outline"}
                          disabled={isCurrentPlan || plan.id === "free"}
                          data-testid={`upgrade-${plan.id}-btn`}
                        >
                          {isCurrentPlan ? "Current Plan" : plan.id === "free" ? "Free" : "Upgrade"}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
