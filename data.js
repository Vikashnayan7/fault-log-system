// ============================================================
// DATA.JS — Dummy Data Generation for Error & Fault Logging
// Industrial Predictive Maintenance System
// ============================================================

const FAULT_TYPES = [
  { code: 'THR', name: 'Thermal Anomaly', icon: '🌡️', color: '#ef4444', description: 'Temperature exceeds normal operating range' },
  { code: 'VIB', name: 'Vibration Anomaly', icon: '📳', color: '#f97316', description: 'Abnormal vibration patterns detected' },
  { code: 'PRS', name: 'Pressure Deviation', icon: '🔽', color: '#eab308', description: 'Pressure outside acceptable thresholds' },
  { code: 'ELC', name: 'Electrical Fault', icon: '⚡', color: '#a855f7', description: 'Electrical system irregularity detected' },
  { code: 'LUB', name: 'Lubrication Failure', icon: '🛢️', color: '#ec4899', description: 'Lubrication system degradation or failure' },
  { code: 'BRG', name: 'Bearing Wear', icon: '⚙️', color: '#14b8a6', description: 'Bearing degradation beyond threshold' },
  { code: 'ALN', name: 'Alignment Error', icon: '↔️', color: '#6366f1', description: 'Shaft or component misalignment detected' },
  { code: 'COM', name: 'Communication Loss', icon: '📡', color: '#64748b', description: 'Data communication interrupted' },
  { code: 'HYD', name: 'Hydraulic Fault', icon: '💧', color: '#0ea5e9', description: 'Hydraulic system pressure or flow anomaly' },
  { code: 'PNU', name: 'Pneumatic Fault', icon: '💨', color: '#22d3ee', description: 'Pneumatic system air pressure deviation' },
];

const SEVERITY_LEVELS = [
  { level: 'CRITICAL', label: 'Critical', color: '#ef4444', bgColor: 'rgba(239,68,68,0.15)', priority: 1, description: 'Immediate shutdown risk — safety hazard' },
  { level: 'HIGH', label: 'High', color: '#f97316', bgColor: 'rgba(249,115,22,0.15)', priority: 2, description: 'Significant degradation — action within 4h' },
  { level: 'MEDIUM', label: 'Medium', color: '#eab308', bgColor: 'rgba(234,179,8,0.15)', priority: 3, description: 'Notable deviation — action within 24h' },
  { level: 'LOW', label: 'Low', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.15)', priority: 4, description: 'Minor anomaly — schedule maintenance' },
  { level: 'INFO', label: 'Info', color: '#6b7280', bgColor: 'rgba(107,114,128,0.15)', priority: 5, description: 'Informational — no action required' },
];

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active', color: '#ef4444', icon: '🔴' },
  { value: 'ACKNOWLEDGED', label: 'Acknowledged', color: '#f59e0b', icon: '🟡' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: '#3b82f6', icon: '🔵' },
  { value: 'ESCALATED', label: 'Escalated', color: '#a855f7', icon: '🟣' },
  { value: 'RESOLVED', label: 'Resolved', color: '#10b981', icon: '🟢' },
];

const MACHINES = [
  { id: 'MCH-001', name: 'CNC Lathe Alpha', type: 'CNC Machine', sector: 'Manufacturing', location: 'Plant A — Bay 3', image: '🏭' },
  { id: 'MCH-002', name: 'Hydraulic Press Beta', type: 'Press Machine', sector: 'Manufacturing', location: 'Plant A — Bay 5', image: '🏭' },
  { id: 'MCH-003', name: 'Excavator CAT 390F', type: 'Excavator', sector: 'Mining', location: 'Mine Shaft B', image: '⛏️' },
  { id: 'MCH-004', name: 'Conveyor Belt System', type: 'Conveyor', sector: 'Mining', location: 'Processing Zone', image: '⛏️' },
  { id: 'MCH-005', name: 'Tower Crane TC-500', type: 'Crane', sector: 'Construction', location: 'Site C — Zone 1', image: '🏗️' },
  { id: 'MCH-006', name: 'Compressor Unit X7', type: 'Compressor', sector: 'Manufacturing', location: 'Plant B — Utility', image: '🏭' },
  { id: 'MCH-007', name: 'Drilling Rig DR-200', type: 'Drilling Rig', sector: 'Mining', location: 'Open Pit Area', image: '⛏️' },
  { id: 'MCH-008', name: 'Concrete Mixer CM-100', type: 'Mixer', sector: 'Construction', location: 'Site D — Zone 2', image: '🏗️' },
  { id: 'MCH-009', name: 'Milling Machine M-400', type: 'CNC Mill', sector: 'Manufacturing', location: 'Plant A — Bay 7', image: '🏭' },
  { id: 'MCH-010', name: 'Loader WA-320', type: 'Wheel Loader', sector: 'Construction', location: 'Site E — Zone 3', image: '🏗️' },
];

