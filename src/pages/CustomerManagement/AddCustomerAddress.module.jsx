import React, { useState, useEffect } from 'react';
import styles from './AddCustomerAddress.module.css';
import { FiX, FiSave, FiChevronDown, FiTrash2 } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Reusing translations from CustomerAddressModal where possible,
// adding specific ones for this modal
const translations = {
  en: {
    modalTitle: "Add New Address",
    editModalTitle: "Edit Address",
    save: "Add Address",
    saveEdit: "Update Address",
    cancel: "Cancel",
    clear: "Clear",
    addressTitle: "Address Title",
    addressType: "Address Type",
    addressLine1: "Street Address",
    addressLine2: "Address Line 2 (Optional)",
    city: "City",
    country: "Country",
    postalCode: "Postal Code",
    // Placeholders
    titlePlaceholder: "e.g., Main Office, Warehouse",
    addressLine1Placeholder: "Enter street address",
    addressLine2Placeholder: "e.g., Suite, Floor, Apt",
    cityPlaceholder: "Enter city name",
    countryPlaceholder: "Select country",
    postalCodePlaceholder: "Enter postal code",
    // Option values (matching CustomerAddressModal types)
    addressTypes: {
      'Fatura': 'Invoice',
      'Teslimat': 'Delivery',
      'Diğer': 'Other'
    },
    // Country options
    countries: [
      "Turkey",
      "Germany",
      "United States",
      "United Kingdom",
      "France",
      "Italy",
      "Spain",
      "Netherlands",
      "Belgium",
      "Other"
    ],
    // Validation messages
    required: "This field is required",
    addressAddedSuccess: "Address added successfully",
    addressUpdatedSuccess: "Address updated successfully",
  },
  tr: {
    modalTitle: "Yeni Adres Ekle",
    editModalTitle: "Adresi Düzenle",
    save: "Adresi Ekle",
    saveEdit: "Adresi Güncelle",
    cancel: "Kapat",
    clear: "Temizle",
    addressTitle: "Adres Başlığı",
    addressType: "Adres Tipi",
    addressLine1: "Sokak Adresi",
    addressLine2: "Adres Satırı 2 (İsteğe Bağlı)",
    city: "Şehir",
    country: "Ülke",
    postalCode: "Posta Kodu",
    // Placeholders
    titlePlaceholder: "örn. Merkez Ofis, Depo",
    addressLine1Placeholder: "Sokak adresi giriniz",
    addressLine2Placeholder: "örn. Daire, Kat, Numara",
    cityPlaceholder: "Şehir adı giriniz",
    countryPlaceholder: "Ülke seçiniz",
    postalCodePlaceholder: "Posta kodu giriniz",
    // Option values
    addressTypes: {
      'Fatura': 'Fatura',
      'Teslimat': 'Teslimat',
      'Diğer': 'Diğer'
    },
    // Country options
    countries: [
      "Türkiye",
      "Almanya",
      "Amerika Birleşik Devletleri",
      "Birleşik Krallık",
      "Fransa",
      "İtalya",
      "İspanya",
      "Hollanda",
      "Belçika",
      "Diğer"
    ],
    // Validation messages
    required: "Bu alan zorunludur",
    addressAddedSuccess: "Adres başarıyla eklendi",
    addressUpdatedSuccess: "Adres başarıyla güncellendi",
  }
};

