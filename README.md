<div align="center">

# 📊 Walmart Sales Data Analysis — Power BI & SQL Project

**An end-to-end data analytics and business intelligence project exploring retail sales performance, customer satisfaction, and profitability across 100 Walmart branches.**

[![Power BI](https://img.shields.io/badge/Power_BI-Dashboard-F2C811?style=for-the-badge&logo=powerbi&logoColor=black)](Walmart_Sales_Dashboard.pbix)
[![SQL](https://img.shields.io/badge/SQL-Analytics-003B57?style=for-the-badge&logo=mysql&logoColor=white)](walmart_sales_analysis.sql)
[![Python](https://img.shields.io/badge/Python-ETL%20%26%20Pandas-3776AB?style=for-the-badge&logo=python&logoColor=white)](walmart_etl.py)
[![Excel](https://img.shields.io/badge/Excel-Data_Source-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white)](walmart_sales_data.xlsx)

[YouTube Video Reference](https://youtu.be/49C3Mkmhskg?si=R7yUksA2BsKr2DMa) • [DAX & Setup Guide](DAX_MEASURES_AND_SETUP_GUIDE.md) • [Interactive Web Dashboard](index.html)

</div>

---

## 📌 Executive Summary

This project implements an end-to-end Data Analytics workflow based on **10,000 Walmart retail transactions**. It covers data extraction, cleaning and transformation with **Python (Pandas)**, relational database querying with **SQL**, and data modeling and interactive reporting in **Microsoft Power BI**.

### 🎯 Key Performance Indicators (KPIs)
* **Total Sales Revenue:** **$1,209,726.38 ($1.21M)**
* **Total Completed Transactions:** **9,969 Invoices**
* **Overall Customer Satisfaction:** **5.83 / 10.0 ⭐**
* **Unique Customers / Invoices:** **9,969**
* **Average Order Value (AOV):** **$121.35**

---

## 🖥️ Power BI Dashboard Preview

The report layout replicates the exact design, metrics, and visual hierarchy from the project:

```
+---------------------------------------------------------------------------------------------------+
|  [ Total Sales 💰 ]        [ Total Transactions 🧾 ]     [ Average Rating ⭐ ]   [ Unique Customer 🧑 ]  |
|       $1.21M                        9969                         5.83                     9969    |
+---------------------------------------------------------------------------------------------------+
| [ Sales Trend (Monthly) ]  | [ Sales by Branch ]       | [ Highest Sales but Low Rating by Cat ]   |
| Purple line over time with | Bar chart of top branches | Combo: Revenue Bars vs Avg Rating Line   |
| branch slicer dropdown     | by sales volume           | Fashion/Home (High Sales) vs Food (High ⭐)|
+---------------------------------------------------------------------------------------------------+
| [ Profitable Category ]    | [ Sales by Shift Bars ]   | [ Shift Share Donut ]  | [ AOV by Payment ]|
| Revenue by category with   | Afternoon ($462.5K)       | Evening: 40.98%        | Cash: $143.88     |
| store branch filter        | Evening   ($495.7K)       | Afternoon: 38.23%      | Ewallet: $117.83  |
|                            | Morning   ($251.5K)       | Morning: 20.79%        | Credit: $114.85   |
+---------------------------------------------------------------------------------------------------+
| [ Average of Rating by Branch ]                        | [ Sum of Total by DayType ]              |
| Scatter / dot plot of satisfaction score across stores | Funnel comparison: Weekday ($853K, 100%) |
| (WALM001 to WALM100)                                   | vs Weekend ($357K, 41.8%)                |
+---------------------------------------------------------------------------------------------------+
```

---

## 📂 Repository File Structure

```text
├── index.html                       # Live Interactive Power BI Web Application
├── style.css                        # Exact Power BI Desktop CSS stylesheet
├── app.js                           # Interactive cross-filtering and Chart.js engine
├── data.js                          # Cleaned dataset formatted for instant browser execution
├── chart.umd.min.js                 # Standalone offline charting library
├── walmart_clean_data.csv           # Cleaned dataset (9,969 records)
├── walmart_sales_data.xlsx          # Formatted Excel dataset with calculated columns
├── walmart_sales_analysis.sql       # Complete SQL scripts for Questions 1 to 9 + EDA
├── walmart_etl.py                   # Python ETL script for cleaning and database export
├── Walmart_Sales_Dashboard.pbix     # Power BI Desktop report workbook
└── DAX_MEASURES_AND_SETUP_GUIDE.md  # Comprehensive DAX measures and layout documentation
```

---

## 🧠 Business Questions Solved (SQL & DAX)

| # | Business Problem | Method / Technique | Key Insight |
|---|---|---|---|
| **1** | Different payment methods, transaction counts, and quantities sold | `GROUP BY payment_method`, `SUM(quantity)` | Credit card leads total item volume, followed by Ewallet. |
| **2** | Highest-rated category in each branch | Window function `RANK() OVER (PARTITION BY Branch)` | Home & Lifestyle and Food & Beverages rank highest across most locations. |
| **3** | Busiest day of the week for each store | `DAYNAME()`, `COUNT(*)`, `RANK()` | Thursdays and Tuesdays have the highest foot traffic. |
| **4** | Total items sold per payment method | `SUM(quantity)` per method | Credit card represents ~42.7% of all items sold. |
| **5** | Min, Max, and Avg rating per city and category | `MIN()`, `MAX()`, `AVG()` grouped by City | City ratings range between 4.0 and 9.9 across departments. |
| **6** | Most profitable category (`total * profit_margin`) | `SUM(total * profit_margin)` | Fashion accessories and Home & lifestyle generate the highest overall profit. |
| **7** | Most preferred payment method per store branch | CTE + `RANK() OVER (PARTITION BY Branch)` | Ewallet is preferred in 48 branches, Credit card in 43 branches. |
| **8** | Sales categorization by 3 shifts | `CASE WHEN` time extraction | Evening ($495.7K) and Afternoon ($462.5K) capture ~79% of revenue. |
| **9** | Top 5 branches with highest YoY revenue drop | CTE join comparing 2022 vs 2023 | Identified underperforming stores with steep YoY decline for intervention. |
| **10**| Weekday vs Weekend performance | Date filtering & aggregation | Weekdays generate 70.5% ($853K) vs Weekends 29.5% ($357K). |

---

## 🚀 How to Run and Explore

### Option 1: Live Interactive Power BI Dashboard (Browser)
Simply double-click [`index.html`](index.html) or open it in any modern web browser:
* Includes the complete **Power BI Desktop interface**
* Interactive **cross-filtering** and dynamic **slicers** (Branch, Category, Shift, Payment, DayType)
* Built-in **SQL Insights modal** and **Data View transaction ledger**
* 100% offline — requires no web server or external downloads

### Option 2: Power BI Desktop
1. Open [`Walmart_Sales_Dashboard.pbix`](Walmart_Sales_Dashboard.pbix) in **Microsoft Power BI Desktop**.
2. To reload data, point the data source to [`walmart_clean_data.csv`](walmart_clean_data.csv) or [`walmart_sales_data.xlsx`](walmart_sales_data.xlsx).
3. Refer to [`DAX_MEASURES_AND_SETUP_GUIDE.md`](DAX_MEASURES_AND_SETUP_GUIDE.md) for measure definitions and visual properties.

### Option 3: Python ETL Pipeline
Run the data extraction and cleaning script:
```bash
python walmart_etl.py
```

### Option 4: SQL Analysis
Load [`walmart_sales_analysis.sql`](walmart_sales_analysis.sql) into **MySQL Workbench** or **pgAdmin 4 (PostgreSQL)** to execute all exploratory and analytical queries.
