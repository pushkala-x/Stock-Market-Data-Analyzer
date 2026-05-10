import pandas as pd
from ta.trend import SMAIndicator, MACD
from ta.momentum import RSIIndicator
from ta.volatility import BollingerBands

def add_technical_indicators(df):
    """
    Adds SMA, RSI, MACD, and Bollinger Bands to a dataframe.
    Expects a dataframe with a 'Close' column.
    """
    df = df.copy()
    close_price = df['Close']
    
    # Simple Moving Averages
    df['SMA_20'] = SMAIndicator(close_price, window=20).sma_indicator()
    df['SMA_50'] = SMAIndicator(close_price, window=50).sma_indicator()
    
    # Relative Strength Index
    df['RSI_14'] = RSIIndicator(close_price, window=14).rsi()
    
    # MACD
    macd = MACD(close_price)
    df['MACD'] = macd.macd()
    df['MACD_Signal'] = macd.macd_signal()
    df['MACD_Diff'] = macd.macd_diff()
    
    # Bollinger Bands
    bb = BollingerBands(close_price, window=20, window_dev=2)
    df['BB_High'] = bb.bollinger_hband()
    df['BB_Mid'] = bb.bollinger_mavg()
    df['BB_Low'] = bb.bollinger_lband()
    
    return df

if __name__ == "__main__":
    # Test indicators
    import os
    file_path = "data/AAPL_historical.csv"
    if os.path.exists(file_path):
        data = pd.read_csv(file_path)
        analyzed_data = add_technical_indicators(data)
        print(analyzed_data.tail())
