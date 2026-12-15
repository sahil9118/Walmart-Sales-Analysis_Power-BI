-- =============================================================================
-- Walmart Sales Data Analysis - End-to-End SQL Project
-- Tutorial Reference: Zero Analyst (YouTube Video ID: 49C3Mkmhskg)
-- Dataset: 10,000 Walmart Retail Sales Transactions
-- Database Dialect: MySQL / PostgreSQL Compatible
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. DATABASE & TABLE SETUP
-- -----------------------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS walmart_db;
USE walmart_db;

DROP TABLE IF EXISTS walmart;
CREATE TABLE walmart (
    invoice_id INT PRIMARY KEY,
    Branch VARCHAR(10),
    City VARCHAR(100),
    category VARCHAR(100),
    unit_price DECIMAL(10, 2),
    quantity INT,
    date VARCHAR(20),
    time VARCHAR(20),
    payment_method VARCHAR(50),
    rating DECIMAL(3, 1),
    profit_margin DECIMAL(5, 2),
    total DECIMAL(10, 2)
);

-- -----------------------------------------------------------------------------
-- 2. EXPLORATORY DATA ANALYSIS (EDA)
-- -----------------------------------------------------------------------------

-- Total record count (expecting 9,969 after removing duplicates and nulls)
SELECT COUNT(*) AS total_records FROM walmart;

-- Distinct payment methods available
SELECT DISTINCT payment_method FROM walmart;

-- Number of unique branches (Stores)
SELECT COUNT(DISTINCT Branch) AS unique_branches FROM walmart;

-- Distinct categories sold
SELECT DISTINCT category FROM walmart;

-- Quantity range (Min / Max)
SELECT MIN(quantity) AS min_qty, MAX(quantity) AS max_qty FROM walmart;

-- Overall Total Revenue and Average Rating
SELECT 
    ROUND(SUM(total), 2) AS total_revenue,
    ROUND(AVG(rating), 2) AS overall_avg_rating,
    COUNT(DISTINCT invoice_id) AS total_invoices
FROM walmart;

-- =============================================================================
-- 3. CORE BUSINESS PROBLEMS (SOLUTIONS 1 TO 9)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Business Problem 1:
-- Find different payment methods, number of transactions, and total quantities sold.
-- -----------------------------------------------------------------------------
SELECT 
    payment_method,
    COUNT(*) AS no_of_payments,
    SUM(quantity) AS total_quantity_sold
FROM walmart
GROUP BY payment_method
ORDER BY total_quantity_sold DESC;

-- INSIGHT: Credit card accounts for the highest volume of items sold, 
-- followed closely by Ewallet, with Cash being the third.

-- -----------------------------------------------------------------------------
-- Business Problem 2:
-- Identify the highest-rated product category in each branch.
-- Display Branch, Category, and Average Rating.
-- -----------------------------------------------------------------------------
WITH ranked_categories AS (
    SELECT 
        Branch,
        category,
        ROUND(AVG(rating), 2) AS avg_rating,
        RANK() OVER (PARTITION BY Branch ORDER BY AVG(rating) DESC) AS rnk
    FROM walmart
    GROUP BY Branch, category
)
SELECT 
    Branch,
    category,
    avg_rating
FROM ranked_categories
WHERE rnk = 1
ORDER BY Branch;

-- INSIGHT: Helps store managers identify which product departments have highest
-- customer satisfaction in their specific local branch.

-- -----------------------------------------------------------------------------
-- Business Problem 3:
-- Identify the busiest day of the week for each branch based on transaction count.
-- -----------------------------------------------------------------------------
-- For MySQL:
WITH branch_days AS (
    SELECT 
        Branch,
        DAYNAME(STR_TO_DATE(date, '%d/%m/%y')) AS day_name,
        COUNT(*) AS no_of_transactions,
        RANK() OVER (PARTITION BY Branch ORDER BY COUNT(*) DESC) AS rnk
    FROM walmart
    GROUP BY Branch, day_name
)
SELECT 
    Branch,
    day_name,
    no_of_transactions
FROM branch_days
WHERE rnk = 1
ORDER BY Branch;

-- INSIGHT: Peak shopping days tend to be Thursdays, Tuesdays, and Fridays,
-- allowing store managers to optimize staffing schedules.

-- -----------------------------------------------------------------------------
-- Business Problem 4:
-- Calculate the total quantity of items sold per payment method.
-- -----------------------------------------------------------------------------
SELECT 
    payment_method,
    SUM(quantity) AS total_quantity
FROM walmart
GROUP BY payment_method
ORDER BY total_quantity DESC;

