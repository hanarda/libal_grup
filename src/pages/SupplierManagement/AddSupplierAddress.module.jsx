import React, { useState, useEffect } from 'react';
import styles from './AddSupplierAddress.module.css';
import { FiX } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    addTitle: "Add New Address",
    editTitle: "Edit Address",
    addressLine1Label: "Address Line 1",
    addressLine2Label: "Address Line 2 (Optional)",
    cityLabel: "City",
    countryLabel: "Country",
    postalCodeLabel: "Postal Code",
    cancelButton: "Cancel",
    saveButton: "Save Address",
    requiredField: "This field is required"
  },
  tr: {
    addTitle: "Yeni Adres Ekle",
    editTitle: "Adresi Düzenle",
    addressLine1Label: "Adres Satırı 1",
    addressLine2Label: "Adres Satırı 2 (İsteğe Bağlı)",
    cityLabel: "Şehir",
    countryLabel: "Ülke",
    postalCodeLabel: "Posta Kodu",
    cancelButton: "İptal",
    saveButton: "Adresi Kaydet",
    requiredField: "Bu alan zorunludur"
  }
};

const AddSupplierAddressModal = ({ isOpen, onClose, onAddAddress, editAddress }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Form state
  const [formData, setFormData] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    country: '',
    postalCode: '',
    addressType: 'Primary' // Default address type
  });
  
  // Validation state
  const [errors, setErrors] = useState({});
  
  // Reset form or populate with edit data when modal opens
  useEffect(() => {
    if (isOpen) {
      if (editAddress) {
        setFormData({
          addressLine1: editAddress.addressLine1 || editAddress.streetAddress || '',
          addressLine2: editAddress.addressLine2 || '',
          city: editAddress.city || editAddress.City || '',
          country: editAddress.country || editAddress.Country || '',
          postalCode: editAddress.postalCode || editAddress.zipCode || '',
          addressType: editAddress.addressType || 'Primary'
        });
      } else {
        // Reset form for new address
        setFormData({
          addressLine1: '',
          addressLine2: '',
          city: '',
          country: '',
          postalCode: '',
          addressType: 'Primary' // Default address type
        });
      }
      setErrors({});
    }
  }, [isOpen, editAddress]);
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.addressLine1.trim()) {
      newErrors.addressLine1 = t.requiredField;
    }
    
    if (!formData.city.trim()) {
      newErrors.city = t.requiredField;
    }
    
    if (!formData.country.trim()) {
      newErrors.country = t.requiredField;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Map client field names to server field names
      const serverData = {
        streetAddress: formData.addressLine1,
        addressLine2: formData.addressLine2,
        City: formData.city,
        Country: formData.country,
        zipCode: formData.postalCode,
        addressType: formData.addressType
      };
      
      onAddAddress(serverData);
      onClose();
    }
  };
  
  if (!isOpen) return null;
  
  const modalTitle = editAddress ? t.editTitle : t.addTitle;
  
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="addressLine1">{t.addressLine1Label}</label>
            <input
              type="text"
              id="addressLine1"
              name="addressLine1"
              value={formData.addressLine1}
              onChange={handleChange}
              className={errors.addressLine1 ? styles.inputError : ''}
              placeholder={t.addressLine1Label}
            />
            {errors.addressLine1 && <p className={styles.errorText}>{errors.addressLine1}</p>}
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="addressLine2">{t.addressLine2Label}</label>
            <input
              type="text"
              id="addressLine2"
              name="addressLine2"
              value={formData.addressLine2}
              onChange={handleChange}
              placeholder={t.addressLine2Label}
            />
          </div>
          
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="city">{t.cityLabel}</label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className={errors.city ? styles.inputError : ''}
                placeholder={t.cityLabel}
              />
              {errors.city && <p className={styles.errorText}>{errors.city}</p>}
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="postalCode">{t.postalCodeLabel}</label>
              <input
                type="text"
                id="postalCode"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder={t.postalCodeLabel}
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="country">{t.countryLabel}</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className={errors.country ? styles.inputError : ''}
              placeholder={t.countryLabel}
            />
            {errors.country && <p className={styles.errorText}>{errors.country}</p>}
          </div>
          
          <div className={styles.formActions}>
            <button 
              type="button" 
              className={styles.cancelButton}
              onClick={onClose}
            >
              {t.cancelButton}
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
            >
              {t.saveButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSupplierAddressModal; 