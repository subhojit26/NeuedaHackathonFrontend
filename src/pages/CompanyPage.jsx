import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Chart from 'react-apexcharts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Check, TrendingUp, Eye, EyeOff, ArrowLeft, Loader2, MessageCircle, X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import Header from '../components/Header';
import Footer from '../components/Footer';
import ReactMarkdown from 'react-markdown';

// --- Reusable Components ---

const KeyMetrics = ({ data }) => {
  const metrics = [
    { label: "Current Price", value: `₹${data.currentPrice?.toFixed(2) || 'N/A'}` },
    { label: "Open Price", value: `₹${data.openPrice?.toFixed(2) || 'N/A'}` },
    { label: "Close Price", value: `₹${data.closePrice?.toFixed(2) || 'N/A'}` },
    { label: "Volume", value: data.volume ? data.volume.toLocaleString('en-IN') : 'N/A' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
      {metrics.map((metric, index) => (
        <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 text-center">
          <p className="text-sm text-gray-500 mb-1">{metric.label}</p>
          <p className="text-lg font-semibold text-gray-800">{metric.value}</p>
        </div>
      ))}
    </div>
  );
};

const PriceChart = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data) return [];
    return [
      { time: 'Open', price: data.openPrice },
      { time: 'Current', price: data.currentPrice },
      { time: 'Close', price: data.closePrice },
    ].filter(item => item.price != null);
  }, [data]);

  if (!data) return null;

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Price Trend</h3>
      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer>
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `₹${value}`}
            />
            <Tooltip
              formatter={(value) => [`₹${Number(value).toFixed(2)}`, 'Price']}
              labelFormatter={(label) => `${label} Price`}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#8884d8"
              strokeWidth={2}
              name="Price"
              dot={{ r: 6 }}
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// --- Candlestick Chart Component using ApexCharts ---
const ApexCandlestickChart = ({ data }) => {
  const series = [{
    data: data.map(item => ({
      x: new Date(item.date),
      y: [item.openPrice, item.highPrice, item.lowPrice, item.closePrice]
    })).sort((a, b) => a.x - b.x)
  }];

  const options = {
    chart: { type: 'candlestick', height: 400 },
    title: { text: '30-Day Price History', align: 'left' },
    xaxis: { type: 'datetime' },
    yaxis: {
      tooltip: { enabled: true },
      labels: { formatter: (value) => "₹" + value.toFixed(2) }
    },
    plotOptions: {
      candlestick: { colors: { upward: '#26a69a', downward: '#ef5350' } }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <Chart options={options} series={series} type="candlestick" height={400} />
    </div>
  );
};


// --- The Main Page Component ---
const CompanyPage = () => {
  const { stockName } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBuyModalOpen, setIsBuyModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isBuying, setIsBuying] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', isError: false });
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [sellQuantity, setSellQuantity] = useState(1);
  const [isSelling, setIsSelling] = useState(false);
  const [sellError, setSellError] = useState('');
  const [userHoldings, setUserHoldings] = useState([]);
  const [isOwned, setIsOwned] = useState(false);

  // --- Chatbot State & Logic ---
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { from: "bot", text: "👋 Hi! Enter a company name to get its analysis." }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to bottom when new message
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatOpen]);

  // Chatbot send message handler
  const handleChatSend = async () => {
    const companyInput = chatInput.trim();
    if (!companyInput) return;
    setChatMessages((msgs) => [...msgs, { from: "user", text: companyInput }]);
    setChatInput("");
    setChatLoading(true);
    try {
      // Send GET request to analysis endpoint with user input
      const response = await fetch(`http://localhost:8080/stockIT/analysis/${companyInput}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      if (response.ok) {
        const data = await response.json();
        // Format as a paragraph
        const botReply = `**${data.companyName.toUpperCase()} Analysis**\n\n\n\nVerdict: **${data.verdict}**\n\n\n\n${data.reason}\n\n\n\n**Latest News:** ${data.latestNews}`;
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

  useEffect(() => {
    if (!stockName) return;

    const fetchAllData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch all data in parallel
            const [companyRes, historyRes, holdingsRes] = await Promise.all([
                fetch(`http://localhost:8080/stockIT/stock/${stockName}`),
                fetch(`http://localhost:8080/stockIT/history/${stockName}`),
                fetch('http://localhost:8080/stockIT/AaravSharma/myStocks')
            ]);

            if (!companyRes.ok) throw new Error(`Stock '${stockName}' not found.`);
            if (!historyRes.ok) throw new Error(`Historical data for '${stockName}' not found.`);

            const companyData = await companyRes.json();
            const historyObject = await historyRes.json();
            const holdingsData = await holdingsRes.json();

            setCompany(companyData);
            setHistoricalData(historyObject.historicalData || []);
            setUserHoldings(holdingsData);

            const owned = holdingsData.some(holding =>
                holding.id && holding.id.stockName === stockName
            );
            setIsOwned(owned);

        } catch (error) {
            setError(error.message);
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    };

    fetchAllData();
  }, [stockName]);

  const totalCost = useMemo(() => {
    return company ? (quantity * company.currentPrice).toFixed(2) : 0;
  }, [quantity, company]);

  const handleWatchlistToggle = async () => {
    if (!company) return;
    const originalState = company.watchlisted;

    setCompany(prev => prev ? { ...prev, watchlisted: !prev.watchlisted } : null);

    try {
      const requestBody = { stockName: company.nameOfStock };
      const isWatchlisted = originalState;
      const url = `http://localhost:8080/stockIT/${isWatchlisted ? 'deleteFromWatchlist' : 'addToWatchlist'}`;
      const method = isWatchlisted ? 'DELETE' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error('API call failed');
      }

      const updatedStock = await fetch(`http://localhost:8080/stockIT/stock/${company.nameOfStock}`).then(res => res.json());
      setCompany(updatedStock);

    } catch (err) {
      console.error("Failed to update watchlist:", err);
      setCompany(prev => prev ? { ...prev, watchlisted: originalState } : null);
      alert("Could not update watchlist. Please try again.");
    }
  };

  const showNotification = (message, isError = false) => {
    setNotification({ show: true, message, isError });
    setTimeout(() => setNotification({ ...notification, show: false }), 5000);
  };

  const handleBuyStock = async () => {
    if (!company || !quantity || quantity < 1) return;

    setIsBuying(true);
    setBuyError('');

    try {
      const username = "Aarav Sharma";
      const response = await fetch(`http://localhost:8080/stockIT/AaravSharma/buy/${company.nameOfStock}/${quantity}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain'
        },
        body: JSON.stringify({
          username: username,
          stockName: company.nameOfStock,
          quantity: quantity,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || 'Failed to complete purchase. Please try again.');
      }

      showNotification(`Successfully bought ${quantity} share(s) of ${company.nameOfStock} for ₹${totalCost}`);

      setIsBuyModalOpen(false);
      setQuantity(1);

      // Refetch holdings to update sell button status
      const holdingsRes = await fetch('http://localhost:8080/stockIT/AaravSharma/myStocks');
      const holdingsData = await holdingsRes.json();
      setUserHoldings(holdingsData);

    } catch (err) {
      console.error("Buy stock error:", err);
      setBuyError(err.message);
    } finally {
      setIsBuying(false);
    }
  };

  const handleSellStock = async () => {
    if (!company || !sellQuantity || sellQuantity < 1) return;

    setIsSelling(true);
    setSellError('');

    try {
      const username = "Aarav Sharma";
      const response = await fetch(`http://localhost:8080/stockIT/AaravSharma/myStocks/sell/${company.nameOfStock}/${sellQuantity}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/plain'
        },
        body: JSON.stringify({
          username: username,
          stockName: company.nameOfStock,
          quantity: sellQuantity,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(responseText || 'Failed to complete sale. Please try again.');
      }

      showNotification(`Successfully sold ${sellQuantity} share(s) of ${company.nameOfStock} for ₹${(sellQuantity * company.currentPrice).toFixed(2)}`);

      setIsSellModalOpen(false);
      setSellQuantity(1);

      // Refetch holdings to update sell button status
      const holdingsRes = await fetch('http://localhost:8080/stockIT/AaravSharma/myStocks');
      const holdingsData = await holdingsRes.json();
      setUserHoldings(holdingsData);

    } catch (err) {
      console.error("Sell stock error:", err);
      setSellError(err.message);
    } finally {
      setIsSelling(false);
    }
  };

  const openBuyModal = () => {
    setBuyError('');
    setQuantity(1);
    setIsBuyModalOpen(true);
  };

  const openSellModal = () => {
    setSellError('');
    setSellQuantity(1);
    setIsSellModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <span className="ml-2 text-lg">Loading stock data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto p-6">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
          <Button
            onClick={() => navigate('/')}
            className="mt-4"
            variant="outline"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-800">No company data found.</h2>
          <Button
            onClick={() => navigate('/')}
            className="mt-4"
            variant="outline"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-grow">
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <Button
                  onClick={() => navigate(-1)}
                  variant="ghost"
                  size="sm"
                  className="mb-2 -ml-2 text-gray-600 hover:bg-gray-100"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900">{company.nameOfStock}</h1>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <Button
                  onClick={handleWatchlistToggle}
                  variant={company.watchlisted ? "outline" : "default"}
                  className="flex items-center gap-2"
                >
                  {company.watchlisted ? (
                    <>
                      <EyeOff className="h-4 w-4" />
                      Remove from Watchlist
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      Add to Watchlist
                    </>
                  )}
                </Button>
                <div className="flex gap-2">
                  <Button
                    onClick={openBuyModal}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Buy
                  </Button>
                  {isOwned && (
                    <Button
                      variant="destructive"
                      className="ml-2"
                      onClick={openSellModal}
                    >
                      Sell
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <KeyMetrics data={company} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <PriceChart data={company} />
            </div>
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">About</h3>
                <p className="text-sm text-gray-600">{company.description || 'No description available.'}</p>
              </div>
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Stock Info</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Open price</span>
                    <span className="text-sm font-medium">₹{company.openPrice || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Close price</span>
                    <span className="text-sm font-medium">₹{company.closePrice || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Volume</span>
                    <span className="text-sm font-medium">
                      {company.volume ? company.volume.toLocaleString('en-IN') : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ApexCandlestickChart data={historicalData} />
        </div>
      </main>
      <Footer />

      {/* Notification */}
      {notification.show && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-lg shadow-lg w-full max-w-md ${notification.isError ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          <div className="flex items-center justify-between">
            <span>{notification.message}</span>
            <button 
              onClick={() => setNotification({...notification, show: false})}
              className="ml-4 text-current hover:opacity-75"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Buy Stock Modal */}
      <Dialog open={isBuyModalOpen} onOpenChange={(open) => {
        setIsBuyModalOpen(open);
        if (!open) setBuyError('');
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Buy {company?.symbol}</DialogTitle>
            <DialogDescription>
              Enter the quantity of shares you want to buy.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Price per share</Label>
              <div className="p-2 border rounded-md bg-gray-50">
                ₹{company?.currentPrice?.toFixed(2) || '0.00'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Estimated Cost</Label>
              <div className="p-2 border rounded-md bg-gray-50 font-medium">
                ₹{totalCost}
              </div>
            </div>
            {buyError && (
              <div className="text-red-500 text-sm mt-2">
                {buyError}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsBuyModalOpen(false)}
              disabled={isBuying}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleBuyStock}
              disabled={isBuying || !quantity}
              className="bg-green-600 hover:bg-green-700"
            >
              {isBuying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Confirm Purchase'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sell Stock Modal */}
      <Dialog open={isSellModalOpen} onOpenChange={(open) => {
        setIsSellModalOpen(open);
        if (!open) setSellError('');
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sell {company?.symbol}</DialogTitle>
            <DialogDescription>
              Enter the quantity of shares you want to sell.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sell-quantity">Quantity</Label>
              <Input
                id="sell-quantity"
                type="number"
                min="1"
                value={sellQuantity}
                onChange={(e) => setSellQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Price per share</Label>
              <div className="p-2 border rounded-md bg-gray-50">
                ₹{company?.currentPrice?.toFixed(2) || '0.00'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Estimated Proceeds</Label>
              <div className="p-2 border rounded-md bg-gray-50 font-medium">
                ₹{(sellQuantity * (company?.currentPrice || 0)).toFixed(2)}
              </div>
            </div>
            {sellError && (
              <div className="text-red-500 text-sm mt-2">
                {sellError}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsSellModalOpen(false)}
              disabled={isSelling}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSellStock}
              disabled={isSelling || !sellQuantity}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isSelling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Confirm Sale'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- Chatbot Floating Button & Chat Window --- */}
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
                placeholder="Type a company name..."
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

export default CompanyPage;