const PERSONNEL = [
  { id: 'USR-001', name: 'Rajesh Kumar', role: 'Supervisor', avatar: 'RK' },
  { id: 'USR-002', name: 'Anita Singh', role: 'Operator', avatar: 'AS' },
  { id: 'USR-003', name: 'Mohammed Ali', role: 'Maintenance Lead', avatar: 'MA' },
  { id: 'USR-004', name: 'Priya Sharma', role: 'Manager', avatar: 'PS' },
  { id: 'USR-005', name: 'Vikash Gupta', role: 'Reliability Engineer', avatar: 'VG' },
  { id: 'USR-006', name: 'David Johnson', role: 'Technician', avatar: 'DJ' },
  { id: 'USR-007', name: 'Sarah Williams', role: 'Safety Officer', avatar: 'SW' },
];

const LOCATIONS = ['Plant A — Bay 3', 'Plant A — Bay 5', 'Plant A — Bay 7', 'Plant B — Utility', 'Mine Shaft B', 'Processing Zone', 'Open Pit Area', 'Site C — Zone 1', 'Site D — Zone 2', 'Site E — Zone 3'];

const RECOMMENDED_ACTIONS = {
  'THR': ['Inspect cooling system for blockages', 'Check coolant levels and quality', 'Verify fan operation and airflow', 'Review ambient temperature conditions', 'Inspect thermal paste/compound on heat sinks'],
  'VIB': ['Check bearing condition and lubrication', 'Inspect mounting bolts and foundation', 'Verify shaft alignment', 'Look for loose components', 'Run vibration spectrum analysis'],
  'PRS': ['Inspect seals and gaskets for leaks', 'Check pressure relief valves', 'Verify pump performance', 'Inspect pressure sensing equipment', 'Review system for blockages'],
  'ELC': ['Check wiring connections and insulation', 'Inspect motor windings resistance', 'Verify power supply voltage stability', 'Check for ground faults', 'Inspect circuit breakers and fuses'],
  'LUB': ['Replenish lubricant to specified level', 'Check for oil leaks at seals', 'Verify oil quality (contamination test)', 'Inspect oil filter condition', 'Review lubrication schedule compliance'],
  'BRG': ['Schedule bearing replacement', 'Check lubrication adequacy', 'Monitor vibration trends closely', 'Inspect adjacent components for damage', 'Order replacement bearings'],
  'ALN': ['Perform laser alignment check', 'Inspect coupling condition', 'Verify foundation settling', 'Check torque on mounting bolts', 'Review thermal growth calculations'],
  'COM': ['Check wiring and connections', 'Verify network connectivity', 'Restart communication gateway', 'Inspect equipment for physical damage', 'Check battery levels (wireless devices)'],
  'HYD': ['Check hydraulic fluid level and quality', 'Inspect hoses for leaks or bulging', 'Test relief valve settings', 'Check pump performance', 'Inspect cylinder seals'],
  'PNU': ['Check air compressor operation', 'Inspect air lines for leaks', 'Verify regulator settings', 'Drain moisture from air tanks', 'Replace air filters'],
};

// ============================================================
// DATA GENERATION
// ============================================================

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 2) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTimestamp(daysAgo = 30) {
  const now = new Date();
  const past = new Date(now.getTime() - randomBetween(0, daysAgo * 24 * 60 * 60 * 1000));
  return past;
}

function formatTimestamp(date) {
  const options = {
    year: 'numeric', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  };
  return date.toLocaleDateString('en-US', options);
}

function formatRelativeTime(date) {
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatTimestamp(date);
}

