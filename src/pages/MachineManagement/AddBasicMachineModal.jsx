import React, { useState } from 'react';
import styles from './AddBasicMachineModal.module.css'; // Using custom styles for better appearance
import { FiX, FiPlus, FiChevronDown, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Add Basic Machine",
    add: "Add",
    close: "Close",
    clear: "Clear",
    // Form fields
    machineCode: "Code (MKOD-NO)",
    machineName: "Name",
    machineBrand: "Brand",
    machineModel: "Model", 
    processList: "Process List",
    // Placeholders
    machineCodePlaceholder: "Enter machine code",
    machineNamePlaceholder: "Enter machine name",
    machineBrandPlaceholder: "Select brand",
    machineModelPlaceholder: "Select model",
    processListPlaceholder: "Select process",
    // Validation messages
    required: "This field is required",
    machineAddedSuccessfully: "Machine added successfully",
    addError: "Failed to add machine. Please try again.",
    // Brand options (these would typically come from an API)
    brandOptions: [
      { value: 1, label: "Mazak" },
      { value: 2, label: "DMG Mori" },
      { value: 3, label: "Okuma" },
      { value: 4, label: "Haas" },
      { value: 5, label: "Fanuc" }
    ],
    // Model options (these would typically come from an API based on selected brand)
    modelOptions: [
      { value: 1, label: "QTN-200" },
      { value: 2, label: "QTN-250" },
      { value: 3, label: "NTX-1000" },
      { value: 4, label: "NTX-2000" },
      { value: 5, label: "VF-2" }
    ]
  },
  tr: {
    modalTitle: "Basit Makina Ekle",
    add: "Ekle",
    close: "Kapat",
    clear: "Temizle",
    // Form fields 
    machineCode: "Kod (MKOD-NO)",
    machineName: "Ad",
    machineBrand: "Marka",
    machineModel: "Model",
    processList: "İşlem Listesi",
    // Placeholders
    machineCodePlaceholder: "Makina kodu giriniz",
    machineNamePlaceholder: "Makina adı giriniz",
    machineBrandPlaceholder: "Marka seçiniz",
    machineModelPlaceholder: "Model seçiniz",
    processListPlaceholder: "Proses seçiniz",
    // Validation messages
    required: "Bu alan zorunludur",
    machineAddedSuccessfully: "Makina başarıyla eklendi",
    addError: "Makina eklenemedi. Lütfen tekrar deneyin.",
    // Brand options (these would typically come from an API)
    brandOptions: [
      { value: 1, label: "Mazak" },
      { value: 2, label: "DMG Mori" },
      { value: 3, label: "Okuma" },
      { value: 4, label: "Haas" },
      { value: 5, label: "Fanuc" }
    ],
    // Model options (these would typically come from an API based on selected brand)
    modelOptions: [
      { value: 1, label: "QTN-200" },
      { value: 2, label: "QTN-250" },
      { value: 3, label: "NTX-1000" },
      { value: 4, label: "NTX-2000" },
      { value: 5, label: "VF-2" }
    ]
  }
};

