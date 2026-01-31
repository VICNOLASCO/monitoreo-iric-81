const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const si = require('systeminformation');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Servir archivos estáticos desde la carpeta 'public'
app.use(express.static('public'));

// Ruta principal
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Conectar Socket.io
io.on('connection', (socket) => {
  console.log('Nuevo cliente conectado');

  // Enviar datos de sistema cada segundo
  const interval = setInterval(async () => {
    try {
      // Obtener múltiples métricas del sistema
      const cpuData = await si.currentLoad();
      const memData = await si.mem();
      const tempData = await si.cpuTemperature();
      const processesData = await si.processes();
      const networkData = await si.networkStats();
      const diskData = await si.fsSize();

      // Formatear los datos
      const systemInfo = {
        cpu: {
          usage: cpuData.currentLoad.toFixed(2),
          user: cpuData.currentLoadUser.toFixed(2),
          system: cpuData.currentLoadSystem.toFixed(2),
          idle: cpuData.currentLoadIdle.toFixed(2)
        },
        memory: {
          total: (memData.total / 1024 / 1024 / 1024).toFixed(2), // GB
          used: (memData.used / 1024 / 1024 / 1024).toFixed(2),   // GB
          free: (memData.free / 1024 / 1024 / 1024).toFixed(2),   // GB
          usage: ((memData.used / memData.total) * 100).toFixed(2)
        },
        temperature: {
          main: tempData.main || 0,
          max: tempData.max || 0
        },
        processes: {
          total: processesData.all,
          running: processesData.running,
          blocked: processesData.blocked,
          sleeping: processesData.sleeping
        },
        network: {
          rx: (networkData[0]?.rx_bytes || 0) / 1024 / 1024, // MB
          tx: (networkData[0]?.tx_bytes || 0) / 1024 / 1024  // MB
        },
        disk: {
          total: (diskData[0]?.size || 0) / 1024 / 1024 / 1024, // GB
          used: (diskData[0]?.used || 0) / 1024 / 1024 / 1024,  // GB
          usage: diskData[0] ? ((diskData[0].used / diskData[0].size) * 100).toFixed(2) : 0
        }
      };

      // Enviar datos al cliente
      socket.emit('system-data', systemInfo);
    } catch (error) {
      console.error('Error obteniendo datos del sistema:', error);
    }
  }, 1000);

  // Limpiar intervalo al desconectar
  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
    clearInterval(interval);
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});