// Global variables
let pieChartInstance = null;
let lineChartInstance = null;
let transactions = [];

// DOM elements
const csvFileInput = document.getElementById('csvFile');
const analyticsSection = document.getElementById('analyticsSection');
const chartsSection = document.getElementById('chartsSection');
const errorMessage = document.getElementById('errorMessage');
const totalMonthlySpendEl = document.getElementById('totalMonthlySpend');
const categoryAverageEl = document.getElementById('categoryAverage');
const savingsInsightEl = document.getElementById('savingsInsight');
const exportPieChartBtn = document.getElementById('exportPieChart');
const exportLineChartBtn = document.getElementById('exportLineChart');

// File upload handler
csvFileInput.addEventListener('change', handleFileUpload);

// Export button handlers
exportPieChartBtn.addEventListener('click', () => exportChart('pieChart'));
exportLineChartBtn.addEventListener('click', () => exportChart('lineChart'));

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    hideError();
    
    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            try {
                transactions = parseTransactions(results.data);
                if (transactions.length === 0) {
                    showError('No valid transactions found in CSV file.');
                    return;
                }
                displayAnalytics();
                renderCharts();
                showSections();
            } catch (error) {
                showError('Error processing CSV: ' + error.message);
            }
        },
        error: function(error) {
            showError('Error parsing CSV file: ' + error.message);
        }
    });
}

function parseTransactions(data) {
    const parsed = [];
    
    data.forEach((row, index) => {
        try {
            // Try to find date, amount, category, and description columns
            // Handle various column name variations
            const dateStr = row.Date || row.date || row.DATE || row['Transaction Date'] || row['TransactionDate'];
            const amountStr = row.Amount || row.amount || row.AMOUNT || row['Transaction Amount'] || row['TransactionAmount'];
            const category = row.Category || row.category || row.CATEGORY || row['Category'] || 'Uncategorized';
            const description = row.Description || row.description || row.DESCRIPTION || row['Transaction Description'] || row['TransactionDescription'] || '';

            if (!dateStr || !amountStr) {
                console.warn(`Skipping row ${index + 1}: missing date or amount`);
                return;
            }

            // Parse date
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) {
                console.warn(`Skipping row ${index + 1}: invalid date`);
                return;
            }

            // Parse amount (handle negative values, currency symbols, commas)
            let amount = parseFloat(amountStr.toString().replace(/[$,]/g, ''));
            if (isNaN(amount)) {
                console.warn(`Skipping row ${index + 1}: invalid amount`);
                return;
            }

            // Normalize: if amount is positive, treat as expense (negative)
            // This handles cases where expenses are positive in the CSV
            if (amount > 0 && !row.Type && !row.type) {
                amount = -Math.abs(amount);
            }

            parsed.push({
                date: date,
                amount: amount,
                category: category.trim() || 'Uncategorized',
                description: description.trim()
            });
        } catch (error) {
            console.warn(`Error parsing row ${index + 1}:`, error);
        }
    });

    return parsed;
}

function displayAnalytics() {
    // Calculate total monthly spend (average of all months)
    const monthlyTotals = getMonthlyTotals();
    const totalMonthlySpend = monthlyTotals.length > 0
        ? monthlyTotals.reduce((sum, val) => sum + val.total, 0) / monthlyTotals.length
        : 0;

    // Calculate category averages
    const categoryTotals = getCategoryTotals();
    const categoryAverage = categoryTotals.length > 0
        ? categoryTotals.reduce((sum, cat) => sum + Math.abs(cat.total), 0) / categoryTotals.length
        : 0;

    // Calculate savings insight
    const savingsInsight = calculateSavingsInsight(monthlyTotals);

    // Update UI
    totalMonthlySpendEl.textContent = formatCurrency(Math.abs(totalMonthlySpend));
    categoryAverageEl.textContent = formatCurrency(categoryAverage);
    savingsInsightEl.textContent = savingsInsight;
}

function getMonthlyTotals() {
    const monthlyMap = new Map();

    transactions.forEach(transaction => {
        const monthKey = `${transaction.date.getFullYear()}-${String(transaction.date.getMonth() + 1).padStart(2, '0')}`;
        const monthLabel = transaction.date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

        if (!monthlyMap.has(monthKey)) {
            monthlyMap.set(monthKey, {
                label: monthLabel,
                total: 0,
                count: 0
            });
        }

        const monthData = monthlyMap.get(monthKey);
        monthData.total += Math.abs(transaction.amount);
        monthData.count++;
    });

    return Array.from(monthlyMap.values())
        .sort((a, b) => a.label.localeCompare(b.label));
}

function getCategoryTotals() {
    const categoryMap = new Map();

    transactions.forEach(transaction => {
        const category = transaction.category;
        if (!categoryMap.has(category)) {
            categoryMap.set(category, 0);
        }
        categoryMap.set(category, categoryMap.get(category) + Math.abs(transaction.amount));
    });

    return Array.from(categoryMap.entries())
        .map(([category, total]) => ({ category, total }))
        .sort((a, b) => b.total - a.total);
}

function calculateSavingsInsight(monthlyTotals) {
    if (monthlyTotals.length < 2) {
        return 'Need more data for insights';
    }

    const recentMonths = monthlyTotals.slice(-3);
    const olderMonths = monthlyTotals.slice(0, -3);

    if (olderMonths.length === 0) {
        return 'Baseline established';
    }

    const recentAvg = recentMonths.reduce((sum, m) => sum + m.total, 0) / recentMonths.length;
    const olderAvg = olderMonths.reduce((sum, m) => sum + m.total, 0) / olderMonths.length;

    const change = ((recentAvg - olderAvg) / olderAvg) * 100;

    if (change > 10) {
        return `⚠️ Spending up ${change.toFixed(1)}%`;
    } else if (change < -10) {
        return `✅ Spending down ${Math.abs(change).toFixed(1)}%`;
    } else {
        return '📊 Spending stable';
    }
}

function renderCharts() {
    renderPieChart();
    renderLineChart();
}

function renderPieChart() {
    const categoryTotals = getCategoryTotals();
    
    const ctx = document.getElementById('pieChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (pieChartInstance) {
        pieChartInstance.destroy();
    }

    const colors = generateColors(categoryTotals.length);

    pieChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categoryTotals.map(cat => cat.category),
            datasets: [{
                data: categoryTotals.map(cat => cat.total),
                backgroundColor: colors,
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = formatCurrency(context.parsed);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function renderLineChart() {
    const monthlyTotals = getMonthlyTotals();
    
    const ctx = document.getElementById('lineChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (lineChartInstance) {
        lineChartInstance.destroy();
    }

    lineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthlyTotals.map(m => m.label),
            datasets: [{
                label: 'Monthly Spending',
                data: monthlyTotals.map(m => m.total),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Spending: ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function generateColors(count) {
    const baseColors = [
        '#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe',
        '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#a8edea',
        '#fed6e3', '#ffecd2', '#fcb69f', '#ff9a9e', '#fecfef'
    ];
    
    const colors = [];
    for (let i = 0; i < count; i++) {
        colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
}

function exportChart(chartId) {
    const canvas = document.getElementById(chartId);
    if (!canvas) return;

    // Create a temporary link element
    const link = document.createElement('a');
    link.download = `expense-chart-${chartId}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2
    }).format(amount);
}

function showSections() {
    analyticsSection.classList.remove('hidden');
    chartsSection.classList.remove('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}


