import React, { useState, useEffect } from 'react';
import styles from './EditMachineModal.module.css';
import { FiX, FiSave, FiChevronDown, FiAlertCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Edit Machine",
    save: "Save Changes",
    cancel: "Cancel",
    generalInfo: "General Information",
    technicalSpec: "Technical Specifications",
    additionalInfo: "Additional Information",
    // Form fields
    machineCode: "Machine Code",
    machineIP: "Machine IP",
    libalMachineCode: "Libal Machine Code",
    netsisMachineCode: "Netsis Machine Code",
    machineName: "Machine Name",
    machineBrandID: "Machine Brand ID",
    machineModelID: "Machine Model ID",
    machineWorkstationID: "Machine Workstation ID",
    machineControlUnitID: "Machine Control Unit ID",
    mandrelDiameterSize: "Mandrel Diameter Size",
    axisJsonData: "Axis JSON Data",
    numberOfTurrets: "Number of Turrets",
    numberOfSpindles: "Number of Spindles",
    haveDriver: "Has Driver",
    driverSize: "Driver Size",
    maxMachiningDiameter: "Max Machining Diameter",
    maxMachiningLenght: "Max Machining Length",
    machineProcessingCapability: "Machine Processing Capability",
    maxDrillDiameter: "Max Drill Diameter",
    clampingType: "Clamping Type",
    spindleSize: "Spindle Size",
    toolDigitValue: "Tool Digit Value",
    offsetDigitValue: "Offset Digit Value",
    numberOfTool: "Number of Tools",
    devCode: "Dev Code",
    active: "Active",
    processList: "Process List",
    supplierOwning: "Supplier Owning",
    maintenancePeriod: "Maintenance Period",
    // Placeholders
    machineCodePlaceholder: "Enter machine code",
    machineIPPlaceholder: "Enter machine IP address",
    libalMachineCodePlaceholder: "Enter Libal machine code",
    netsisMachineCodePlaceholder: "Enter Netsis machine code",
    machineNamePlaceholder: "Enter machine name",
    machineBrandIDPlaceholder: "Enter machine brand ID",
    machineModelIDPlaceholder: "Enter machine model ID",
    machineWorkstationIDPlaceholder: "Enter workstation ID",
    machineControlUnitIDPlaceholder: "Enter control unit ID",
    mandrelDiameterSizePlaceholder: "Enter mandrel diameter size",
    axisJsonDataPlaceholder: "Enter axis JSON data",
    numberOfTurretsPlaceholder: "Enter number of turrets",
    numberOfSpindlesPlaceholder: "Enter number of spindles",
    driverSizePlaceholder: "Enter driver size",
    maxMachiningDiameterPlaceholder: "Enter max machining diameter",
    maxMachiningLenghtPlaceholder: "Enter max machining length",
    machineProcessingCapabilityPlaceholder: "Enter processing capability",
    maxDrillDiameterPlaceholder: "Enter max drill diameter",
    clampingTypePlaceholder: "Enter clamping type",
    spindleSizePlaceholder: "Enter spindle size",
    toolDigitValuePlaceholder: "Enter tool digit value",
    offsetDigitValuePlaceholder: "Enter offset digit value",
    numberOfToolPlaceholder: "Enter number of tools",
    devCodePlaceholder: "Enter dev code",
    processListPlaceholder: "Enter process list",
    supplierOwningPlaceholder: "Enter supplier owning",
    maintenancePeriodPlaceholder: "Enter maintenance period",
    // Option values
    haveDriverOptions: {
      1: "Yes",
      0: "No"
    },
    activeOptions: {
      1: "Active",
      0: "Inactive"
    },
    // Validation messages
    required: "This field is required",
    invalidFormat: "Invalid format",
    invalidIPFormat: "Invalid IP address format",
    changesSuccessful: "Changes saved successfully",
    saveError: "Failed to save changes. Please try again.",
    yes: "Yes",
    no: "No"
  },
  tr: {
    modalTitle: "Makina Düzenle",
    save: "Değişiklikleri Kaydet",
    cancel: "İptal",
    generalInfo: "Genel Bilgiler",
    technicalSpec: "Teknik Özellikler",
    additionalInfo: "Ek Bilgiler",
    // Form fields
    machineCode: "Makina Kodu",
    machineIP: "Makina IP",
    libalMachineCode: "Libal Makina Kodu",
    netsisMachineCode: "Netsis Makina Kodu",
    machineName: "Makina Adı",
    machineBrandID: "Makina Marka ID",
    machineModelID: "Makina Model ID",
    machineWorkstationID: "Makina İş İstasyonu ID",
    machineControlUnitID: "Makina Kontrol Ünitesi ID",
    mandrelDiameterSize: "Mandrel Çap Boyutu",
    axisJsonData: "Eksen JSON Verisi",
    numberOfTurrets: "Turret Sayısı",
    numberOfSpindles: "İş Mili Sayısı",
    haveDriver: "Sürücü Var mı",
    driverSize: "Sürücü Boyutu",
    maxMachiningDiameter: "Maks İşleme Çapı",
    maxMachiningLenght: "Maks İşleme Uzunluğu",
    machineProcessingCapability: "Makina İşleme Kapasitesi",
    maxDrillDiameter: "Maks Delme Çapı",
    clampingType: "Sıkıştırma Tipi",
    spindleSize: "İş Mili Boyutu",
    toolDigitValue: "Takım Dijit Değeri",
    offsetDigitValue: "Ofset Dijit Değeri",
    numberOfTool: "Takım Sayısı",
    devCode: "Geliştirme Kodu",
    active: "Aktif",
    processList: "Proses Listesi",
    supplierOwning: "Tedarikçi Sahipliği",
    maintenancePeriod: "Bakım Periyodu",
    // Placeholders
    machineCodePlaceholder: "Makina kodu giriniz",
    machineIPPlaceholder: "Makina IP adresi giriniz",
    libalMachineCodePlaceholder: "Libal makina kodu giriniz",
    netsisMachineCodePlaceholder: "Netsis makina kodu giriniz",
    machineNamePlaceholder: "Makina adı giriniz",
    machineBrandIDPlaceholder: "Makina marka ID giriniz",
    machineModelIDPlaceholder: "Makina model ID giriniz",
    machineWorkstationIDPlaceholder: "İş istasyonu ID giriniz",
    machineControlUnitIDPlaceholder: "Kontrol ünitesi ID giriniz",
    mandrelDiameterSizePlaceholder: "Mandrel çap boyutu giriniz",
    axisJsonDataPlaceholder: "Eksen JSON verisi giriniz",
    numberOfTurretsPlaceholder: "Turret sayısını giriniz",
    numberOfSpindlesPlaceholder: "İş mili sayısını giriniz",
    driverSizePlaceholder: "Sürücü boyutunu giriniz",
    maxMachiningDiameterPlaceholder: "Maks işleme çapını giriniz",
    maxMachiningLenghtPlaceholder: "Maks işleme uzunluğunu giriniz",
    machineProcessingCapabilityPlaceholder: "İşleme kapasitesini giriniz",
    maxDrillDiameterPlaceholder: "Maks delme çapını giriniz",
    clampingTypePlaceholder: "Sıkıştırma tipini giriniz",
    spindleSizePlaceholder: "İş mili boyutunu giriniz",
    toolDigitValuePlaceholder: "Takım dijit değerini giriniz",
    offsetDigitValuePlaceholder: "Ofset dijit değerini giriniz",
    numberOfToolPlaceholder: "Takım sayısını giriniz",
    devCodePlaceholder: "Geliştirme kodunu giriniz",
    processListPlaceholder: "Proses listesini giriniz",
    supplierOwningPlaceholder: "Tedarikçi sahipliğini giriniz",
    maintenancePeriodPlaceholder: "Bakım periyodunu giriniz",
    // Option values
    haveDriverOptions: {
      1: "Evet",
      0: "Hayır"
    },
    activeOptions: {
      1: "Aktif",
      0: "Pasif"
    },
    // Validation messages
    required: "Bu alan zorunludur",
    invalidFormat: "Geçersiz format",
    invalidIPFormat: "Geçersiz IP adresi formatı",
    changesSuccessful: "Değişiklikler başarıyla kaydedildi",
    saveError: "Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.",
    yes: "Evet",
    no: "Hayır"
  }
};

