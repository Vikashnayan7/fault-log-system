// ============================================================
// DISPATCH.JS — Fault Event Dispatch Layer
// Error & Fault Logging Module
//
// Responsibility:
//   ✓ Build standardized fault payloads
//   ✓ Dispatch individual fault events
//   ✓ Dispatch CSV file metadata to backend
//   ✓ Render dispatch activity in UI feed
//   ✗ No analysis, no prediction, no parsing
// ============================================================

const FaultDispatcher = (function () {
  'use strict';

  let dispatchCount = 0;

  // ============================================================
  // PAYLOAD BUILDER
  // Converts a raw fault log object into a clean, flat,
  // standardized payload for downstream consumption.
  // ============================================================
  function buildFaultPayload(faultLog) {
    return {
      // — Identity —
      eventId:        faultLog.id,
      eventType:      'FAULT_REPORTED',
      source:         faultLog.machine.type === 'Manual Entry' ? 'MANUAL_ENTRY' : 'SYSTEM_DETECTED',

      // — Timestamp —
      timestamp:      faultLog.timestamp.toISOString(),
      reportedAt:     new Date().toISOString(),

      // — Machine —
      machineId:      faultLog.machine.id,
      machineName:    faultLog.machine.name,
      machineType:    faultLog.machine.type,
      sector:         faultLog.machine.sector,
      location:       faultLog.location,

      // — Fault Classification —
      faultCode:      faultLog.faultType.code,
      faultName:      faultLog.faultType.name,
      severityLevel:  faultLog.severity.level,
      severityLabel:  faultLog.severity.label,
      severityPriority: faultLog.severity.priority,

      // — Status —
      status:         faultLog.status.value,
      statusLabel:    faultLog.status.label,

      // — Assignment —
      assignedToId:   faultLog.assignedTo.id,
      assignedToName: faultLog.assignedTo.name,
      assignedToRole: faultLog.assignedTo.role,

      // — Readings snapshot (key-value pairs only) —
      readings:       flattenReadings(faultLog.sensorReadings),

      // — Metadata —
      mttr:           faultLog.mttr || null,
      notes:          faultLog.notes || [],
      recommendedActions: faultLog.recommendedActions || [],
    };
  }

  // ============================================================
  // Flatten nested reading objects into simple key→value map
  // ============================================================
  function flattenReadings(readings) {
    if (!readings || typeof readings !== 'object') return {};
    const flat = {};
    Object.entries(readings).forEach(([key, r]) => {
      flat[key] = `${r.value} ${r.unit}`.trim();
    });
    return flat;
  }

  // ============================================================
  // DISPATCH — SINGLE FAULT EVENT
  // ============================================================
  function dispatchFaultEvent(payload) {
    // Console log
    console.group(
      `%c📡 FAULT EVENT DISPATCHED — ${payload.eventId}`,
      'color: #00d4ff; font-weight: bold; font-size: 12px;'
    );
    console.log('%cPayload:', 'color: #94a3b8; font-weight: 600;', payload);
    console.log('%cRoute:', 'color: #94a3b8;', 'Fault Logging → Fault Analysis Module');
    console.groupEnd();

    // Push to UI feed
    renderDispatchCard('FAULT', payload);

    // ── Future API integration ──
    // return fetch('/api/fault-events', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload),
    // });
  }

  // ============================================================
  // DISPATCH — CSV FILE TO BACKEND
  // ============================================================
  function dispatchCSVUpload(file) {
    const meta = {
      eventType:   'CSV_UPLOAD',
      fileName:    file.name,
      fileSize:    file.size,
      fileSizeHR:  file.size > 1024 * 1024
                     ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                     : `${(file.size / 1024).toFixed(1)} KB`,
      mimeType:    file.type || 'text/csv',
      uploadedAt:  new Date().toISOString(),
    };

    // Console log
    console.group(
      '%c📤 CSV UPLOAD DISPATCHED',
      'color: #10b981; font-weight: bold; font-size: 12px;'
    );
    console.log('%cFile Metadata:', 'color: #94a3b8; font-weight: 600;', meta);
    console.groupEnd();

    // Push to UI feed
    renderDispatchCard('CSV', meta);

    // ── Future API integration ──
    // const formData = new FormData();
    // formData.append('faultCSV', file);
    // return fetch('/api/fault-csv-upload', { method: 'POST', body: formData });
  }

  // ============================================================
  // UI FEED — Render a dispatch event card
  // ============================================================
  function renderDispatchCard(type, data) {
    const list = document.getElementById('dispatchList');
    const empty = document.getElementById('dispatchEmpty');
    const counter = document.getElementById('dispatchCount');
    if (!list) return;

    // Hide empty state
    if (empty) empty.style.display = 'none';

    // Increment counter
    dispatchCount++;
    if (counter) counter.textContent = dispatchCount;

    // Build card HTML
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const cardId = `dispatch-card-${dispatchCount}`;

    let cardHTML;

    if (type === 'FAULT') {
      const sevClass = data.severityLevel || 'INFO';
      cardHTML = `
        <div class="dispatch-card" data-severity="${sevClass}" data-type="FAULT_REPORTED" id="${cardId}">
          <div class="dispatch-card__row">
            <div class="dispatch-card__left">
              <div class="dispatch-card__icon">📡</div>
              <div class="dispatch-card__info">
                <div class="dispatch-card__title">
                  <span class="dispatch-card__id">${data.eventId}</span>
                  ${data.faultName} — ${data.machineName}
                </div>
                <div class="dispatch-card__subtitle">
                  ${data.severityLabel} · ${data.sector} · ${data.location} · Assigned: ${data.assignedToName}
                </div>
              </div>
            </div>
            <div class="dispatch-card__right">
              <span class="dispatch-card__badge dispatch-card__badge--fault">${data.source === 'MANUAL_ENTRY' ? '✍ Manual' : '⚡ System'}</span>
              <span class="dispatch-card__time">${timeStr}</span>
              <button class="dispatch-card__toggle" onclick="FaultDispatcher.togglePayload('${cardId}')">{ } Payload</button>
            </div>
          </div>
          <div class="dispatch-card__route">
            <span class="dispatch-card__route-from">Fault Logging</span>
            <span class="dispatch-card__route-arrow">→ → →</span>
            <span class="dispatch-card__route-to">Fault Analysis Module</span>
          </div>
          <div class="dispatch-card__payload" id="${cardId}-payload">${syntaxHighlightJSON(data)}</div>
        </div>
      `;
    } else if (type === 'CSV') {
      cardHTML = `
        <div class="dispatch-card" data-type="CSV_UPLOAD" id="${cardId}">
          <div class="dispatch-card__row">
            <div class="dispatch-card__left">
              <div class="dispatch-card__icon">📤</div>
              <div class="dispatch-card__info">
                <div class="dispatch-card__title">
                  CSV Upload — <span style="font-family: var(--font-mono); color: var(--accent-emerald);">${data.fileName}</span>
                </div>
                <div class="dispatch-card__subtitle">
                  Size: ${data.fileSizeHR} · Type: ${data.mimeType} · Backend will parse & process
                </div>
              </div>
            </div>
            <div class="dispatch-card__right">
              <span class="dispatch-card__badge dispatch-card__badge--csv">📄 CSV</span>
              <span class="dispatch-card__time">${timeStr}</span>
              <button class="dispatch-card__toggle" onclick="FaultDispatcher.togglePayload('${cardId}')">{ } Meta</button>
            </div>
          </div>
          <div class="dispatch-card__route">
            <span class="dispatch-card__route-from">Fault Logging</span>
            <span class="dispatch-card__route-arrow">→ → →</span>
            <span class="dispatch-card__route-to">Backend Processing</span>
          </div>
          <div class="dispatch-card__payload" id="${cardId}-payload">${syntaxHighlightJSON(data)}</div>
        </div>
      `;
    }

    // Prepend (newest first)
    list.insertAdjacentHTML('afterbegin', cardHTML);

    // Auto-scroll feed section into view
    const feed = document.getElementById('dispatchFeed');
    if (feed && feed.classList.contains('collapsed')) {
      feed.classList.remove('collapsed');
    }
  }

  // ============================================================
  // Syntax-highlighted JSON for the payload viewer
  // ============================================================
  function syntaxHighlightJSON(obj) {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (match) => {
        let cls = 'json-number';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-string';
        } else if (/true|false/.test(match)) {
          cls = 'json-number';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  }

  // ============================================================
  // Toggle payload visibility on a card
  // ============================================================
  function togglePayload(cardId) {
    const el = document.getElementById(`${cardId}-payload`);
    if (el) el.classList.toggle('visible');
  }

  // ============================================================
  // Clear the dispatch feed
  // ============================================================
  function clearFeed() {
    const list = document.getElementById('dispatchList');
    const empty = document.getElementById('dispatchEmpty');
    const counter = document.getElementById('dispatchCount');

    if (list) list.innerHTML = '';
    if (empty) empty.style.display = '';
    dispatchCount = 0;
    if (counter) counter.textContent = '0';
  }

  // ============================================================
  // Bind UI controls (called from app.js init)
  // ============================================================
  function initFeedUI() {
    const clearBtn = document.getElementById('dispatchClearBtn');
    const toggleBtn = document.getElementById('dispatchToggleBtn');
    const feed = document.getElementById('dispatchFeed');

    if (clearBtn) {
      clearBtn.addEventListener('click', clearFeed);
    }

    if (toggleBtn && feed) {
      toggleBtn.addEventListener('click', () => {
        feed.classList.toggle('collapsed');
      });
    }
  }

  // ============================================================
  // PUBLIC API
  // ============================================================
  return {
    buildFaultPayload,
    dispatchFaultEvent,
    dispatchCSVUpload,
    togglePayload,
    clearFeed,
    initFeedUI,
  };

})();
