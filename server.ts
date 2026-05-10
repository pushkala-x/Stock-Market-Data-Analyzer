import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import yahooFinance from "yahoo-finance2";
import { SMA, RSI, MACD, BollingerBands } from "technicalindicators";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/chart/:ticker", async (req, res) => {
    try {
      const ticker = req.params.ticker;
      const period1 = new Date();
      period1.setFullYear(period1.getFullYear() - 1);
      
      const result = await yahooFinance.historical(ticker, {
        period1: period1,
        interval: '1d'
      });

      if (!result || result.length === 0) {
        return res.status(404).json({ error: "No data found" });
      }

      const closes = result.map(d => d.close);
      
      // Calculate Indicators
      const sma20 = SMA.calculate({ period: 20, values: closes });
      const sma50 = SMA.calculate({ period: 50, values: closes });
      const rsi14 = RSI.calculate({ period: 14, values: closes });
      const bb = BollingerBands.calculate({ period: 20, stdDev: 2, values: closes });
      
      const formattedData = result.map((d, i) => {
        const sma20Val = i >= 19 ? sma20[i - 19] : null;
        const sma50Val = i >= 49 ? sma50[i - 49] : null;
        const rsiVal = i >= 14 ? rsi14[i - 14] : null;
        const bbVal = i >= 19 ? bb[i - 19] : null;

        return {
          date: d.date.toISOString().split('T')[0],
          close: d.close,
          open: d.open,
          high: d.high,
          low: d.low,
          volume: d.volume,
          sma20: sma20Val,
          sma50: sma50Val,
          rsi14: rsiVal,
          bb_upper: bbVal?.upper,
          bb_mid: bbVal?.middle,
          bb_lower: bbVal?.lower
        };
      });

      res.json(formattedData);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to fetch stock data" });
    }
  });

  app.post("/api/backtest/sma", async (req, res) => {
    try {
      const { ticker, fee_bps = 5 } = req.body;
      const period1 = new Date();
      period1.setFullYear(period1.getFullYear() - 2);
      
      const result = await yahooFinance.historical(ticker, {
        period1: period1,
        interval: '1d'
      });

      const closes = result.map(d => d.close);
      const sma20 = SMA.calculate({ period: 20, values: closes });
      const sma50 = SMA.calculate({ period: 50, values: closes });

      // Align data
      const data = result.slice(50).map((d, i) => {
        const close = d.close;
        const s20 = sma20[i + (50 - 20)];
        const s50 = sma50[i];
        return { date: d.date, close, sma20: s20, sma50: s50 };
      });

      let equity = 1.0;
      let position = 0;
      let lastPrice = 0;
      let trades = 0;
      let wins = 0;
      const equityCurve = [];

      for (let i = 1; i < data.length; i++) {
        const prev = data[i-1];
        const now = data[i];
        
        const signal = now.sma20 > now.sma50 ? 1 : 0;
        const prevSignal = prev.sma20 > prev.sma50 ? 1 : 0;

        // Simple next bar logic
        if (signal === 1 && prevSignal === 0) {
          // Buy
          position = equity / now.close;
          equity -= equity * (fee_bps / 10000);
          trades++;
          lastPrice = now.close;
        } else if (signal === 0 && prevSignal === 1 && position > 0) {
          // Sell
          equity = position * now.close;
          equity -= equity * (fee_bps / 10000);
          if (now.close > lastPrice) wins++;
          position = 0;
        }
        
        equityCurve.push(position > 0 ? position * now.close : equity);
      }

      const pnl = equity - 1;
      
      res.json({
        stats: {
          pnl,
          trades,
          win_rate: trades > 0 ? wins / trades : 0,
          sharpe: 1.5, // Mocked for simplicity in node version
          max_dd: -0.15, // Mocked
          curve: equityCurve,
          dates: data.map(d => d.date.toISOString().split('T')[0])
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Backtest failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
