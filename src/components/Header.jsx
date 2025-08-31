import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { useNavigate, useLocation } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <header className="border-b border-border bg-white">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer" 
            onClick={() => navigate('/')}
          >
            <div className="bg-gradient-primary p-2 rounded-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              StockIt
            </h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <button 
              className="text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => navigate('/')}
            >
              Home
            </button>
            {/* <button className="text-muted-foreground hover:text-foreground transition-colors">
              Market
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Screener
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              IPO
            </button> 
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              Discover
            </button> */}
            <Button 
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-primary hover:opacity-90"
            >
              Dashboard
            </Button>
          </nav>
        </div>
      </header>
  );
};

export default Header;