import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.jsx";
import { TrendingUp, IndianRupee, PieChart, Target } from "lucide-react";

const PortfolioSummary = ({ totalValue, totalHoldings, overallPnL, totalStocks }) => {
  const isPositive = totalHoldings >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="bg-gradient-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
          <IndianRupee className="h-4 w-4 text-finance-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">₹{totalValue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Portfolio value</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Holdings</CardTitle>
          <TrendingUp className={`h-4 w-4 ${isPositive ? 'text-finance-success' : 'text-finance-danger'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isPositive ? 'text-finance-success' : 'text-finance-danger'}`}>
            {totalHoldings}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Stocks Tracked</CardTitle>
          <PieChart className="h-4 w-4 text-finance-warning" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{totalStocks}</div>
          <p className="text-xs text-muted-foreground">Active positions</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-card border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Overall P&L</CardTitle>
          <Target className="h-4 w-4 text-finance-chart-5" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${overallPnL >= 0 ? 'text-finance-success' : 'text-finance-danger'}`}>
            {overallPnL >= 0 ? '₹' : '-₹'}{Math.abs(overallPnL || 0).toLocaleString('en-IN', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {overallPnL >= 0 ? 'Profit' : 'Loss'} all time
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PortfolioSummary;