function generateSensorReadings(faultType) {
  const readings = {};
  switch (faultType.code) {
    case 'THR':
      readings.temperature = { value: randomFloat(85, 150), unit: '°C', normal: '40-80°C', threshold: 85 };
      readings.ambientTemp = { value: randomFloat(25, 40), unit: '°C', normal: '20-35°C', threshold: 35 };
      break;
    case 'VIB':
      readings.vibrationRMS = { value: randomFloat(8, 25), unit: 'mm/s', normal: '0-7 mm/s', threshold: 7 };
      readings.vibrationPeak = { value: randomFloat(15, 50), unit: 'mm/s', normal: '0-12 mm/s', threshold: 12 };
      readings.frequency = { value: randomFloat(50, 500), unit: 'Hz', normal: 'Varies', threshold: null };
      break;
    case 'PRS':
      readings.pressure = { value: randomFloat(2, 5), unit: 'bar', normal: '6-10 bar', threshold: 6 };
      readings.flowRate = { value: randomFloat(5, 15), unit: 'L/min', normal: '20-30 L/min', threshold: 20 };
      break;
    case 'ELC':
      readings.voltage = { value: randomFloat(180, 210), unit: 'V', normal: '220-240V', threshold: 210 };
      readings.current = { value: randomFloat(15, 30), unit: 'A', normal: '5-12A', threshold: 12 };
      readings.powerFactor = { value: randomFloat(0.5, 0.75), unit: '', normal: '0.85-0.95', threshold: 0.85 };
      break;
    case 'LUB':
      readings.oilLevel = { value: randomFloat(10, 30), unit: '%', normal: '70-100%', threshold: 40 };
      readings.oilTemp = { value: randomFloat(90, 130), unit: '°C', normal: '50-80°C', threshold: 80 };
      readings.particleCount = { value: randomBetween(500, 2000), unit: 'ppm', normal: '< 200 ppm', threshold: 200 };
      break;
    case 'BRG':
      readings.vibrationRMS = { value: randomFloat(10, 30), unit: 'mm/s', normal: '0-7 mm/s', threshold: 7 };
      readings.temperature = { value: randomFloat(70, 110), unit: '°C', normal: '40-65°C', threshold: 65 };
      readings.noiseLevel = { value: randomFloat(85, 110), unit: 'dB', normal: '60-80 dB', threshold: 80 };
      break;
    case 'ALN':
      readings.axialOffset = { value: randomFloat(0.5, 2.0), unit: 'mm', normal: '< 0.1 mm', threshold: 0.1 };
      readings.angularOffset = { value: randomFloat(0.5, 3.0), unit: 'mrad', normal: '< 0.2 mrad', threshold: 0.2 };
      break;
    case 'COM':
      readings.signalStrength = { value: randomFloat(-90, -70), unit: 'dBm', normal: '> -60 dBm', threshold: -60 };
      readings.packetLoss = { value: randomFloat(15, 80), unit: '%', normal: '< 5%', threshold: 5 };
      readings.latency = { value: randomBetween(500, 5000), unit: 'ms', normal: '< 100 ms', threshold: 100 };
      break;
    case 'HYD':
      readings.hydraulicPressure = { value: randomFloat(50, 120), unit: 'bar', normal: '150-200 bar', threshold: 150 };
      readings.fluidTemp = { value: randomFloat(80, 120), unit: '°C', normal: '40-65°C', threshold: 65 };
      readings.fluidLevel = { value: randomFloat(20, 50), unit: '%', normal: '80-100%', threshold: 60 };
      break;
    case 'PNU':
      readings.airPressure = { value: randomFloat(2, 4), unit: 'bar', normal: '6-8 bar', threshold: 5 };
      readings.airFlow = { value: randomFloat(100, 300), unit: 'L/min', normal: '400-600 L/min', threshold: 400 };
      break;
    default:
      readings.generic = { value: randomFloat(0, 100), unit: '', normal: 'N/A', threshold: null };
  }
  return readings;
}

function generateFaultLogs(count = 120) {
  const logs = [];

  for (let i = 0; i < count; i++) {
    const fault = randomElement(FAULT_TYPES);
    const severity = randomElement(SEVERITY_LEVELS);
    const machine = randomElement(MACHINES);
    const status = randomElement(STATUS_OPTIONS);
    const assignee = randomElement(PERSONNEL);
    const timestamp = generateTimestamp(30);
    const isPredicted = Math.random() > 0.4; // 60% predicted by ML
    const predictionLeadTime = isPredicted ? randomBetween(1, 72) : 0; // hours before actual fault

    // MTTR calculation - resolved faults get actual MTTR
    let mttr = null;
    let resolvedAt = null;
    if (status.value === 'RESOLVED') {
      mttr = randomBetween(15, 480); // minutes
      resolvedAt = new Date(timestamp.getTime() + mttr * 60000);
    }

    const log = {
      id: `FLT-${String(i + 1).padStart(5, '0')}`,
      timestamp: timestamp,
      formattedTime: formatTimestamp(timestamp),
      relativeTime: formatRelativeTime(timestamp),
      machine: machine,
      faultType: fault,
      severity: severity,
      status: status,
      location: machine.location,
      assignedTo: assignee,
      isPredicted: isPredicted,
      predictionLeadTime: predictionLeadTime,
      mttr: mttr, // minutes
      resolvedAt: resolvedAt,
      sensorReadings: generateSensorReadings(fault),
      recommendedActions: RECOMMENDED_ACTIONS[fault.code] || [],
      notes: generateNotes(fault, severity),
      timeline: generateTimeline(timestamp, status, assignee),
    };

    logs.push(log);
  }

  // Sort by timestamp (newest first)
  logs.sort((a, b) => b.timestamp - a.timestamp);
  return logs;
}

