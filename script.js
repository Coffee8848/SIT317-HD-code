// Pigeon Budget High-Fidelity Prototype JavaScript - Simplified

class PigeonBudget {
    constructor() {
        // 新的日预算系统
        this.budget = {
            monthlyTotal: 1000,    // 月预算总额
            dailyBase: 33.33,      // 每日基础预算 ($1000/30天)
            todayAvailable: 45.83, // 今日可用金额（包含累积）
            todayPlanned: 0,       // 今日计划花费
            todayActual: 0,        // 今日实际花费
            accumulated: 12.50,    // 累积的未花费金额
            currentDate: new Date().toISOString().split('T')[0]
        };
        
        // 计划消费记录（还未实际花费）
        this.plannedExpenses = [
            {id: 1, date: '2025-09-19', category: 'Food', description: 'Lunch plan', amount: 15.50, status: 'planned'},
            {id: 2, date: '2025-09-19', category: 'Transport', description: 'Bus fare plan', amount: 3.20, status: 'planned'}
        ];
        
        // 实际消费记录（已经花费）
        this.actualExpenses = [
            {id: 101, date: '2025-09-18', category: 'Food', description: 'Coffee yesterday', amount: 6.50, status: 'actual'},
            {id: 102, date: '2025-09-17', category: 'Entertainment', description: 'Movie ticket', amount: 18.00, status: 'actual'}
        ];
        this.selectedTransaction = null;
        this.currentPage = 1;
        this.itemsPerPage = 5;
        
        // Goals data
        this.goals = [
            {
                id: 1,
                name: "Save $1000 for Tuition",
                target: 1000,
                current: 600,
                deadline: "2025-11-30",
                category: "education"
            },
            {
                id: 2,
                name: "Emergency Fund $1500",
                target: 1500,
                current: 525,
                deadline: "2025-12-31",
                category: "emergency"
            },
            {
                id: 3,
                name: "Holiday Trip $800",
                target: 800,
                current: 640,
                deadline: "2025-10-15",
                category: "travel"
            }
        ];
        this.availableBalance = 350;
        
        this.initializeApp();
    }

    // 日预算系统核心方法
    calculateDailyBudget() {
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        const currentDay = today.getDate();
        const remainingDays = daysInMonth - currentDay + 1;
        
        // 计算今日可用预算
        const baseDaily = this.budget.monthlyTotal / daysInMonth;
        const todayTotal = baseDaily + this.budget.accumulated;
        const afterPlanned = todayTotal - this.budget.todayPlanned;
        
        return {
            dailyBase: baseDaily,
            todayTotal: todayTotal,
            afterPlanned: afterPlanned,
            remainingDays: remainingDays,
            monthProgress: (currentDay / daysInMonth) * 100
        };
    }

    updateDailyBudgetDisplay() {
        const budgetInfo = this.calculateDailyBudget();
        
        // 更新今日可用金额显示
        this.budget.todayAvailable = budgetInfo.afterPlanned;
        
        // 计算计划花费总额
        const todayPlannedTotal = this.plannedExpenses
            .filter(exp => exp.date === this.budget.currentDate)
            .reduce((sum, exp) => sum + exp.amount, 0);
        
        this.budget.todayPlanned = todayPlannedTotal;
        
        return budgetInfo;
    }

    initializeApp() {
        this.initializeBubbleClick();
        this.initializeModalHandlers();
        this.initializeFormHandlers();
        this.updateDashboard();
        this.updatePigeonBubbleSize();
        this.initializeCharts();
        this.initializeExpensesPage();
        this.initializeGoalsPage();
    }

    // Initialize Chart.js charts for Dashboard
    initializeCharts() {
        // Delay chart initialization to ensure DOM is ready
        setTimeout(() => {
            this.initializePieChart();
            this.initializeTrendChart();
        }, 100);
    }

