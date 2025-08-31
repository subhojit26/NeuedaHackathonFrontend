import { useState, useEffect } from "react";
import Header from "@/components/Header";
import StockCard from "@/components/StockCard";
import PortfolioSummary from "@/components/PortfolioSummary";
import { useNavigate } from "react-router-dom";
import { Eye, RefreshCw } from "lucide-react";
import {Button} from "@/components/ui/button.jsx";

const Dashboard = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [holdings, setHoldings] = useState([]);
  const [activeTab, setActiveTab] = useState('watchlist'); // 'watchlist' or 'holdings' or 'transactions'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [selectedHolding, setSelectedHolding] = useState(null);
  const [sellQuantity, setSellQuantity] = useState('');
  const [sellError, setSellError] = useState('');
  const [sellSuccess, setSellSuccess] = useState('');
  const [overallPnL, setOverallPnL] = useState(null);
  const [pnlDetails, setPnlDetails] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsError, setTransactionsError] = useState(null);

  const fetchWatchlist = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:8080/stockIT/myWatchlist');
      
      if (!response.ok) {
        throw new Error('Failed to fetch watchlist');
      }
      
      const data = await response.json();
      setWatchlist(data);
    } catch (err) {
      console.error('Error fetching watchlist:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchHoldings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:8080/stockIT/AaravSharma/myStocks');
      
      if (!response.ok) {
        throw new Error('Failed to fetch holdings');
      }
      
      const data = await response.json();
      setHoldings(data || []);
    } catch (err) {
      console.error('Error fetching holdings:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfitNloss = async (username) => {
    try {
      const response = await fetch(
        `http://localhost:8080/stockIT/${username}/profitNloss`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch profit/loss');
      }
      const data = await response.json();
      setOverallPnL(data.overallPnL);
      setPnlDetails(data.details || []);
    } catch (err) {
      console.error('Error fetching profit/loss:', err);
      setOverallPnL(null);
      setPnlDetails([]);
    }
  };

  const fetchTransactions = async () => {
    try {
      setTransactionsLoading(true);
      setTransactionsError(null);
      const response = await fetch('http://localhost:8080/stockIT/transactions/history/Aarav%20Sharma');
      
      if (!response.ok) {
        throw new Error('Failed to fetch transactions');
      }
      
      const data = await response.json();
      setTransactions(data || []);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setTransactionsError(err.message);
    } finally {
      setTransactionsLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
    fetchHoldings();
    fetchProfitNloss("Aarav Sharma");
    fetchTransactions();
  }, []);

  const handleRefresh = async () => {
    if (activeTab === 'watchlist') {
      await fetchWatchlist();
    } else if (activeTab === 'holdings') {
      await fetchHoldings();
    } else if (activeTab === 'transactions') {
      await fetchTransactions();
    }
    await fetchProfitNloss();
  };

  const handleStockSelect = (symbol) => {
    navigate(`/company/${symbol}`);
  };

  const handleSellClick = (holding, e) => {
    e.stopPropagation(); // Prevent card click
    setSelectedHolding(holding);
    setSellQuantity('');
    setSellError('');
    setSellSuccess('');
    setSellModalOpen(true);
  };

  const handleSellSubmit = async () => {
    if (!sellQuantity || isNaN(sellQuantity) || sellQuantity <= 0) {
      setSellError('Please enter a valid quantity');
      return;
    }
    
    if (parseInt(sellQuantity) > (selectedHolding?.quantity || 0)) {
      setSellError('Cannot sell more shares than you own');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8080/stockIT/AaravSharma/myStocks/sell/${selectedHolding.id.stockName}/${sellQuantity}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          stockName: selectedHolding.id.stockName,
          quantity: parseInt(sellQuantity),
          username: 'AaravSharma',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to sell shares');
      }

      setSellSuccess(`Successfully sold ${sellQuantity} shares of ${selectedHolding.id.stockName}`);
      
      // Refresh holdings after successful sale
      fetchHoldings();
      
      // Close modal after 2 seconds
      setTimeout(() => {
        setSellModalOpen(false);
        setSellSuccess('');
      }, 2000);
      
    } catch (error) {
      console.error('Error selling shares:', error);
      setSellError(error.message || 'Failed to sell shares. Please try again.');
    }
  };

  // Calculate portfolio summary values
  const totalHoldingsValue = holdings.reduce(
    (sum, holding) => sum + (holding.priceAtWhichHeGot * holding.quantity || 0),
    0
  );
  const totalChange = watchlist.reduce((sum, stock) => {
    return sum + (stock.currentPrice - (stock.openPrice || stock.currentPrice) || 0);
  }, 0);
  const totalChangePercent = totalHoldingsValue !== 0 ? (totalChange / (totalHoldingsValue - totalChange)) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Portfolio Dashboard</h1>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={loading || transactionsLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading || transactionsLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <PortfolioSummary 
          totalValue={totalHoldingsValue} 
          totalHoldings={holdings.length}
          totalStocks={watchlist.length} 
          overallPnL={overallPnL}
        />

        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('watchlist')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'watchlist'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Watchlist
              <span className="ml-2 bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 text-xs">
                {watchlist.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('holdings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'holdings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Holdings
              <span className="ml-2 bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 text-xs">
                {holdings.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'transactions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Transactions
              <span className="ml-2 bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 text-xs">
                {transactions.length}
              </span>
            </button>
          </nav>
        </div>

        {(loading || transactionsLoading) ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        ) : (error || transactionsError) ? (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">Error: {activeTab === 'transactions' ? transactionsError : error}</p>
            <Button onClick={handleRefresh} variant="outline">
              Retry
            </Button>
          </div>
        ) : (
          <>
            {activeTab === 'watchlist' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {watchlist.map((stock) => (
                  <StockCard
                    key={stock.nameOfStock}
                    onClick={() => handleStockSelect(stock.nameOfStock)}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    volume={stock.availableVolume}
                    name={stock.nameOfStock}
                    price={stock.currentPrice}
                    change={stock.currentPrice - (stock.openPrice || stock.currentPrice)}
                    changePercent={((stock.currentPrice - (stock.openPrice || stock.currentPrice)) / (stock.openPrice || stock.currentPrice)) * 100}
                    showWatchlistButton={false}
                  />
                ))}
              </div>
            )}
            {activeTab === 'holdings' && (
              <div className="grid grid-cols-1 gap-6">
                {[...holdings]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((holding) => {
                    const totalValue = holding.priceAtWhichHeGot * holding.quantity;
                    const pnlInfo = pnlDetails.find(item => 
                      item.stock === holding.id.stockName
                    );
                    const pnl = pnlInfo ? pnlInfo.pnl : 0;
                    const isProfit = pnl >= 0;
                    
                    return (
                      <div 
                        key={holding.id.stockName}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
                        onClick={() => handleStockSelect(holding.id.stockName)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <div className="flex items-center">
                              <span className="w-8 h-8 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center mr-3 text-sm font-medium">
                                {holding.id.stockName.charAt(0)}
                              </span>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {holding.id.stockName}
                              </h3>
                            </div>
                            <div className="text-sm text-gray-500 flex items-center space-x-2">
                              <span>{holding.quantity} shares</span>
                              <span className="text-gray-300">•</span>
                              <span>{new Date(holding.date).toLocaleDateString('en-IN', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-semibold text-gray-900">
                              ₹{Number(holding.priceAtWhichHeGot).toLocaleString('en-IN', { 
                                minimumFractionDigits: 2, 
                                maximumFractionDigits: 2 
                              })}
                            </div>
                            <div className="text-sm text-gray-500">
                              {holding.holdingPeriod} days
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="grid grid-cols-12 gap-2">
                            <div className="col-span-3">
                              <p className="text-xs text-gray-500 mb-1">Purchase Price</p>
                              <p className="text-sm font-medium">
                                ₹{Number(holding.priceAtWhichHeGot).toLocaleString('en-IN', { 
                                  minimumFractionDigits: 2, 
                                  maximumFractionDigits: 2 
                                })}
                              </p>
                            </div>
                            <div className="col-span-3">
                              <p className="text-xs text-gray-500 mb-1">Total Value</p>
                              <p className="text-sm font-medium">
                                ₹{Number(totalValue).toLocaleString('en-IN', { 
                                  minimumFractionDigits: 2, 
                                  maximumFractionDigits: 2 
                                })}
                              </p>
                            </div>
                            <div className="col-span-3">
                              <p className="text-xs text-gray-500 mb-1">P&L</p>
                              <p className={`text-sm font-medium ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                                {isProfit ? '₹' : '-₹'}{Math.abs(pnl).toLocaleString('en-IN', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </p>
                            </div>
                            <div className="col-span-3 flex items-end justify-end">
                              <button
                                onClick={(e) => handleSellClick(holding, e)}
                                className="w-full px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors whitespace-nowrap"
                              >
                                Sell
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
            {activeTab === 'transactions' && (
              <div className="bg-white shadow-sm rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Stock
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Price
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.map((transaction, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(transaction.dateOfBuy).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {transaction.id.stockName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {transaction.quantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ₹{Number(transaction.priceAtWhichHeGot).toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            ₹{Number(transaction.quantity * transaction.priceAtWhichHeGot).toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>
                        </tr>
                      ))}
                      {transactions.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                            No transactions found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      {sellModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              Sell {selectedHolding?.id.stockName}
            </h3>
            
            {sellSuccess ? (
              <div className="text-green-600 mb-4">{sellSuccess}</div>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity (Max: {selectedHolding?.quantity} shares)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={selectedHolding?.quantity}
                    value={sellQuantity}
                    onChange={(e) => setSellQuantity(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter quantity"
                  />
                  {sellError && (
                    <p className="mt-1 text-sm text-red-600">{sellError}</p>
                  )}
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => setSellModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSellSubmit}
                    className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700"
                  >
                    Confirm Sell
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;