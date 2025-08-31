import { TrendingUp } from "lucide-react";
const Footer = () => {
    return (
        <footer className="py-12 border-t border-border bg-gray-50">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center text-center">
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="bg-gradient-primary p-3 rounded-xl shadow-lg">
                            <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                            StockIt
                        </span>
                    </div>
                    <p className="text-muted-foreground text-lg mb-6 max-w-2xl">
                        Empowering investors with data-driven insights and real-time market intelligence.
                    </p>
                    <div className="flex flex-wrap justify-center gap-6 text-muted-foreground">
                        <button className="hover:text-finance-primary transition-colors">Privacy Policy</button>
                        <button className="hover:text-finance-primary transition-colors">Terms of Service</button>
                        <button className="hover:text-finance-primary transition-colors">Contact Us</button>
                        <button className="hover:text-finance-primary transition-colors">About</button>
                    </div>
                    <div className="mt-8 pt-8 border-t border-border w-full text-center">
                        <p className="text-muted-foreground">
                            2025 StockIt. All rights reserved.
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;