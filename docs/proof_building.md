# Proof Building Strategy (6-Day Plan)

As a student, you should document your progress on GitHub to show "Proof of Work". Use the following plan:

### Day 1: Project Setup & Ingestion
- **Task**: Create repository, setup `requirements.txt`, and implement `src/ingest.py`.
- **Commit**: `feat: implement historical data ingestion using yfinance`
- **Proof**: Screenshot of data saved in `data/AAPL_historical.csv`.

### Day 2: Technical Indicators
- **Task**: Implement `src/indicators.py` using the `ta` library.
- **Commit**: `feat: add SMA, RSI, MACD, and Bollinger Band calculations`
- **Proof**: Print the `.tail()` of the dataframe showing the new columns.

### Day 3: Backtesting Engine
- **Task**: Build the SMA Crossover logic in `src/backtest.py`.
- **Commit**: `feat: build vectorized backtesting engine and metrics calculation`
- **Proof**: Console output showing the final "Total Return" and "Sharpe Ratio".

### Day 4: Reporting & Main Entry Point
- **Task**: Finalize `main.py` and implement automated report generation.
- **Commit**: `feat: add main entry point and automated markdown reporting`
- **Proof**: Screenshot of the generated report in the `reports/` folder.

### Day 5: Visualization & UI
- **Task**: Build the dashboard using React (as seen in this project) or Streamlit.
- **Commit**: `feat: interactive dashboard for price and indicator visualization`
- **Proof**: Recording or screenshot of the chart showing SMA lines overlapping price.

### Day 6: Documentation & Presentation
- **Task**: Write the `README.md` and `interview_prep.md`.
- **Commit**: `docs: finalize documentation and project overview`
- **Proof**: A clean, professional GitHub landing page.