    initializePieChart() {
        const ctx = document.getElementById('categoryPieChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Food', 'Transport', 'Entertainment', 'Others'],
                datasets: [{
                    data: [40, 25, 20, 15],
                    backgroundColor: [
                        '#4ECDC4',  // Primary green
                        '#A8E6CF',  // Light mint
                        '#2ECC71',  // Emerald
                        '#7EDDD7'   // Light green
                    ],
                    borderWidth: 3,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false // Hide default legend, use custom
                    }
                }
            }
        });
    }

    initializeTrendChart() {
        const ctx = document.getElementById('trendLineChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Spending',
                    data: [750, 820, 690, 880, 760, 820],
                    borderColor: '#4ECDC4',
                    backgroundColor: 'rgba(78, 205, 196, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Budget',
                    data: [1000, 1000, 1000, 1000, 1000, 1000],
                    borderColor: '#E74C3C',
                    borderWidth: 2,
                    borderDash: [8, 4],
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1200,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Update Pigeon Bubble Size Based on Spending
    updatePigeonBubbleSize() {
        const bubble = document.getElementById('pigeonBubble');
        if (!bubble) return;

        const budgetInfo = this.updateDailyBudgetDisplay();
        const availableAmount = budgetInfo.afterPlanned;
        
        // 基于今日剩余预算调整气泡大小和颜色
        let scale, bubbleColor;
        
        if (availableAmount <= 10) {
            // 红色警告：今日预算不足$10
            scale = 0.6;
            bubbleColor = 'linear-gradient(135deg, #E74C3C, #C0392B)';
        } else if (availableAmount <= 20) {
            // 橙色提醒：今日预算低于$20
            scale = 0.8;
            bubbleColor = 'linear-gradient(135deg, #F39C12, #E67E22)';
        } else if (availableAmount <= 35) {
            // 正常状态：接近日预算基准
            scale = 1.0;
            bubbleColor = 'var(--gradient-primary)';
        } else {
            // 绿色充裕：今日预算充足（有累积）
            scale = 1.2;
            bubbleColor = 'linear-gradient(135deg, #27AE60, #2ECC71)';
        }
        
        bubble.style.transform = `scale(${scale})`;
        bubble.style.background = bubbleColor;
        
        // 更新气泡文字提示
        const bubbleText = bubble.querySelector('.bubble-text');
        if (bubbleText) {
            bubbleText.textContent = `$${availableAmount.toFixed(0)} left today`;
        }
    }

    // Simplified Pigeon Bubble - Click Only
    initializeBubbleClick() {
        const bubble = document.getElementById('pigeonBubble');
        if (!bubble) return;

        bubble.addEventListener('click', () => {
            this.showQuickAddModal();
        });
    }

    // Modal Management
    initializeModalHandlers() {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeModal(modal));
            }
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal[style*="block"]');
                if (openModal) {
                    this.closeModal(openModal);
                }
            }
        });
    }

    showQuickAddModal() {
        // Try expenses modal first, then quick add modal
        let modal = document.getElementById('addExpenseModal') || document.getElementById('quickAddModal');
        if (modal) {
            modal.style.display = 'block';
            
            // Focus first input
            setTimeout(() => {
                const firstInput = modal.querySelector('input');
                if (firstInput) firstInput.focus();
            }, 100);
        }
    }

    closeModal(modal) {
        modal.style.display = 'none';
    }

    // Form Handling
    initializeFormHandlers() {
        const quickAddForm = document.getElementById('quickAddForm');
        if (quickAddForm) {
            quickAddForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleQuickAdd();
            });
        }
    }

    handleQuickAdd() {
        const amountInput = document.getElementById('amount');
        const categorySelect = document.getElementById('category');
        const noteInput = document.getElementById('note');

        const amount = parseFloat(amountInput.value);
        const category = categorySelect.value;
        const note = noteInput.value || 'Planned expense';

        if (amount && category) {
            // 检查是否超出今日可用预算
            const budgetInfo = this.updateDailyBudgetDisplay();
            if (amount > budgetInfo.afterPlanned) {
                this.showBudgetWarning(amount, budgetInfo.afterPlanned);
                return;
            }

            // 添加到计划消费
            const newPlannedExpense = {
                id: Date.now(),
                date: this.budget.currentDate,
                category: category,
                description: note,
                amount: amount,
                status: 'planned',
                timestamp: new Date().toISOString()
            };

            this.plannedExpenses.unshift(newPlannedExpense);
            
            // 更新预算显示
            this.updateDashboard();
            this.updatePigeonBubbleSize();
            
            // 显示计划确认和剩余预算
            const newAvailable = budgetInfo.afterPlanned - amount;
            this.showSuccessMessage(
                `📝 Planned: $${amount.toFixed(2)} for ${category}. 
                💰 Remaining today: $${newAvailable.toFixed(2)}`
            );
            
            // 关闭模态框并重置表单
            this.closeModal(document.getElementById('quickAddModal'));
            document.getElementById('quickAddForm').reset();
        }
    }

    showBudgetWarning(plannedAmount, available) {
        const overspend = plannedAmount - available;
        this.showSuccessMessage(
            `⚠️ Budget Alert! 
            You're planning $${plannedAmount.toFixed(2)} but only have $${available.toFixed(2)} left today.
            This would exceed your budget by $${overspend.toFixed(2)}.`
        );
    }

    // 新增：将计划消费转为实际消费
    markAsSpent(plannedId) {
        const planned = this.plannedExpenses.find(p => p.id === plannedId);
        if (planned) {
            // 移动到实际消费记录
            const actualExpense = {
                ...planned,
                id: Date.now() + 1000,
                status: 'actual',
                spentAt: new Date().toISOString()
            };
            
            this.actualExpenses.unshift(actualExpense);
            this.plannedExpenses = this.plannedExpenses.filter(p => p.id !== plannedId);
            
            this.updateDashboard();
            this.updatePigeonBubbleSize();
            this.showSuccessMessage(`✅ Marked as spent: ${planned.description}`);
        }
    }

    // Dashboard Updates - 更新为日预算逻辑
    updateDashboard() {
        const budgetInfo = this.updateDailyBudgetDisplay();
        
        // 更新 KPI 值
        this.updateKPICard('Today Available', `$${budgetInfo.afterPlanned.toFixed(0)}`);
        this.updateKPICard('Today Planned', `$${this.budget.todayPlanned.toFixed(0)}`);
        this.updateKPICard('Daily Base', `$${budgetInfo.dailyBase.toFixed(0)}`);
        
        // 更新进度条 - 显示日预算使用情况
        this.updateProgressBar(budgetInfo);
        
        // 更新最近计划/实际消费
        this.updateRecentTransactions();
    }

    updateProgressBar(budgetInfo) {
        const progressBar = document.querySelector('.progress-fill');
        if (progressBar) {
            // 计算今日预算使用百分比
            const usagePercentage = (this.budget.todayPlanned / budgetInfo.todayTotal) * 100;
            progressBar.style.width = `${Math.min(usagePercentage, 100)}%`;
            
            // 根据使用情况改变颜色
            if (usagePercentage > 90) {
                progressBar.style.background = 'linear-gradient(90deg, #E74C3C, #C0392B)';
            } else if (usagePercentage > 70) {
                progressBar.style.background = 'linear-gradient(90deg, #F39C12, #E67E22)';
            } else {
                progressBar.style.background = 'var(--gradient-primary)';
            }
        }
        
        // 更新预算标题
        const budgetTitle = document.querySelector('.budget-progress h3');
        if (budgetTitle) {
            budgetTitle.textContent = `Daily Budget: $${this.budget.todayPlanned.toFixed(0)}/$${budgetInfo.todayTotal.toFixed(0)} planned`;
        }
    }

    updateKPICard(title, value) {
        const cards = document.querySelectorAll('.kpi-card');
        cards.forEach(card => {
            const h3 = card.querySelector('h3');
            if (h3 && h3.textContent === title) {
                const valueElement = card.querySelector('.kpi-value');
                if (valueElement) {
                    valueElement.textContent = value;
                }
            }
        });
    }

    updateRecentTransactions() {
        const transactionList = document.querySelector('.transaction-list');
        if (transactionList) {
            transactionList.innerHTML = '';
            
            // 合并并排序计划和实际消费
            const allTransactions = [
                ...this.plannedExpenses.map(exp => ({...exp, type: 'planned'})),
                ...this.actualExpenses.slice(0, 2).map(exp => ({...exp, type: 'actual'}))
            ].sort((a, b) => new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date));
            
            allTransactions.slice(0, 3).forEach(transaction => {
                const item = document.createElement('div');
                item.className = 'transaction-item';
                
                const statusIcon = transaction.type === 'planned' ? '📝' : '✅';
                const statusText = transaction.type === 'planned' ? 'Planned' : 'Spent';
                
                item.innerHTML = `
                    <strong>${statusIcon} ${transaction.description}</strong><br>
                    <small>${transaction.date} | ${transaction.category} | $${transaction.amount.toFixed(2)} | ${statusText}</small>
                `;
                
                // 如果是计划消费，添加点击转为实际消费的功能
                if (transaction.type === 'planned') {
                    item.style.cursor = 'pointer';
                    item.style.backgroundColor = '#f8f9fa';
                    item.addEventListener('click', () => {
                        if (confirm(`Mark "${transaction.description}" as spent?`)) {
                            this.markAsSpent(transaction.id);
                        }
                    });
                }
                
                transactionList.appendChild(item);
            });
        }
    }

    showSuccessMessage(message) {
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4ECDC4;
            color: white;
            padding: 12px 20px;
            border-radius: 25px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // Expenses Page Interactivity
    initializeExpensesPage() {
        if (!window.location.pathname.includes('expenses.html')) return;
        
        this.initializeSearch();
        this.initializeTransactionTable();
        this.initializePagination();
        this.initializeTransactionDetails();
        this.initializeAddExpenseModal();
        this.initializeAddExpenseButton();
    }

    initializeAddExpenseButton() {
        const addBtn = document.getElementById('addExpenseBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.showQuickAddModal();
            });
        }
    }

    initializeSearch() {
        const searchInput = document.getElementById('searchTransactions');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTransactions(e.target.value);
            });
        }
    }

    searchTransactions(query) {
        // 合并计划和实际消费进行搜索
        const allTransactions = [
            ...this.plannedExpenses,
            ...this.actualExpenses
        ];
        
        const filteredExpenses = allTransactions.filter(expense => 
            expense.description.toLowerCase().includes(query.toLowerCase()) ||
            expense.category.toLowerCase().includes(query.toLowerCase()) ||
            (expense.tags && expense.tags.toLowerCase().includes(query.toLowerCase()))
        );
        this.renderTransactionTable(filteredExpenses);
        this.showSuccessMessage(`Found ${filteredExpenses.length} transactions`);
    }

    initializeTransactionTable() {
        // 合并计划和实际消费显示
        const allTransactions = [
            ...this.plannedExpenses,
            ...this.actualExpenses
        ];
        this.renderTransactionTable(allTransactions);
    }

    renderTransactionTable(transactions) {
        const tableContainer = document.querySelector('.transactions-table');
        if (!tableContainer) return;

        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedTransactions = transactions.slice(startIndex, endIndex);

        tableContainer.innerHTML = paginatedTransactions.map(transaction => {
            const statusIcon = transaction.status === 'planned' ? '📝' : '✅';
            const statusText = transaction.status === 'planned' ? 'Planned' : 'Spent';
            const statusClass = transaction.status === 'planned' ? 'planned-transaction' : 'actual-transaction';
            
            return `
            <div class="transaction-row ${statusClass}" data-id="${transaction.id}">
                <span class="date">${transaction.date}</span>
                <span class="category">${statusIcon} ${transaction.category}</span>
                <span class="description">${transaction.description}</span>
                <span class="tags">${transaction.tags || 'general'}</span>
                <span class="amount">-$${transaction.amount.toFixed(2)}</span>
                <span class="actions">
                    <button class="edit-btn" onclick="pigeonBudget.editTransaction(${transaction.id})">Edit</button>
                    <button class="delete-btn" onclick="pigeonBudget.deleteTransaction(${transaction.id})">Delete</button>
                </span>
            </div>`;
        }).join('');

        // Add click handlers for transaction rows
        const rows = tableContainer.querySelectorAll('.transaction-row');
        rows.forEach(row => {
            row.addEventListener('click', (e) => {
                if (!e.target.classList.contains('edit-btn') && !e.target.classList.contains('delete-btn')) {
                    const transactionId = parseInt(row.dataset.id);
                    this.selectTransaction(transactionId);
                }
            });
        });
    }

    selectTransaction(id) {
        // 在计划和实际消费中查找交易
        const allTransactions = [
            ...this.plannedExpenses,
            ...this.actualExpenses
        ];
        const transaction = allTransactions.find(t => t.id === id);
        if (!transaction) return;

        this.selectedTransaction = transaction;
        
        // Highlight selected row
        document.querySelectorAll('.transaction-row').forEach(row => {
            row.classList.remove('selected');
        });
        document.querySelector(`[data-id="${id}"]`).classList.add('selected');
        
        // Update transaction details
        this.updateTransactionDetails(transaction);
        this.showSuccessMessage(`Selected transaction: ${transaction.description}`);
    }

    updateTransactionDetails(transaction) {
        const detailContent = document.querySelector('.detail-content');
        if (!detailContent) return;

        const activeTab = document.querySelector('.tab-btn.active').textContent;
        
        switch(activeTab) {
            case 'Transaction Details':
                detailContent.innerHTML = `
                    <div class="detail-info">
                        <h3>${transaction.description}</h3>
                        <p><strong>Amount:</strong> $${transaction.amount.toFixed(2)}</p>
                        <p><strong>Category:</strong> ${transaction.category}</p>
                        <p><strong>Date:</strong> ${transaction.date}</p>
                        <p><strong>Payment Method:</strong> ${transaction.method}</p>
                        <p><strong>Tags:</strong> ${transaction.tags}</p>
                    </div>
                `;
                break;
            case 'Notes':
                detailContent.innerHTML = `
                    <div class="detail-notes">
                        <textarea placeholder="Add notes for this transaction..." 
                                  style="width: 100%; height: 100px; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
Notes for ${transaction.description}:
- Regular ${transaction.category.toLowerCase()} expense
- Tagged as: ${transaction.tags}
- Paid with ${transaction.method}
                        </textarea>
                        <button onclick="pigeonBudget.saveNotes(${transaction.id})" 
                                style="margin-top: 10px; background: #4ECDC4; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer;">
                            Save Notes
                        </button>
                    </div>
                `;
                break;
            case 'Attachments':
                detailContent.innerHTML = `
                    <div class="detail-attachments">
                        <div class="attachment-item" style="padding: 10px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 10px;">
                            📄 Receipt_${transaction.id}.pdf
                            <button onclick="pigeonBudget.viewAttachment('receipt_${transaction.id}.pdf')" 
                                    style="float: right; background: none; border: 1px solid #4ECDC4; color: #4ECDC4; padding: 4px 8px; border-radius: 12px; cursor: pointer;">
                                View
                            </button>
                        </div>
                        <div class="attachment-item" style="padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            📷 Photo_${transaction.id}.jpg
                            <button onclick="pigeonBudget.viewAttachment('photo_${transaction.id}.jpg')" 
                                    style="float: right; background: none; border: 1px solid #4ECDC4; color: #4ECDC4; padding: 4px 8px; border-radius: 12px; cursor: pointer;">
                                View
                            </button>
                        </div>
                        <button onclick="pigeonBudget.addAttachment(${transaction.id})" 
                                style="margin-top: 10px; background: #4ECDC4; color: white; border: none; padding: 8px 16px; border-radius: 20px; cursor: pointer;">
                            + Add Attachment
                        </button>
                    </div>
                `;
                break;
        }
    }

    initializeTransactionDetails() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active tab
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update content if transaction is selected
                if (this.selectedTransaction) {
                    this.updateTransactionDetails(this.selectedTransaction);
                }
            });
        });
    }

    editTransaction(id) {
        const transaction = this.expenses.find(t => t.id === id);
        if (!transaction) return;

        const newDescription = prompt(`Edit description for ${transaction.category} expense:`, transaction.description);
        if (newDescription && newDescription !== transaction.description) {
            transaction.description = newDescription;
            this.renderTransactionTable(this.expenses);
            this.showSuccessMessage(`Updated transaction: ${newDescription}`);
            
            if (this.selectedTransaction && this.selectedTransaction.id === id) {
                this.updateTransactionDetails(transaction);
            }
        }
    }

    deleteTransaction(id) {
        const transaction = this.expenses.find(t => t.id === id);
        if (!transaction) return;

        if (confirm(`Delete transaction: ${transaction.description}?`)) {
            this.expenses = this.expenses.filter(t => t.id !== id);
            this.budget.spent -= transaction.amount;
            this.budget.remaining += transaction.amount;
            
            this.renderTransactionTable(this.expenses);
            this.updatePigeonBubbleSize();
            this.showSuccessMessage(`Deleted transaction: ${transaction.description}`);
            
            // Clear details if deleted transaction was selected
            if (this.selectedTransaction && this.selectedTransaction.id === id) {
                this.selectedTransaction = null;
                document.querySelector('.detail-content').innerHTML = '<p>Select a transaction to view details</p>';
            }
        }
    }

    initializePagination() {
        const paginationContainer = document.querySelector('.pagination');
        if (!paginationContainer) return;

        const totalPages = Math.ceil(this.expenses.length / this.itemsPerPage);
        
        paginationContainer.innerHTML = `
            <button onclick="pigeonBudget.changePage(${this.currentPage - 1})" 
                    ${this.currentPage === 1 ? 'disabled' : ''}>Prev</button>
            ${Array.from({length: totalPages}, (_, i) => 
                `<button onclick="pigeonBudget.changePage(${i + 1})" 
                         class="${this.currentPage === i + 1 ? 'active' : ''}">${i + 1}</button>`
            ).join('')}
            <button onclick="pigeonBudget.changePage(${this.currentPage + 1})" 
                    ${this.currentPage === totalPages ? 'disabled' : ''}>Next</button>
        `;
    }

    changePage(page) {
        const totalPages = Math.ceil(this.expenses.length / this.itemsPerPage);
        if (page < 1 || page > totalPages) return;
        
        this.currentPage = page;
        this.renderTransactionTable(this.expenses);
        this.initializePagination();
        this.showSuccessMessage(`Page ${page} of ${totalPages}`);
    }

    initializeAddExpenseModal() {
        const modal = document.getElementById('addExpenseModal');
        const form = document.getElementById('addExpenseForm');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addNewExpense();
            });
        }
    }

    addNewExpense() {
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const description = document.getElementById('expenseDescription').value;
        const tags = document.getElementById('expenseTags').value || 'general';
        const date = document.getElementById('expenseDate').value;
        const method = document.getElementById('expenseAccount').value;

        if (amount && category && description && date && method) {
            const newExpense = {
                id: Math.max(...this.expenses.map(e => e.id)) + 1,
                date: new Date(date).toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit'}),
                category: category.charAt(0).toUpperCase() + category.slice(1),
                description: description,
                amount: amount,
                method: method.charAt(0).toUpperCase() + method.slice(1),
                tags: tags
            };

            this.expenses.unshift(newExpense);
            this.budget.spent += amount;
            this.budget.remaining -= amount;
            
            this.renderTransactionTable(this.expenses);
            this.updatePigeonBubbleSize();
            this.initializePagination();
            this.showSuccessMessage(`Added $${amount.toFixed(2)} expense: ${description}`);
            
            // Close modal and reset form
            this.closeModal(document.getElementById('addExpenseModal'));
            document.getElementById('addExpenseForm').reset();
        }
    }

    saveNotes(id) {
        this.showSuccessMessage(`Notes saved for transaction ${id}`);
    }

    viewAttachment(filename) {
        this.showSuccessMessage(`Opening attachment: ${filename}`);
    }

    addAttachment(id) {
        this.showSuccessMessage(`Add attachment dialog for transaction ${id}`);
    }

    // Goals Page Functionality
    initializeGoalsPage() {
        if (!window.location.pathname.includes('goals.html')) return;
        
        this.initializeCreateGoalButton();
        this.initializeCreateGoalModal();
        this.initializeDragAndDrop();
        this.renderGoals();
    }

    initializeCreateGoalButton() {
        const createBtn = document.getElementById('createGoalBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => {
                this.openCreateGoalModal();
            });
        }
    }

    openCreateGoalModal() {
        const modal = document.getElementById('createGoalModal');
        if (modal) {
            modal.style.display = 'block';
            
            // Set default date to next month
            const dateInput = document.getElementById('goalDeadline');
            if (dateInput) {
                const nextMonth = new Date();
                nextMonth.setMonth(nextMonth.getMonth() + 1);
                dateInput.value = nextMonth.toISOString().split('T')[0];
            }
            
            setTimeout(() => {
                const firstInput = modal.querySelector('input');
                if (firstInput) firstInput.focus();
            }, 100);
        }
    }

    initializeCreateGoalModal() {
        const form = document.getElementById('createGoalForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createNewGoal();
            });
        }
    }

    createNewGoal() {
        const name = document.getElementById('goalName').value;
        const target = parseFloat(document.getElementById('goalTarget').value);
        const deadline = document.getElementById('goalDeadline').value;
        const category = document.getElementById('goalCategory').value;

        if (name && target && deadline && category) {
            const newGoal = {
                id: Math.max(...this.goals.map(g => g.id)) + 1,
                name: name,
                target: target,
                current: 0,
                deadline: deadline,
                category: category
            };

            this.goals.push(newGoal);
            this.renderGoals();
            this.showSuccessMessage(`Created goal: ${name} - $${target}`);
            
            // Close modal and reset form
            this.closeModal(document.getElementById('createGoalModal'));
            document.getElementById('createGoalForm').reset();
        } else {
            this.showSuccessMessage('Please fill in all required fields');
        }
    }

    renderGoals() {
        // This would dynamically render goals, but for demo we'll just update existing ones
        this.updateGoalProgress();
    }

    updateGoalProgress() {
        this.goals.forEach(goal => {
            const card = document.querySelector(`[data-goal-id="${goal.id}"]`);
            if (card) {
                // Update money progress
                const moneyProgress = card.querySelector('.money-progress');
                const moneyText = card.querySelector('.progress-section .progress-text');
                if (moneyProgress && moneyText) {
                    const percentage = Math.round((goal.current / goal.target) * 100);
                    moneyProgress.style.width = `${percentage}%`;
                    moneyText.textContent = `$${goal.current} / $${goal.target} (${percentage}%)`;
                }
            }
        });
    }

    addMoneyToGoal(goalId) {
        const amount = prompt('How much money would you like to add?', '50');
        if (amount && !isNaN(amount)) {
            const goal = this.goals.find(g => g.id === goalId);
            if (goal) {
                const addAmount = parseFloat(amount);
                goal.current = Math.min(goal.current + addAmount, goal.target);
                
                this.updateGoalProgress();
                this.showSuccessMessage(`Added $${addAmount} to ${goal.name}`);
                
                // Check if goal is completed
                if (goal.current >= goal.target) {
                    setTimeout(() => {
                        this.showSuccessMessage(`🎉 Congratulations! Goal "${goal.name}" completed!`);
                    }, 1000);
                }
            }
        }
    }

    editGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal) {
            const newName = prompt('Edit goal name:', goal.name);
            if (newName && newName !== goal.name) {
                goal.name = newName;
                
                // Update the goal card title
                const card = document.querySelector(`[data-goal-id="${goalId}"]`);
                if (card) {
                    const titleElement = card.querySelector('h3');
                    if (titleElement) {
                        titleElement.textContent = newName;
                    }
                }
                
                this.showSuccessMessage(`Updated goal name to: ${newName}`);
            }
        }
    }

    // Drag and Drop Money Allocation
    initializeDragAndDrop() {
        const moneyItems = document.querySelectorAll('.money-item');
        const goalCards = document.querySelectorAll('.goal-card');

        // Make money items draggable
        moneyItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.dataset.amount);
                item.style.opacity = '0.5';
            });

            item.addEventListener('dragend', (e) => {
                item.style.opacity = '1';
            });
        });

        // Make goal cards drop zones
        goalCards.forEach(card => {
            card.addEventListener('dragover', (e) => {
                e.preventDefault();
                card.classList.add('drag-over');
            });

            card.addEventListener('dragleave', (e) => {
                card.classList.remove('drag-over');
            });

            card.addEventListener('drop', (e) => {
                e.preventDefault();
                card.classList.remove('drag-over');
                
                const amount = parseFloat(e.dataTransfer.getData('text/plain'));
                const goalId = parseInt(card.dataset.goalId);
                
                if (amount && goalId) {
                    this.allocateMoneyToGoal(goalId, amount);
                }
            });
        });
    }

    allocateMoneyToGoal(goalId, amount) {
        if (this.availableBalance >= amount) {
            const goal = this.goals.find(g => g.id === goalId);
            if (goal) {
                goal.current = Math.min(goal.current + amount, goal.target);
                this.availableBalance -= amount;
                
                // Update UI
                this.updateGoalProgress();
                this.updateAvailableBalance();
                this.showSuccessMessage(`💰 Allocated $${amount} to ${goal.name}`);
                
                // Check if goal is completed
                if (goal.current >= goal.target) {
                    setTimeout(() => {
                        this.showSuccessMessage(`🎉 Goal "${goal.name}" completed!`);
                    }, 1000);
                }
            }
        } else {
            this.showSuccessMessage(`❌ Insufficient funds. Available: $${this.availableBalance}`);
        }
    }

    updateAvailableBalance() {
        const balanceElement = document.querySelector('.available-balance');
        if (balanceElement) {
            balanceElement.textContent = `Available: $${this.availableBalance}`;
            
            // Update money items based on available balance
            const moneyItems = document.querySelectorAll('.money-item');
            moneyItems.forEach(item => {
                const amount = parseFloat(item.dataset.amount);
                if (amount > this.availableBalance) {
                    item.style.opacity = '0.3';
                    item.style.cursor = 'not-allowed';
                    item.setAttribute('draggable', 'false');
                } else {
                    item.style.opacity = '1';
                    item.style.cursor = 'grab';
                    item.setAttribute('draggable', 'true');
                }
            });
        }
    }
}