function generateNotes(fault, severity) {
  const notes = [
    `${fault.name} detected on monitoring array. ${severity.description}.`,
    `Automated alert triggered at threshold breach. Monitoring escalation protocol initiated.`,
  ];
  if (severity.level === 'CRITICAL') {
    notes.push('⚠️ CRITICAL: Immediate attention required. Machine shutdown may be necessary.');
  }
  return notes;
}

function generateTimeline(timestamp, status, assignee) {
  const timeline = [
    { time: new Date(timestamp), event: 'Fault Detected', detail: 'System triggered fault alert', user: 'System' },
  ];

  if (['ACKNOWLEDGED', 'IN_PROGRESS', 'ESCALATED', 'RESOLVED'].includes(status.value)) {
    timeline.push({
      time: new Date(timestamp.getTime() + randomBetween(5, 30) * 60000),
      event: 'Acknowledged',
      detail: `Fault acknowledged by ${assignee.name}`,
      user: assignee.name
    });
  }
  if (['IN_PROGRESS', 'RESOLVED'].includes(status.value)) {
    timeline.push({
      time: new Date(timestamp.getTime() + randomBetween(30, 120) * 60000),
      event: 'Work Started',
      detail: 'Maintenance team dispatched',
      user: assignee.name
    });
  }
  if (status.value === 'ESCALATED') {
    timeline.push({
      time: new Date(timestamp.getTime() + randomBetween(60, 180) * 60000),
      event: 'Escalated',
      detail: 'Fault escalated to senior management',
      user: 'System'
    });
  }
  if (status.value === 'RESOLVED') {
    timeline.push({
      time: new Date(timestamp.getTime() + randomBetween(120, 480) * 60000),
      event: 'Resolved',
      detail: 'Fault resolved — machine returned to normal operation',
      user: assignee.name
    });
  }

  return timeline;
}

// ============================================================
// STATISTICS CALCULATION
// ============================================================

function calculateStats(logs) {
  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const faults24h = logs.filter(l => l.timestamp >= last24h);
  const criticalActive = logs.filter(l => l.severity.level === 'CRITICAL' && l.status.value === 'ACTIVE');
  const resolvedLogs = logs.filter(l => l.status.value === 'RESOLVED' && l.mttr !== null);
  const avgMTTR = resolvedLogs.length > 0
    ? Math.round(resolvedLogs.reduce((sum, l) => sum + l.mttr, 0) / resolvedLogs.length)
    : 0;
  const predictedCount = logs.filter(l => l.isPredicted).length;
  const resolvedToday = logs.filter(l => l.status.value === 'RESOLVED' && l.timestamp >= last24h);
  const activeFaults = logs.filter(l => l.status.value !== 'RESOLVED');
  const uptimePercent = ((logs.length - activeFaults.length) / logs.length * 100).toFixed(1);

  return {
    totalFaults24h: faults24h.length,
    criticalActive: criticalActive.length,
    avgMTTR: avgMTTR,
    predictedFaults: predictedCount,
    uptimePercent: parseFloat(uptimePercent),
    resolvedToday: resolvedToday.length,
    totalLogs: logs.length,
    activeFaults: activeFaults.length,
  };
}

function calculateTrendData(logs, days = 7) {
  const now = new Date();
  const trendData = [];

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setDate(dayStart.getDate() - i);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const dayLogs = logs.filter(l => l.timestamp >= dayStart && l.timestamp <= dayEnd);

    trendData.push({
      date: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      total: dayLogs.length,
      critical: dayLogs.filter(l => l.severity.level === 'CRITICAL').length,
      high: dayLogs.filter(l => l.severity.level === 'HIGH').length,
      medium: dayLogs.filter(l => l.severity.level === 'MEDIUM').length,
      low: dayLogs.filter(l => l.severity.level === 'LOW').length,
      info: dayLogs.filter(l => l.severity.level === 'INFO').length,
    });
  }

  return trendData;
}

function calculateFaultDistribution(logs) {
  const distribution = {};
  FAULT_TYPES.forEach(ft => {
    distribution[ft.code] = { name: ft.name, count: 0, color: ft.color, icon: ft.icon };
  });
  logs.forEach(l => {
    distribution[l.faultType.code].count++;
  });
  return Object.values(distribution).filter(d => d.count > 0);
}

function calculateSeverityDistribution(logs) {
  const distribution = {};
  SEVERITY_LEVELS.forEach(s => {
    distribution[s.level] = { name: s.label, count: 0, color: s.color };
  });
  logs.forEach(l => {
    distribution[l.severity.level].count++;
  });
  return Object.values(distribution);
}

// Generate initial data
const ALL_FAULT_LOGS = generateFaultLogs(150);
const STATS = calculateStats(ALL_FAULT_LOGS);