const AddBasicMachineModal = ({ isOpen, onClose, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Form state - only basic fields
  const [formData, setFormData] = useState({
    machineCode: '',
    machineName: '',
    machineBrandID: null,
    machineModelID: null,
    processList: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [processes, setProcesses] = useState([]);
  const [processesLoading, setProcessesLoading] = useState(false);

  // Fetch processes from API
  const fetchProcesses = async () => {
    console.log('🔄 Starting to fetch processes...');
    try {
      setProcessesLoading(true);
      console.log('⏳ Set processes loading to true');
      
      const url = 'http://localhost:5000/api/machines/processes';
      console.log('🌐 Fetching from URL:', url);
      
      const response = await fetch(url);
      console.log('📡 Response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch processes: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('📊 Response data:', data);
      console.log('📋 Processes array:', data.processes);
      console.log('🔢 Number of processes:', data.processes ? data.processes.length : 0);
      
      setProcesses(data.processes || []);
      console.log('✅ Processes set successfully');
      
    } catch (error) {
      console.error('❌ Error fetching processes:', error);
      console.error('❌ Error message:', error.message);
      setProcesses([]);
    } finally {
      setProcessesLoading(false);
      console.log('🏁 Set processes loading to false');
    }
  };

  // Fetch processes when modal opens
  React.useEffect(() => {
    console.log('🎯 useEffect triggered - isOpen:', isOpen);
    if (isOpen) {
      console.log('🚀 Modal is open, fetching processes...');
      fetchProcesses();
    } else {
      console.log('🚪 Modal is closed, not fetching processes');
    }
  }, [isOpen]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Clear any existing error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Handle different field types
    let processedValue = value;
    
    // For integer fields (brand and model IDs)
    if (['machineBrandID', 'machineModelID'].includes(name)) {
      processedValue = value === '' ? null : parseInt(value);
    }
    // For process list, store the ID in brackets format like ["30"]
    else if (name === 'processList') {
      processedValue = value === '' ? '' : `["${value}"]`;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    // Basic required field validation
    if (!formData.machineCode.trim()) {
      newErrors.machineCode = t.required;
    }
    
    if (!formData.machineName.trim()) {
      newErrors.machineName = t.required;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      // Prepare the full machine data with defaults for the missing fields
      const fullMachineData = {
        // Basic fields from form
        machineCode: formData.machineCode,
        machineName: formData.machineName,
        machineBrandID: formData.machineBrandID,
        machineModelID: formData.machineModelID,
        processList: formData.processList,
        
        // Default values for all other fields
        machineIP: null,
        libalMachineCode: null,
        netsisMachineCode: null,
        machineWorkstationID: null,
        machineControlUnitID: null,
        mandrelDiameterSize: null,
        axisJsonData: '',
        numberOfTurrets: null,
        numberOfSpindles: null,
        haveDriver: null,
        driverSize: null,
        maxMachiningDiameter: null,
        maxMachiningLenght: null,
        machineProcessingCapability: null,
        maxDrillDiameter: null,
        clampingType: null,
        spindleSize: null,
        toolDigitValue: null,
        offsetDigitValue: null,
        numberOfTool: null,
        devCode: '',
        Active: 1, // Default to active
        supplierOwning: null,
        maintenancePeriod: null
      };

      const response = await fetch('http://localhost:5000/api/machines', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fullMachineData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add machine');
      }
      
      setSuccessMessage(t.machineAddedSuccessfully);
      
      // Call onSave callback to refresh the parent component
      if (onSave) {
        onSave();
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
        // Reset form
        resetForm();
      }, 1500);
      
    } catch (error) {
      console.error('Error adding machine:', error);
      setErrors({ general: t.addError });
    } finally {
      setLoading(false);
    }
  };

  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      machineCode: '',
      machineName: '',
      machineBrandID: null,
      machineModelID: null,
      processList: ''
    });
    setErrors({});
    setSuccessMessage('');
  };

  // Handle clear button
  const handleClear = () => {
    resetForm();
  };

  // Handle modal close
  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <FiX />
          </button>
        </div>

        {successMessage && (
          <div className={styles.successMessage}>
            <FiAlertCircle />
            {successMessage}
          </div>
        )}

        <form className={styles.modalForm} onSubmit={handleSubmit}>
          {/* Basic Machine Information */}
          <div className={styles.formSection}>
            {/* First row - Code and Name */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="machineCode">{t.machineCode}</label>
                <input
                  type="text"
                  id="machineCode"
                  name="machineCode"
                  value={formData.machineCode}
                  onChange={handleChange}
                  placeholder={t.machineCodePlaceholder}
                  className={errors.machineCode ? styles.inputError : ''}
                />
                {errors.machineCode && <span className={styles.errorText}>{errors.machineCode}</span>}
              </div>
              
              <div className={styles.formGroup}>
                <label htmlFor="machineName">{t.machineName}</label>
                <input
                  type="text"
                  id="machineName"
                  name="machineName"
                  value={formData.machineName}
                  onChange={handleChange}
                  placeholder={t.machineNamePlaceholder}
                  className={errors.machineName ? styles.inputError : ''}
                />
                {errors.machineName && <span className={styles.errorText}>{errors.machineName}</span>}
              </div>
            </div>

            {/* Second row - Brand and Model */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <div className={styles.labelWithIcon}>
                  <label htmlFor="machineBrandID">{t.machineBrand}</label>
                  <FiChevronDown className={styles.dropdownIcon} />
                </div>
                <select
                  id="machineBrandID"
                  name="machineBrandID"
                  value={formData.machineBrandID === null ? '' : formData.machineBrandID}
                  onChange={handleChange}
                  className={errors.machineBrandID ? styles.inputError : ''}
                >
                  <option value="">{t.machineBrandPlaceholder}</option>
                  {t.brandOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.machineBrandID && <span className={styles.errorText}>{errors.machineBrandID}</span>}
              </div>
              
              <div className={styles.formGroup}>
                <div className={styles.labelWithIcon}>
                  <label htmlFor="machineModelID">{t.machineModel}</label>
                  <FiChevronDown className={styles.dropdownIcon} />
                </div>
                <select
                  id="machineModelID"
                  name="machineModelID"
                  value={formData.machineModelID === null ? '' : formData.machineModelID}
                  onChange={handleChange}
                  className={errors.machineModelID ? styles.inputError : ''}
                >
                  <option value="">{t.machineModelPlaceholder}</option>
                  {t.modelOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.machineModelID && <span className={styles.errorText}>{errors.machineModelID}</span>}
              </div>
            </div>

            {/* Third row - Process List (full width) */}
            <div className={`${styles.formRow} ${styles.fullWidth}`}>
              <div className={styles.formGroup}>
                <div className={styles.labelWithIcon}>
                  <label htmlFor="processList">{t.processList}</label>
                  <FiChevronDown className={styles.dropdownIcon} />
                </div>
                <select
                  id="processList"
                  name="processList"
                  value={formData.processList ? formData.processList.replace(/[\[\]"]/g, '') : ''}
                  onChange={handleChange}
                  className={errors.processList ? styles.inputError : ''}
                  disabled={processesLoading}
                >
                  <option value="">{processesLoading ? (language === 'en' ? 'Loading processes...' : 'Prosesler yükleniyor...') : t.processListPlaceholder}</option>
                  {(() => {
                    console.log('🎨 Rendering processes dropdown. Current state:', {
                      processesLoading,
                      processesCount: processes.length,
                      processes: processes
                    });
                    return processes.map(process => {
                      console.log('🏷️ Rendering process option:', process);
                      return (
                        <option key={process.ID} value={process.ID}>
                          {process.processName}
                        </option>
                      );
                    });
                  })()}
                </select>
                {errors.processList && <span className={styles.errorText}>{errors.processList}</span>}
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            {errors.general && (
              <div className={styles.errorText}>{errors.general}</div>
            )}
            <div className={styles.modalFooterButtons}>
              <button type="button" className={styles.cancelButton} onClick={handleClose}>
                {t.close}
              </button>
              <button type="button" className={styles.clearButton} onClick={handleClear}>
                <FiRefreshCw />
                {t.clear}
              </button>
              <button type="submit" className={styles.saveButton} disabled={loading}>
                <FiPlus />
                {loading ? (language === 'en' ? 'Adding...' : 'Ekleniyor...') : t.add}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBasicMachineModal; 