-- -----------------------------------------------------------------------------
-- Business Problem 5:
-- Determine the average, minimum, and maximum rating of categories for each city.
-- -----------------------------------------------------------------------------
SELECT 
    City,
    category,
    MIN(rating) AS min_rating,
    MAX(rating) AS max_rating,
    ROUND(AVG(rating), 2) AS avg_rating
FROM walmart
GROUP BY City, category
ORDER BY City, category;

-- -----------------------------------------------------------------------------
-- Business Problem 6:
-- Calculate total profit for each category (total * profit_margin), ordered highest to lowest.
-- -----------------------------------------------------------------------------
SELECT 
    category,
    ROUND(SUM(total), 2) AS total_revenue,
    ROUND(SUM(total * profit_margin), 2) AS total_profit
FROM walmart
GROUP BY category
ORDER BY total_profit DESC;

-- INSIGHT: Fashion Accessories and Home & Lifestyle generate the largest overall profit,
-- while Food and Beverages has higher customer ratings but lower gross margins.

-- -----------------------------------------------------------------------------
-- Business Problem 7:
-- Determine the most common (preferred) payment method for each branch.
-- -----------------------------------------------------------------------------
WITH payment_ranks AS (
    SELECT 
        Branch,
        payment_method,
        COUNT(*) AS total_transactions,
        RANK() OVER (PARTITION BY Branch ORDER BY COUNT(*) DESC) AS rnk
    FROM walmart
    GROUP BY Branch, payment_method
)
SELECT 
    Branch,
    payment_method,
    total_transactions
FROM payment_ranks
WHERE rnk = 1
ORDER BY Branch;

-- -----------------------------------------------------------------------------
-- Business Problem 8:
-- Categorize sales into three shifts: Morning (< 12:00), Afternoon (12:00 - 17:00), 
-- and Evening (> 17:00). Find the invoice count and total revenue per shift.
-- -----------------------------------------------------------------------------
SELECT 
    CASE 
        WHEN HOUR(STR_TO_DATE(time, '%H:%i:%s')) < 12 THEN 'Morning'
        WHEN HOUR(STR_TO_DATE(time, '%H:%i:%s')) <= 17 THEN 'Afternoon'
        ELSE 'Evening'
    END AS shift,
    COUNT(*) AS total_invoices,
    ROUND(SUM(total), 2) AS total_sales,
    ROUND(AVG(rating), 2) AS avg_rating
FROM walmart
GROUP BY shift
ORDER BY total_sales DESC;

-- INSIGHT: Evening ($495.7K) and Afternoon ($462.5K) capture ~79% of total revenue.
-- Morning traffic is lowest ($251.5K, ~21%). Average ratings stay consistent (~5.8).

-- -----------------------------------------------------------------------------
-- Business Problem 9:
-- Identify top 5 branches with highest revenue decrease ratio comparing 2022 to 2023.
-- Formula: ((Last Year Rev - Current Year Rev) / Last Year Rev) * 100
-- -----------------------------------------------------------------------------
WITH rev_2022 AS (
    SELECT 
        Branch, 
        SUM(total) AS rev_2022
    FROM walmart
    WHERE YEAR(STR_TO_DATE(date, '%d/%m/%y')) = 2022
    GROUP BY Branch
),
rev_2023 AS (
    SELECT 
        Branch, 
        SUM(total) AS rev_2023
    FROM walmart
    WHERE YEAR(STR_TO_DATE(date, '%d/%m/%y')) = 2023
    GROUP BY Branch
)
SELECT 
    r22.Branch,
    ROUND(r22.rev_2022, 2) AS last_year_revenue,
    ROUND(r23.rev_2023, 2) AS current_year_revenue,
    ROUND(((r22.rev_2022 - r23.rev_2023) / r22.rev_2022) * 100, 2) AS revenue_decrease_pct
FROM rev_2022 r22
JOIN rev_2023 r23 ON r22.Branch = r23.Branch
WHERE r22.rev_2022 > r23.rev_2023
ORDER BY revenue_decrease_pct DESC
LIMIT 5;

-- -----------------------------------------------------------------------------
-- BONUS PROBLEM 10: Weekday vs Weekend Sales Performance
-- -----------------------------------------------------------------------------
SELECT 
    CASE 
        WHEN DAYOFWEEK(STR_TO_DATE(date, '%d/%m/%y')) IN (1, 7) THEN 'Weekend'
        ELSE 'Weekday'
    END AS day_type,
    COUNT(*) AS transaction_count,
    ROUND(SUM(total), 2) AS total_sales,
    ROUND(AVG(rating), 2) AS avg_rating,
    ROUND(AVG(total), 2) AS average_order_value
FROM walmart
GROUP BY day_type;

-- INSIGHT: Weekdays generate $853K (70.5%) vs Weekends generating $357K (29.5%).
