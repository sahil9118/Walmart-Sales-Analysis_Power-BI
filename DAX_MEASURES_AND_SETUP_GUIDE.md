# Walmart Sales Analysis — Power BI DAX Measures & Report Setup Guide

This guide provides the complete blueprint for recreating and configuring the **Walmart Sales Analysis** dashboard in Microsoft Power BI Desktop, matching the YouTube project (Video ID: `49C3Mkmhskg`).

---

## 1. Data Model Architecture

### Source Data Table: `walmart`
- **Rows:** 9,969 records
- **Primary Key:** `invoice_id`
- **Columns:**
  - `invoice_id` (Integer)
  - `Branch` (Text: WALM001 to WALM100)
  - `City` (Text)
  - `category` (Text: Fashion accessories, Electronic accessories, Food and beverages, Health and beauty, Home and lifestyle, Sports and travel)
  - `unit_price` (Decimal Number)
  - `quantity` (Integer)
  - `date` (Date: DD/MM/YY)
  - `time` (Time: HH:MM:SS)
  - `payment_method` (Text: Cash, Credit card, Ewallet)
  - `rating` (Decimal Number)
  - `profit_margin` (Decimal Number)
  - `total` (Decimal Number: unit_price * quantity)

---

## 2. Calculated Columns (DAX)

Create the following calculated columns in the `walmart` table:

### 1. Shift (Time of Day Category)
```dax
Shift = 
VAR OrderHour = HOUR(walmart[time])
RETURN
    SWITCH(
        TRUE(),
        OrderHour < 12, "Morning",
        OrderHour <= 17, "Afternoon",
        "Evening"
    )
```

### 2. Day Type (Weekday vs Weekend)
```dax
DayType = 
IF(
    WEEKDAY(walmart[date], 2) >= 6,
    "Weekend",
    "Weekday"
)
```

### 3. Day Name
```dax
DayName = FORMAT(walmart[date], "dddd")
```

### 4. Month-Year
```dax
MonthYear = FORMAT(walmart[date], "yyyy-mm")
```

### 5. Line Profit
```dax
LineProfit = walmart[total] * walmart[profit_margin]
```

---

## 3. Explicit DAX Measures

Create a dedicated measure table called `_Measures`:

### KPI Measures

#### 1. Total Sales
```dax
Total Sales = SUM(walmart[total])
```
*Format: Currency (`$`), Auto display units (e.g., `$1.21M`)*

#### 2. Total Transactions
```dax
Total Transactions = COUNTROWS(walmart)
```
*Format: Whole number (`#,##0`)*

#### 3. Average Rating
```dax
Average Rating = AVERAGE(walmart[rating])
```
*Format: Decimal (`0.00`)*

#### 4. Unique Customers
```dax
Unique Customers = DISTINCTCOUNT(walmart[invoice_id])
```
*Format: Whole number (`#,##0`)*

#### 5. Average Order Value (AOV)
```dax
AOV = DIVIDE([Total Sales], [Total Transactions], 0)
```
*Format: Currency (`$0.00`)*

#### 6. Total Profit
```dax
Total Profit = SUMX(walmart, walmart[total] * walmart[profit_margin])
```
*Format: Currency (`$#,##0.00`)*

#### 7. Profit Margin %
```dax
Overall Profit Margin % = DIVIDE([Total Profit], [Total Sales], 0)
```
*Format: Percentage (`0.0%`)*

#### 8. Weekday Sales
```dax
Weekday Sales = 
CALCULATE(
    [Total Sales],
    walmart[DayType] = "Weekday"
)
```

#### 9. Weekend Sales
```dax
Weekend Sales = 
CALCULATE(
    [Total Sales],
    walmart[DayType] = "Weekend"
)
```

#### 10. Weekend vs Weekday Ratio
```dax
Weekend Sales Ratio % = DIVIDE([Weekend Sales], [Weekday Sales], 0)
```
*Format: Percentage (`0.0%`)*

---

## 4. Visual Configurations (Exact Layout)

### Canvas Settings
- **Page Size:** 16:9 (1280 × 720 px or 1600 × 900 px)
- **Background Color:** `#F4F5F7` (Light Gray)
- **Palette / Primary Color:** `#86269B` (Walmart Violet)

### Top KPI Banner (4 Card Visuals)
1. **Total Sales Card**
   - Field: `[Total Sales]`
   - Callout Value Font: Segoe UI, Bold, Size 28, Color `#0F172A`
   - Category Label: Off
   - Title: `Total Sales 💰` (Italic, Color `#1E3A8A`)
2. **Total Transactions Card**
   - Field: `[Total Transactions]`
   - Title: `Total Transactions 🧾`
3. **Average Rating Card**
   - Field: `[Average Rating]`
   - Title: `Average Rating ⭐`
4. **Unique Customer Card**
   - Field: `[Unique Customers]`
   - Title: `Unique Customer 🧑`

### Row 1 Visuals
1. **Sales Trend**
   - Type: Line Chart
   - X-Axis: `walmart[MonthYear]`
   - Y-Axis: `[Total Sales]`
   - Slicer in Header: `walmart[Branch]` (Dropdown)
   - Stroke Color: `#7C22CE`
2. **Sales by Branch**
   - Type: Clustered Bar / Column Chart
   - X-Axis: `walmart[Branch]` (Top N by `[Total Sales]`)
   - Y-Axis: `[Total Sales]`
   - Bar Color: `#86269B`
3. **Highest Sales byt Low Rating by Category**
   - Type: Line and Clustered Column Chart (Combo Chart)
   - Shared X-Axis: `walmart[category]`
   - Column Y-Axis: `[Total Sales]` (Purple bars `#86269B`)
   - Line Y-Axis: `[Average Rating]` (Navy line `#1E3A8A`)

### Row 2 Visuals
4. **Profitable category**
   - Type: Clustered Column Chart
   - X-Axis: `walmart[category]`
   - Y-Axis: `[Total Sales]`
   - Slicer: `walmart[Branch]`
5. **Sum of total and Average of rating by Shift**
   - Type: Clustered Column Chart
   - X-Axis: `walmart[Shift]`
   - Y-Axis: `[Total Sales]`
6. **Sum of total by Shift**
   - Type: Donut Chart
   - Legend: `walmart[Shift]`
   - Values: `[Total Sales]`
   - Colors: Evening (`#581C87`), Afternoon (`#86269B`), Morning (`#C084FC`)
7. **AOV by payment_method**
   - Type: Clustered Column Chart
   - X-Axis: `walmart[payment_method]`
   - Y-Axis: `[AOV]`

### Row 3 Visuals
8. **Average of rating by Branch**
   - Type: Scatter Chart / Dot Line Chart
   - X-Axis: `walmart[Branch]`
   - Y-Axis: `[Average Rating]`
9. **Sum of total by DayType**
   - Type: Funnel Chart or Stacked Horizontal Bar
   - Category: `walmart[DayType]`
   - Values: `[Total Sales]`
