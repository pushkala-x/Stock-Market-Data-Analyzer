import os
import pandas as pd
from src.ingest import fetch_historical_data, save_to_csv
from src.indicators import add_technical_indicators
from src.backtest import run_sma_crossover_backtest, calculate_metrics

def main():
    print("--- Stock Market Data Analyzer ---")
    ticker = input("Enter Stock Ticker (e.g., AAPL, TSLA, MSFT): ") or "AAPL"
    
    # 1. Ingestion
    data = fetch_historical_data(ticker)
    if data is None:
        return
    
    save_to_csv(data, ticker)
    
    # 2. Indicators
    print("\n[1/4] Calculating Technical Indicators...")
    analyzed_data = add_technical_indicators(data)
    
    # 3. Analysis
    last_close = analyzed_data['Close'].iloc[-1]
    last_sma20 = analyzed_data['SMA_20'].iloc[-1]
    last_sma50 = analyzed_data['SMA_50'].iloc[-1]
    
    print(f"\nLast Closing Price: ${last_close:.2f}")
    print(f"SMA 20: ${last_sma20:.2f}")
    print(f"SMA 50: ${last_sma50:.2f}")
    
    trend = "BULLISH" if last_sma20 > last_sma50 else "BEARISH"
    print(f"Current Trend: {trend}")
    
    # 4. Backtesting
    print("\n[2/4] Running Backtest (Long-Only SMA Crossover)...")
    portfolio = run_sma_crossover_backtest(analyzed_data)
    metrics = calculate_metrics(portfolio)
    
    print("\n--- Strategy Performance Results ---")
    for k, v in metrics.items():
        print(f"{k}: {v:.2f}")
    
    print("\n[3/4] Exporting Reports...")
    if not os.path.exists("reports"):
        os.makedirs("reports")
    
    report_path = f"reports/{ticker}_analysis_summary.txt"
    with open(report_path, "w") as f:
        f.write(f"Stock Analysis Report for {ticker}\n")
        f.write("="*30 + "\n")
        f.write(f"Latest Price: ${last_close:.2f}\n")
        f.write(f"Trend: {trend}\n\n")
        f.write("Performance Metrics:\n")
        for k, v in metrics.items():
            f.write(f"{k}: {v:.2f}\n")
            
    print(f"Report saved to {report_path}")
    print("\n[4/4] Analysis Complete. Done!")

if __name__ == "__main__":
    main()
