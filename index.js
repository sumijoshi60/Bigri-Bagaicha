const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
dotenv.config();
const vendorRoutes = require('./routes/vendorRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const cropRoutes = require('./routes/cropRoutes');

const bidRoutes = require('./routes/bidRoutes');
const orderRoutes = require('./routes/orderRoutes');
// const transactionRoutes = require('./routes/transactionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;


// Middlewares
app.use(bodyParser.json());

app.use('/api', vendorRoutes);
app.use('/api', farmerRoutes);
app.use('/api', cropRoutes);
app.use('/api', bidRoutes);
app.use('/api', orderRoutes);
// app.use('/api/transaction', transactionRoutes);

// MongoDB Connection
mongoose.connect(process.env.DBURL)
  .then(() => {
        console.log('Connected to MongoDB successfully');
        // app.listen(PORT, () => {
        //     console.log(`Server is running on port http://localhost:${PORT}`);
        // });
        app.listen(3000, '0.0.0.0',() => {
          console.log(`Server is running on port 192.168.137.215:3000`);
      });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });