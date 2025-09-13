document.addEventListener('DOMContentLoaded', () => {
    // --- Proteção de Rota ---
    if (typeof userPermissions === 'undefined' || sessionStorage.getItem('userRole') !== 'adm') {
        alert('Acesso negado. Esta página é apenas para administradores.');
        window.location.href = 'index.html';
        return;
    }

    // --- Funções de Dados ---
    const getUsersFromStorage = () => {
        const usersJSON = localStorage.getItem('appUsers');
        try {
            return usersJSON ? JSON.parse(usersJSON) : {};
        } catch (e) {
            return {};
        }
    };

    const getLogsFromStorage = () => {
        const logsJSON = localStorage.getItem('appActivityLog');
        try {
            return logsJSON ? JSON.parse(logsJSON) : [];
        } catch (e) {
            return [];
        }
    };

    // --- Funções de Renderização ---
    const renderActivityChart = () => {
        const logs = getLogsFromStorage();
        const activityByDay = {};

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateString = d.toISOString().split('T')[0];
            activityByDay[dateString] = 0;
        }

        logs.forEach(log => {
            const logDate = log.timestamp.split('T')[0];
            if (activityByDay.hasOwnProperty(logDate)) {
                activityByDay[logDate]++;
            }
        });

        const chartLabels = Object.keys(activityByDay).map(date => {
            const [year, month, day] = date.split('-');
            return `${day}/${month}`;
        });
        const chartData = Object.values(activityByDay);

        const ctx = document.getElementById('activity-chart').getContext('2d');

        if (window.myActivityChart instanceof Chart) {
            window.myActivityChart.destroy();
        }

        window.myActivityChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Atividades',
                    data: chartData,
                    backgroundColor: 'rgba(156, 39, 176, 0.6)',
                    borderColor: 'rgba(156, 39, 176, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#a0a0a0', stepSize: 1 }, grid: { color: '#333' } },
                    x: { ticks: { color: '#a0a0a0' }, grid: { display: false } }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: { backgroundColor: '#121212', titleColor: '#9c27b0', bodyColor: '#e0e0e0' }
                }
            }
        });
    };

    const renderDashboard = () => {
        const users = getUsersFromStorage();
        const userCount = Object.keys(users).length;
        document.getElementById('user-count').textContent = userCount;

        renderActivityChart();

        const logs = getLogsFromStorage();
        const recentLogs = logs.slice(0, 5);
        const logListContainer = document.getElementById('recent-logs-list');
        logListContainer.innerHTML = '';

        if (recentLogs.length === 0) {
            logListContainer.innerHTML = '<p style="text-align: center; color: var(--cor-texto-secundario);">Nenhuma atividade registrada.</p>';
        } else {
            recentLogs.forEach(log => {
                const logItem = document.createElement('div');
                logItem.className = 'log-item';
                const formattedDate = new Date(log.timestamp).toLocaleString('pt-BR');
                logItem.innerHTML = `
                    <p class="log-action">${log.action}</p>
                    <p class="log-meta">Por: <strong>${log.admin}</strong> em ${formattedDate}</p>
                `;
                logListContainer.appendChild(logItem);
            });
        }
    };

    // --- Inicialização ---
    renderDashboard();
});