const AddCustomerAddressModal = ({ isOpen, onClose, onAddAddress, editAddress }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const initialFormData = {
    addressTitle: '',
    addressType: 'Fatura', // Default type
    addressLine1: '',
    addressLine2: '',
    city: '',
    country: language === 'tr' ? 'Türkiye' : 'Turkey', // Default country
    postalCode: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  // Reset form when modal opens or closes, or when editAddress changes
  useEffect(() => {
    if (isOpen) {
      if (editAddress) {
        // If we're editing an existing address, populate the form
        setFormData({
          addressTitle: editAddress.addressTitle,
          addressType: editAddress.addressType,
          addressLine1: editAddress.addressLine1,
          addressLine2: editAddress.addressLine2 || '',
          city: editAddress.city,
          country: editAddress.country,
          postalCode: editAddress.postalCode
        });
        setIsEditMode(true);
      } else {
        // If we're adding a new address, reset the form
        setFormData(initialFormData);
        setIsEditMode(false);
      }
      setErrors({});
      setShowSuccess(false);
    }
  }, [isOpen, editAddress, language]);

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
    if (!formData.addressType) newErrors.addressType = t.required;
    if (!formData.addressLine1) newErrors.addressLine1 = t.required;
    if (!formData.city) newErrors.city = t.required;
    if (!formData.country) newErrors.country = t.required;
    if (!formData.postalCode) newErrors.postalCode = t.required;
    // Add more specific validations if needed (e.g., postal code format)
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onAddAddress(formData); // Pass data to parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close modal after success
      }, 1500);
    } else {
      console.log("Address form validation failed", errors);
    }
  };

  const handleClear = () => {
    // Reset the form but keep it in the same mode (add or edit)
    if (isEditMode && editAddress) {
      // Reset to initial edit state
      setFormData({
        addressTitle: editAddress.addressTitle,
        addressType: editAddress.addressType,
        addressLine1: '',
        addressLine2: '',
        city: '',
        country: language === 'tr' ? 'Türkiye' : 'Turkey',
        postalCode: ''
      });
    } else {
      // Reset to initial add state
      setFormData(initialFormData);
    }
    setErrors({});
  };

  if (!isOpen) return null;

  const addressTypeOptions = Object.keys(t.addressTypes || {});
  const countryOptions = t.countries || [];
  const modalTitle = isEditMode ? t.editModalTitle : t.modalTitle;
  const saveButtonText = isEditMode ? t.saveEdit : t.save;
  const successMessage = isEditMode ? t.addressUpdatedSuccess : t.addressAddedSuccess;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successMessage}>
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            {/* Street Address (Address Line 1) - Full width */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <label htmlFor="addressLine1">{t.addressLine1} *</label>
                <input
                  type="text"
                  id="addressLine1"
                  name="addressLine1"
                  value={formData.addressLine1}
                  onChange={handleChange}
                  placeholder={t.addressLine1Placeholder}
                  className={errors.addressLine1 ? styles.inputError : ''}
                />
                {errors.addressLine1 && <span className={styles.errorText}>{errors.addressLine1}</span>}
              </div>
            </div>

            {/* City and Address Type on same row */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="city">{t.city} *</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder={t.cityPlaceholder}
                  className={errors.city ? styles.inputError : ''}
                />
                {errors.city && <span className={styles.errorText}>{errors.city}</span>}
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="addressType">{t.addressType} *</label>
                <div className={styles.selectWrapper}>
                  <select
                    id="addressType"
                    name="addressType"
                    value={formData.addressType}
                    onChange={handleChange}
                    className={errors.addressType ? styles.inputError : ''}
                  >
                    {addressTypeOptions.map(key => (
                      <option key={key} value={key}>
                        {t.addressTypes[key]}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className={styles.selectIcon} />
                </div>
                {errors.addressType && <span className={styles.errorText}>{errors.addressType}</span>}
              </div>
            </div>

            {/* Country and Postal Code on same row */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="country">{t.country} *</label>
                <div className={styles.selectWrapper}>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className={errors.country ? styles.inputError : ''}
                  >
                    <option value="" disabled>{t.countryPlaceholder}</option>
                    {countryOptions.map(country => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  <FiChevronDown className={styles.selectIcon} />
                </div>
                {errors.country && <span className={styles.errorText}>{errors.country}</span>}
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="postalCode">{t.postalCode} *</label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder={t.postalCodePlaceholder}
                  className={errors.postalCode ? styles.inputError : ''}
                />
                {errors.postalCode && <span className={styles.errorText}>{errors.postalCode}</span>}
              </div>
            </div>
          </div>

          <div className={styles.formActions}>
            <button 
              type="button" 
              className={styles.cancelButton} 
              onClick={onClose}
            >
              {t.cancel}
            </button>
            <button 
              type="button" 
              className={styles.clearButton} 
              onClick={handleClear}
            >
              <FiTrash2 /> {t.clear}
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
            >
              <FiSave /> {saveButtonText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomerAddressModal; 