// AI Insights functionality
function getAIInsights() {
    const initialContainer = document.getElementById('aiInsightsInitial');
    const loadingContainer = document.getElementById('aiInsightsLoading');
    const resultsContainer = document.getElementById('aiInsightsResults');
    
    // Hide initial state, show loading state
    if (initialContainer) initialContainer.style.display = 'none';
    if (loadingContainer) loadingContainer.style.display = 'block';
    if (resultsContainer) resultsContainer.style.display = 'none';
    
    // Simulate AI processing time
    setTimeout(() => {
        showAIResults();
    }, 2000);
}

function showAIResults() {
    const initialContainer = document.getElementById('aiInsightsInitial');
    const loadingContainer = document.getElementById('aiInsightsLoading');
    const resultsContainer = document.getElementById('aiInsightsResults');
    
    // Analyze budget data for insights
    const currentMonth = new Date().toISOString().slice(0, 7);
    const actualExpenses = JSON.parse(localStorage.getItem('actualExpenses')) || [];
    const plannedExpenses = JSON.parse(localStorage.getItem('plannedExpenses')) || [];
    
    // Calculate current month spending
    const currentMonthActual = actualExpenses
        .filter(expense => expense.date.startsWith(currentMonth))
        .reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    
    const currentMonthPlanned = plannedExpenses
        .filter(expense => expense.date.startsWith(currentMonth))
        .reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    
    // Get budget calculation from main class if available
    let budgetData;
    if (window.pigeonBudget) {
        budgetData = window.pigeonBudget.calculateDailyBudget();
    } else {
        // Fallback calculation
        budgetData = {
            available: 33.33,
            dailyBase: 33.33,
            accumulated: 0
        };
    }
    
    // Generate AI insights based on data
    const insights = generateInsights(budgetData, currentMonthActual, currentMonthPlanned, actualExpenses, plannedExpenses);
    
    // Hide loading, show results
    if (loadingContainer) loadingContainer.style.display = 'none';
    if (resultsContainer) {
        resultsContainer.style.display = 'block';
        resultsContainer.innerHTML = `
            <div class="insights-grid">
                ${insights.map(insight => `
                    <div class="insight-card ${insight.type}">
                        <h4>${insight.title}</h4>
                        <p>${insight.message}</p>
                        <div class="confidence">Confidence: ${insight.confidence}%</div>
                    </div>
                `).join('')}
            </div>
            <button class="refresh-insights-btn" onclick="refreshAIInsights()">
                🔄 Refresh Insights
            </button>
        `;
    }
}

function refreshAIInsights() {
    const initialContainer = document.getElementById('aiInsightsInitial');
    const loadingContainer = document.getElementById('aiInsightsLoading');
    const resultsContainer = document.getElementById('aiInsightsResults');
    
    // Reset to initial state
    if (initialContainer) initialContainer.style.display = 'block';
    if (loadingContainer) loadingContainer.style.display = 'none';
    if (resultsContainer) resultsContainer.style.display = 'none';
}

function generateInsights(budgetData, actualSpent, plannedSpent, actualExpenses, plannedExpenses) {
    const insights = [];
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const dayOfMonth = today.getDate();
    const monthlyBudget = 1000;
    
    // Budget Performance Insight
    const spendingRate = actualSpent / monthlyBudget;
    const timeRate = dayOfMonth / daysInMonth;
    
    if (spendingRate < timeRate * 0.8) {
        insights.push({
            type: 'positive',
            title: '🎉 Great Budget Control!',
            message: `You're spending ${Math.round((1 - spendingRate/timeRate) * 100)}% less than expected for this time of month. You're on track for significant savings!`,
            confidence: 92
        });
    } else if (spendingRate > timeRate * 1.2) {
        insights.push({
            type: 'urgent',
            title: '⚠️ Budget Alert',
            message: `You're spending ${Math.round((spendingRate/timeRate - 1) * 100)}% more than planned. Consider reviewing your upcoming expenses to stay on track.`,
            confidence: 88
        });
    }
    
    // Planning vs Actual Insight
    if (plannedSpent > actualSpent * 1.5) {
        insights.push({
            type: 'opportunity',
            title: '💡 Planning Opportunity',
            message: `You've planned $${plannedSpent.toFixed(2)} but only spent $${actualSpent.toFixed(2)}. Great job thinking ahead! This planning helps avoid impulse purchases.`,
            confidence: 85
        });
    }
    
    // Daily Budget Insight
    if (budgetData.available > budgetData.dailyBase * 1.5) {
        insights.push({
            type: 'positive',
            title: '💰 Budget Surplus',
            message: `You have $${budgetData.available.toFixed(2)} available today - that's ${Math.round((budgetData.available / budgetData.dailyBase - 1) * 100)}% above your daily base! Consider saving this extra or planning a treat.`,
            confidence: 90
        });
    } else if (budgetData.available < budgetData.dailyBase * 0.5) {
        insights.push({
            type: 'urgent',
            title: '📉 Low Daily Budget',
            message: `Your daily available budget ($${budgetData.available.toFixed(2)}) is below your base amount. Try to limit spending today to get back on track.`,
            confidence: 87
        });
    }
    
    // Expense Category Analysis
    if (actualExpenses.length > 0) {
        const categories = {};
        actualExpenses.forEach(expense => {
            categories[expense.category] = (categories[expense.category] || 0) + parseFloat(expense.amount);
        });
        
        const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
        if (topCategory && topCategory[1] > monthlyBudget * 0.3) {
            insights.push({
                type: 'suggestion',
                title: '📊 Category Focus',
                message: `${topCategory[0]} is your biggest expense category at $${topCategory[1].toFixed(2)}. Consider setting a specific budget limit for this category to improve control.`,
                confidence: 83
            });
        }
    }
    
    // Log-before-you-buy success
    if (plannedExpenses.length > actualExpenses.length) {
        insights.push({
            type: 'positive',
            title: '🎯 Planning Success',
            message: `You're using the "log-before-you-buy" approach effectively! You've planned ${plannedExpenses.length} expenses but only executed ${actualExpenses.length}. This prevents overspending.`,
            confidence: 94
        });
    }
    
    // Default insight if no specific patterns found
    if (insights.length === 0) {
        insights.push({
            type: 'suggestion',
            title: '📈 Getting Started',
            message: 'Start using the "log-before-you-buy" feature more! Plan your expenses before making them to see how they impact your daily budget.',
            confidence: 75
        });
    }
    
    return insights.slice(0, 4); // Limit to 4 insights
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.pigeonBudget = new PigeonBudget();
});