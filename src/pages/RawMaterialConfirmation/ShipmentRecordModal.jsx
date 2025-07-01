import React, { useState } from 'react';
import styles from './ShipmentRecordModal.module.css';
import { FiX, FiCalendar, FiPackage, FiCheck } from 'react-icons/fi';

const ShipmentRecordModal = ({ isOpen, onClose, t, selectedOrder }) => {
  const [formData, setFormData] = useState({
    documentNumber: '',
    acceptanceDate: '',
    kilogram: '',
    quantity: '',
    certificateNumber: '',
    certificate: ''
  });

  // Sample warehouse data (this would come from API in real implementation)
  const [warehouseData, setWarehouseData] = useState([
    { id: 1, name: 'DÜŞÜK ALA...', code: 'DP1', location: 'DP3', capacity: '10000', selected: false, kilogram: '' },
    { id: 2, name: 'ORTA SEVIYE...', code: 'DP2', location: 'DP4', capacity: '15000', selected: false, kilogram: '' },
    { id: 3, name: 'YÜKSEK KAP...', code: 'DP3', location: 'DP5', capacity: '20000', selected: false, kilogram: '' },
    { id: 4, name: 'PREMIUM DEP...', code: 'DP4', location: 'DP6', capacity: '25000', selected: false, kilogram: '' },
    { id: 5, name: 'STANDART...', code: 'DP5', location: 'DP7', capacity: '12000', selected: false, kilogram: '' },
    { id: 6, name: 'GELİŞMİŞ...', code: 'DP6', location: 'DP8', capacity: '18000', selected: false, kilogram: '' },
  ]);

  const handleInputChange = (field, value) => {
    // Prevent negative values for kilogram field
    if (field === 'kilogram' && value < 0) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWarehouseSelect = (warehouseId) => {
    setWarehouseData(prev => 
      prev.map(warehouse => 
        warehouse.id === warehouseId 
          ? { ...warehouse, selected: !warehouse.selected }
          : warehouse
      )
    );
  };

  const handleWarehouseKilogramChange = (warehouseId, kilogram) => {
    // Prevent negative values for warehouse kilogram
    if (kilogram < 0) {
      return;
    }
    
    setWarehouseData(prev => 
      prev.map(warehouse => 
        warehouse.id === warehouseId 
          ? { ...warehouse, kilogram }
          : warehouse
      )
    );
  };

  const handleClear = () => {
    setFormData({
      documentNumber: '',
      acceptanceDate: '',
      kilogram: '',
      quantity: '',
      certificateNumber: '',
      certificate: ''
    });
    setWarehouseData(prev => 
      prev.map(warehouse => ({ 
        ...warehouse, 
        selected: false, 
        kilogram: '' 
      }))
    );
  };

  const handleSubmit = async () => {
    try {
      const selectedWarehouses = warehouseData.filter(w => w.selected);
      console.log('Submitting shipment record:', formData);
      console.log('Selected warehouses:', selectedWarehouses);

      // Update the ProductionRequirements status to 3 (Shipment Recorded)
      if (selectedOrder && selectedOrder.ID) {
        const response = await fetch(`http://localhost:5000/api/raw-material-confirmation/shipment-record/${selectedOrder.ID}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to record shipment');
        }

        console.log('Status updated to 3 (Shipment Recorded) for ProductionRequirement ID:', selectedOrder.ID);
      }

      onClose();
    } catch (error) {
      console.error('Error recording shipment:', error);
      alert(`Error recording shipment: ${error.message}`);
    }
  };

  const selectedWarehouses = warehouseData.filter(w => w.selected);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>{t.shipmentRecord}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className={styles.modalBody}>
          {/* Form Section */}
          <div className={styles.formSection}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.documentNumber || 'Döküm Numarası'}
                </label>
                <input
                  type="text"
                  className={styles.formInput}
                  value={formData.documentNumber}
                  onChange={(e) => handleInputChange('documentNumber', e.target.value)}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.acceptanceDate || 'Kabul Tarihi'}
                </label>
                <div className={styles.dateInputWrapper}>
                  <input
                    type="date"
                    className={styles.formInput}
                    value={formData.acceptanceDate}
                    onChange={(e) => handleInputChange('acceptanceDate', e.target.value)}
                  />
                  <FiCalendar className={styles.dateIcon} />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.kilogram || 'Kilogram'}
                </label>
                <input
                  type="number"
                  className={styles.formInput}
                  value={formData.kilogram}
                  onChange={(e) => handleInputChange('kilogram', e.target.value)}
                  step="0.01"
                  min="0"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.quantity || 'Adet'}
                </label>
                <input
                  type="number"
                  className={styles.formInput}
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value)}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.certificateNumber || 'Sertifika No'}
                </label>
                <input
                  type="text"
                  className={styles.formInput}
                  value={formData.certificateNumber}
                  onChange={(e) => handleInputChange('certificateNumber', e.target.value)}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.certificate || 'Sertifika'}
                </label>
                <select
                  className={styles.formSelect}
                  value={formData.certificate}
                  onChange={(e) => handleInputChange('certificate', e.target.value)}
                >
                  <option value="">{t.pleaseSelect || 'Dosya Seç'}</option>
                  <option value="certificate1">Certificate 1</option>
                  <option value="certificate2">Certificate 2</option>
                </select>
              </div>
            </div>
          </div>

          {/* Warehouse Selection Section */}
          <div className={styles.warehouseSection}>
            <div className={styles.sectionHeader}>
              <h3>{t.selectWarehouses || 'Depo Seçimi'}</h3>
              <span className={styles.selectionCount}>
                {selectedWarehouses.length} {t.selected || 'seçili'}
              </span>
            </div>
            
            <div className={styles.warehouseList}>
              {warehouseData.map(warehouse => (
                <div 
                  key={warehouse.id}
                  className={`${styles.warehouseItem} ${warehouse.selected ? styles.selected : ''}`}
                  onClick={() => handleWarehouseSelect(warehouse.id)}
                >
                  <div className={styles.itemCheckbox}>
                    <div className={styles.checkbox}>
                      {warehouse.selected && <FiCheck />}
                    </div>
                  </div>
                  
                  <div className={styles.itemContent}>
                    <div className={styles.primaryInfo}>
                      <h4 className={styles.warehouseName}>{warehouse.name}</h4>
                      <span className={styles.warehouseCode}>{warehouse.code}</span>
                    </div>
                    <div className={styles.secondaryInfo}>
                      <span className={styles.infoItem}>
                        <span className={styles.infoLabel}>{t.location || 'Lokasyon'}:</span>
                        <span className={styles.infoValue}>{warehouse.location}</span>
                      </span>
                      <span className={styles.infoItem}>
                        <span className={styles.infoLabel}>{t.capacity || 'Kapasite'}:</span>
                        <span className={styles.infoValue}>{warehouse.capacity}</span>
                      </span>
                    </div>
                  </div>
                  
                  {warehouse.selected && (
                    <div className={styles.kilogramSection}>
                      <div className={styles.kilogramInputGroup}>
                        <label className={styles.kilogramLabel}>
                          {t.kilogram || 'Kilogram'}
                        </label>
                        <div className={styles.kilogramInputWrapper}>
                          <input
                            type="number"
                            className={styles.kilogramInput}
                            value={warehouse.kilogram}
                            onChange={(e) => handleWarehouseKilogramChange(warehouse.id, e.target.value)}
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            onClick={(e) => e.stopPropagation()}
                          />
                          <span className={styles.kilogramUnit}>kg</span>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className={styles.itemActions}>
                    <FiPackage className={styles.warehouseIcon} />
                  </div>
                </div>
              ))}
            </div>
          </div>


        </div>

        <div className={styles.modalFooter}>
          <div className={styles.leftActions}>
            <button
              className={`${styles.formButton} ${styles.closeFormButton}`}
              onClick={onClose}
            >
              {t.closeButton || 'Kapat'}
            </button>
            <button
              className={`${styles.formButton} ${styles.clearFormButton}`}
              onClick={handleClear}
            >
              {t.clearButton || 'Temizle'}
            </button>
          </div>
          
          <div className={styles.rightActions}>
            <button
              className={`${styles.formButton} ${styles.submitFormButton}`}
              onClick={handleSubmit}
            >
              {t.addButton || 'Ekle'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShipmentRecordModal; 