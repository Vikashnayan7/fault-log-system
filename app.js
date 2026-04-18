// ============================================================
// APP.JS — Core Application Logic
// Error & Fault Logging Module
// ============================================================

(function () {
  'use strict';

  // ============================================================
  // STATE
  // ============================================================
  const state = {
    logs: [...ALL_FAULT_LOGS],
    filteredLogs: [...ALL_FAULT_LOGS],
    currentPage: 1,
    perPage: 25,
    sortField: 'timestamp',
    sortDirection: 'desc',
    selectedIds: new Set(),
    searchQuery: '',
    filters: {
      dateFrom: '',
      dateTo: '',
      severity: '',
      status: '',
      faultType: '',
      machine: '',
      location: '',
      predicted: '',
    },
  };

  // ============================================================
  // DOM REFERENCES
  // ============================================================
  const DOM = {
    // Stats
    statCritical: document.getElementById('statCritical'),
    statTotal24h: document.getElementById('statTotal24h'),
    statMTTR: document.getElementById('statMTTR'),
    statPredicted: document.getElementById('statPredicted'),
    statUptime: document.getElementById('statUptime'),
    statResolved: document.getElementById('statResolved'),

    // Table
    faultTableBody: document.getElementById('faultTableBody'),
    showingCount: document.getElementById('showingCount'),
    totalCount: document.getElementById('totalCount'),

    // Filters
    filterDateFrom: document.getElementById('filterDateFrom'),
    filterDateTo: document.getElementById('filterDateTo'),
    filterSeverity: document.getElementById('filterSeverity'),
    filterStatus: document.getElementById('filterStatus'),
    filterFaultType: document.getElementById('filterFaultType'),
    filterMachine: document.getElementById('filterMachine'),
    filterLocation: document.getElementById('filterLocation'),
    filterPredicted: document.getElementById('filterPredicted'),
    filterTags: document.getElementById('filterTags'),

    // Pagination
    paginationInfo: document.getElementById('paginationInfo'),
    paginationControls: document.getElementById('paginationControls'),
    perPageSelect: document.getElementById('perPageSelect'),

    // Detail Panel
    detailPanel: document.getElementById('detailPanel'),
    modalOverlay: document.getElementById('modalOverlay'),
    detailFaultId: document.getElementById('detailFaultId'),
    detailOverview: document.getElementById('detailOverview'),
    detailSensorReadings: document.getElementById('detailMachineReadings'),
    detailTimeline: document.getElementById('detailTimeline'),
    detailActions: document.getElementById('detailActions'),
    detailNotes: document.getElementById('detailNotes'),
    detailCloseBtn: document.getElementById('detailCloseBtn'),

    // Search
    globalSearch: document.getElementById('globalSearch'),

    // Ticker
    tickerContent: document.getElementById('tickerContent'),

    // Toast
    toastContainer: document.getElementById('toastContainer'),

    // Notification
    notificationBadge: document.getElementById('notificationBadge'),

    // Select All
    selectAllCheckbox: document.getElementById('selectAllCheckbox'),
  };

  // ============================================================
  // INITIALIZATION
  // ============================================================
  function init() {
    initTheme();
    populateFilterDropdowns();
    updateStats();
    updateAlertTicker();
    applyFiltersAndRender();
    initCharts(state.logs);
    bindEvents();
    animateCounters();
    updateNotificationBadge();
  }

  // ============================================================
  // THEME
  // ============================================================
  function initTheme() {
    const saved = localStorage.getItem('predictiq-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('predictiq-theme', next);
    updateChartsTheme();
    showToast(`Theme switched to ${next} mode`, 'info');
  }

  // ============================================================
  // STATS
  // ============================================================
  function updateStats() {
    const stats = calculateStats(state.logs);

    animateCounter(DOM.statCritical, stats.criticalActive);
    animateCounter(DOM.statTotal24h, stats.totalFaults24h);
    animateCounter(DOM.statMTTR, stats.avgMTTR);
    animateCounter(DOM.statPredicted, stats.predictedFaults);
    animateCounter(DOM.statUptime, stats.uptimePercent);
    animateCounter(DOM.statResolved, stats.resolvedToday);
  }

  function animateCounter(element, target) {
    if (!element) return;
    const startVal = parseInt(element.textContent) || 0;
    const duration = 1200;
    const startTime = performance.now();
    const isFloat = target % 1 !== 0;

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const value = startVal + (target - startVal) * eased;

      element.textContent = isFloat ? value.toFixed(1) : Math.round(value);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  function animateCounters() {
    // Initial animation handled by updateStats
  }

  // ============================================================
  // ALERT TICKER
  // ============================================================
  function updateAlertTicker() {
    const criticals = state.logs.filter(
      (l) => l.severity.level === 'CRITICAL' && l.status.value === 'ACTIVE'
    );

    if (criticals.length === 0) {
      document.getElementById('alertTicker').style.display = 'none';
      return;
    }

    document.getElementById('alertTicker').style.display = 'flex';

    // Duplicate for seamless scroll
    const items = [...criticals, ...criticals].map(
      (l) => `
      <div class="alert-ticker__item" data-fault-id="${l.id}">
        <strong>${l.id}</strong> — ${l.faultType.icon} ${l.faultType.name} on ${l.machine.name} (${l.machine.location}) — ${l.relativeTime}
      </div>
    `
    );

    DOM.tickerContent.innerHTML = items.join('');
  }

  // ============================================================
  // NOTIFICATION BADGE
  // ============================================================
  function updateNotificationBadge() {
    const activeCount = state.logs.filter(
      (l) => l.status.value === 'ACTIVE'
    ).length;
    DOM.notificationBadge.textContent = activeCount;
    DOM.notificationBadge.style.display = activeCount > 0 ? 'flex' : 'none';
  }

  // ============================================================
  // FILTER DROPDOWNS
  // ============================================================
  function populateFilterDropdowns() {
    // Machines
    const machineSelect = DOM.filterMachine;
    MACHINES.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.image} ${m.name} (${m.id})`;
      machineSelect.appendChild(opt);
    });

    // Locations
    const locationSelect = DOM.filterLocation;
    LOCATIONS.forEach((loc) => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locationSelect.appendChild(opt);
    });
  }

  // ============================================================
  // FILTERING
  // ============================================================
  function applyFilters() {
    state.filters = {
      dateFrom: DOM.filterDateFrom.value,
      dateTo: DOM.filterDateTo.value,
      severity: DOM.filterSeverity.value,
      status: DOM.filterStatus.value,
      faultType: DOM.filterFaultType.value,
      machine: DOM.filterMachine.value,
      location: DOM.filterLocation.value,
      predicted: DOM.filterPredicted.value,
    };

    let filtered = [...state.logs];

    // Search query
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.machine.name.toLowerCase().includes(q) ||
          l.machine.id.toLowerCase().includes(q) ||
          l.faultType.name.toLowerCase().includes(q) ||
          l.faultType.code.toLowerCase().includes(q) ||
          l.location.toLowerCase().includes(q) ||
          l.assignedTo.name.toLowerCase().includes(q)
      );
    }

    // Date range
    if (state.filters.dateFrom) {
      const from = new Date(state.filters.dateFrom);
      filtered = filtered.filter((l) => l.timestamp >= from);
    }
    if (state.filters.dateTo) {
      const to = new Date(state.filters.dateTo);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter((l) => l.timestamp <= to);
    }

    // Severity
    if (state.filters.severity) {
      filtered = filtered.filter((l) => l.severity.level === state.filters.severity);
    }

    // Status
    if (state.filters.status) {
      filtered = filtered.filter((l) => l.status.value === state.filters.status);
    }

    // Fault Type
    if (state.filters.faultType) {
      filtered = filtered.filter((l) => l.faultType.code === state.filters.faultType);
    }

    // Machine
    if (state.filters.machine) {
      filtered = filtered.filter((l) => l.machine.id === state.filters.machine);
    }

    // Location
    if (state.filters.location) {
      filtered = filtered.filter((l) => l.location === state.filters.location);
    }

    // Predicted
    if (state.filters.predicted !== '') {
      const pred = state.filters.predicted === 'true';
      filtered = filtered.filter((l) => l.isPredicted === pred);
    }

    state.filteredLogs = filtered;
    state.currentPage = 1;
    state.selectedIds.clear();

    updateFilterTags();
    sortAndRender();
  }

  function resetFilters() {
    DOM.filterDateFrom.value = '';
    DOM.filterDateTo.value = '';
    DOM.filterSeverity.value = '';
    DOM.filterStatus.value = '';
    DOM.filterFaultType.value = '';
    DOM.filterMachine.value = '';
    DOM.filterLocation.value = '';
    DOM.filterPredicted.value = '';
    state.searchQuery = '';
    DOM.globalSearch.value = '';

    state.filters = {
      dateFrom: '', dateTo: '', severity: '', status: '',
      faultType: '', machine: '', location: '', predicted: '',
    };

    applyFiltersAndRender();
    showToast('All filters have been reset', 'info');
  }

  function applyFiltersAndRender() {
    applyFilters();
    sortAndRender();
  }

  function updateFilterTags() {
    const tags = [];
    const f = state.filters;

    if (f.severity) tags.push({ key: 'severity', label: `Severity: ${f.severity}` });
    if (f.status) tags.push({ key: 'status', label: `Status: ${f.status.replace('_', ' ')}` });
    if (f.faultType) {
      const ft = FAULT_TYPES.find((t) => t.code === f.faultType);
      tags.push({ key: 'faultType', label: `Type: ${ft ? ft.name : f.faultType}` });
    }
    if (f.machine) {
      const m = MACHINES.find((m) => m.id === f.machine);
      tags.push({ key: 'machine', label: `Machine: ${m ? m.name : f.machine}` });
    }
    if (f.location) tags.push({ key: 'location', label: `Location: ${f.location}` });
    if (f.dateFrom) tags.push({ key: 'dateFrom', label: `From: ${f.dateFrom}` });
    if (f.dateTo) tags.push({ key: 'dateTo', label: `To: ${f.dateTo}` });
    if (f.predicted !== '') tags.push({ key: 'predicted', label: `Predicted: ${f.predicted === 'true' ? 'Yes' : 'No'}` });
    if (state.searchQuery) tags.push({ key: 'search', label: `Search: "${state.searchQuery}"` });

    DOM.filterTags.innerHTML = tags.map(
      (t) => `
      <div class="filter-tag">
        ${t.label}
        <span class="filter-tag__remove" data-filter="${t.key}">×</span>
      </div>
    `
    ).join('');
  }

  // ============================================================
  // SORTING
  // ============================================================
  function sortLogs() {
    const field = state.sortField;
    const dir = state.sortDirection === 'asc' ? 1 : -1;

    state.filteredLogs.sort((a, b) => {
      let valA, valB;

      switch (field) {
        case 'id':
          valA = parseInt(a.id.split('-')[1]);
          valB = parseInt(b.id.split('-')[1]);
          break;
        case 'timestamp':
          valA = a.timestamp.getTime();
          valB = b.timestamp.getTime();
          break;
        case 'machine':
          valA = a.machine.name.toLowerCase();
          valB = b.machine.name.toLowerCase();
          break;
        case 'faultType':
          valA = a.faultType.name.toLowerCase();
          valB = b.faultType.name.toLowerCase();
          break;
        case 'severity':
          valA = a.severity.priority;
          valB = b.severity.priority;
          break;
        case 'status':
          valA = a.status.label.toLowerCase();
          valB = b.status.label.toLowerCase();
          break;
        case 'assignedTo':
          valA = a.assignedTo.name.toLowerCase();
          valB = b.assignedTo.name.toLowerCase();
          break;
        case 'predicted':
          valA = a.isPredicted ? 1 : 0;
          valB = b.isPredicted ? 1 : 0;
          break;
        case 'mttr':
          valA = a.mttr || 9999;
          valB = b.mttr || 9999;
          break;
        default:
          valA = a.timestamp.getTime();
          valB = b.timestamp.getTime();
      }

      if (typeof valA === 'string') {
        return valA.localeCompare(valB) * dir;
      }
      return (valA - valB) * dir;
    });
  }

  function handleSort(field) {
    if (state.sortField === field) {
      state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortField = field;
      state.sortDirection = 'asc';
    }

    updateSortHeaders();
    sortAndRender();
  }

  function updateSortHeaders() {
    document.querySelectorAll('.fault-table th[data-sort]').forEach((th) => {
      th.classList.remove('sort-active', 'sort-asc', 'sort-desc');
      if (th.dataset.sort === state.sortField) {
        th.classList.add('sort-active', `sort-${state.sortDirection}`);
      }
    });
  }

  function sortAndRender() {
    sortLogs();
    renderTable();
    renderPagination();
    updateCounts();
  }

  // ============================================================
  // TABLE RENDERING
  // ============================================================
  function renderTable() {
    const start = (state.currentPage - 1) * state.perPage;
    const end = start + state.perPage;
    const pageData = state.filteredLogs.slice(start, end);

    if (pageData.length === 0) {
      DOM.faultTableBody.innerHTML = `
        <tr>
          <td colspan="11">
            <div class="empty-state">
              <div class="empty-state__icon">🔍</div>
              <div class="empty-state__title">No faults found</div>
              <div class="empty-state__text">Try adjusting your filters or search query</div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    DOM.faultTableBody.innerHTML = pageData.map((log) => {
      const isSelected = state.selectedIds.has(log.id);
      const severityClass = log.severity.level.toLowerCase();
      const statusClass = log.status.value.toLowerCase();
      const mttrDisplay = log.mttr
        ? (log.mttr >= 60 ? `${Math.floor(log.mttr / 60)}h ${log.mttr % 60}m` : `${log.mttr}m`)
        : '—';

      return `
        <tr data-severity="${log.severity.level}" data-status="${log.status.value}" data-fault-id="${log.id}">
          <td>
            <div class="custom-checkbox ${isSelected ? 'checked' : ''}" data-id="${log.id}"></div>
          </td>
          <td>
            <span class="cell-id">${log.id}</span>
          </td>
          <td>
            <div class="cell-timestamp">
              <span class="cell-timestamp__date">${formatTimestamp(log.timestamp)}</span>
              <span class="cell-timestamp__relative">${formatRelativeTime(log.timestamp)}</span>
            </div>
          </td>
          <td>
            <div class="cell-machine">
              <div class="cell-machine__icon">${log.machine.image}</div>
              <div class="cell-machine__info">
                <span class="cell-machine__name">${log.machine.name}</span>
                <span class="cell-machine__id">${log.machine.id}</span>
              </div>
            </div>
          </td>
          <td>
            <span class="badge badge--fault" style="border-color: ${log.faultType.color}20; color: ${log.faultType.color};">
              ${log.faultType.icon} ${log.faultType.name}
            </span>
          </td>
          <td>
            <span class="severity-badge severity-badge--${severityClass}">
              <span class="severity-badge__dot"></span>
              ${log.severity.label}
            </span>
          </td>
          <td>
            <span class="status-badge status-badge--${statusClass}">
              <span class="status-badge__dot"></span>
              ${log.status.label}
            </span>
          </td>
          <td>
            <div class="cell-assignee">
              <div class="cell-assignee__avatar">${log.assignedTo.avatar}</div>
              <span class="cell-assignee__name">${log.assignedTo.name}</span>
            </div>
          </td>
          <td>
            <span class="predicted-badge predicted-badge--${log.isPredicted ? 'yes' : 'no'}">
              ${log.isPredicted ? '✅ Yes' : '❌ No'}
              ${log.isPredicted && log.predictionLeadTime ? `<span class="text-xs text-muted">(${log.predictionLeadTime}h before)</span>` : ''}
            </span>
          </td>
          <td>
            <span class="cell-mttr">${mttrDisplay}</span>
          </td>
          <td>
            <div class="cell-actions">
              <button class="action-btn action-btn--view" title="View Details" data-action="view" data-id="${log.id}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </button>
              <button class="action-btn action-btn--acknowledge" title="Acknowledge" data-action="acknowledge" data-id="${log.id}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </button>
              <button class="action-btn action-btn--escalate" title="Escalate" data-action="escalate" data-id="${log.id}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 9-6-6-6 6"></path><path d="M12 3v14"></path><path d="M5 21h14"></path></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ============================================================
  // PAGINATION
  // ============================================================
  function renderPagination() {
    const totalPages = Math.ceil(state.filteredLogs.length / state.perPage);
    const current = state.currentPage;

    // Info
    const start = Math.min((current - 1) * state.perPage + 1, state.filteredLogs.length);
    const end = Math.min(current * state.perPage, state.filteredLogs.length);
    DOM.paginationInfo.textContent = `Showing ${start}–${end} of ${state.filteredLogs.length} faults`;

    // Controls
    let controls = '';

    // Previous
    controls += `
      <button class="pagination__btn ${current === 1 ? 'pagination__btn--disabled' : ''}" 
              data-page="${current - 1}" ${current === 1 ? 'disabled' : ''}>
        ◀
      </button>
    `;

    // Page numbers
    const pages = getPageNumbers(current, totalPages);
    pages.forEach((p) => {
      if (p === '...') {
        controls += `<span class="pagination__btn pagination__btn--disabled">…</span>`;
      } else {
        controls += `
          <button class="pagination__btn ${p === current ? 'active' : ''}" data-page="${p}">${p}</button>
        `;
      }
    });

    // Next
    controls += `
      <button class="pagination__btn ${current === totalPages ? 'pagination__btn--disabled' : ''}" 
              data-page="${current + 1}" ${current === totalPages ? 'disabled' : ''}>
        ▶
      </button>
    `;

    DOM.paginationControls.innerHTML = controls;
  }

  function getPageNumbers(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const pages = [];
    if (current <= 3) {
      pages.push(1, 2, 3, 4, '...', total);
    } else if (current >= total - 2) {
      pages.push(1, '...', total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total);
    }
    return pages;
  }

  function goToPage(page) {
    const totalPages = Math.ceil(state.filteredLogs.length / state.perPage);
    if (page < 1 || page > totalPages) return;
    state.currentPage = page;
    renderTable();
    renderPagination();
    updateCounts();

    // Scroll to table
    document.getElementById('tableContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ============================================================
  // COUNTS
  // ============================================================
  function updateCounts() {
    const start = (state.currentPage - 1) * state.perPage;
    const end = Math.min(start + state.perPage, state.filteredLogs.length);
    const showing = end - start;
    DOM.showingCount.textContent = showing;
    DOM.totalCount.textContent = state.filteredLogs.length;
  }

  // ============================================================
  // DETAIL PANEL
  // ============================================================
  function openDetailPanel(faultId) {
    const log = state.logs.find((l) => l.id === faultId);
    if (!log) return;

    DOM.detailFaultId.textContent = log.id;

    // Overview
    DOM.detailOverview.innerHTML = `
      <div class="detail-info-item">
        <div class="detail-info-item__label">Machine</div>
        <div class="detail-info-item__value">${log.machine.image} ${log.machine.name}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Machine ID</div>
        <div class="detail-info-item__value text-mono" style="color: var(--accent-cyan);">${log.machine.id}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Fault Type</div>
        <div class="detail-info-item__value">${log.faultType.icon} ${log.faultType.name}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Severity</div>
        <div class="detail-info-item__value">
          <span class="severity-badge severity-badge--${log.severity.level.toLowerCase()}">
            <span class="severity-badge__dot"></span>
            ${log.severity.label}
          </span>
        </div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Status</div>
        <div class="detail-info-item__value">
          <span class="status-badge status-badge--${log.status.value.toLowerCase()}">
            <span class="status-badge__dot"></span>
            ${log.status.label}
          </span>
        </div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Location</div>
        <div class="detail-info-item__value">${log.location}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Sector</div>
        <div class="detail-info-item__value">${log.machine.sector}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Assigned To</div>
        <div class="detail-info-item__value">
          <div class="cell-assignee">
            <div class="cell-assignee__avatar">${log.assignedTo.avatar}</div>
            <span>${log.assignedTo.name} (${log.assignedTo.role})</span>
          </div>
        </div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Timestamp</div>
        <div class="detail-info-item__value text-mono text-sm">${formatTimestamp(log.timestamp)}</div>
      </div>
      <div class="detail-info-item">
        <div class="detail-info-item__label">Prediction</div>
        <div class="detail-info-item__value">
          ${log.isPredicted
            ? `<span class="predicted-badge predicted-badge--yes">✅ Predicted ${log.predictionLeadTime}h before fault</span>`
            : '<span class="predicted-badge predicted-badge--no">❌ Detected after occurrence</span>'
          }
        </div>
      </div>
      ${log.mttr ? `
        <div class="detail-info-item">
          <div class="detail-info-item__label">MTTR</div>
          <div class="detail-info-item__value text-mono">${log.mttr >= 60 ? Math.floor(log.mttr / 60) + 'h ' + (log.mttr % 60) + 'm' : log.mttr + ' min'}</div>
        </div>
      ` : ''}
    `;

    // Machine Readings
    DOM.detailSensorReadings.innerHTML = Object.entries(log.sensorReadings).map(([key, reading]) => {
      const isDanger = reading.threshold && Math.abs(reading.value) > Math.abs(reading.threshold);
      const barWidth = Math.min(Math.abs(reading.value / (reading.threshold * 1.5 || 100)) * 100, 100);
      const barColor = isDanger ? 'var(--color-critical)' : 'var(--accent-emerald)';

      return `
        <div class="sensor-reading">
          <div class="sensor-reading__label">${key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</div>
          <div class="sensor-reading__values">
            <div>
              <div class="sensor-reading__actual sensor-reading__actual--${isDanger ? 'danger' : 'normal'}">${reading.value} ${reading.unit}</div>
              <div class="sensor-reading__normal">Normal: ${reading.normal}</div>
            </div>
            <div class="sensor-reading__bar">
              <div class="sensor-reading__bar-fill" style="width: ${barWidth}%; background: ${barColor};"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Timeline
    DOM.detailTimeline.innerHTML = log.timeline.map((item) => `
      <div class="timeline-item">
        <div class="timeline-item__dot"></div>
        <div class="timeline-item__event">${item.event}</div>
        <div class="timeline-item__detail">${item.detail}</div>
        <div class="timeline-item__time">${formatTimestamp(item.time)} — ${item.user}</div>
      </div>
    `).join('');

    // Recommended Actions
    DOM.detailActions.innerHTML = log.recommendedActions.map((action) => `
      <li class="action-list__item">
        <span class="action-list__check">▸</span>
        <span>${action}</span>
      </li>
    `).join('');

    // Notes
    DOM.detailNotes.innerHTML = log.notes.map((n) => `<p style="margin-bottom: 8px;">${n}</p>`).join('');

    // Show panel
    DOM.detailPanel.classList.add('active');
    DOM.modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Store current fault id for actions
    DOM.detailPanel.dataset.faultId = faultId;
  }

  function closeDetailPanel() {
    DOM.detailPanel.classList.remove('active');
    DOM.modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // ============================================================
  // ACTIONS (Acknowledge, Escalate, Resolve)
  // ============================================================
  function handleAction(action, faultId) {
    const log = state.logs.find((l) => l.id === faultId);
    if (!log) return;

    switch (action) {
      case 'acknowledge':
        if (log.status.value === 'ACTIVE') {
          log.status = STATUS_OPTIONS.find((s) => s.value === 'ACKNOWLEDGED');
          showToast(`${faultId} acknowledged successfully`, 'success');
        } else {
          showToast(`${faultId} is already ${log.status.label}`, 'warning');
        }
        break;
      case 'escalate':
        if (['ACTIVE', 'ACKNOWLEDGED'].includes(log.status.value)) {
          log.status = STATUS_OPTIONS.find((s) => s.value === 'ESCALATED');
          showToast(`${faultId} escalated to management`, 'warning');
        } else {
          showToast(`${faultId} cannot be escalated (status: ${log.status.label})`, 'warning');
        }
        break;
      case 'resolve':
        if (log.status.value !== 'RESOLVED') {
          log.status = STATUS_OPTIONS.find((s) => s.value === 'RESOLVED');
          log.mttr = log.mttr || Math.floor((new Date() - log.timestamp) / 60000);
          log.resolvedAt = new Date();
          showToast(`${faultId} marked as resolved`, 'success');
        } else {
          showToast(`${faultId} is already resolved`, 'info');
        }
        break;
    }

    updateStats();
    updateNotificationBadge();
    updateAlertTicker();
    applyFiltersAndRender();

    // Update detail panel if open
    if (DOM.detailPanel.classList.contains('active') && DOM.detailPanel.dataset.faultId === faultId) {
      openDetailPanel(faultId);
    }
  }

  // ============================================================
  // SELECTION
  // ============================================================
  function toggleSelection(faultId) {
    if (state.selectedIds.has(faultId)) {
      state.selectedIds.delete(faultId);
    } else {
      state.selectedIds.add(faultId);
    }
    renderTable();
  }

  function toggleSelectAll() {
    const start = (state.currentPage - 1) * state.perPage;
    const end = start + state.perPage;
    const pageData = state.filteredLogs.slice(start, end);

    const allSelected = pageData.every((l) => state.selectedIds.has(l.id));

    if (allSelected) {
      pageData.forEach((l) => state.selectedIds.delete(l.id));
    } else {
      pageData.forEach((l) => state.selectedIds.add(l.id));
    }

    DOM.selectAllCheckbox.classList.toggle('checked', !allSelected);
    renderTable();
  }

  // ============================================================
  // EXPORT
  // ============================================================
  function exportCSV() {
    const headers = ['Fault ID', 'Timestamp', 'Machine', 'Machine ID', 'Fault Type', 'Severity', 'Status', 'Location', 'Assigned To', 'Predicted', 'MTTR (min)'];
    const rows = state.filteredLogs.map((l) => [
      l.id,
      formatTimestamp(l.timestamp),
      l.machine.name,
      l.machine.id,
      l.faultType.name,
      l.severity.label,
      l.status.label,
      l.location,
      l.assignedTo.name,
      l.isPredicted ? 'Yes' : 'No',
      l.mttr || 'N/A',
    ]);

    let csv = headers.join(',') + '\n';
    rows.forEach((r) => {
      csv += r.map((field) => `"${field}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `fault_log_export_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);

    showToast(`Exported ${state.filteredLogs.length} fault records to CSV`, 'success');
  }

  // ============================================================
  // CHARTS INIT
  // ============================================================
  function initCharts(logs) {
    initTrendChart(logs, 7);
    initDistributionChart(logs);
  }

  // ============================================================
  // TOAST
  // ============================================================
  function showToast(message, type = 'info') {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <span>${icons[type] || ''}</span>
      <span>${message}</span>
      <span class="toast__close">×</span>
    `;

    DOM.toastContainer.appendChild(toast);

    // Auto remove
    const timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);

    // Manual close
    toast.querySelector('.toast__close').addEventListener('click', () => {
      clearTimeout(timer);
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    });
  }

  // ============================================================
  // SEARCH (Debounced)
  // ============================================================
  let searchTimeout;
  function handleSearch(query) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.searchQuery = query.trim();
      applyFiltersAndRender();
    }, 300);
  }

  // ============================================================
  // EVENT BINDINGS
  // ============================================================
  function bindEvents() {
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Global search
    DOM.globalSearch.addEventListener('input', (e) => handleSearch(e.target.value));

    // Filter toggle
    document.getElementById('filterToggle').addEventListener('click', () => {
      document.getElementById('filterPanel').classList.toggle('collapsed');
    });

    // Apply filters
    document.getElementById('applyFiltersBtn').addEventListener('click', applyFiltersAndRender);

    // Reset filters
    document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);

    // Filter change events (auto-apply)
    ['filterSeverity', 'filterStatus', 'filterFaultType', 'filterMachine', 'filterLocation', 'filterPredicted'].forEach((id) => {
      document.getElementById(id).addEventListener('change', applyFiltersAndRender);
    });
    ['filterDateFrom', 'filterDateTo'].forEach((id) => {
      document.getElementById(id).addEventListener('change', applyFiltersAndRender);
    });

    // Filter tag removal
    DOM.filterTags.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.filter-tag__remove');
      if (!removeBtn) return;
      const filterKey = removeBtn.dataset.filter;
      if (filterKey === 'search') {
        state.searchQuery = '';
        DOM.globalSearch.value = '';
      } else {
        const el = document.getElementById(`filter${filterKey.charAt(0).toUpperCase() + filterKey.slice(1)}`);
        if (el) el.value = '';
      }
      applyFiltersAndRender();
    });

    // Sort headers
    document.querySelectorAll('.fault-table th[data-sort]').forEach((th) => {
      th.addEventListener('click', () => handleSort(th.dataset.sort));
    });

    // Table interactions (delegation)
    DOM.faultTableBody.addEventListener('click', (e) => {
      // Action buttons
      const actionBtn = e.target.closest('.action-btn');
      if (actionBtn) {
        e.stopPropagation();
        const action = actionBtn.dataset.action;
        const id = actionBtn.dataset.id;
        if (action === 'view') {
          openDetailPanel(id);
        } else {
          handleAction(action, id);
        }
        return;
      }

      // Checkbox
      const checkbox = e.target.closest('.custom-checkbox');
      if (checkbox) {
        e.stopPropagation();
        toggleSelection(checkbox.dataset.id);
        return;
      }

      // Row click -> open detail
      const row = e.target.closest('tr[data-fault-id]');
      if (row) {
        openDetailPanel(row.dataset.faultId);
      }
    });

    // Select all
    DOM.selectAllCheckbox.addEventListener('click', toggleSelectAll);

    // Pagination
    DOM.paginationControls.addEventListener('click', (e) => {
      const btn = e.target.closest('.pagination__btn[data-page]');
      if (btn && !btn.disabled) {
        goToPage(parseInt(btn.dataset.page));
      }
    });

    // Per page
    DOM.perPageSelect.addEventListener('change', (e) => {
      state.perPage = parseInt(e.target.value);
      state.currentPage = 1;
      sortAndRender();
    });

    // Detail panel close
    DOM.detailCloseBtn.addEventListener('click', closeDetailPanel);
    DOM.modalOverlay.addEventListener('click', closeDetailPanel);

    // Detail panel actions
    document.getElementById('detailAcknowledgeBtn').addEventListener('click', () => {
      handleAction('acknowledge', DOM.detailPanel.dataset.faultId);
    });
    document.getElementById('detailEscalateBtn').addEventListener('click', () => {
      handleAction('escalate', DOM.detailPanel.dataset.faultId);
    });
    document.getElementById('detailResolveBtn').addEventListener('click', () => {
      handleAction('resolve', DOM.detailPanel.dataset.faultId);
    });

    // Export
    document.getElementById('exportCSVBtn').addEventListener('click', exportCSV);
    document.getElementById('exportBtn').addEventListener('click', exportCSV);

    // Refresh
    document.getElementById('refreshBtn').addEventListener('click', () => {
      // Regenerate data
      state.logs = generateFaultLogs(150);
      state.logs.sort((a, b) => b.timestamp - a.timestamp);
      state.filteredLogs = [...state.logs];
      updateStats();
      updateAlertTicker();
      updateNotificationBadge();
      applyFiltersAndRender();
      initCharts(state.logs);
      showToast('Data refreshed — new machine readings loaded', 'success');
      document.getElementById('lastSync').textContent = 'Just now';
    });

    // Generate Report
    document.getElementById('generateReportBtn').addEventListener('click', () => {
      showToast('Generating fault analysis report... (feature coming soon)', 'info');
    });

    // Chart range buttons
    document.querySelectorAll('.chart-card__control-btn[data-range]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.chart-card__control-btn[data-range]').forEach((b) => b.classList.remove('active'));
        e.target.classList.add('active');
        const days = parseInt(e.target.dataset.range);
        initTrendChart(state.logs, days);
      });
    });

    // Alert ticker click
    DOM.tickerContent.addEventListener('click', (e) => {
      const item = e.target.closest('.alert-ticker__item');
      if (item) {
        openDetailPanel(item.dataset.faultId);
      }
    });

    // Keyboard: Escape closes detail panel
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && DOM.detailPanel.classList.contains('active')) {
        closeDetailPanel();
      }
    });

    // View toggle (cosmetic only for now)
    document.getElementById('tableViewBtn').addEventListener('click', () => {
      document.getElementById('tableViewBtn').classList.add('active');
      document.getElementById('gridViewBtn').classList.remove('active');
    });
    document.getElementById('gridViewBtn').addEventListener('click', () => {
      document.getElementById('gridViewBtn').classList.add('active');
      document.getElementById('tableViewBtn').classList.remove('active');
      showToast('Grid view is coming soon!', 'info');
    });
  }

  // ============================================================
  // CSV UPLOAD
  // ============================================================
  let selectedCSVFile = null;

  function initCSVUpload() {
    const dropzone = document.getElementById('csvDropzone');
    const fileInput = document.getElementById('csvFileInput');
    const uploadBtn = document.getElementById('uploadCSVBtn');
    const removeBtn = document.getElementById('csvRemoveBtn');
    const fileInfo = document.getElementById('csvFileInfo');
    const fileName = document.getElementById('csvFileName');
    const fileSize = document.getElementById('csvFileSize');

    // Drag & drop events
    ['dragenter', 'dragover'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });

    dropzone.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleCSVFileSelection(files[0]);
      }
    });

    // Standard file input change
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleCSVFileSelection(e.target.files[0]);
      }
    });

    // Upload button
    uploadBtn.addEventListener('click', handleCSVUpload);

    // Remove file
    removeBtn.addEventListener('click', () => {
      clearCSVFile();
    });
  }

  function handleCSVFileSelection(file) {
    const fileInfo = document.getElementById('csvFileInfo');
    const fileNameEl = document.getElementById('csvFileName');
    const fileSizeEl = document.getElementById('csvFileSize');
    const fileInput = document.getElementById('csvFileInput');

    // Validate extension
    const extension = file.name.split('.').pop().toLowerCase();
    if (extension !== 'csv') {
      showToast('Invalid file type. Only .csv files are allowed', 'error');
      fileInput.value = '';
      return;
    }

    // Validate size (5MB = 5 * 1024 * 1024)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      showToast(`File too large (${sizeMB}MB). Maximum allowed size is 5MB`, 'error');
      fileInput.value = '';
      return;
    }

    // Store the file
    selectedCSVFile = file;

    // Show file info card
    fileNameEl.textContent = file.name;
    const sizeKB = (file.size / 1024).toFixed(1);
    fileSizeEl.textContent = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${sizeKB} KB`;

    fileInfo.style.display = 'block';
    showToast(`File "${file.name}" selected successfully`, 'info');
  }

  function handleCSVUpload() {
    if (!selectedCSVFile) {
      showToast('Please select a CSV file first', 'warning');
      return;
    }

    // File is already validated at selection time, but double-check
    const extension = selectedCSVFile.name.split('.').pop().toLowerCase();
    if (extension !== 'csv') {
      showToast('Invalid file type. Only .csv files are allowed', 'error');
      clearCSVFile();
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (selectedCSVFile.size > maxSize) {
      showToast('File exceeds the 5MB size limit', 'error');
      clearCSVFile();
      return;
    }

    // Dispatch CSV file metadata to backend (no frontend parsing)
    FaultDispatcher.dispatchCSVUpload(selectedCSVFile);

    showToast('CSV validated and ready for backend processing', 'success');
  }

  function clearCSVFile() {
    selectedCSVFile = null;
    document.getElementById('csvFileInput').value = '';
    document.getElementById('csvFileInfo').style.display = 'none';
    document.getElementById('csvFileName').textContent = '—';
    document.getElementById('csvFileSize').textContent = '—';
  }

  // ============================================================
  // ADD FAULT MODAL
  // ============================================================
  function initAddFaultModal() {
    // Populate location dropdown
    const locationSelect = document.getElementById('af_location');
    LOCATIONS.forEach((loc) => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locationSelect.appendChild(opt);
    });

    // Populate personnel dropdown
    const personnelSelect = document.getElementById('af_assignedTo');
    PERSONNEL.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.avatar} — ${p.name} (${p.role})`;
      personnelSelect.appendChild(opt);
    });
  }

  function openAddFaultModal() {
    document.getElementById('addFaultModal').classList.add('active');
    document.getElementById('addFaultOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeAddFaultModal() {
    document.getElementById('addFaultModal').classList.remove('active');
    document.getElementById('addFaultOverlay').classList.remove('active');
    document.body.style.overflow = '';
    clearAddFaultForm();
  }

  function clearAddFaultForm() {
    const form = document.getElementById('addFaultForm');
    form.reset();
    // Remove any error states
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
  }

  function validateAndSubmitFault(e) {
    e.preventDefault();

    // Gather values
    const machineName = document.getElementById('af_machineName').value.trim();
    const machineId = document.getElementById('af_machineId').value.trim();
    const faultTypeCode = document.getElementById('af_faultType').value;
    const severityLevel = document.getElementById('af_severity').value;
    const location = document.getElementById('af_location').value;
    const sector = document.getElementById('af_sector').value;
    const assignedToId = document.getElementById('af_assignedTo').value;
    const statusValue = document.getElementById('af_status').value;
    const description = document.getElementById('af_description').value.trim();

    // Clear previous errors
    document.querySelectorAll('.add-fault-modal .input-error').forEach(el => el.classList.remove('input-error'));

    // Validation
    let hasError = false;

    if (!machineName) {
      document.getElementById('af_machineName').classList.add('input-error');
      showToast('Machine name is required', 'error');
      hasError = true;
    }

    if (!machineId) {
      document.getElementById('af_machineId').classList.add('input-error');
      if (!hasError) showToast('Machine ID is required', 'error');
      hasError = true;
    }

    if (!faultTypeCode) {
      document.getElementById('af_faultType').classList.add('input-error');
      if (!hasError) showToast('Fault type is required', 'error');
      hasError = true;
    }

    if (!severityLevel) {
      document.getElementById('af_severity').classList.add('input-error');
      if (!hasError) showToast('Severity level is required', 'error');
      hasError = true;
    }

    if (!location) {
      document.getElementById('af_location').classList.add('input-error');
      if (!hasError) showToast('Location is required', 'error');
      hasError = true;
    }

    if (!sector) {
      document.getElementById('af_sector').classList.add('input-error');
      if (!hasError) showToast('Sector is required', 'error');
      hasError = true;
    }

    if (!assignedToId) {
      document.getElementById('af_assignedTo').classList.add('input-error');
      if (!hasError) showToast('Assigned personnel is required', 'error');
      hasError = true;
    }

    if (hasError) return;

    // ---- Build fault object ----
    const faultType = FAULT_TYPES.find(ft => ft.code === faultTypeCode);
    const severity = SEVERITY_LEVELS.find(s => s.level === severityLevel);
    const status = STATUS_OPTIONS.find(s => s.value === statusValue);
    const assignee = PERSONNEL.find(p => p.id === assignedToId);

    const sectorIcons = { Manufacturing: '🏭', Mining: '⛏️', Construction: '🏗️' };
    const timestamp = new Date();
    const nextId = state.logs.length + 1;

    const newLog = {
      id: `FLT-${String(nextId).padStart(5, '0')}`,
      timestamp: timestamp,
      formattedTime: formatTimestamp(timestamp),
      relativeTime: formatRelativeTime(timestamp),
      machine: {
        id: machineId,
        name: machineName,
        type: 'Manual Entry',
        sector: sector,
        location: location,
        image: sectorIcons[sector] || '🏭',
      },
      faultType: faultType,
      severity: severity,
      status: status,
      location: location,
      assignedTo: assignee,
      isPredicted: false,
      predictionLeadTime: 0,
      mttr: null,
      resolvedAt: null,
      sensorReadings: generateSensorReadings(faultType),
      recommendedActions: RECOMMENDED_ACTIONS[faultType.code] || [],
      notes: description
        ? [description, `Manual fault entry by operator at ${formatTimestamp(timestamp)}.`]
        : [`Manual fault entry created at ${formatTimestamp(timestamp)}.`],
      timeline: [
        { time: timestamp, event: 'Fault Reported', detail: 'Manual entry by operator', user: assignee.name },
      ],
    };

    // Add to state
    state.logs.unshift(newLog);
    state.filteredLogs = [...state.logs];

    // ── Dispatch: Build payload & send to analysis module ──
    const payload = FaultDispatcher.buildFaultPayload(newLog);
    FaultDispatcher.dispatchFaultEvent(payload);

    // Re-render everything
    updateStats();
    updateAlertTicker();
    updateNotificationBadge();
    applyFiltersAndRender();
    initCharts(state.logs);

    // Close modal
    closeAddFaultModal();

    // Toast
    showToast('Fault added successfully', 'success');
  }

  function bindAddFaultEvents() {
    // Open
    document.getElementById('addFaultBtn').addEventListener('click', openAddFaultModal);

    // Close
    document.getElementById('addFaultCloseBtn').addEventListener('click', closeAddFaultModal);
    document.getElementById('addFaultCancelBtn').addEventListener('click', closeAddFaultModal);
    document.getElementById('addFaultOverlay').addEventListener('click', closeAddFaultModal);

    // Submit
    document.getElementById('addFaultForm').addEventListener('submit', validateAndSubmitFault);

    // Escape key — close whichever modal is open
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.getElementById('addFaultModal').classList.contains('active')) {
        closeAddFaultModal();
      }
    });

    // Remove error state on input/change
    ['af_machineName', 'af_machineId', 'af_faultType', 'af_severity', 'af_location', 'af_sector', 'af_assignedTo'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        const event = el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(event, () => el.classList.remove('input-error'));
      }
    });
  }

  // ============================================================
  // BOOTSTRAP
  // ============================================================
  document.addEventListener('DOMContentLoaded', () => {
    init();
    initCSVUpload();
    initAddFaultModal();
    bindAddFaultEvents();
    FaultDispatcher.initFeedUI();
  });
})();
