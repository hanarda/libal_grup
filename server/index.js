import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import compression from 'compression'
import path from 'path';
import customerRoutes from './routes/customers.js';
import userRoutes from './routes/users.js';
import orderRoutes from './routes/orders.js';
import pendingOrdersRouter from './routes/pendingOrders.js';
import rawMaterialsRouter from './routes/rawMaterials.js';
import suppliersRouter from './routes/suppliers.js';
import authRoutes from './routes/auth.js';
import rawMaterialManagementRouter from './routes/rawMaterialManagement.js';
import prescriptionsRouter from './routes/prescriptions.js';
import processesRouter from './routes/processes.js';
import workOrdersRouter from './routes/workOrders.js';
import machineManagementRouter from './routes/machineManagement.js';
import materialTypesRoutes from './routes/materialTypes.js';
import materialPropertiesRoutes from './routes/materialProperties.js';
import materialPropertyValuesRouter from './routes/materialPropertyValues.js';

import depoRouter from './routes/warehouses.js';
import isPlanlamaRouter from './routes/isPlanlama.js';
import departmentRouter from './routes/departments.js';
import orderRawMaterialsRouter from './routes/orderRawMaterials.js';
import rawMaterialConfirmationRouter from './routes/rawMaterialConfirmation.js';
import orderMailManagementRoutes from './routes/orderMailManagement.js';
// Measure types and form names are now handled in rawMaterialConfirmation.js
import tcmbRoutes from './routes/tcmb.js';

import { poolConnect } from './db/stajconfig.js';
import fs from 'fs';

// Initialize environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Enable compression FIRST (before other middleware)
app.use(compression());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Make uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/customers', customerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/processes', processesRouter);
app.use('/api/work-orders', workOrdersRouter);
app.use('/api/machines', machineManagementRouter);
app.use('/api/pending-orders', pendingOrdersRouter);
app.use('/api/raw-materials', rawMaterialsRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/auth', authRoutes);
app.use('/api/raw-material-management', rawMaterialManagementRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/raw-material-confirmation', rawMaterialConfirmationRouter);
app.use('/api/order-raw-materials', orderRawMaterialsRouter);
app.use('/api/order-mail-management', orderMailManagementRoutes);
app.use('/api/material-types', materialTypesRoutes);
app.use('/api/material-properties', materialPropertiesRoutes);
app.use('/api/material-property-values', materialPropertyValuesRouter);
app.use('/api/tcmb', tcmbRoutes);

app.use('/api/warehouses', depoRouter);
app.use('/api/is-planlama', isPlanlamaRouter);
app.use('/api/departments', departmentRouter);

// Also expose routes without /api prefix for flexibility
app.use('/users', userRoutes);
app.use('/orders', orderRoutes);
app.use('/processes', processesRouter);
app.use('/work-orders', workOrdersRouter);
app.use('/machines', machineManagementRouter);
app.use('/suppliers', suppliersRouter);
app.use('/raw-material-management', rawMaterialManagementRouter);
app.use('/is-planlama', isPlanlamaRouter);
app.use('/warehouses', depoRouter);
app.use('/departments', departmentRouter);
app.use('/raw-material-confirmation', rawMaterialConfirmationRouter);
app.use('/order-mail-management', orderMailManagementRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'API is running' });
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    await poolConnect;
    res.json({ message: 'Database connection successful!' });
  } catch (err) {
    console.error('Database connection error:', err);
    res.status(500).json({ error: 'Database connection failed', details: err.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 