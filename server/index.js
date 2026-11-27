require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.get('/', (req,res)=>{
  res.send("Welcome to AI interview")
})

if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ Error: Port ${PORT} is already in use by another process.`);
      console.error(`   To free port ${PORT} in PowerShell, run:`);
      console.error(`   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`);
    } else {
      console.error(`Server error:`, err);
    }
    process.exit(1);
  });
}

module.exports = app;
 
