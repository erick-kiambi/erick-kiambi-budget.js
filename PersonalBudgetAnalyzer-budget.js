const expenses = [
    { id: 1, description: "Rent", amount: 25000, category: "Housing", date: "2026-03-01" },
    { id: 2, description: "Supermarket", amount: 6500, category: "Food", date: "2026-03-03" },
    { id: 3, description: "Electricity", amount: 3200, category: "Utilities", date: "2026-03-05" },
    { id: 4, description: "Uber rides", amount: 2100, category: "Transport", date: "2026-03-08" },
    { id: 5, description: "Restaurant", amount: 3800, category: "Food", date: "2026-03-10" },
    { id: 6, description: "Gym", amount: 3500, category: "Health", date: "2026-03-12" },
    { id: 7, description: "Online course", amount: 4000, category: "Education", date: "2026-03-15" },
    { id: 8, description: "Groceries", amount: 4200, category: "Food", date: "2026-03-18" },
    { id: 9, description: "Internet", amount: 2500, category: "Utilities", date: "2026-03-20" },
    { id: 10, description: "Bus fare", amount: 800, category: "Transport", date: "2026-03-22" }
];

// ============================================
// TASK 1: Fetch Exchange Rates
// ============================================

async function fetchRates() {
    try {
        const response = await fetch(
            "https://api.exchangerate-api.com/v4/latest/KES"
        );

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        return {
            USD: data.rates.USD,
            EUR: data.rates.EUR,
            GBP: data.rates.GBP
        };

    } catch (error) {
        console.error("Failed to fetch exchange rates:", error.message);
        return null;
    }
}


// ============================================
// TASK 2: Calculation Functions
// ============================================

// Get total spending by category
function getTotalByCategory(expenses) {
    return expenses.reduce((totals, expense) => {
        if (!totals[expense.category]) {
            totals[expense.category] = 0;
        }

        totals[expense.category] += expense.amount;

        return totals;
    }, {});
}


// Get the largest expense
function getLargestExpense(expenses) {
    return expenses.reduce((largest, expense) => {
        return expense.amount > largest.amount ? expense : largest;
    });
}


// Get total spending
function getTotal(expenses) {
    return expenses.reduce((total, expense) => {
        return total + expense.amount;
    }, 0);
}


// ============================================
// TASK 3: Currency Conversion
// ============================================

function convertAmount(amountKES, rates) {
    return {
        KES: amountKES,
        USD: (amountKES * rates.USD).toFixed(2),
        EUR: (amountKES * rates.EUR).toFixed(2),
        GBP: (amountKES * rates.GBP).toFixed(2)
    };
}


// ============================================
// Helper Functions
// ============================================

// Format numbers with commas
function formatKES(amount) {
    return amount.toLocaleString("en-KE");
}


// Create proportional bar chart
function createBar(amount, total) {
    const maxBars = 22;

    const barLength = Math.round((amount / total) * maxBars);

    return "█".repeat(Math.max(1, barLength));
}


// ============================================
// TASK 4: Run Analysis
// ============================================

async function runAnalysis() {
    try {
        // Fetch exchange rates
        const rates = await fetchRates();

        if (!rates) {
            throw new Error("Exchange rates could not be retrieved.");
        }

        // Calculate summaries
        const total = getTotal(expenses);
        const categoryTotals = getTotalByCategory(expenses);
        const largestExpense = getLargestExpense(expenses);
        const converted = convertAmount(total, rates);

        // Sort categories from highest to lowest spending
        const sortedCategories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1]);

        // Get top 3 expenses without modifying original array
        const topThree = [...expenses]
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 3);

        // ========================================
        // REPORT
        // ========================================

        console.log("=============================================");
        console.log("  PERSONAL BUDGET ANALYSIS - MARCH 2026");
        console.log("=============================================");

        console.log(
            `  Total Expenses : KES ${formatKES(converted.KES)}`
        );

        console.log(
            `  In USD         : $${converted.USD}`
        );

        console.log(
            `  In EUR         : €${converted.EUR}`
        );

        console.log(
            `  In GBP         : £${converted.GBP}`
        );

        console.log(
            `  Largest        : ${largestExpense.description} - KES ${formatKES(largestExpense.amount)}`
        );

        console.log("");
        console.log("  Spending by Category:");

        sortedCategories.forEach(([category, amount]) => {
            const percentage = ((amount / total) * 100).toFixed(1);
            const bar = createBar(amount, total);

            console.log(
                `  ${category.padEnd(14)} ${bar.padEnd(22)} KES ${formatKES(amount).padStart(8)} (${percentage}%)`
            );
        });

        console.log("");
        console.log("  Top 3 Expenses:");

        topThree.forEach((expense, index) => {
            console.log(
                `  ${index + 1}. ${expense.description.padEnd(16)} KES ${formatKES(expense.amount)}`
            );
        });

        console.log("=============================================");

    } catch (error) {
        console.error("Analysis failed:", error.message);
    }
}


// ============================================
// Start Program
// ============================================

runAnalysis();
