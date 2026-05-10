import { useState, useEffect } from "react";
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, 
  AreaChart, Area, Legend, ComposedChart, Bar
} from "recharts";
import { 
  Search, TrendingUp, TrendingDown, Activity, Settings, 
  RefreshCw, BarChart3, PieChart, ShieldAlert, ChevronRight,
  LayoutDashboard, Portfolio, Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Stats Card Component
function StatCard({ title, value, subtext, icon: Icon, trend }: { title: string, value: string, subtext: string, icon: any, trend?: "up" | "down" }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
          <Icon size={20} />
        </div>
        {trend && (
          <span className={cn(
            "text-xs font-medium flex items-center gap-1 px-2 py-1 rounded-full",
            trend === "up" ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
          )}>
            {trend === "up" ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend === "up" ? "2.5%" : "1.2%"}
          </span>
        )}
      </div>
      <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
      <div className="text-2xl font-bold text-white mt-1">{value}</div>
      <p className="text-gray-500 text-xs mt-1">{subtext}</p>
    </motion.div>
  );
}

export default function App() {
  const [ticker, setTicker] = useState("AAPL");
  const [searchTerm, setSearchTerm] = useState("AAPL");
  const [data, setData] = useState<any[]>([]);
  const [backtestStats, setBacktestStats] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chart");

  const fetchData = async (symbol: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chart/${symbol}`);
      const json = await res.json();
      if (!json.error) setData(json);
      
      const btRes = await fetch(`/api/backtest/sma`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: symbol })
      });
      const btJson = await btRes.json();
      setBacktestStats(btJson.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(ticker);
  }, [ticker]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTicker(searchTerm.toUpperCase());
  };

  const lastPrice = data.length > 0 ? data[data.length - 1].close : 0;
  const prevPrice = data.length > 1 ? data[data.length - 2].close : 0;
  const isUp = lastPrice >= prevPrice;

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white font-sans selection:bg-blue-500/30">
      {/* Sidebar - Desktop Only */}
      <div className="fixed left-0 top-0 bottom-0 w-64 bg-[#0f0f12] border-r border-white/5 p-6 hidden lg:flex flex-col gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <BarChart3 className="text-white" size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">Stocklytic</span>
        </div>

        <nav className="flex flex-col gap-2">
          {[
            { id: "chart", icon: LayoutDashboard, label: "Market Chart" },
            { id: "backtest", icon: Zap, label: "Backtest Logic" },
            { id: "portfolio", icon: Activity, label: "Portfolio" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                activeTab === item.id 
                  ? "bg-blue-600/10 text-blue-400 border border-blue-500/20" 
                  : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
              )}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 p-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500"></div>
            <div>
              <p className="text-sm font-semibold">User Dashboard</p>
              <p className="text-xs text-gray-500">Analytics Mode</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="lg:ml-64 p-6 lg:p-10 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Market Analyzer</h1>
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <span className="px-2 py-0.5 bg-white/5 rounded-md border border-white/10 uppercase font-mono">{ticker}</span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">Real-time Data Active</span>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-400 transition-colors">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ticker (e.g. BTC, NVDA, TSLA)"
              className="bg-[#16161a] border border-white/10 rounded-2xl py-3 pl-12 pr-6 w-full md:w-80 outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
            />
            <button 
              type="submit" 
              className="absolute right-2 top-2 bottom-2 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-colors text-sm font-semibold"
            >
              Analyze
            </button>
          </form>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            title="Last Price" 
            value={`$${lastPrice.toFixed(2)}`} 
            subtext="Real-time quote" 
            icon={Activity}
            trend={isUp ? "up" : "down"}
          />
          <StatCard 
            title="Total PnL (Backtest)" 
            value={backtestStats ? `${(backtestStats.pnl * 100).toFixed(1)}%` : "0%"} 
            subtext="SMA 20/50 Strategy" 
            icon={TrendingUp}
            trend="up"
          />
          <StatCard 
            title="Sharpe Ratio" 
            value={backtestStats ? backtestStats.sharpe.toFixed(2) : "0.00"} 
            subtext="Risk-adjusted return" 
            icon={ShieldAlert}
          />
          <StatCard 
            title="Total Trades" 
            value={backtestStats ? backtestStats.trades.toString() : "0"} 
            subtext="Historical simulation" 
            icon={RefreshCw}
          />
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="xl:col-span-2 space-y-8">
            <div className="p-8 bg-[#0f0f12] border border-white/5 rounded-3xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.4)]"></div>
              
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-xl font-bold mb-1">Price Performance</h2>
                  <p className="text-gray-500 text-sm">Candlestick data with SMA indicators</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    SMA 20
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-semibold">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                    SMA 50
                  </div>
                </div>
              </div>

              <div className="h-[400px] w-full">
                {loading ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <RefreshCw className="animate-spin text-blue-500" size={32} />
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data}>
                      <defs>
                        <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        stroke="#666" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false}
                        minTickGap={30}
                      />
                      <YAxis 
                        stroke="#666" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                        domain={['auto', 'auto']}
                        tickFormatter={(val) => `$${val.toFixed(0)}`}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1f', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                        itemStyle={{ padding: '2px 0' }}
                      />
                      <Area type="monotone" dataKey="close" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorClose)" />
                      <Line type="monotone" dataKey="sma20" stroke="#3b82f6" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="sma50" stroke="#f59e0b" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                    </ComposedChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Indicator / RSI Chart */}
            <div className="p-8 bg-[#0f0f12] border border-white/5 rounded-3xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold mb-1">Momentum (RSI)</h2>
                  <p className="text-gray-500 text-sm">Relative Strength Index (14 periods)</p>
                </div>
                <div className="flex gap-4 text-xs font-mono">
                  <span className="text-red-500/80">OVERBOUGHT (70)</span>
                  <span className="text-emerald-500/80">OVERSOLD (30)</span>
                </div>
              </div>
              <div className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                    <XAxis dataKey="date" hide />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1f', border: 'none', borderRadius: '12px', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey="rsi14" stroke="#a855f7" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Sidebar Tools / Insight Cards */}
          <div className="space-y-6">
            <div className="p-6 bg-[#0f0f12] border border-white/5 rounded-3xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Zap size={18} className="text-blue-500" />
                Quick Insights
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Trend Signal</p>
                  {data.length > 0 && (
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "text-lg font-bold",
                        data[data.length-1].sma20 > data[data.length-1].sma50 ? "text-emerald-400" : "text-amber-400"
                      )}>
                        {data[data.length-1].sma20 > data[data.length-1].sma50 ? "BULLISH CROSS" : "BEARISH BIAS"}
                      </span>
                      <div className="px-2 py-1 bg-white/5 rounded text-[10px] font-mono text-gray-400">SMA 20/50</div>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-xs text-gray-500 mb-1 uppercase font-bold tracking-wider">Volatility Status</p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-blue-400 uppercase">MODERATE</span>
                    <BarChart3 size={16} className="text-gray-500" />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-blue-600 rounded-3xl shadow-lg shadow-blue-600/20">
              <h3 className="text-white font-bold mb-2">Backtest Successful</h3>
              <p className="text-blue-100 text-sm mb-4 leading-relaxed">
                The SMA crossover strategy for {ticker} shows valid entry points. Cumulative returns calculated over 2 years.
              </p>
              <button 
                onClick={() => fetchData(ticker)}
                className="w-full py-3 bg-white text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-colors"
              >
                Recalculate Model
              </button>
            </div>

            <div className="p-6 bg-[#0f0f12] border border-white/5 rounded-3xl">
              <h3 className="text-lg font-bold mb-4">Watchlist</h3>
              <div className="space-y-2">
                {["AAPL", "TSLA", "MSFT", "NVDA"].map(t => (
                  <button 
                    key={t}
                    onClick={() => setTicker(t)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl transition-all",
                      ticker === t ? "bg-white/10 text-white" : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
                    )}
                  >
                    <span className="font-bold">{t}</span>
                    <ChevronRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

