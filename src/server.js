require('dotenv').config({ quiet: true });
const app = require('./app');

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, () => {
  console.log(`StokSegar API berjalan di http://localhost:${PORT}`);
});