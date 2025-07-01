import React, { useState, useEffect } from 'react';
import styles from './AddInternalPriceModal.module.css';
import { FiX, FiSave, FiChevronDown } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Add Internal Process Price",
    save: "Add Price",
    cancel: "Cancel",
    processName: "Process Name",
    price: "Price",
    currency: "Currency",
    unit: "Unit",
    // Placeholders
    processNamePlaceholder: "Enter process name (e.g., CNC Milling)",
    pricePlaceholder: "Enter price value",
    unitPlaceholder: "e.g., Hour, Piece, Kg",
    // Option values
    currencyOptions: ["TRY", "USD", "EUR", "GBP"],
    // Validation messages
    required: "This field is required",
    invalidPrice: "Please enter a valid number for price",
    priceAddedSuccess: "Internal process price added successfully",
  },
  tr: {
    modalTitle: "Yeni İç Proses Fiyatı Ekle",
    save: "Fiyat Ekle",
    cancel: "İptal",
    processName: "Proses Adı",
    price: "Fiyat",
    currency: "Para Birimi",
    unit: "Birim",
    // Placeholders
    processNamePlaceholder: "Proses adı giriniz (örn. CNC Freze)",
    pricePlaceholder: "Fiyat değeri giriniz",
    unitPlaceholder: "örn. Saat, Adet, Kg",
    // Option values
    currencyOptions: ["TRY", "USD", "EUR", "GBP"],
    // Validation messages
    required: "Bu alan zorunludur",
    invalidPrice: "Lütfen fiyat için geçerli bir sayı giriniz",
    priceAddedSuccess: "İç proses fiyatı başarıyla eklendi",
  }
};

const AddInternalPriceModal = ({ isOpen, onClose, onAddPrice }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const initialFormData = {
    processName: '',
    price: '',
    currency: 'EUR', // Default currency
    unit: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset form when modal opens or closes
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
      // TODO: Implement actual API call to add price
      console.log("Adding internal process price:", dataToSubmit);
      onAddPrice(dataToSubmit); // Pass data to parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close modal after success
      }, 1500);
    } else {
      console.log("Internal price form validation failed", errors);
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
                  type="number" // Use number type
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder={t.pricePlaceholder}
                  step="0.01" // Allow decimals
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

export default AddInternalPriceModal; 