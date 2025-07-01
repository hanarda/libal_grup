import React, { useState, useEffect } from 'react';
import { FiX, FiList, FiDatabase } from 'react-icons/fi';
import styles from './WorkOrderSettingsModal.module.css';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Work Order Approval",
    supplierListButton: "Supplier List",
    selectFromRecordsButton: "Select from Records",
    machineLabel: "Machine",
    plannedSetupTimeLabel: "Planned Setup Time (min)",
    plannedProductionTimeLabel: "Planned Production Time (sec)",
    closeButton: "Close",
    clearButton: "Clear",
    approveButton: "Approve",
    machinePlaceholder: "Select machine...",
    setupTimePlaceholder: "Enter setup time...",
    productionTimePlaceholder: "Enter production time..."
  },
  tr: {
    modalTitle: "İş Emri Onayla",
    supplierListButton: "Tedarikçi Listesi",
    selectFromRecordsButton: "Kayıtlardan Seç",
    machineLabel: "Makina",
    plannedSetupTimeLabel: "Planlanan Ayar Süresi(dk)",
    plannedProductionTimeLabel: "Planlanan Üretim Süresi (sn)",
    closeButton: "Kapat",
    clearButton: "Temizle",
    approveButton: "Onayla",
    machinePlaceholder: "Makina seçin...",
    setupTimePlaceholder: "Ayar süresini girin...",
    productionTimePlaceholder: "Üretim süresini girin..."
  }
};

const WorkOrderSettingsModal = ({ isOpen, onClose, workOrderData, onApprove }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState({
    machine: '',
    setupTime: '0,25',
    productionTime: '30'
  });

  const [machineOptions, setMachineOptions] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [machinesError, setMachinesError] = useState(null);

  // Fetch machines from API
  const fetchMachines = async () => {
    try {
      setLoadingMachines(true);
      setMachinesError(null);

      let url = 'http://localhost:5000/api/work-orders/machines/list';
      let requestOptions = {
        method: 'GET'
      };

      // If we have process information, use the process-based filtering endpoint
      if (workOrderData?.processId) {
        url = 'http://localhost:5000/api/work-orders/machines/by-process';
        requestOptions = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            processId: workOrderData.processId
          })
        };
      }

      let response = await fetch(url, requestOptions);

      if (!response.ok && response.status === 404) {
        console.log("Retrying with fallback endpoint...");
        url = 'http://localhost:5000/api/work-orders/machines/list';
        response = await fetch(url);
      }

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received machines data:", data);

      setMachineOptions(data.machines || []);

      // Set default machine if available and form is empty
      if (data.machines && data.machines.length > 0 && !formData.machine) {
        setFormData(prev => ({
          ...prev,
          machine: data.machines[0].value
        }));
      }

    } catch (error) {
      console.error('Error fetching machines:', error);
      setMachinesError("Failed to load machines. Please try again.");
      setMachineOptions([]);
    } finally {
      setLoadingMachines(false);
    }
  };

  // Fetch machines when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchMachines();
    }
  }, [isOpen]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleClear = () => {
    setFormData({
      machine: '',
      setupTime: '',
      productionTime: ''
    });
  };

  const handleApprove = () => {
    if (onApprove) {
      onApprove(formData);
    }
    onClose();
  };

  const handleSupplierList = () => {
    console.log('Supplier list clicked');
    // Handle supplier list action
  };

  const handleSelectFromRecords = () => {
    console.log('Select from records clicked');
    // Handle select from records action
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{t.modalTitle}</h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            title={t.closeButton}
          >
            <FiX />
          </button>
        </div>

        {/* Modal Body */}
        <div className={styles.modalBody}>
          {/* Action Buttons */}
          <div className={styles.actionButtonsRow}>
            <button 
              className={styles.supplierListButton}
              onClick={handleSupplierList}
            >
              <FiList />
              {t.supplierListButton}
            </button>
            <button 
              className={styles.selectRecordsButton}
              onClick={handleSelectFromRecords}
            >
              <FiDatabase />
              {t.selectFromRecordsButton}
            </button>
          </div>

          {/* Form Fields */}
          <div className={styles.formContainer}>
            {/* Machine Field */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>
                {t.machineLabel}
              </label>
              <select
                className={styles.formSelect}
                value={formData.machine}
                onChange={(e) => handleInputChange('machine', e.target.value)}
                disabled={loadingMachines}
              >
                <option value="">
                  {loadingMachines 
                    ? (language === 'tr' ? 'Makinalar yükleniyor...' : 'Loading machines...') 
                    : t.machinePlaceholder
                  }
                </option>
                {machineOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {machinesError && (
                <div className={styles.errorMessage}>
                  {machinesError}
                </div>
              )}
            </div>

            {/* Setup Time Field */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>
                {t.plannedSetupTimeLabel}
              </label>
              <input
                type="text"
                className={styles.formInput}
                value={formData.setupTime}
                onChange={(e) => handleInputChange('setupTime', e.target.value)}
                placeholder={t.setupTimePlaceholder}
              />
            </div>

            {/* Production Time Field */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>
                {t.plannedProductionTimeLabel}
              </label>
              <input
                type="text"
                className={styles.formInput}
                value={formData.productionTime}
                onChange={(e) => handleInputChange('productionTime', e.target.value)}
                placeholder={t.productionTimePlaceholder}
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className={styles.modalFooter}>
          <button
            className={styles.closeFooterButton}
            onClick={onClose}
          >
            {t.closeButton}
          </button>
          <button
            className={styles.clearButton}
            onClick={handleClear}
          >
            {t.clearButton}
          </button>
          <button
            className={styles.approveButton}
            onClick={handleApprove}
          >
            {t.approveButton}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkOrderSettingsModal; 