const EditMachineModal = ({ isOpen, onClose, machine, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Form state
  const [formData, setFormData] = useState({
    id: '',
    machineCode: '',
    machineIP: '',
    libalMachineCode: null,
    netsisMachineCode: null,
    machineName: '',
    machineBrandID: null,
    machineModelID: null,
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
    Active: null,
    processList: '',
    supplierOwning: null,
    maintenancePeriod: null
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Initialize form data when machine prop changes
  useEffect(() => {
    if (machine) {
      // Helper function to convert values to appropriate types
      const parseToIntOrNull = (value) => {
        if (value === null || value === undefined || value === '') return null;
        const parsed = parseInt(value);
        return isNaN(parsed) ? null : parsed;
      };

      const parseToFloatOrNull = (value) => {
        if (value === null || value === undefined || value === '') return null;
        const parsed = parseFloat(value);
        return isNaN(parsed) ? null : parsed;
      };

      setFormData({
        id: machine.ID || '',
        machineCode: machine.machineCode || '',
        machineIP: machine.machineIP || '',
        libalMachineCode: parseToIntOrNull(machine.libalMachineCode),
        netsisMachineCode: parseToIntOrNull(machine.netsisMachineCode),
        machineName: machine.machineName || '',
        machineBrandID: parseToIntOrNull(machine.machineBrandID),
        machineModelID: parseToIntOrNull(machine.machineModelID),
        machineWorkstationID: parseToIntOrNull(machine.machineWorkstationID),
        machineControlUnitID: parseToIntOrNull(machine.machineControlUnitID),
        mandrelDiameterSize: parseToIntOrNull(machine.mandrelDiameterSize),
        axisJsonData: machine.axisJsonData || '',
        numberOfTurrets: parseToIntOrNull(machine.numberOfTurrets),
        numberOfSpindles: parseToIntOrNull(machine.numberOfSpindles),
        haveDriver: parseToIntOrNull(machine.haveDriver),
        driverSize: parseToIntOrNull(machine.driverSize),
        maxMachiningDiameter: parseToIntOrNull(machine.maxMachiningDiameter),
        maxMachiningLenght: parseToIntOrNull(machine.maxMachiningLenght),
        machineProcessingCapability: parseToFloatOrNull(machine.machineProcessingCapability),
        maxDrillDiameter: parseToIntOrNull(machine.maxDrillDiameter),
        clampingType: parseToIntOrNull(machine.clampingType),
        spindleSize: parseToIntOrNull(machine.spindleSize),
        toolDigitValue: parseToIntOrNull(machine.toolDigitValue),
        offsetDigitValue: parseToIntOrNull(machine.offsetDigitValue),
        numberOfTool: parseToIntOrNull(machine.numberOfTool),
        devCode: machine.devCode || '',
        Active: parseToIntOrNull(machine.Active),
        processList: machine.processList || '',
        supplierOwning: parseToIntOrNull(machine.supplierOwning),
        maintenancePeriod: parseToIntOrNull(machine.maintenancePeriod)
      });
      setErrors({});
      setSuccessMessage('');
    }
  }, [machine]);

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
    
    // For integer fields (except Active and haveDriver which are handled as select)
    if (['libalMachineCode', 'netsisMachineCode', 'machineBrandID', 'machineModelID', 
         'machineWorkstationID', 'machineControlUnitID', 'mandrelDiameterSize', 
         'numberOfTurrets', 'numberOfSpindles', 'driverSize', 'maxMachiningDiameter', 
         'maxMachiningLenght', 'maxDrillDiameter', 'clampingType', 'spindleSize', 
         'toolDigitValue', 'offsetDigitValue', 'numberOfTool', 'supplierOwning', 
         'maintenancePeriod'].includes(name)) {
      processedValue = value === '' ? null : (isNaN(parseInt(value)) ? null : parseInt(value));
    }
    // For float fields
    else if (name === 'machineProcessingCapability') {
      processedValue = value === '' ? null : (isNaN(parseFloat(value)) ? null : parseFloat(value));
    }
    // For select fields that should be integers
    else if (['Active', 'haveDriver'].includes(name)) {
      processedValue = value === '' ? null : parseInt(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
  };

  // Validate IP address format
  const validateIP = (ip) => {
    if (!ip) return true; // Allow empty IP
    const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipRegex.test(ip);
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    // Required fields validation can be added here if needed
    // For now, we'll just validate IP format
    if (formData.machineIP && !validateIP(formData.machineIP)) {
      newErrors.machineIP = t.invalidIPFormat;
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
      const response = await fetch(`http://localhost:5000/api/machines/${formData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update machine');
      }
      
      setSuccessMessage(t.changesSuccessful);
      
      // Call onSave callback to refresh the parent component
      if (onSave) {
        onSave();
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
        setSuccessMessage('');
      }, 1500);
      
    } catch (error) {
      console.error('Error updating machine:', error);
      setErrors({ general: t.saveError });
    } finally {
      setLoading(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    setErrors({});
    setSuccessMessage('');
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
          <div className={styles.formScrollArea}>
            {/* General Information Section */}
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.generalInfo}</h3>
              
              <div className={styles.formRowThreeColumns}>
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

                <div className={styles.formGroup}>
                  <label htmlFor="machineIP">{t.machineIP}</label>
                  <input
                    type="text"
                    id="machineIP"
                    name="machineIP"
                    value={formData.machineIP}
                    onChange={handleChange}
                    placeholder={t.machineIPPlaceholder}
                    className={errors.machineIP ? styles.inputError : ''}
                  />
                  {errors.machineIP && <span className={styles.errorText}>{errors.machineIP}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="Active">{t.active}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="Active"
                      name="Active"
                      value={formData.Active === null ? '' : formData.Active}
                      onChange={handleChange}
                      className={errors.Active ? styles.inputError : ''}
                    >
                      <option value="">Select status</option>
                      <option value="1">{t.activeOptions[1]}</option>
                      <option value="0">{t.activeOptions[0]}</option>
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.Active && <span className={styles.errorText}>{errors.Active}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="libalMachineCode">{t.libalMachineCode}</label>
                  <input
                    type="number"
                    id="libalMachineCode"
                    name="libalMachineCode"
                    value={formData.libalMachineCode || ''}
                    onChange={handleChange}
                    placeholder={t.libalMachineCodePlaceholder}
                    className={errors.libalMachineCode ? styles.inputError : ''}
                  />
                  {errors.libalMachineCode && <span className={styles.errorText}>{errors.libalMachineCode}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="netsisMachineCode">{t.netsisMachineCode}</label>
                  <input
                    type="number"
                    id="netsisMachineCode"
                    name="netsisMachineCode"
                    value={formData.netsisMachineCode || ''}
                    onChange={handleChange}
                    placeholder={t.netsisMachineCodePlaceholder}
                    className={errors.netsisMachineCode ? styles.inputError : ''}
                  />
                  {errors.netsisMachineCode && <span className={styles.errorText}>{errors.netsisMachineCode}</span>}
                </div>
              </div>
            </div>

            {/* Technical Specifications Section */}
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.technicalSpec}</h3>
              
              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="machineBrandID">{t.machineBrandID}</label>
                  <input
                    type="number"
                    id="machineBrandID"
                    name="machineBrandID"
                    value={formData.machineBrandID || ''}
                    onChange={handleChange}
                    placeholder={t.machineBrandIDPlaceholder}
                    className={errors.machineBrandID ? styles.inputError : ''}
                  />
                  {errors.machineBrandID && <span className={styles.errorText}>{errors.machineBrandID}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="machineModelID">{t.machineModelID}</label>
                  <input
                    type="number"
                    id="machineModelID"
                    name="machineModelID"
                    value={formData.machineModelID || ''}
                    onChange={handleChange}
                    placeholder={t.machineModelIDPlaceholder}
                    className={errors.machineModelID ? styles.inputError : ''}
                  />
                  {errors.machineModelID && <span className={styles.errorText}>{errors.machineModelID}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="machineWorkstationID">{t.machineWorkstationID}</label>
                  <input
                    type="number"
                    id="machineWorkstationID"
                    name="machineWorkstationID"
                    value={formData.machineWorkstationID || ''}
                    onChange={handleChange}
                    placeholder={t.machineWorkstationIDPlaceholder}
                    className={errors.machineWorkstationID ? styles.inputError : ''}
                  />
                  {errors.machineWorkstationID && <span className={styles.errorText}>{errors.machineWorkstationID}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="machineControlUnitID">{t.machineControlUnitID}</label>
                  <input
                    type="number"
                    id="machineControlUnitID"
                    name="machineControlUnitID"
                    value={formData.machineControlUnitID || ''}
                    onChange={handleChange}
                    placeholder={t.machineControlUnitIDPlaceholder}
                    className={errors.machineControlUnitID ? styles.inputError : ''}
                  />
                  {errors.machineControlUnitID && <span className={styles.errorText}>{errors.machineControlUnitID}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="mandrelDiameterSize">{t.mandrelDiameterSize}</label>
                  <input
                    type="number"
                    id="mandrelDiameterSize"
                    name="mandrelDiameterSize"
                    value={formData.mandrelDiameterSize || ''}
                    onChange={handleChange}
                    placeholder={t.mandrelDiameterSizePlaceholder}
                    className={errors.mandrelDiameterSize ? styles.inputError : ''}
                  />
                  {errors.mandrelDiameterSize && <span className={styles.errorText}>{errors.mandrelDiameterSize}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="numberOfTurrets">{t.numberOfTurrets}</label>
                  <input
                    type="number"
                    id="numberOfTurrets"
                    name="numberOfTurrets"
                    value={formData.numberOfTurrets || ''}
                    onChange={handleChange}
                    placeholder={t.numberOfTurretsPlaceholder}
                    className={errors.numberOfTurrets ? styles.inputError : ''}
                  />
                  {errors.numberOfTurrets && <span className={styles.errorText}>{errors.numberOfTurrets}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="numberOfSpindles">{t.numberOfSpindles}</label>
                  <input
                    type="number"
                    id="numberOfSpindles"
                    name="numberOfSpindles"
                    value={formData.numberOfSpindles || ''}
                    onChange={handleChange}
                    placeholder={t.numberOfSpindlesPlaceholder}
                    className={errors.numberOfSpindles ? styles.inputError : ''}
                  />
                  {errors.numberOfSpindles && <span className={styles.errorText}>{errors.numberOfSpindles}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="haveDriver">{t.haveDriver}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="haveDriver"
                      name="haveDriver"
                      value={formData.haveDriver === null ? '' : formData.haveDriver}
                      onChange={handleChange}
                      className={errors.haveDriver ? styles.inputError : ''}
                    >
                      <option value="">Select option</option>
                      <option value="1">{t.haveDriverOptions[1]}</option>
                      <option value="0">{t.haveDriverOptions[0]}</option>
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.haveDriver && <span className={styles.errorText}>{errors.haveDriver}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="driverSize">{t.driverSize}</label>
                  <input
                    type="number"
                    id="driverSize"
                    name="driverSize"
                    value={formData.driverSize || ''}
                    onChange={handleChange}
                    placeholder={t.driverSizePlaceholder}
                    className={errors.driverSize ? styles.inputError : ''}
                  />
                  {errors.driverSize && <span className={styles.errorText}>{errors.driverSize}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="maxMachiningDiameter">{t.maxMachiningDiameter}</label>
                  <input
                    type="number"
                    id="maxMachiningDiameter"
                    name="maxMachiningDiameter"
                    value={formData.maxMachiningDiameter || ''}
                    onChange={handleChange}
                    placeholder={t.maxMachiningDiameterPlaceholder}
                    className={errors.maxMachiningDiameter ? styles.inputError : ''}
                  />
                  {errors.maxMachiningDiameter && <span className={styles.errorText}>{errors.maxMachiningDiameter}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="maxMachiningLenght">{t.maxMachiningLenght}</label>
                  <input
                    type="number"
                    id="maxMachiningLenght"
                    name="maxMachiningLenght"
                    value={formData.maxMachiningLenght || ''}
                    onChange={handleChange}
                    placeholder={t.maxMachiningLenghtPlaceholder}
                    className={errors.maxMachiningLenght ? styles.inputError : ''}
                  />
                  {errors.maxMachiningLenght && <span className={styles.errorText}>{errors.maxMachiningLenght}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="machineProcessingCapability">{t.machineProcessingCapability}</label>
                  <input
                    type="number"
                    step="0.01"
                    id="machineProcessingCapability"
                    name="machineProcessingCapability"
                    value={formData.machineProcessingCapability || ''}
                    onChange={handleChange}
                    placeholder={t.machineProcessingCapabilityPlaceholder}
                    className={errors.machineProcessingCapability ? styles.inputError : ''}
                  />
                  {errors.machineProcessingCapability && <span className={styles.errorText}>{errors.machineProcessingCapability}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="maxDrillDiameter">{t.maxDrillDiameter}</label>
                  <input
                    type="number"
                    id="maxDrillDiameter"
                    name="maxDrillDiameter"
                    value={formData.maxDrillDiameter || ''}
                    onChange={handleChange}
                    placeholder={t.maxDrillDiameterPlaceholder}
                    className={errors.maxDrillDiameter ? styles.inputError : ''}
                  />
                  {errors.maxDrillDiameter && <span className={styles.errorText}>{errors.maxDrillDiameter}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="clampingType">{t.clampingType}</label>
                  <input
                    type="number"
                    id="clampingType"
                    name="clampingType"
                    value={formData.clampingType || ''}
                    onChange={handleChange}
                    placeholder={t.clampingTypePlaceholder}
                    className={errors.clampingType ? styles.inputError : ''}
                  />
                  {errors.clampingType && <span className={styles.errorText}>{errors.clampingType}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="spindleSize">{t.spindleSize}</label>
                  <input
                    type="number"
                    id="spindleSize"
                    name="spindleSize"
                    value={formData.spindleSize || ''}
                    onChange={handleChange}
                    placeholder={t.spindleSizePlaceholder}
                    className={errors.spindleSize ? styles.inputError : ''}
                  />
                  {errors.spindleSize && <span className={styles.errorText}>{errors.spindleSize}</span>}
                </div>
              </div>

              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="toolDigitValue">{t.toolDigitValue}</label>
                  <input
                    type="number"
                    id="toolDigitValue"
                    name="toolDigitValue"
                    value={formData.toolDigitValue || ''}
                    onChange={handleChange}
                    placeholder={t.toolDigitValuePlaceholder}
                    className={errors.toolDigitValue ? styles.inputError : ''}
                  />
                  {errors.toolDigitValue && <span className={styles.errorText}>{errors.toolDigitValue}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="offsetDigitValue">{t.offsetDigitValue}</label>
                  <input
                    type="number"
                    id="offsetDigitValue"
                    name="offsetDigitValue"
                    value={formData.offsetDigitValue || ''}
                    onChange={handleChange}
                    placeholder={t.offsetDigitValuePlaceholder}
                    className={errors.offsetDigitValue ? styles.inputError : ''}
                  />
                  {errors.offsetDigitValue && <span className={styles.errorText}>{errors.offsetDigitValue}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="numberOfTool">{t.numberOfTool}</label>
                  <input
                    type="number"
                    id="numberOfTool"
                    name="numberOfTool"
                    value={formData.numberOfTool || ''}
                    onChange={handleChange}
                    placeholder={t.numberOfToolPlaceholder}
                    className={errors.numberOfTool ? styles.inputError : ''}
                  />
                  {errors.numberOfTool && <span className={styles.errorText}>{errors.numberOfTool}</span>}
                </div>
              </div>
            </div>

            {/* Additional Information Section */}
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.additionalInfo}</h3>
              
              <div className={styles.formRowThreeColumns}>
                <div className={styles.formGroup}>
                  <label htmlFor="devCode">{t.devCode}</label>
                  <input
                    type="text"
                    id="devCode"
                    name="devCode"
                    value={formData.devCode}
                    onChange={handleChange}
                    placeholder={t.devCodePlaceholder}
                    className={errors.devCode ? styles.inputError : ''}
                  />
                  {errors.devCode && <span className={styles.errorText}>{errors.devCode}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="processList">{t.processList}</label>
                  <input
                    type="text"
                    id="processList"
                    name="processList"
                    value={formData.processList}
                    onChange={handleChange}
                    placeholder={t.processListPlaceholder}
                    className={errors.processList ? styles.inputError : ''}
                  />
                  {errors.processList && <span className={styles.errorText}>{errors.processList}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="axisJsonData">{t.axisJsonData}</label>
                  <input
                    type="text"
                    id="axisJsonData"
                    name="axisJsonData"
                    value={formData.axisJsonData}
                    onChange={handleChange}
                    placeholder={t.axisJsonDataPlaceholder}
                    className={errors.axisJsonData ? styles.inputError : ''}
                  />
                  {errors.axisJsonData && <span className={styles.errorText}>{errors.axisJsonData}</span>}
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="supplierOwning">{t.supplierOwning}</label>
                  <input
                    type="number"
                    id="supplierOwning"
                    name="supplierOwning"
                    value={formData.supplierOwning || ''}
                    onChange={handleChange}
                    placeholder={t.supplierOwningPlaceholder}
                    className={errors.supplierOwning ? styles.inputError : ''}
                  />
                  {errors.supplierOwning && <span className={styles.errorText}>{errors.supplierOwning}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="maintenancePeriod">{t.maintenancePeriod}</label>
                  <input
                    type="number"
                    id="maintenancePeriod"
                    name="maintenancePeriod"
                    value={formData.maintenancePeriod || ''}
                    onChange={handleChange}
                    placeholder={t.maintenancePeriodPlaceholder}
                    className={errors.maintenancePeriod ? styles.inputError : ''}
                  />
                  {errors.maintenancePeriod && <span className={styles.errorText}>{errors.maintenancePeriod}</span>}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            {errors.general && (
              <div className={styles.errorText}>{errors.general}</div>
            )}
            <button type="button" className={styles.cancelButton} onClick={handleClose}>
              {t.cancel}
            </button>
            <button type="submit" className={styles.saveButton} disabled={loading}>
              <FiSave />
              {loading ? (language === 'en' ? 'Saving...' : 'Kaydediliyor...') : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMachineModal; 