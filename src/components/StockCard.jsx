import { TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card.jsx";

// Step 1: Update the interface to accept the new props.

const StockCard = ({
  name,
  volume,
  price,
  change,
  changePercent,
  shares,
  onClick,
  className
}) => {
  const isPositive = change >= 0;
  const totalValue = price * shares;
  const rupeeSymbol = '₹';

  return (
    // Step 3: Apply the props to the root <Card> element.
    <Card
      onClick={onClick}
      className={`${className} bg-gradient-card border-border hover:border-finance-primary transition-all duration-300 hover:scale-105 animate-fade-in`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground truncate">{name}</p>
          </div>
          <div className={`p-2 rounded-full ${isPositive ? 'bg-finance-success/20' : 'bg-finance-danger/20'}`}>
            {isPositive ? (
              <TrendingUp className={`h-5 w-5 ${isPositive ? 'text-finance-success' : 'text-finance-danger'}`} />
            ) : (
              <TrendingDown className={`h-5 w-5 ${isPositive ? 'text-finance-success' : 'text-finance-danger'}`} />
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-foreground">{rupeeSymbol}{price.toFixed(2)}</span>
          <div className={`flex items-center space-x-1 ${isPositive ? 'text-finance-success' : 'text-finance-danger'}`}>
            <span className="font-medium">
              {isPositive ? '+' : ''}{rupeeSymbol}{Math.abs(change).toFixed(2)}
            </span>
            <span className="text-sm">
              ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-border space-y-1">
          {/* <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Shares:</span>
            <span className="text-foreground font-medium">{shares}</span>
          </div> */}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Available Volume:</span>
            <span className="text-foreground font-medium">{volume}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StockCard;
