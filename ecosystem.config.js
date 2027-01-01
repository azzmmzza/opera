module.exports = {
  apps: [
    {
      name: 'tangofor-life',
      script: './server.js',
      cwd: '/home/azm/dave',
      watch: false,
      env: { NODE_ENV: 'production', PORT: '3850' },
      error_file: '/home/azm/dave/logs/error.log',
      out_file: '/home/azm/dave/logs/out.log',
      time: true,
      restart_delay: 5000,
      max_restarts: 10,
      max_memory_restart: '256M',
    },
  ],
};
