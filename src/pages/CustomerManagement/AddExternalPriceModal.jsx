import React, { useState, useEffect } from 'react';
import styles from './AddExternalPriceModal.module.css';
import { FiX, FiSave, FiChevronDown } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Add External Process Price",
    save: "Add Price",
    cancel: "Cancel",
    supplierName: "Supplier Name",
    processName: "Process Name",
    price: "Price",
    currency: "Currency",
    unit: "Unit",
    // Placeholders
    supplierNamePlaceholder: "Enter supplier name",
    processNamePlaceholder: "Enter process name (e.g., Galvanizing)",
    pricePlaceholder: "Enter price value",
    unitPlaceholder: "e.g., Kg, m², Piece",
    // Option values
    currencyOptions: ["TRY", "USD", "EUR", "GBP"],
    // Validation messages
    required: "This field is required",
    invalidPrice: "Please enter a valid number for price",
    priceAddedSuccess: "External process price added successfully",
  },
  tr: {
    modalTitle: "Yeni Dış Proses Fiyatı Ekle",
    save: "Fiyat Ekle",
    cancel: "İptal",
    supplierName: "Tedarikçi Adı",
    processName: "Proses Adı",
    price: "Fiyat",
    currency: "Para Birimi",
    unit: "Birim",
    // Placeholders
    supplierNamePlaceholder: "Tedarikçi adı giriniz",
    processNamePlaceholder: "Proses adı giriniz (örn. Galvaniz Kaplama)",
    pricePlaceholder: "Fiyat değeri giriniz",
    unitPlaceholder: "örn. Kg, m², Adet",
    // Option values
    currencyOptions: ["TRY", "USD", "EUR", "GBP"],
    // Validation messages
    required: "Bu alan zorunludur",
    invalidPrice: "Lütfen fiyat için geçerli bir sayı giriniz",
    priceAddedSuccess: "Dış proses fiyatı başarıyla eklendi",
  }
};

const AddExternalPriceModal = ({ isOpen, onClose, onAddPrice }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const initialFormData = {
    supplierName: '',
    processName: '',
    price: '',
    currency: 'EUR', // Default currency
    unit: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormData);
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.supplierName) newErrors.supplierName = t.required; // Added validation
    if (!formData.processName) newErrors.processName = t.required;
    if (!formData.price) {
      newErrors.price = t.required;
    } else if (isNaN(parseFloat(formData.price)) || !isFinite(formData.price)) {
      newErrors.price = t.invalidPrice;
    }
    if (!formData.currency) newErrors.currency = t.required;
    if (!formData.unit) newErrors.unit = t.required;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const dataToSubmit = {
        ...formData,
        price: parseFloat(formData.price) // Ensure price is a number
      };
      // TODO: Implement actual API call to add external price
      console.log("Adding external process price:", dataToSubmit);
      onAddPrice(dataToSubmit); // Pass data to parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close modal after success
      }, 1500);
    } else {
      console.log("External price form validation failed", errors);
    }
  };

  if (!isOpen) return null;

  const currencyOptions = t.currencyOptions || [];

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successMessage}>
            {t.priceAddedSuccess}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            {/* Supplier Name */}
            <div className={styles.formRow}>
               <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                 <label htmlFor="supplierName">{t.supplierName} *</label>
                 <input
                   type="text"
                   id="supplierName"
                   name="supplierName"
                   value={formData.supplierName}
                   onChange={handleChange}
                   placeholder={t.supplierNamePlaceholder}
                   className={errors.supplierName ? styles.inputError : ''}
                 />
                 {errors.supplierName && <span className={styles.errorText}>{errors.supplierName}</span>}
               </div>
            </div>
          
            {/* Process Name */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <label htmlFor="processName">{t.processName} *</label>
                <input
                  type="text"
                  id="processName"
                  name="processName"
                  value={formData.processName}
                  onChange={handleChange}
                  placeholder={t.processNamePlaceholder}
                  className={errors.processName ? styles.inputError : ''}
                />
                {errors.processName && <span className={styles.errorText}>{errors.processName}</span>}
              </div>
            </div>

            {/* Price, Currency, Unit */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="price">{t.price} *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder={t.pricePlaceholder}
                  step="0.01"
                  className={errors.price ? styles.inputError : ''}
                />
                {errors.price && <span className={styles.errorText}>{errors.price}</span>}
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="currency">{t.currency} *</label>
                <div className={styles.selectWrapper}>
                  <select
                    id="currency"
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className={errors.currency ? styles.inputError : ''}
                  >
                    {currencyOptions.map(curr => (
                      <option key={curr} value={curr}>{curr}</option>
                    ))}
                  </select>
                  <FiChevronDown className={styles.selectIcon} />
                </div>
                {errors.currency && <span className={styles.errorText}>{errors.currency}</span>}
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="unit">{t.unit} *</label>
                <input
                  type="text"
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  placeholder={t.unitPlaceholder}
                  className={errors.unit ? styles.inputError : ''}
                />
                {errors.unit && <span className={styles.errorText}>{errors.unit}</span>}
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className={styles.saveButton}>
              <FiSave />
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExternalPriceModal; 