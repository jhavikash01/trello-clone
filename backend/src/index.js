// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const path = require('path');
// const fs = require('fs');
// const { sequelize } = require('./models');
// const seed = require('./seed');
// const routes = require('./routes');

// const app = express();
// if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');



// app.use(cors({
//   origin: function(origin, callback) {
//     if (!origin) return callback(null, true); // allow Postman, curl

//     const allowed = [
//       "http://localhost:3000",
//       process.env.FRONTEND_URL
//     ];

//     if (allowed.includes(origin)) {
//       callback(null, true);
//     } else {
//       console.log("❌ Blocked by CORS:", origin);
//       callback(null, true); // temporarily allow (safe for dev)
//     }
//   },
//   credentials: true
// }));

// app.use(express.json());
// app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
// app.use('/api', routes);
// app.get('/health', (_, res) => res.json({ status: 'ok' }));

// const PORT = process.env.PORT || 5000;

// sequelize.sync()
//   .then(async () => {
//     console.log('✅ Database synced');
//     if (process.env.NODE_ENV !== "production") {
//   await seed();
// }
//     app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
//   })
//   .catch(err => {
//     console.error('❌ DB error:', err.message);
//     process.exit(1);
//   });


require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { sequelize } = require('./models');
const seed = require('./seed');
const routes = require('./routes');

const app = express();

// ensure uploads folder
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// CORS
app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);

    const allowed = [
      "http://localhost:3000",
      process.env.FRONTEND_URL
    ];

    if (allowed.includes(origin)) {
      callback(null, true);
    } else {
      console.log("❌ Blocked by CORS:", origin);
      callback(null, true); // allow temporarily
    }
  },
  credentials: true
}));

// middlewares
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/api', routes);

// health check
app.get('/health', (_, res) => res.json({ status: 'ok' }));

// 🔥 IMPORTANT: DB connect (NO app.listen)
let isConnected = false;

const connectDB = async () => {
  if (!isConnected) {
    try {
      await sequelize.sync();
      console.log('✅ Database synced');

      if (process.env.NODE_ENV === "development") {
        await seed();
      }

      isConnected = true;
    } catch (err) {
      console.error('❌ DB error:', err.message);
      throw err;
    }
  }
};

// 🔥 Vercel handler
module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};