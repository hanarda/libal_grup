import React, { useState } from 'react';
import { FiX, FiAlertCircle } from 'react-icons/fi';
import styles from './RawMaterialConfirmationPage.module.css';

const OrderFormModal = ({ 
  isOpen, 
  onClose, 
  t, 
  selectedProcess,
  isEditMode = false
}) => {
  // Order form state
  const [orderForm, setOrderForm] = useState({
    supplier: '',
    unitPrice: '',
    quantity: selectedProcess?.CalculatedQuantity || '',
    currencyType: 'EUR',
    deliveryDate: ''
  });

  // Suppliers state
  const [suppliers, setSuppliers] = useState([]);
  const [suppliersLoading, setSuppliersLoading] = useState(false);
  
  // Validation error state
  const [validationError, setValidationError] = useState('');

  // Handle form field changes
  const handleOrderFormChange = (field, value) => {
    // Prevent negative values for unit price and quantity
    if ((field === 'unitPrice' || field === 'quantity') && parseFloat(value) < 0) {
      return; // Don't update if negative
    }
    
    // Clear validation error when user starts typing
    if (validationError) {
      setValidationError('');
    }
    
    setOrderForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle clear form
  const handleClearOrderForm = () => {
    if (isEditMode) {
      // In edit mode, reset to original values
      setOrderForm({
        supplier: selectedProcess?.SupplierID?.toString() || '',
        unitPrice: selectedProcess?.UnitPrice?.toString() || '',
        quantity: selectedProcess?.RMOrderQuantity?.toString() || selectedProcess?.CalculatedQuantity?.toString() || '',
        currencyType: selectedProcess?.CurrencyType || 'EUR',
        deliveryDate: selectedProcess?.DeliveryDate ? selectedProcess.DeliveryDate.split('T')[0] : ''
      });
    } else {
      // In add mode, clear everything except quantity
      setOrderForm({
        supplier: '',
        unitPrice: '',
        quantity: selectedProcess?.CalculatedQuantity || '',
        currencyType: 'EUR',
        deliveryDate: ''
      });
    }
    setValidationError('');
  };

  // Fetch suppliers from backend
  const fetchSuppliers = async () => {
    try {
      setSuppliersLoading(true);
      
      // Build URL with optional rawMaterialGroup parameter
      let url = 'http://localhost:5000/api/order-raw-materials/suppliers';
      const params = new URLSearchParams();
      
      // Add rawMaterialGroup filter if available from selectedProcess
      // Try RawMaterialGroup first, then fall back to rawMaterialGroup or rawMaterialGroupID
      const materialGroup = selectedProcess?.RawMaterialGroup || 
                           selectedProcess?.rawMaterialGroup ||
                           selectedProcess?.rawMaterialGroupName;
      
      if (materialGroup) {
        params.append('rawMaterialGroup', materialGroup);
        console.log('Filtering suppliers by raw material group:', materialGroup);
      } else if (selectedProcess?.rawMaterialGroupID) {
        // If we only have ID, we'll need to modify backend to support ID lookup too
        params.append('rawMaterialGroupId', selectedProcess.rawMaterialGroupID);
        console.log('Filtering suppliers by raw material group ID:', selectedProcess.rawMaterialGroupID);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setSuppliers(data);
      
      console.log(`Fetched ${data.length} suppliers${materialGroup ? ` for material group: ${materialGroup}` : selectedProcess?.rawMaterialGroupID ? ` for material group ID: ${selectedProcess.rawMaterialGroupID}` : ''}`);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      setSuppliers([]);
    } finally {
      setSuppliersLoading(false);
    }
  };

  // Handle form submission
  const handleSubmitOrder = async () => {
    // Clear previous validation errors
    setValidationError('');
    
    // Validate required fields
    const requiredFields = [];
    if (!orderForm.supplier) requiredFields.push('Supplier');
    if (!orderForm.unitPrice || parseFloat(orderForm.unitPrice) <= 0) requiredFields.push('Unit Price');
    if (!orderForm.quantity || parseFloat(orderForm.quantity) <= 0) requiredFields.push('Quantity');

    if (requiredFields.length > 0) {
      setValidationError(`Please fill in the following required fields: ${requiredFields.join(', ')}`);
      return;
    }

    try {
      const orderData = {
        supplierId: parseInt(orderForm.supplier),
        unitPrice: parseFloat(orderForm.unitPrice),
        quantity: parseFloat(orderForm.quantity),
        currencyType: orderForm.currencyType,
        deliveryDate: orderForm.deliveryDate
      };

      let response;
      if (isEditMode) {
        // Update existing order
        response = await fetch(`http://localhost:5000/api/raw-material-confirmation/production-requirement/${selectedProcess.ID}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData),
        });
      } else {
        // Create new order
        const createOrderData = {
          ...orderData,
          productionRequirementId: selectedProcess?.ID
        };
        response = await fetch('http://localhost:5000/api/order-raw-materials/submit-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(createOrderData),
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      alert(isEditMode ? 'Order updated successfully!' : 'Order submitted successfully!');
      onClose();
    } catch (error) {
      console.error(isEditMode ? 'Error updating order:' : 'Error submitting order:', error);
      setValidationError(isEditMode ? 'Error updating order. Please try again.' : 'Error submitting order. Please try again.');
    }
  };

  // Handle modal close
  const handleClose = () => {
    setOrderForm({
      supplier: '',
      unitPrice: '',
      quantity: '',
      currencyType: 'EUR',
      deliveryDate: ''
    });
    setValidationError('');
    onClose();
  };

  // Update form when selectedProcess changes or when in edit mode
  React.useEffect(() => {
    if (isEditMode && selectedProcess) {
      // Pre-populate form with existing data for edit mode
      setOrderForm({
        supplier: selectedProcess.SupplierID?.toString() || '',
        unitPrice: selectedProcess.UnitPrice?.toString() || '',
        quantity: selectedProcess.RMOrderQuantity?.toString() || selectedProcess.CalculatedQuantity?.toString() || '',
        currencyType: selectedProcess.CurrencyType || 'EUR',
        deliveryDate: selectedProcess.DeliveryDate ? selectedProcess.DeliveryDate.split('T')[0] : ''
      });
    } else if (!isEditMode && selectedProcess?.CalculatedQuantity) {
      // For add mode, only set the quantity
      setOrderForm(prev => ({
        ...prev,
        quantity: selectedProcess.CalculatedQuantity
      }));
    }
  }, [selectedProcess, isEditMode]);

  // Fetch suppliers when modal opens or selectedProcess changes
  React.useEffect(() => {
    if (isOpen) {
      fetchSuppliers();
    }
  }, [isOpen, selectedProcess?.RawMaterialGroup, selectedProcess?.rawMaterialGroup, selectedProcess?.rawMaterialGroupID]);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: '500px' }}>
        <div className={styles.modalHeader}>
          <h2>{isEditMode ? t.editOrderFormTitle : t.orderFormTitle}</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <FiX />
          </button>
        </div>
        <div className={styles.modalBody}>
          {validationError && (
            <div className={styles.errorMessage}>
              <FiAlertCircle />
              {validationError}
            </div>
          )}
          <div className={styles.formContainer}>
            {/* Supplier */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>{t.supplierLabel}</label>
              <select
                className={styles.formSelect}
                value={orderForm.supplier}
                onChange={(e) => handleOrderFormChange('supplier', e.target.value)}
                disabled={suppliersLoading}
              >
                <option value="">
                  {suppliersLoading ? 'Loading...' : t.pleaseSelect}
                </option>
                {suppliers.map(supplier => (
                  <option key={supplier.ID} value={supplier.ID}>
                    {supplier.customerTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formRow}>
              {/* Unit Price */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{t.unitPriceLabel}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={styles.formInput}
                  value={orderForm.unitPrice}
                  onChange={(e) => handleOrderFormChange('unitPrice', e.target.value)}
                  placeholder="0.00"
                />
              </div>

              {/* Quantity */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{t.quantityLabel}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={styles.formInput}
                  value={orderForm.quantity}
                  onChange={(e) => handleOrderFormChange('quantity', e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className={styles.formRow}>
              {/* Currency Type */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{t.currencyTypeLabel}</label>
                <select
                  className={styles.formSelect}
                  value={orderForm.currencyType}
                  onChange={(e) => handleOrderFormChange('currencyType', e.target.value)}
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="TRY">TRY</option>
                </select>
              </div>

              {/* Delivery Date */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>{t.deliveryDateLabel}</label>
                <input
                  type="date"
                  className={styles.formInput}
                  value={orderForm.deliveryDate}
                  onChange={(e) => handleOrderFormChange('deliveryDate', e.target.value)}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.formActions}>
              <button 
                className={`${styles.formButton} ${styles.closeFormButton}`}
                onClick={handleClose}
              >
                {t.closeButton}
              </button>
              <button 
                className={`${styles.formButton} ${styles.clearFormButton}`}
                onClick={handleClearOrderForm}
              >
                {t.clearButton}
              </button>
              <button 
                className={`${styles.formButton} ${styles.submitFormButton}`}
                onClick={handleSubmitOrder}
              >
                {isEditMode ? t.updateButton : t.addButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderFormModal; 