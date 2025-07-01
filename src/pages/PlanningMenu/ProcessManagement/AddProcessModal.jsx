import React, { useState, useEffect } from 'react';
import styles from './AddProcessModal.module.css';
import { FiX } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    title: 'Add New Process',
    close: 'Close',
    processID: 'Process ID',
    processName: 'Process Name',
    processType: 'Process Type',
    parentID: 'Parent Process',
    info: 'Additional Info',
    active: 'Active',
    save: 'Save',
    saving: 'Saving...',
    cancel: 'Cancel',
    processNamePlaceholder: 'Enter process name',
    processTypePlaceholder: 'Select process type',
    parentIDPlaceholder: 'Select parent process',
    infoPlaceholder: 'Enter additional information',
    requiredField: 'This field is required',
    success: 'Process created successfully',
    error: 'Error creating process',
    noParent: 'No Parent (Root Process)',
    generatingID: 'Generating ID...',
    idError: 'Could not generate next ID. Using empty ID.',
    interiorProcess: 'Interior Process',
    exteriorProcess: 'Exterior Process'
  },
  tr: {
    title: 'Yeni İşlem Ekle',
    close: 'Kapat',
    processID: 'İşlem ID',
    processName: 'İşlem Adı',
    processType: 'İşlem Tipi',
    parentID: 'Üst İşlem',
    info: 'Ek Bilgi',
    active: 'Aktif',
    save: 'Kaydet',
    saving: 'Kaydediliyor...',
    cancel: 'İptal',
    processNamePlaceholder: 'İşlem adı girin',
    processTypePlaceholder: 'İşlem tipi seçin',
    parentIDPlaceholder: 'Üst işlem seçin',
    infoPlaceholder: 'Ek bilgi girin',
    requiredField: 'Bu alan zorunludur',
    success: 'İşlem başarıyla oluşturuldu',
    error: 'İşlem oluşturulurken hata oluştu',
    noParent: 'Üst İşlem Yok (Ana İşlem)',
    generatingID: 'ID Oluşturuluyor...',
    idError: 'Sonraki ID oluşturulamadı. Boş ID kullanılıyor.',
    interiorProcess: 'İç Proses',
    exteriorProcess: 'Dış Proses'
  }
};

const AddProcessModal = ({ isOpen, onClose, onProcessAdded }) => {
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

  // State for ID generation
  const [loadingNextId, setLoadingNextId] = useState(true);
  const [nextIdError, setNextIdError] = useState(null);

  // Form state
  const [validationErrors, setValidationErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveMessageType, setSaveMessageType] = useState('success'); // 'success' or 'error'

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
        setParentProcesses(data.processes);
      } catch (error) {
        console.error('Error fetching parent processes:', error);
      } finally {
        setIsLoadingParents(false);
      }
    };

    if (isOpen) {
      fetchParentProcesses();
    }
  }, [isOpen]);

  // Fetch processes and calculate the next ID when the modal opens
  useEffect(() => {
    if (isOpen) {
      fetchNextId();
    }
  }, [isOpen]);
  
  // Function to fetch all processes and calculate the next ID
  const fetchNextId = async () => {
    try {
      setLoadingNextId(true);
      setNextIdError(null);
      
      // Fetch all processes without pagination to find the maximum ID
      const response = await fetch('http://localhost:5000/api/processes?limit=1000');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      const processes = data.processes || [];
      
      // Find the maximum ID (convert to number first, then find max)
      let maxId = 0;
      processes.forEach(process => {
        const id = parseInt(process.ID, 10);
        if (!isNaN(id) && id > maxId) {
          maxId = id;
        }
      });
      
      // Increment the max ID by 1 and convert back to string
      const nextId = (maxId + 1).toString();
      
      // Update the form data with the new ID
      setFormData(prev => ({
        ...prev,
        ID: nextId
      }));
      
    } catch (error) {
      console.error('Error fetching next ID:', error);
      setNextIdError(t.idError);
    } finally {
      setLoadingNextId(false);
    }
  };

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
      
      const response = await fetch('http://localhost:5000/api/processes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          // Include the auto-generated ID
          ID: formData.ID,
          // Ensure we're sending the right data types
          Active: formData.Active === 1 || formData.Active === true ? 1 : 0
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      setSaveMessage(t.success);
      setSaveMessageType('success');
      
      // Increment the ID for the next submission
      const currentId = parseInt(formData.ID, 10);
      const nextId = !isNaN(currentId) ? (currentId + 1).toString() : '';
      
      // Reset form data but keep the incremented ID
      setFormData({
        ID: nextId,
        processName: '',
        processType: '',
        parentID: '',
        info: '',
        Active: 1
      });
      
      // Notify parent component
      if (onProcessAdded) {
        onProcessAdded(data);
      }
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (error) {
      console.error('Error creating process:', error);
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
            {nextIdError && (
              <div className={styles.errorMessage}>
                {nextIdError}
              </div>
            )}
            
            <div className={styles.formFields}>
              <div className={styles.formField}>
                <label htmlFor="ID">{t.processID}</label>
                <div className={styles.idDisplay}>
                  {loadingNextId ? t.generatingID : formData.ID}
                </div>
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

export default AddProcessModal;
