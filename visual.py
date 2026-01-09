import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# Reload the dataframe to be clean
df = pd.read_csv("แบบสอบถามข้อมูลพฤติกรรมและความพึงพอใจของผู้ใช้บริการร้านอาหาร-1.xlsx - การตอบแบบฟอร์ม 1.csv")

# Define the date range
start_date = datetime(2025, 12, 19)
end_date = datetime(2026, 1, 2)
days_range = (end_date - start_date).days + 1

# Define time mapping
def get_random_time_in_range(time_period_str):
    # Default to 9-5 if unknown
    start_h, start_m = 9, 0
    end_h, end_m = 17, 0
    
    if 'เช้า' in time_period_str:
        start_h, start_m = 6, 0
        end_h, end_m = 10, 0
    elif 'กลางวัน' in time_period_str:
        start_h, start_m = 10, 1
        end_h, end_m = 13, 0
    elif 'บ่าย' in time_period_str:
        start_h, start_m = 13, 1
        end_h, end_m = 16, 0
    elif 'เย็น' in time_period_str:
        start_h, start_m = 16, 1
        end_h, end_m = 20, 0 # Assumption for evening end time
        
    # Convert to minutes
    start_minutes = start_h * 60 + start_m
    end_minutes = end_h * 60 + end_m
    
    random_minutes = random.randint(start_minutes, end_minutes)
    
    hours = random_minutes // 60
    minutes = random_minutes % 60
    seconds = random.randint(0, 59)
    
    return hours, minutes, seconds

# Function to generate random datetime
def generate_random_datetime(row):
    # Random date
    random_days = random.randint(0, days_range - 1)
    date_part = start_date + timedelta(days=random_days)
    
    # Random time based on column F (index 5)
    time_period = str(row.iloc[5])
    h, m, s = get_random_time_in_range(time_period)
    
    new_datetime = date_part.replace(hour=h, minute=m, second=s)
    return new_datetime

# Apply the function
# Using a list comprehension for potentially better performance or just apply
new_timestamps = df.apply(generate_random_datetime, axis=1)

# Update the first column
df.iloc[:, 0] = new_timestamps

# Sort by the new timestamp
df = df.sort_values(by=df.columns[0])

# Format the timestamp column to string if needed, or keep as datetime
# The user might want a specific string format. Let's inspect the original format again.
# It was "YYYY-MM-DD HH:MM:SS". Let's stick to that.
# However, Pandas default string representation of datetime is "YYYY-MM-DD HH:MM:SS", so it should be fine.
# But for CSV export, it's safer to not format it manually unless necessary.

# Let's inspect the first few rows after modification
print(df.head())
print(df.iloc[:, 0].head())

# Save to CSV
output_filename = "updated_survey_data.csv"
df.to_csv(output_filename, index=False)