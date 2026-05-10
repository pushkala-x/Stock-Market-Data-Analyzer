import yfinance as yf
import pandas as pd
import datetime as dt
import os

def fetch_historical_data(ticker, start_date="2020-01-01", end_date=None):
    """
    Fetches historical stock data from Yahoo Finance.
    """
    if end_date is None:
        end_date = dt.date.today().isoformat()
    
    print(f"Fetching data for {ticker} from {start_date} to {end_date}...")
    try:
        df = yf.download(ticker, start=start_date, end=end_date)
        if df.empty:
            print(f"No data found for {ticker}")
            return None
        
        # Reset index to have 'Date' as a column
        df.reset_index(inplace=True)
        return df
    except Exception as e:
        print(f"Error fetching data: {e}")
        return None

def save_to_csv(df, ticker, directory="data"):
    """
    Saves the dataframe to a CSV file in the specified directory.
    """
    if not os.path.exists(directory):
        os.makedirs(directory)
    
    file_path = os.path.join(directory, f"{ticker}_historical.csv")
    df.to_csv(file_path, index=False)
    print(f"Data saved to {file_path}")
    return file_path

if __name__ == "__main__":
    # Test ingestion
    data = fetch_historical_data("AAPL")
    if data is not None:
        save_to_csv(data, "AAPL")
