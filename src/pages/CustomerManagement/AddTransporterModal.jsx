import React, { useState, useEffect } from 'react';
import styles from './AddTransporterModal.module.css';
import { FiX, FiSave } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Add New Transporter",
    save: "Add Transporter",
    cancel: "Cancel",
    name: "Transporter Name",
    contactPerson: "Contact Person",
    phone: "Phone Number",
    // Placeholders
    namePlaceholder: "Enter transporter company name",
    contactPersonPlaceholder: "Enter contact person's name (Optional)",
    phonePlaceholder: "Enter phone number",
    // Validation messages
    required: "This field is required",
    transporterAddedSuccess: "Transporter added successfully",
  },
  tr: {
    modalTitle: "Yeni Nakliyeci Ekle",
    save: "Nakliyeci Ekle",
    cancel: "İptal",
    name: "Nakliyeci Firma Adı",
    contactPerson: "Yetkili Kişi",
    phone: "Telefon Numarası",
    // Placeholders
    namePlaceholder: "Nakliyeci firma adı giriniz",
    contactPersonPlaceholder: "Yetkili kişi adı giriniz (İsteğe Bağlı)",
    phonePlaceholder: "Telefon numarası giriniz",
    // Validation messages
    required: "Bu alan zorunludur",
    transporterAddedSuccess: "Nakliyeci başarıyla eklendi",
  }
};

const AddTransporterModal = ({ isOpen, onClose, onAddTransporter }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const initialFormData = {
    name: '',
    contactPerson: '', // Optional field
    phone: ''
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
    if (!formData.name) newErrors.name = t.required;
    if (!formData.phone) newErrors.phone = t.required;
    // Contact person is optional, no validation needed unless specific rules apply
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      // TODO: Implement actual API call to add transporter
      console.log("Adding transporter:", formData);
      onAddTransporter(formData); // Pass data to parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close modal after success
      }, 1500);
    } else {
      console.log("Transporter form validation failed", errors);
    }
  };

  if (!isOpen) return null;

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
            {t.transporterAddedSuccess}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            {/* Transporter Name */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <label htmlFor="name">{t.name} *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.namePlaceholder}
                  className={errors.name ? styles.inputError : ''}
                />
                {errors.name && <span className={styles.errorText}>{errors.name}</span>}
              </div>
            </div>

            {/* Contact Person and Phone */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="contactPerson">{t.contactPerson}</label>
                <input
                  type="text"
                  id="contactPerson"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleChange}
                  placeholder={t.contactPersonPlaceholder}
                  // No error class needed as it's optional
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="phone">{t.phone} *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t.phonePlaceholder}
                  className={errors.phone ? styles.inputError : ''}
                />
                {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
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

export default AddTransporterModal; 