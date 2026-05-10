import pandas as pd
import numpy as np

def run_sma_crossover_backtest(df, short_window=20, long_window=50, initial_capital=10000.0):
    """
    Simulates a long-only SMA crossover strategy.
    """
    signals = pd.DataFrame(index=df.index)
    signals['signal'] = 0.0
    
    # Create signals
    signals['short_mavg'] = df['Close'].rolling(window=short_window, min_periods=1, center=False).mean()
    signals['long_mavg'] = df['Close'].rolling(window=long_window, min_periods=1, center=False).mean()
    
    # Generate signal (1.0 when short > long)
    signals['signal'][short_window:] = np.where(
        signals['short_mavg'][short_window:] > signals['long_mavg'][short_window:], 1.0, 0.0
    )
    
    # Generate trading orders
    signals['positions'] = signals['signal'].diff()
    
    # Backtest
    positions = pd.DataFrame(index=signals.index).fillna(0.0)
    positions['Stock'] = 100 * signals['signal'] # Buy 100 shares
    
    portfolio = positions.multiply(df['Close'], axis=0)
    pos_diff = positions.diff()
    
    portfolio['cash'] = initial_capital - (pos_diff['Stock'] * df['Close']).cumsum()
    portfolio['total'] = portfolio['cash'] + portfolio['Stock'] * df['Close']
    portfolio['returns'] = portfolio['total'].pct_change()
    
    return portfolio

def calculate_metrics(portfolio):
    """
    Calculates performance metrics for the portfolio.
    """
    total_return = (portfolio['total'].iloc[-1] / portfolio['total'].iloc[0]) - 1
    annual_return = portfolio['returns'].mean() * 252
    annual_volatility = portfolio['returns'].std() * np.sqrt(252)
    sharpe_ratio = annual_return / annual_volatility if annual_volatility != 0 else 0
    
    # Max Drawdown
    rolling_max = portfolio['total'].cummax()
    drawdown = portfolio['total'] / rolling_max - 1.0
    max_drawdown = drawdown.min()
    
    return {
        "Total Return (%)": total_return * 100,
        "Annualized Return (%)": annual_return * 100,
        "Annualized Volatility (%)": annual_volatility * 100,
        "Sharpe Ratio": sharpe_ratio,
        "Max Drawdown (%)": max_drawdown * 100
    }
