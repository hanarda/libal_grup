import express from 'express';
import suppliersRoutes from './suppliers.js';
import customersRoutes from './customers.js';
import rawMaterialsRoutes from './raw-materials.js';
import rawMaterialManagementRoutes from './rawMaterialManagement.jz';
import machineManagementRoutes from './machineManagement.js';
import orderMailManagementRoutes from './orderMailManagement.js';

const router = express.Router();

// API routes
router.use('/suppliers', suppliersRoutes);
router.use('/customers', customersRoutes);
router.use('/raw-materials', rawMaterialsRoutes);
router.use('/raw-material-management', rawMaterialManagementRoutes);
router.use('/machines', machineManagementRoutes);
router.use('/order-mail-management', orderMailManagementRoutes);

export default router; 