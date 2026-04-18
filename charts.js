// ============================================================
// CHARTS.JS — Chart Rendering for Error & Fault Logging
// Uses Chart.js v4 via CDN
// ============================================================

let trendChartInstance = null;
let distributionChartInstance = null;

function getChartColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    gridColor: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(148, 163, 184, 0.15)',
    textColor: isDark ? '#94a3b8' : '#475569',
    tooltipBg: isDark ? '#1e293b' : '#ffffff',
    tooltipBorder: isDark ? 'rgba(99, 102, 241, 0.2)' : 'rgba(0, 0, 0, 0.1)',
    tooltipTitle: isDark ? '#f1f5f9' : '#0f172a',
    tooltipBody: isDark ? '#94a3b8' : '#475569',
  };
}

function initTrendChart(logs, days = 7) {
  const canvas = document.getElementById('trendChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const trendData = calculateTrendData(logs, days);
  const colors = getChartColors();

  if (trendChartInstance) {
    trendChartInstance.destroy();
  }

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: trendData.map(d => d.date),
      datasets: [
        {
          label: 'Critical',
          data: trendData.map(d => d.critical),
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ef4444',
          pointBorderColor: '#ef4444',
          pointBorderWidth: 2,
        },
        {
          label: 'High',
          data: trendData.map(d => d.high),
          borderColor: '#f97316',
          backgroundColor: 'rgba(249, 115, 22, 0.08)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#f97316',
          pointBorderColor: '#f97316',
        },
        {
          label: 'Medium',
          data: trendData.map(d => d.medium),
          borderColor: '#eab308',
          backgroundColor: 'rgba(234, 179, 8, 0.06)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#eab308',
          pointBorderColor: '#eab308',
        },
        {
          label: 'Low',
          data: trendData.map(d => d.low),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.06)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#3b82f6',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: colors.textColor,
            font: { family: "'Inter', sans-serif", size: 11, weight: 500 },
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 20,
          },
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipTitle,
          bodyColor: colors.tooltipBody,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 },
          bodyFont: { family: "'Inter', sans-serif", size: 11 },
          displayColors: true,
          boxPadding: 4,
        },
      },
      scales: {
        x: {
          grid: { color: colors.gridColor, drawBorder: false },
          ticks: {
            color: colors.textColor,
            font: { family: "'Inter', sans-serif", size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: colors.gridColor, drawBorder: false },
          ticks: {
            color: colors.textColor,
            font: { family: "'Inter', sans-serif", size: 11 },
            stepSize: 1,
          },
        },
      },
    },
  });
}

function initDistributionChart(logs) {
  const canvas = document.getElementById('distributionChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const distribution = calculateFaultDistribution(logs);
  const colors = getChartColors();

  if (distributionChartInstance) {
    distributionChartInstance.destroy();
  }

  distributionChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: distribution.map(d => d.name),
      datasets: [{
        data: distribution.map(d => d.count),
        backgroundColor: distribution.map(d => d.color),
        borderColor: 'transparent',
        borderWidth: 2,
        hoverBorderColor: '#fff',
        hoverBorderWidth: 2,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: colors.textColor,
            font: { family: "'Inter', sans-serif", size: 10, weight: 500 },
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 12,
            boxWidth: 8,
          },
        },
        tooltip: {
          backgroundColor: colors.tooltipBg,
          titleColor: colors.tooltipTitle,
          bodyColor: colors.tooltipBody,
          borderColor: colors.tooltipBorder,
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 },
          bodyFont: { family: "'Inter', sans-serif", size: 11 },
          callbacks: {
            label: function (context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              return ` ${context.label}: ${context.parsed} (${percentage}%)`;
            },
          },
        },
      },
    },
  });
}

function updateChartsTheme() {
  if (trendChartInstance) {
    const colors = getChartColors();
    trendChartInstance.options.plugins.legend.labels.color = colors.textColor;
    trendChartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    trendChartInstance.options.plugins.tooltip.titleColor = colors.tooltipTitle;
    trendChartInstance.options.plugins.tooltip.bodyColor = colors.tooltipBody;
    trendChartInstance.options.plugins.tooltip.borderColor = colors.tooltipBorder;
    trendChartInstance.options.scales.x.grid.color = colors.gridColor;
    trendChartInstance.options.scales.x.ticks.color = colors.textColor;
    trendChartInstance.options.scales.y.grid.color = colors.gridColor;
    trendChartInstance.options.scales.y.ticks.color = colors.textColor;
    trendChartInstance.update('none');
  }
  if (distributionChartInstance) {
    const colors = getChartColors();
    distributionChartInstance.options.plugins.legend.labels.color = colors.textColor;
    distributionChartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    distributionChartInstance.options.plugins.tooltip.titleColor = colors.tooltipTitle;
    distributionChartInstance.options.plugins.tooltip.bodyColor = colors.tooltipBody;
    distributionChartInstance.options.plugins.tooltip.borderColor = colors.tooltipBorder;
    distributionChartInstance.update('none');
  }
}
