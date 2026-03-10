document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('expense-form');
    const messageDiv = document.getElementById('form-message');

    // Set today's date as default
    document.getElementById('date').valueAsDate = new Date();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Clear previous messages
        messageDiv.className = 'message';
        messageDiv.textContent = '';
        messageDiv.style.display = 'none';

        const date = document.getElementById('date').value;
        const category = document.getElementById('category').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const description = document.getElementById('description').value.trim();

        // Validation
        if (!date || !category || isNaN(amount) || amount <= 0 || !description) {
            showMessage('error', 'Please fill in all fields correctly. Amount must be > 0.');
            return;
        }

        const expenseData = {
            date,
            category,
            amount,
            description
        };

        try {
            // Note: Since api.php is in the same directory, we can use a relative path
            const response = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(expenseData)
            });

            const result = await response.json();

            if (result.status === 'success') {
                showMessage('success', result.message);
                form.reset();
                document.getElementById('date').valueAsDate = new Date();
                fetchExpenses();
            } else {
                showMessage('error', result.message || 'Error saving expense.');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('error', 'Network error. Could not connect to the server.');
        }
    });

    // --- Expense Table Logic ---

    const expensesTbody = document.getElementById('expenses-tbody');
    const noExpensesDiv = document.getElementById('no-expenses');
    const totalAmountSpan = document.getElementById('total-amount');

    async function fetchExpenses() {
        try {
            const response = await fetch('api.php');
            const result = await response.json();

            if (result.status === 'success') {
                renderExpenses(result.data);
            } else {
                showMessage('error', result.message || 'Error fetching expenses.');
            }
        } catch (error) {
            console.error('Error fetching expenses:', error);
        }
    }

    function renderExpenses(expenses) {
        expensesTbody.innerHTML = '';
        let total = 0;

        if (expenses.length === 0) {
            noExpensesDiv.style.display = 'block';
            expensesTbody.parentElement.style.display = 'none';
            totalAmountSpan.textContent = '0.00';
            return;
        }

        noExpensesDiv.style.display = 'none';
        expensesTbody.parentElement.style.display = 'table';

        expenses.forEach(expense => {
            const tr = document.createElement('tr');

            // Format date
            const dateObj = new Date(expense.date);
            const dateStr = dateObj.toLocaleDateString();

            // Category styling logic
            const catLower = expense.category.toLowerCase();
            const badgeClass = `cat-badge cat-${catLower}`;

            const amount = parseFloat(expense.amount);
            total += amount;

            tr.innerHTML = `
                <td>${dateStr}</td>
                <td><span class="${badgeClass}">${expense.category}</span></td>
                <td>${escapeHTML(expense.description)}</td>
                <td class="amount-col">$${amount.toFixed(2)}</td>
                <td>
                    <button class="action-btn delete-btn" onclick="deleteExpense(${expense.id})">Delete</button>
                </td>
            `;
            expensesTbody.appendChild(tr);
        });

        totalAmountSpan.textContent = total.toFixed(2);
    }

    // Add delete function to window so the onclick handler works
    window.deleteExpense = async function (id) {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        try {
            // we will need to add DELETE logic to api.php shortly
            const response = await fetch('api.php', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id })
            });
            const result = await response.json();

            if (result.status === 'success') {
                showMessage('success', 'Expense deleted.');
                fetchExpenses();
            } else {
                showMessage('error', result.message || 'Error deleting expense.');
            }
        } catch (error) {
            console.error('Error deleting expense:', error);
            showMessage('error', 'Network error.');
        }
    }

    // Utility to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g,
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // --- Chart Logic --- //
    let categoryChartInstance = null;
    let monthlyChartInstance = null;

    function updateCharts(expenses) {
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');

        // 1. Process data for Category Chart
        const categoryData = {};
        expenses.forEach(exp => {
            categoryData[exp.category] = (categoryData[exp.category] || 0) + parseFloat(exp.amount);
        });

        const catLabels = Object.keys(categoryData);
        const catValues = Object.values(categoryData);
        // Colors corresponding to badge colors but brighter for charts
        const catColors = {
            'Food': '#ef4444',
            'Travel': '#4f46e5',
            'Shopping': '#ec4899',
            'Bills': '#f59e0b',
            'Other': '#6b7280'
        };
        const catBgColors = catLabels.map(label => catColors[label] || '#9ca3af');

        if (categoryChartInstance) {
            categoryChartInstance.destroy();
        }

        categoryChartInstance = new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: catLabels,
                datasets: [{
                    data: catValues,
                    backgroundColor: catBgColors,
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });

        // 2. Process data for Monthly Chart
        const monthlyData = {};
        expenses.forEach(exp => {
            // Use local date parsing
            const dateObj = new Date(exp.date);
            // Format format: 'YYYY-MM'
            const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
            monthlyData[monthKey] = (monthlyData[monthKey] || 0) + parseFloat(exp.amount);
        });

        // Sort months ascending
        const sortedMonths = Object.keys(monthlyData).sort();
        const monthValues = sortedMonths.map(m => monthlyData[m]);

        // Map YYYY-MM to readable strings
        const monthLabels = sortedMonths.map(m => {
            const [y, mo] = m.split('-');
            const d = new Date(y, parseInt(mo) - 1);
            return d.toLocaleString('default', { month: 'short', year: 'numeric' });
        });

        if (monthlyChartInstance) {
            monthlyChartInstance.destroy();
        }

        monthlyChartInstance = new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: monthLabels,
                datasets: [{
                    label: 'Total Spent ($)',
                    data: monthValues,
                    backgroundColor: '#4f46e5',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    // Modify renderExpenses to also update charts
    const originalRenderExpenses = renderExpenses;
    renderExpenses = function (expenses) {
        originalRenderExpenses(expenses);
        updateCharts(expenses);
    };

    // Initial fetch
    fetchExpenses();

    function showMessage(type, text) {
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = text;
        messageDiv.style.display = 'block';

        // Auto hide success message after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 3000);
        }
    }
});
