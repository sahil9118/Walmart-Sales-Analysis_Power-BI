"""
Walmart Sales Data Analysis - Python ETL Pipeline
Tutorial Reference: Zero Analyst (Video ID: 49C3Mkmhskg)
Performs: Data Cleaning, Formatting, Feature Engineering, and Database Loading
"""

import pandas as pd
import numpy as np
import os
import sys

def run_etl(input_csv="walmart_clean_data.csv", output_csv="walmart_clean_data.csv"):
    print("=" * 60)
    print("Starting Walmart Sales ETL Pipeline...")
    print("=" * 60)

    # 1. Extraction
    if not os.path.exists(input_csv):
        print(f"Error: {input_csv} not found.")
        sys.exit(1)
        
    df = pd.read_csv(input_csv)
    print(f"Loaded raw records: {len(df)}")

    # 2. De-duplication
    initial_len = len(df)
    df.drop_duplicates(inplace=True)
    duplicates_removed = initial_len - len(df)
    print(f"Duplicates removed: {duplicates_removed}")

    # 3. Missing Value Handling
    missing_count = df.isnull().sum().sum()
    print(f"Missing values found: {missing_count}")
    df.dropna(inplace=True)

    # 4. Type Casting: Clean Unit Price (strip '$' if string)
    if df['unit_price'].dtype == object:
        df['unit_price'] = df['unit_price'].astype(str).str.replace('$', '', regex=False).astype(float)
        print("Cleaned 'unit_price' currency symbols and cast to float.")

    # 5. Feature Engineering: Total Sales Calculation
    df['total'] = (df['unit_price'] * df['quantity']).round(2)

    # 6. Date & Time Transformations
    df['date_dt'] = pd.to_datetime(df['date'], format='%d/%m/%y')
    df['Day_Name'] = df['date_dt'].dt.day_name()
    df['DayType'] = df['date_dt'].dt.dayofweek.apply(lambda x: 'Weekend' if x in [5, 6] else 'Weekday')
    df['Month'] = df['date_dt'].dt.strftime('%Y-%m')

    # Shift calculation: Morning (<12), Afternoon (12-17), Evening (>17)
    def assign_shift(time_val):
        try:
            hour = int(str(time_val).split(':')[0])
            if hour < 12:
                return 'Morning'
            elif hour <= 17:
                return 'Afternoon'
            else:
                return 'Evening'
        except Exception:
            return 'Afternoon'

    df['Shift'] = df['time'].apply(assign_shift)
    df['Profit'] = (df['total'] * df['profit_margin']).round(2)

    print("\nETL Summary Statistics:")
    print(f"Total Transactions: {len(df)}")
    print(f"Total Revenue:      ${df['total'].sum():,.2f}")
    print(f"Average Rating:     {df['rating'].mean():.2f}")
    print(f"Unique Stores:      {df['Branch'].nunique()}")
    print(f"Product Categories: {df['category'].nunique()}")

    # 7. Export Cleaned Dataset
    df.to_csv(output_csv, index=False)
    print(f"\nSuccessfully saved cleaned dataset to: {output_csv}")

    # 8. Database Export Example (MySQL / PostgreSQL via SQLAlchemy)
    print("""
To export directly to your database (as demonstrated in the tutorial):
---------------------------------------------------------------------
from sqlalchemy import create_engine
# MySQL:
engine = create_engine("mysql+pymysql://root:password@localhost:3306/walmart_db")
# PostgreSQL:
# engine = create_engine("postgresql+psycopg2://postgres:password@localhost:5432/walmart_db")

df.to_sql(name='walmart', con=engine, if_exists='replace', index=False)
""")

if __name__ == '__main__':
    run_etl()
