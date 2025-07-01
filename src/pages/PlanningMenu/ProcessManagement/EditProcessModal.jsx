import React, { useState, useEffect } from 'react';
import styles from './AddProcessModal.module.css';
import { FiX } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    title: 'Edit Process',
    close: 'Close',
    processID: 'Process ID',
    processName: 'Process Name',
    processType: 'Process Type',
    parentID: 'Parent Process',
    info: 'Additional Info',
    active: 'Active',
    save: 'Save Changes',
    saving: 'Saving...',
    cancel: 'Cancel',
    processNamePlaceholder: 'Enter process name',
    processTypePlaceholder: 'Select process type',
    parentIDPlaceholder: 'Select parent process',
    infoPlaceholder: 'Enter additional information',
    requiredField: 'This field is required',
    success: 'Process updated successfully',
    error: 'Error updating process',
    noParent: 'No Parent (Root Process)',
    interiorProcess: 'Interior Process',
    exteriorProcess: 'Exterior Process'
  },
  tr: {
    title: 'İşlemi Düzenle',
    close: 'Kapat',
    processID: 'İşlem ID',
    processName: 'İşlem Adı',
    processType: 'İşlem Tipi',
    parentID: 'Üst İşlem',
    info: 'Ek Bilgi',
    active: 'Aktif',
    save: 'Değişiklikleri Kaydet',
    saving: 'Kaydediliyor...',
    cancel: 'İptal',
    processNamePlaceholder: 'İşlem adı girin',
    processTypePlaceholder: 'İşlem tipi seçin',
    parentIDPlaceholder: 'Üst işlem seçin',
    infoPlaceholder: 'Ek bilgi girin',
    requiredField: 'Bu alan zorunludur',
    success: 'İşlem başarıyla güncellendi',
    error: 'İşlem güncellenirken hata oluştu',
    noParent: 'Üst İşlem Yok (Ana İşlem)',
    interiorProcess: 'İç Proses',
    exteriorProcess: 'Dış Proses'
  }
};

const EditProcessModal = ({ isOpen, onClose, process, onProcessUpdated }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // Form state
  const [formData, setFormData] = useState({
    ID: '',
    processName: '',
    processType: '',
    parentID: '',
    info: '',
    Active: 1
  });

  // State for parent processes
  const [parentProcesses, setParentProcesses] = useState([]);
  const [isLoadingParents, setIsLoadingParents] = useState(true);

  // Form state
  const [validationErrors, setValidationErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveMessageType, setSaveMessageType] = useState('success'); // 'success' or 'error'

  // Update form data when process prop changes
  useEffect(() => {
    if (process) {
      setFormData({
        ID: process.ID || '',
        processName: process.processName || '',
        processType: process.processType || '',
        parentID: process.parentID || '',
        info: process.info || '',
        Active: process.Active || 1
      });
    }
  }, [process]);

  // Fetch parent processes
  useEffect(() => {
    const fetchParentProcesses = async () => {
      try {
        setIsLoadingParents(true);
        const response = await fetch('http://localhost:5000/api/processes?limit=1000');
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        // Filter out the current process from parent options to prevent circular references
        setParentProcesses(data.processes.filter(p => p.ID !== process?.ID));
      } catch (error) {
        console.error('Error fetching parent processes:', error);
      } finally {
        setIsLoadingParents(false);
      }
    };

    if (isOpen) {
      fetchParentProcesses();
    }
  }, [isOpen, process?.ID]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
    }));

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    
    if (!formData.processName.trim()) {
      errors.processName = t.requiredField;
    }
    
    if (!formData.processType) {
      errors.processType = t.requiredField;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsSaving(true);
      setSaveMessage(null);
      
      const response = await fetch(`http://localhost:5000/api/processes/${process.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          processName: formData.processName,
          processType: formData.processType,
          parentID: formData.parentID || null,
          info: formData.info,
          Active: formData.Active === 1 || formData.Active === true ? 1 : 0
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      setSaveMessage(t.success);
      setSaveMessageType('success');
      
      // Notify parent component
      if (onProcessUpdated) {
        onProcessUpdated();
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (error) {
      console.error('Error updating process:', error);
      setSaveMessage(t.error);
      setSaveMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel button click
  const handleCancel = () => {
    onClose();
  };

  // Clear save message after a delay
  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => {
        setSaveMessage(null);
      }, 3000); // Clear message after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.title}>{t.title}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <span className={styles.closeIcon}>×</span>
            <span className={styles.closeText}>{t.close}</span>
          </button>
        </div>

        <div className={styles.modalBody}>
          {saveMessage && (
            <div className={styles[saveMessageType === 'success' ? 'successMessage' : 'errorMessage']}>
              {saveMessage}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formFields}>
              <div className={styles.formField}>
                <label htmlFor="ID">{t.processID}</label>
                <input 
                  id="ID"
                  name="ID"
                  type="text"
                  value={formData.ID}
                  className={styles.input}
                  readOnly
                />
              </div>
              <div className={styles.formField}>
                <label htmlFor="processName">{t.processName} *</label>
                <input 
                  id="processName"
                  name="processName"
                  type="text"
                  value={formData.processName}
                  onChange={handleChange}
                  placeholder={t.processNamePlaceholder}
                  className={validationErrors.processName ? styles.inputError : styles.input}
                />
                {validationErrors.processName && (
                  <span className={styles.errorText}>{validationErrors.processName}</span>
                )}
              </div>
              
              <div className={styles.formField}>
                <label htmlFor="processType">{t.processType} *</label>
                <select
                  id="processType"
                  name="processType"
                  value={formData.processType}
                  onChange={handleChange}
                  className={validationErrors.processType ? styles.inputError : styles.input}
                >
                  <option value="">{t.processTypePlaceholder}</option>
                  <option value="1">{t.interiorProcess}</option>
                  <option value="2">{t.exteriorProcess}</option>
                </select>
                {validationErrors.processType && (
                  <span className={styles.errorText}>{validationErrors.processType}</span>
                )}
              </div>
              
              <div className={styles.formField}>
                <label htmlFor="parentID">{t.parentID}</label>
                <select
                  id="parentID"
                  name="parentID"
                  value={formData.parentID}
                  onChange={handleChange}
                  className={styles.input}
                  disabled={isLoadingParents}
                >
                  <option value="">{t.noParent}</option>
                  {parentProcesses.map(process => (
                    <option key={process.ID} value={process.ID}>
                      {process.processName} ({process.ID})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className={styles.formField}>
                <label htmlFor="info">{t.info}</label>
                <textarea 
                  id="info"
                  name="info"
                  value={formData.info}
                  onChange={handleChange}
                  placeholder={t.infoPlaceholder}
                  className={styles.textarea}
                  rows={4}
                />
              </div>
              
              <div className={styles.formField}>
                <label className={styles.checkboxLabel}>
                  <input 
                    name="Active"
                    type="checkbox"
                    checked={formData.Active === 1}
                    onChange={handleChange}
                    className={styles.checkbox}
                  />
                  {t.active}
                </label>
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button 
                type="button" 
                className={styles.cancelButton} 
                onClick={handleCancel}
                disabled={isSaving}
              >
                {t.cancel}
              </button>
              <button 
                type="submit" 
                className={styles.saveButton} 
                disabled={isSaving}
              >
                {isSaving ? t.saving : t.save}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProcessModal; 