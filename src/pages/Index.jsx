import { useState, useEffect, useRef } from "react";
import { TrendingUp, Search, ArrowRight, Star, Users, Award, X, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ReactMarkdown from "react-markdown";

const Index = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { from: "bot", text: "👋 Hi! How can I help you today?" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);
  const searchRef = useRef(null);

  // Market data simulation - Extended for infinite scroll
  const marketIndices = [
    { name: "SENSEX", value: "81,018.72", change: "+418.81", percent: "+0.52%" },
    { name: "NIFTY", value: "24,722.75", change: "+157.40", percent: "+0.64%" },
    { name: "BANKNIFTY", value: "55,619.35", change: "+1.75", percent: "+0%" },
    { name: "NIFTYIT", value: "35,203.35", change: "+553.75", percent: "+1.60%" },
    { name: "NIFTYMETAL", value: "8,945.20", change: "+89.45", percent: "+1.01%" },
    { name: "NIFTYPHARMA", value: "15,672.80", change: "-45.20", percent: "-0.29%" },
    { name: "NIFTYAUTO", value: "22,318.90", change: "+178.45", percent: "+0.81%" },
    { name: "NIFTYREALTY", value: "892.75", change: "+12.35", percent: "+1.40%" },
    { name: "NIFTYFMCG", value: "56,234.60", change: "-123.40", percent: "-0.22%" },
    { name: "NIFTYENERGY", value: "34,567.20", change: "+234.80", percent: "+0.68%" }
  ];

  const trendingStocks = [
    { symbol: "RELIANCE", name: "Reliance Industries", price: "2,845.30", change: "+1.2%" },
    { symbol: "TCS", name: "Tata Consultancy Services", price: "3,987.45", change: "+0.8%" },
    { symbol: "INFY", name: "Infosys", price: "1,745.20", change: "+2.1%" },
    { symbol: "HDFCBANK", name: "HDFC Bank", price: "1,678.90", change: "-0.3%" },
    { symbol: "ICICIBANK", name: "ICICI Bank", price: "1,234.56", change: "+1.5%" }
  ];

  // Format stock name to initial caps
  const formatStockName = (name) => {
    if (!name) return '';
    return name
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Handle search input changes with debounce
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (searchQuery.trim() !== '') {
        fetchSuggestions(searchQuery);
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fetchSuggestions = async (query) => {
    try {
      const response = await fetch(`http://localhost:8080/stockIT/search?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (stock) => {
    navigate(`/company/${stock.nameOfStock}`);
    setSearchQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Update the existing handleSearch function
  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/company/${searchQuery.trim().toUpperCase()}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  // Scroll to bottom when new message
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatOpen]);

  // Chatbot send message handler
  const handleChatSend = async () => {
    const message = chatInput.trim();
    if (!message) return;
    setChatMessages((msgs) => [...msgs, { from: "user", text: message }]);
    setChatInput("");
    setChatLoading(true);
    try {
      const response = await fetch("http://localhost:8080/chat/chatBot/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      if (response.ok) {
        const data = await response.json();
        const botReply =
          data?.choices?.[0]?.message?.content ||
          "Sorry, I didn't get that.";
        setChatMessages((msgs) => [
          ...msgs,
          { from: "bot", text: botReply }
        ]);
      } else {
        setChatMessages((msgs) => [
          ...msgs,
          { from: "bot", text: "Sorry, something went wrong. Please try again." }
        ]);
      }
    } catch (err) {
      setChatMessages((msgs) => [
        ...msgs,
        { from: "bot", text: "Network error. Please try again." }
      ]);
    }
    setChatLoading(false);
  };

  // Handle Enter key in chat input
  const handleChatInputKeyDown = (e) => {
    if (e.key === "Enter" && !chatLoading) {
      handleChatSend();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header/>

      {/* Market Ticker */}
      <div className="bg-finance-primary/10 border-b border-border overflow-hidden">
        <div className="py-3">
          <div className="flex animate-scroll whitespace-nowrap">
            {[...marketIndices, ...marketIndices].map((index, i) => (
              <div key={i} className="flex items-center space-x-2 mx-8 flex-shrink-0">
                <span className="font-bold text-foreground">{index.name}</span>
                <span className="text-foreground">{index.value}</span>
                <span className={`text-sm font-medium ${index.change.startsWith('+') ? 'text-finance-success' : 'text-finance-danger'}`}>
                  {index.change} ({index.percent})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden bg-gradient-to-br from-white via-purple-50/30 to-purple-100/50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(271_91%_65%/0.08),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(280_84%_75%/0.06),transparent_50%)]"></div>

        <div className="container mx-auto text-center relative z-10">
          <div className="animate-fade-in max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 bg-finance-primary/10 border border-finance-primary/20 rounded-full text-finance-primary text-sm font-medium mb-6">
              <Star className="h-4 w-4 mr-2" />
              India's Most Trusted Stock Tracker
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Stalk Your{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Stock
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 font-medium max-w-3xl mx-auto leading-relaxed">
              The Modern Stock Tracker that helps you pick better stocks with real-time data,
              smart insights, and powerful analytics.
            </p>

            <div className="max-w-3xl mx-auto mb-12">
              <div className="relative group" ref={searchRef}>
                <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <div className="relative bg-white rounded-2xl border-2 border-gray-100 shadow-xl p-2">
                  <div className="flex items-center">
                    <Search className="ml-4 h-6 w-6 text-muted-foreground" />
                    <Input
                      placeholder="Type a Company Name or Symbol to Search (e.g., RELIANCE, TCS)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="flex-1 border-0 bg-transparent px-4 py-4 text-lg focus:ring-0 focus:outline-none placeholder:text-muted-foreground"
                    />
                    <Button
                      onClick={handleSearch}
                      size="lg"
                      className="mr-2 bg-primary hover:opacity-90 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      Search
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </div>
                </div>
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-80 overflow-y-auto">
                    {suggestions.map((stock) => (
                      <div
                        key={stock.id}
                        className="px-6 py-3 hover:bg-gray-50 cursor-pointer transition-colors duration-150 flex items-center"
                        onClick={() => handleSuggestionClick(stock)}
                      >
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mr-3">
                          <span className="text-blue-600 font-medium text-sm">
                            {stock.nameOfStock.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {formatStockName(stock.nameOfStock)}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {stock.nameOfStock}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mb-12">
              <p className="text-muted-foreground mb-6 text-lg">🔥 What's Trending Today:</p>
              <div className="flex flex-wrap justify-center gap-3">
                {trendingStocks.slice(0, 5).map((stock, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className="px-6 py-3 cursor-pointer border-finance-primary/30 text-finance-primary hover:bg-finance-primary hover:text-white transition-all duration-300 hover:scale-105 hover:shadow-lg text-base font-medium"
                    onClick={() => navigate(`/company/${stock.symbol}`)}
                  >
                    {stock.symbol}
                    <span className="ml-2 text-xs opacity-70">{stock.change}</span>
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Other sections remain the same */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Market Movers
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Stay ahead with real-time market updates. Track top gainers, losers, and trending stocks
              to make informed investment decisions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <Card className="bg-gradient-to-br from-white to-finance-success/5 border-2 border-finance-success/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="bg-finance-success/20 p-3 rounded-xl mr-4">
                    <TrendingUp className="h-6 w-6 text-finance-success" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Top Gainers</h3>
                    <p className="text-muted-foreground">Stocks moving up today</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {trendingStocks.slice(0, 3).map((stock, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-4 hover:bg-white/80 rounded-xl transition-all duration-300 cursor-pointer border border-gray-100/50 hover:border-finance-success/30"
                    >
                      <div>
                        <p className="font-bold text-foreground text-lg">{stock.symbol}</p>
                        <p className="text-sm text-muted-foreground">{stock.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg">₹{stock.price}</p>
                        <p className="text-sm font-medium text-finance-success bg-finance-success/10 px-2 py-1 rounded-md">
                          {stock.change}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-white to-finance-danger/5 border-2 border-finance-danger/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="bg-finance-danger/20 p-3 rounded-xl mr-4">
                    <TrendingUp className="h-6 w-6 text-finance-danger rotate-180" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">Top Losers</h3>
                    <p className="text-muted-foreground">Stocks moving down today</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {trendingStocks.slice(2, 5).map((stock, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-4 hover:bg-white/80 rounded-xl transition-all duration-300 cursor-pointer border border-gray-100/50 hover:border-finance-danger/30"
                    >
                      <div>
                        <p className="font-bold text-foreground text-lg">{stock.symbol}</p>
                        <p className="text-sm text-muted-foreground">{stock.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg">₹{stock.price}</p>
                        <p className="text-sm font-medium text-finance-danger bg-finance-danger/10 px-2 py-1 rounded-md">
                          -{stock.change}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="relative py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-finance-primary via-finance-primary/90 to-finance-chart-5"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent_50%)]"></div>

        <div className="container mx-auto text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to Start Your
              <span className="block bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                Investment Journey?
              </span>
            </h2>
            <p className="text-white/90 text-xl mb-12 max-w-3xl mx-auto leading-relaxed">
              Join thousands of smart investors who use StalkIT to make informed decisions.
              Start tracking your portfolio today and discover the power of data-driven investing.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
              <Button
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="bg-white text-finance-primary hover:bg-gray-100 text-xl px-12 py-6 transition-all duration-300 hover:scale-105 shadow-2xl font-semibold"
              >
                Start Tracking Now
                <ArrowRight className="h-6 w-6 ml-3" />
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 text-white">
                <TrendingUp className="h-5 w-5 mr-2" />
                Real-time Data
              </div>
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 text-white">
                <Award className="h-5 w-5 mr-2" />
                Expert Analysis
              </div>
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full px-6 py-3 text-white">
                <Users className="h-5 w-5 mr-2" />
                Community Driven
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer/>

      {/* Chatbot Floating Button & Chat Window */}
      <div>
        {/* Floating Button */}
        {!chatOpen && (
          <button
            onClick={() => setChatOpen(true)}
            className="fixed bottom-6 right-6 z-50 bg-finance-primary hover:bg-muted-foreground text-white rounded-full shadow-lg p-4 flex items-center justify-center transition-all duration-200"
            aria-label="Open Chatbot"
          >
            <MessageCircle className="h-6 w-6" />
          </button>
        )}

        {/* Chat Window */}
        {chatOpen && (
          <div className="fixed bottom-6 right-6 z-50 w-[22rem] max-w-full bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-finance-primary rounded-t-xl">
              <span className="text-white font-semibold">Chat with us!</span>
              <button
                onClick={() => setChatOpen(false)}
                className="text-white hover:text-gray-200"
                aria-label="Close Chatbot"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto" style={{ minHeight: "320px", maxHeight: "350px" }}>
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`mb-3 flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-4 py-2 rounded-lg max-w-[80%] text-sm ${
                      msg.from === "user"
                        ? "bg-finance-primary text-white rounded-br-none"
                        : "bg-gray-100 text-gray-800 rounded-bl-none"
                    }`}
                  >
                    {msg.from === "bot"
          ? <ReactMarkdown>{msg.text}</ReactMarkdown>
          : msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="mb-3 flex justify-start">
                  <div className="px-4 py-2 rounded-lg bg-gray-100 text-gray-800 text-sm animate-pulse">
                    Typing...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="p-3 border-t border-gray-100">
              <input
                type="text"
                placeholder="Type your message..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-finance-primary"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleChatInputKeyDown}
                disabled={chatLoading}
                autoFocus
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
