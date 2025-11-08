# Expense Insight – Personal Spending Analytics

A modern web application for analyzing personal spending patterns from bank transaction CSV files. Upload your transaction data and get instant insights with beautiful visualizations.

## Features

- 📊 **Category-wise Spending Pie Chart** - Visualize your spending distribution across different categories
- 📈 **Monthly Spending Trend Line Graph** - Track your spending patterns over time
- 💰 **Total Monthly Spend** - Average monthly spending calculation
- 📉 **Category Averages** - Average spending per category
- 💡 **Savings Insights** - Intelligent analysis of spending trends
- 📸 **PNG Export** - Export chart snapshots as PNG images

## Setup

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. No build process or installation required - it works directly in the browser!

## CSV Format

The application expects a CSV file with the following columns:

### Required Columns
- **Date** - Transaction date (format: YYYY-MM-DD, MM/DD/YYYY, or any standard date format)
- **Amount** - Transaction amount (can include currency symbols and commas)

### Optional Columns
- **Category** - Spending category (defaults to "Uncategorized" if missing)
- **Description** - Transaction description

### Column Name Variations

The app is flexible and accepts various column name formats:
- `Date`, `date`, `DATE`, `Transaction Date`, `TransactionDate`
- `Amount`, `amount`, `AMOUNT`, `Transaction Amount`, `TransactionAmount`
- `Category`, `category`, `CATEGORY`
- `Description`, `description`, `DESCRIPTION`, `Transaction Description`, `TransactionDescription`

### Example CSV

```csv
Date,Amount,Category,Description
2024-01-15,-45.50,Groceries,Whole Foods Market
2024-01-18,-120.00,Transportation,Uber rides
2024-01-20,-25.99,Entertainment,Netflix subscription
2024-02-01,-89.75,Groceries,Trader Joe's
2024-02-05,-15.00,Coffee,Starbucks
```

### Notes
- Amounts can be positive or negative (the app handles both)
- If amounts are positive, they're treated as expenses (converted to negative)
- Dates are automatically parsed from various formats
- Empty rows are automatically skipped

## Usage

1. Click "Upload CSV File" button
2. Select your bank transaction CSV file
3. View your analytics and charts automatically generated
4. Click "Export PNG" buttons to save chart images

## Technologies Used

- **HTML5** - Structure
- **CSS3** - Modern, responsive styling
- **JavaScript (ES6+)** - Application logic
- **Chart.js** - Data visualization
- **PapaParse** - CSV parsing
- **html2canvas** - PNG export functionality

## Browser Compatibility

Works in all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Features in Detail

### Analytics Dashboard
- **Total Monthly Spend**: Average of all monthly spending totals
- **Category Average**: Average spending per category
- **Savings Insight**: 
  - Compares recent 3 months vs previous months
  - Shows spending trends (up, down, or stable)
  - Provides actionable insights

### Visualizations
- **Pie Chart**: Interactive category distribution with percentages
- **Line Chart**: Monthly spending trends with smooth curves
- Both charts are fully responsive and interactive

### Export Functionality
- Export individual charts as PNG images
- High-quality image output
- Automatic file naming with timestamps

## License

This project is open source and available for personal and commercial use.

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.


