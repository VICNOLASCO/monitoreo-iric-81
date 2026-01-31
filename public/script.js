// Conectar con el servidor Socket.io
const socket = io();

// Elementos del DOM
const statusElement = document.getElementById('status');
const updateTimeElement = document.getElementById('update-time');

// Elementos de CPU
const cpuUsageElement = document.getElementById('cpu-usage');
const cpuUserElement = document.getElementById('cpu-user');
const cpuSystemElement = document.getElementById('cpu-system');
const cpuIdleElement = document.getElementById('cpu-idle');

// Elementos de Memoria
const memUsageElement = document.getElementById('mem-usage');
const memUsedElement = document.getElementById('mem-used');
const memFreeElement = document.getElementById('mem-free');
const memTotalElement = document.getElementById('mem-total');

// Elementos de Temperatura
const tempMainElement = document.getElementById('temp-main');
const tempMaxElement = document.getElementById('temp-max');

// Elementos de Disco
const diskUsageElement = document.getElementById('disk-usage');
const diskUsedElement = document.getElementById('disk-used');
const diskTotalElement = document.getElementById('disk-total');

// Elementos de Red
const networkRxElement = document.getElementById('network-rx');
const networkRxDetailElement = document.getElementById('network-rx-detail');
const networkTxDetailElement = document.getElementById('network-tx-detail');

// Elementos de Procesos
const processesTotalElement = document.getElementById('processes-total');
const processesRunningElement = document.getElementById('processes-running');
const processesBlockedElement = document.getElementById('processes-blocked');
const processesSleepingElement = document.getElementById('processes-sleeping');

// Configuración de gráficos
let cpuChart, memChart;
let cpuData = [], memData = [], timeLabels = [];

function initializeCharts() {
  const cpuCtx = document.getElementById('cpu-chart').getContext('2d');
  const memCtx = document.getElementById('mem-chart').getContext('2d');

  cpuChart = new Chart(cpuCtx, {
    type: 'line',
    data: {
      labels: timeLabels,
      datasets: [{
        label: 'Uso de CPU (%)',
        data: cpuData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });

  memChart = new Chart(memCtx, {
    type: 'line',
    data: {
      labels: timeLabels,
      datasets: [{
        label: 'Uso de Memoria (%)',
        data: memData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 2,
        fill: true
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}

// Actualizar gráficos
function updateCharts(cpuUsage, memUsage) {
  const now = new Date();
  const time = now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds();

  // Agregar nuevos datos
  cpuData.push(cpuUsage);
  memData.push(memUsage);
  timeLabels.push(time);

  // Mantener solo los últimos 20 puntos
  if (cpuData.length > 20) {
    cpuData.shift();
    memData.shift();
    timeLabels.shift();
  }

  // Actualizar gráficos
  cpuChart.update();
  memChart.update();
}

// Escuchar eventos de Socket.io
socket.on('connect', () => {
  statusElement.textContent = 'Conectado al servidor';
  statusElement.style.color = '#10b981';
});

socket.on('disconnect', () => {
  statusElement.textContent = 'Desconectado del servidor';
  statusElement.style.color = '#ef4444';
});

socket.on('system-data', (data) => {
  // Actualizar tiempo de actualización
  const now = new Date();
  updateTimeElement.textContent = now.toLocaleTimeString();

  // Actualizar CPU
  cpuUsageElement.textContent = data.cpu.usage;
  cpuUserElement.textContent = data.cpu.user + '%';
  cpuSystemElement.textContent = data.cpu.system + '%';
  cpuIdleElement.textContent = data.cpu.idle + '%';

  // Actualizar Memoria
  memUsageElement.textContent = data.memory.usage;
  memUsedElement.textContent = data.memory.used + ' GB';
  memFreeElement.textContent = data.memory.free + ' GB';
  memTotalElement.textContent = data.memory.total + ' GB';

  // Actualizar Temperatura
  tempMainElement.textContent = data.temperature.main;
  tempMaxElement.textContent = data.temperature.max + '°C';

  // Actualizar Disco
  diskUsageElement.textContent = data.disk.usage;
  diskUsedElement.textContent = data.disk.used.toFixed(2) + ' GB';
  diskTotalElement.textContent = data.disk.total.toFixed(2) + ' GB';

  // Actualizar Red
  networkRxElement.textContent = data.network.rx.toFixed(2);
  networkRxDetailElement.textContent = data.network.rx.toFixed(2) + ' MB';
  networkTxDetailElement.textContent = data.network.tx.toFixed(2) + ' MB';

  // Actualizar Procesos
  processesTotalElement.textContent = data.processes.total;
  processesRunningElement.textContent = data.processes.running;
  processesBlockedElement.textContent = data.processes.blocked;
  processesSleepingElement.textContent = data.processes.sleeping;

  // Actualizar gráficos
  updateCharts(parseFloat(data.cpu.usage), parseFloat(data.memory.usage));
});

// Inicializar gráficos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initializeCharts);