module.exports = {
  apps: [
    {
      name: 'genfounders-backend',
      script: 'src/server.js',
      cwd: __dirname,
      instances: 1, // Keep 1 instance for in-memory Socket.io onlineUsers Map (unless Redis adapter is added)
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
  ],
};
