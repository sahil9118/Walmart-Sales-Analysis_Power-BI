/**
 * Walmart Sales Analysis - Power BI Interactive Application
 * Implements exact visual representation, DAX aggregations, and interactive cross-filtering.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ensure data is loaded
  if (typeof WALMART_DATA === 'undefined') {
    console.error('WALMART_DATA is not defined. Please check data.js.');
    return;
  }

  const { records, branches, categories, payment_methods, shifts } = WALMART_DATA;

  // Active Filter State
  const filters = {
    branch: 'ALL',
    category: 'ALL',
    shift: 'ALL',
    payment: 'ALL',
    daytype: 'ALL',
    trendBranch: 'ALL',
    catBranch: 'ALL'
  };

  // Chart instances container
  const charts = {};

  // DOM Elements
  const slicerBranch = document.getElementById('slicer-branch');
  const slicerCategory = document.getElementById('slicer-category');
  const slicerShift = document.getElementById('slicer-shift');
  const slicerPayment = document.getElementById('slicer-payment');
  const slicerDayType = document.getElementById('slicer-daytype');
  const miniBranchTrend = document.getElementById('mini-branch-trend');
  const miniBranchCat = document.getElementById('mini-branch-cat');
  const btnReset = document.getElementById('btn-reset');
  const filterStatus = document.getElementById('filter-status');

  const kpiSales = document.getElementById('kpi-sales');
  const kpiSalesExact = document.getElementById('kpi-sales-exact');
  const kpiTransactions = document.getElementById('kpi-transactions');
  const kpiRating = document.getElementById('kpi-rating');
  const kpiCustomers = document.getElementById('kpi-customers');

  const barWeekday = document.getElementById('bar-weekday');
  const barWeekend = document.getElementById('bar-weekend');
  const valWeekday = document.getElementById('val-weekday');
  const valWeekend = document.getElementById('val-weekend');
  const pctWeekend = document.getElementById('pct-weekend');

  // Modals
  const modalSql = document.getElementById('modal-sql');
  const modalTable = document.getElementById('modal-table');
  const btnToggleSql = document.getElementById('btn-toggle-sql');
  const btnToggleTable = document.getElementById('btn-toggle-table');
  const btnCloseSql = document.getElementById('btn-close-sql');
  const btnCloseTable = document.getElementById('btn-close-table');
  const rawTableBody = document.getElementById('raw-table-body');
  const tableRowCount = document.getElementById('table-row-count');

  // Initialize Slicers
  function initSlicers() {
    branches.forEach(b => {
      slicerBranch.add(new Option(b, b));
      miniBranchTrend.add(new Option(b, b));
      miniBranchCat.add(new Option(b, b));
    });

    categories.forEach(c => {
      slicerCategory.add(new Option(c, c));
    });
  }

  // Filter Data based on current filter state
  function getFilteredData() {
    return records.filter(r => {
      if (filters.branch !== 'ALL' && r.Branch !== filters.branch) return false;
      if (filters.category !== 'ALL' && r.category !== filters.category) return false;
      if (filters.shift !== 'ALL' && r.shift !== filters.shift) return false;
      if (filters.payment !== 'ALL' && r.payment_method !== filters.payment) return false;
      if (filters.daytype !== 'ALL' && r.day_type !== filters.daytype) return false;
      return true;
    });
  }

  // Format Helpers
  function formatCurrency(val) {
    if (val >= 1000000) {
      return (val / 1000000).toFixed(2) + 'M';
    } else if (val >= 1000) {
      return (val / 1000).toFixed(2) + 'K';
    }
    return val.toFixed(2);
  }

  function formatMoney(val) {
    return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Update Top KPIs
  function updateKPIs(data) {
    const totalSales = data.reduce((acc, r) => acc + r.total, 0);
    const totalTransactions = data.length;
    const avgRating = totalTransactions > 0 
      ? (data.reduce((acc, r) => acc + r.rating, 0) / totalTransactions).toFixed(2) 
      : '0.00';
    
    // In our dataset, each invoice is unique
    const uniqueCust = new Set(data.map(r => r.invoice_id)).size;

    kpiSales.textContent = formatCurrency(totalSales);
    kpiSalesExact.textContent = formatMoney(totalSales);
    kpiTransactions.textContent = totalTransactions.toLocaleString();
    kpiRating.textContent = avgRating;
    kpiCustomers.textContent = uniqueCust.toLocaleString();

    filterStatus.textContent = `Showing ${totalTransactions.toLocaleString()} of 9,969 transactions`;
  }

  // 1. Sales Trend Line Chart
  function updateSalesTrend(data) {
    let trendData = data;
    if (filters.trendBranch !== 'ALL') {
      trendData = data.filter(r => r.Branch === filters.trendBranch);
    }

    // Group by month
    const monthsMap = {};
    trendData.forEach(r => {
      const m = r.month;
      monthsMap[m] = (monthsMap[m] || 0) + r.total;
    });

    const sortedMonths = Object.keys(monthsMap).sort();
    const labels = sortedMonths.map(m => m.slice(2)); // '19-01' style
    const values = sortedMonths.map(m => monthsMap[m]);

    if (charts.salesTrend) {
      charts.salesTrend.data.labels = labels;
      charts.salesTrend.data.datasets[0].data = values;
      charts.salesTrend.update();
    } else {
      const ctx = document.getElementById('chart-sales-trend').getContext('2d');
      charts.salesTrend = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Sales',
            data: values,
            borderColor: '#7c22ce',
            backgroundColor: 'rgba(124, 34, 206, 0.08)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.25,
            pointRadius: 2,
            pointHoverRadius: 5
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Sales: ${formatMoney(ctx.parsed.y)}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: val => formatCurrency(val),
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 9 }, maxRotation: 90 },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 2. Sales by Branch Column Chart
  function updateSalesByBranch(data) {
    const branchMap = {};
    data.forEach(r => {
      branchMap[r.Branch] = (branchMap[r.Branch] || 0) + r.total;
    });

    // Top 15 branches
    const sortedBranches = Object.keys(branchMap)
      .sort((a, b) => branchMap[b] - branchMap[a])
      .slice(0, 15);

    const labels = sortedBranches;
    const values = sortedBranches.map(b => branchMap[b]);

    if (charts.salesBranch) {
      charts.salesBranch.data.labels = labels;
      charts.salesBranch.data.datasets[0].data = values;
      charts.salesBranch.update();
    } else {
      const ctx = document.getElementById('chart-sales-branch').getContext('2d');
      charts.salesBranch = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Sales',
            data: values,
            backgroundColor: '#86269b',
            borderRadius: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Sales: ${formatMoney(ctx.parsed.y)}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: val => formatCurrency(val),
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 9 }, maxRotation: 90 },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 3. Highest Sales byt Low Rating by Category (Combo Chart)
  function updateCategoryCombo(data) {
    const catMap = {};
    categories.forEach(c => {
      catMap[c] = { sales: 0, ratingSum: 0, count: 0 };
    });

    data.forEach(r => {
      if (catMap[r.category]) {
        catMap[r.category].sales += r.total;
        catMap[r.category].ratingSum += r.rating;
        catMap[r.category].count += 1;
      }
    });

    // Sort by sales descending
    const sortedCats = Object.keys(catMap).sort((a, b) => catMap[b].sales - catMap[a].sales);
    const labels = sortedCats.map(c => c.length > 12 ? c.slice(0, 11) + '…' : c);
    const salesValues = sortedCats.map(c => catMap[c].sales);
    const avgRatings = sortedCats.map(c => catMap[c].count ? (catMap[c].ratingSum / catMap[c].count).toFixed(2) : 0);

    if (charts.categoryCombo) {
      charts.categoryCombo.data.labels = labels;
      charts.categoryCombo.data.datasets[0].data = salesValues;
      charts.categoryCombo.data.datasets[1].data = avgRatings;
      charts.categoryCombo.update();
    } else {
      const ctx = document.getElementById('chart-category-combo').getContext('2d');
      charts.categoryCombo = new Chart(ctx, {
        data: {
          labels,
          datasets: [
            {
              type: 'bar',
              label: 'Sum of total',
              data: salesValues,
              backgroundColor: '#86269b',
              yAxisID: 'ySales',
              borderRadius: 3,
              order: 2
            },
            {
              type: 'line',
              label: 'Average of rating',
              data: avgRatings,
              borderColor: '#1e3a8a',
              backgroundColor: '#1e3a8a',
              borderWidth: 2.5,
              pointRadius: 4,
              yAxisID: 'yRating',
              tension: 0.2,
              order: 1
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => {
                  if (ctx.datasetIndex === 0) return `Sales: ${formatMoney(ctx.parsed.y)}`;
                  return `Avg Rating: ${ctx.parsed.y}`;
                }
              }
            }
          },
          scales: {
            ySales: {
              type: 'linear',
              position: 'left',
              beginAtZero: true,
              ticks: {
                callback: val => formatCurrency(val),
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            yRating: {
              type: 'linear',
              position: 'right',
              min: 4,
              max: 9,
              ticks: {
                stepSize: 1,
                font: { size: 10 }
              },
              grid: { display: false }
            },
            x: {
              ticks: { font: { size: 9 }, maxRotation: 25 },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 4. Profitable Category Column Chart
  function updateProfitableCategory(data) {
    let catData = data;
    if (filters.catBranch !== 'ALL') {
      catData = data.filter(r => r.Branch === filters.catBranch);
    }

    const catMap = {};
    catData.forEach(r => {
      catMap[r.category] = (catMap[r.category] || 0) + r.total;
    });

    const sortedCats = Object.keys(catMap).sort((a, b) => catMap[b] - catMap[a]);
    const labels = sortedCats.map(c => c.length > 10 ? c.slice(0, 9) + '…' : c);
    const values = sortedCats.map(c => catMap[c]);

    if (charts.profitableCat) {
      charts.profitableCat.data.labels = labels;
      charts.profitableCat.data.datasets[0].data = values;
      charts.profitableCat.update();
    } else {
      const ctx = document.getElementById('chart-profitable-cat').getContext('2d');
      charts.profitableCat = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Sum of total',
            data: values,
            backgroundColor: '#86269b',
            borderRadius: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Total: ${formatMoney(ctx.parsed.y)}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: val => formatCurrency(val),
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 8 }, maxRotation: 45 },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 5. Shift Bars Chart
  function updateShiftBars(data) {
    const shiftOrder = ['Afternoon', 'Evening', 'Morning'];
    const shiftMap = { Afternoon: 0, Evening: 0, Morning: 0 };

    data.forEach(r => {
      if (shiftMap[r.shift] !== undefined) {
        shiftMap[r.shift] += r.total;
      }
    });

    const values = shiftOrder.map(s => shiftMap[s]);

    if (charts.shiftBars) {
      charts.shiftBars.data.datasets[0].data = values;
      charts.shiftBars.update();
    } else {
      const ctx = document.getElementById('chart-shift-bars').getContext('2d');
      charts.shiftBars = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: shiftOrder,
          datasets: [{
            label: 'Sum of total',
            data: values,
            backgroundColor: '#86269b',
            borderRadius: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Sales: ${formatMoney(ctx.parsed.y)}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: val => formatCurrency(val),
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 10 } },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 6. Shift Donut Chart
  function updateShiftDonut(data) {
    const shiftOrder = ['Evening', 'Afternoon', 'Morning'];
    const shiftMap = { Evening: 0, Afternoon: 0, Morning: 0 };
    let total = 0;

    data.forEach(r => {
      if (shiftMap[r.shift] !== undefined) {
        shiftMap[r.shift] += r.total;
        total += r.total;
      }
    });

    const values = shiftOrder.map(s => shiftMap[s]);

    if (charts.shiftDonut) {
      charts.shiftDonut.data.datasets[0].data = values;
      charts.shiftDonut.update();
    } else {
      const ctx = document.getElementById('chart-shift-donut').getContext('2d');
      charts.shiftDonut = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: shiftOrder,
          datasets: [{
            data: values,
            backgroundColor: ['#581c87', '#86269b', '#c084fc'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: {
            legend: {
              position: 'right',
              labels: {
                boxWidth: 10,
                font: { size: 10 }
              }
            },
            tooltip: {
              callbacks: {
                label: ctx => {
                  const val = ctx.parsed;
                  const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0;
                  return `${ctx.label}: ${formatCurrency(val)} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    }
  }

  // 7. AOV by Payment Method
  function updateAOV(data) {
    const payMap = {};
    payment_methods.forEach(p => payMap[p] = { sum: 0, count: 0 });

    data.forEach(r => {
      if (payMap[r.payment_method]) {
        payMap[r.payment_method].sum += r.total;
        payMap[r.payment_method].count += 1;
      }
    });

    // Order: Cash, Ewallet, Credit card
    const order = ['Cash', 'Ewallet', 'Credit card'].filter(p => payMap[p]);
    const values = order.map(p => payMap[p].count > 0 ? (payMap[p].sum / payMap[p].count).toFixed(2) : 0);

    if (charts.aov) {
      charts.aov.data.labels = order;
      charts.aov.data.datasets[0].data = values;
      charts.aov.update();
    } else {
      const ctx = document.getElementById('chart-aov').getContext('2d');
      charts.aov = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: order,
          datasets: [{
            label: 'AOV',
            data: values,
            backgroundColor: ['#581c87', '#86269b', '#9333ea'],
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Average Order Value: $${ctx.parsed.y}`
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 200,
              ticks: {
                font: { size: 10 }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 10 } },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 8. Rating by Branch Scatter / Dot Chart
  function updateRatingByBranch(data) {
    const branchMap = {};
    data.forEach(r => {
      if (!branchMap[r.Branch]) {
        branchMap[r.Branch] = { sum: 0, count: 0 };
      }
      branchMap[r.Branch].sum += r.rating;
      branchMap[r.Branch].count += 1;
    });

    const activeBranches = Object.keys(branchMap).sort().slice(0, 15);
    const labels = activeBranches;
    const values = activeBranches.map(b => (branchMap[b].sum / branchMap[b].count).toFixed(2));

    if (charts.ratingBranch) {
      charts.ratingBranch.data.labels = labels;
      charts.ratingBranch.data.datasets[0].data = values;
      charts.ratingBranch.update();
    } else {
      const ctx = document.getElementById('chart-rating-branch').getContext('2d');
      charts.ratingBranch = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Average of rating',
            data: values,
            borderColor: 'transparent',
            backgroundColor: '#86269b',
            pointBackgroundColor: '#86269b',
            pointRadius: 6,
            pointHoverRadius: 8,
            showLine: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: ctx => `Avg Rating: ${ctx.parsed.y}`
              }
            }
          },
          scales: {
            y: {
              min: 4,
              max: 9,
              ticks: { stepSize: 1, font: { size: 10 } },
              grid: { color: '#f1f5f9' }
            },
            x: {
              ticks: { font: { size: 8 }, maxRotation: 90 },
              grid: { display: false }
            }
          }
        }
      });
    }
  }

  // 9. DayType Funnel
  function updateDayType(data) {
    let weekdaySales = 0;
    let weekendSales = 0;

    data.forEach(r => {
      if (r.day_type === 'Weekend') {
        weekendSales += r.total;
      } else {
        weekdaySales += r.total;
      }
    });

    valWeekday.textContent = formatCurrency(weekdaySales);
    valWeekend.textContent = formatCurrency(weekendSales);

    const ratio = weekdaySales > 0 ? ((weekendSales / weekdaySales) * 100).toFixed(1) : 0;
    pctWeekend.textContent = ratio + '%';
    barWeekend.style.width = Math.min(ratio, 100) + '%';
  }

  // Update Data Table
  function updateDataTable(data) {
    tableRowCount.textContent = data.length.toLocaleString();
    const sample = data.slice(0, 100);
    rawTableBody.innerHTML = sample.map(r => `
      <tr>
        <td>#${r.invoice_id}</td>
        <td><strong>${r.Branch}</strong></td>
        <td>${r.City}</td>
        <td>${r.category}</td>
        <td>$${r.unit_price.toFixed(2)}</td>
        <td>${r.quantity}</td>
        <td>${r.date}</td>
        <td><span class="badge-${r.shift.toLowerCase()}">${r.shift}</span></td>
        <td>${r.payment_method}</td>
        <td>⭐ ${r.rating}</td>
        <td><strong>$${r.total.toFixed(2)}</strong></td>
        <td>$${r.profit.toFixed(2)}</td>
      </tr>
    `).join('');
  }

  // Refresh All Visuals
  function refreshDashboard() {
    const data = getFilteredData();
    updateKPIs(data);
    updateSalesTrend(data);
    updateSalesByBranch(data);
    updateCategoryCombo(data);
    updateProfitableCategory(data);
    updateShiftBars(data);
    updateShiftDonut(data);
    updateAOV(data);
    updateRatingByBranch(data);
    updateDayType(data);
    updateDataTable(data);
  }

  // Event Listeners for Filters
  slicerBranch.addEventListener('change', (e) => {
    filters.branch = e.target.value;
    refreshDashboard();
  });

  slicerCategory.addEventListener('change', (e) => {
    filters.category = e.target.value;
    refreshDashboard();
  });

  slicerShift.addEventListener('change', (e) => {
    filters.shift = e.target.value;
    refreshDashboard();
  });

  slicerPayment.addEventListener('change', (e) => {
    filters.payment = e.target.value;
    refreshDashboard();
  });

  slicerDayType.addEventListener('change', (e) => {
    filters.daytype = e.target.value;
    refreshDashboard();
  });

  miniBranchTrend.addEventListener('change', (e) => {
    filters.trendBranch = e.target.value;
    updateSalesTrend(getFilteredData());
  });

  miniBranchCat.addEventListener('change', (e) => {
    filters.catBranch = e.target.value;
    updateProfitableCategory(getFilteredData());
  });

  btnReset.addEventListener('click', () => {
    filters.branch = 'ALL';
    filters.category = 'ALL';
    filters.shift = 'ALL';
    filters.payment = 'ALL';
    filters.daytype = 'ALL';
    filters.trendBranch = 'ALL';
    filters.catBranch = 'ALL';

    slicerBranch.value = 'ALL';
    slicerCategory.value = 'ALL';
    slicerShift.value = 'ALL';
    slicerPayment.value = 'ALL';
    slicerDayType.value = 'ALL';
    miniBranchTrend.value = 'ALL';
    miniBranchCat.value = 'ALL';

    refreshDashboard();
  });

  // Modal Drawers
  btnToggleSql.addEventListener('click', () => modalSql.classList.add('open'));
  btnCloseSql.addEventListener('click', () => modalSql.classList.remove('open'));

  btnToggleTable.addEventListener('click', () => modalTable.classList.add('open'));
  btnCloseTable.addEventListener('click', () => modalTable.classList.remove('open'));

  // Close modals on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      modalSql.classList.remove('open');
      modalTable.classList.remove('open');
    }
  });

  // Initial Load
  initSlicers();
  refreshDashboard();
});
