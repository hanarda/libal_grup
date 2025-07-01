import React, { useState, useEffect } from 'react';
import styles from './AddPersonnelModal.module.css';
import { FiX, FiSave } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Add New Personnel",
    editModalTitle: "Edit Personnel",
    save: "Add Personnel",
    update: "Update Personnel",
    cancel: "Cancel",
    name: "Full Name",
    title: "Title",
    email: "Email Address",
    phone: "Phone Number",
    department: "Department",
    primaryContact: "Primary Contact",
    notes: "Notes",
    // Placeholders
    namePlaceholder: "Enter full name",
    titlePlaceholder: "e.g., Sales Manager",
    emailPlaceholder: "Enter email address",
    phonePlaceholder: "Enter phone number",
    departmentPlaceholder: "e.g., Sales, Finance",
    notesPlaceholder: "Additional notes or information about this person",
    // Validation messages
    required: "This field is required",
    invalidEmail: "Please enter a valid email address",
    personnelAddedSuccess: "Personnel added successfully",
    personnelUpdatedSuccess: "Personnel updated successfully",
  },
  tr: {
    modalTitle: "Yeni Yetkili Ekle",
    editModalTitle: "Yetkili Düzenle",
    save: "Yetkili Ekle",
    update: "Yetkiliyi Güncelle",
    cancel: "İptal",
    name: "Ad Soyad",
    title: "Ünvan",
    email: "E-posta Adresi",
    phone: "Telefon Numarası",
    department: "Departman",
    primaryContact: "Ana İletişim",
    notes: "Notlar",
    // Placeholders
    namePlaceholder: "Ad soyad giriniz",
    titlePlaceholder: "örn. Satış Müdürü",
    emailPlaceholder: "E-posta adresi giriniz",
    phonePlaceholder: "Telefon numarası giriniz",
    departmentPlaceholder: "örn. Satış, Finans",
    notesPlaceholder: "Bu kişi hakkında ek notlar veya bilgiler",
    // Validation messages
    required: "Bu alan zorunludur",
    invalidEmail: "Lütfen geçerli bir e-posta adresi giriniz",
    personnelAddedSuccess: "Yetkili başarıyla eklendi",
    personnelUpdatedSuccess: "Yetkili başarıyla güncellendi",
  }
};

const AddPersonnelModal = ({ isOpen, onClose, onAddPersonnel, editingPersonnel }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const initialFormData = {
    name: '',
    title: '',
    email: '',
    phone: '',
    department: '',
    isPrimary: false,
    notes: ''
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Reset form when modal opens or closes, or when editingPersonnel changes
  useEffect(() => {
    if (isOpen) {
      setErrors({});
      setShowSuccess(false);
      
      if (editingPersonnel) {
        // Fill form with editing personnel data
        setFormData({
          name: editingPersonnel.fullName || '',
          title: editingPersonnel.position || '',
          email: editingPersonnel.email || '',
          phone: editingPersonnel.phone || '',
          department: editingPersonnel.department || '',
          isPrimary: editingPersonnel.isPrimary === 1,
          notes: editingPersonnel.notes || ''
        });
        setIsEditing(true);
      } else {
        // Reset form for new personnel
        setFormData(initialFormData);
        setIsEditing(false);
      }
    }
  }, [isOpen, editingPersonnel]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Basic email validation regex
  const isValidEmail = (email) => {
    if (!email) return true; // Empty email is allowed but will be caught by required field validator if needed
    return /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = t.required;
    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = t.invalidEmail;
    }
    
    // For this form, we'll make only name required
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      const success = await onAddPersonnel(formData);
      
      if (success) {
        setShowSuccess(true);
        const successMsg = isEditing ? t.personnelUpdatedSuccess : t.personnelAddedSuccess;
        
        setTimeout(() => {
          setShowSuccess(false);
          onClose(); // Close modal after success
        }, 1500);
      }
    } else {
      console.log("Personnel form validation failed", errors);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{isEditing ? t.editModalTitle : t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successMessage}>
            {isEditing ? t.personnelUpdatedSuccess : t.personnelAddedSuccess}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            {/* Name and Title */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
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
              <div className={styles.formGroup}>
                <label htmlFor="title">{t.title}</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder={t.titlePlaceholder}
                  className={errors.title ? styles.inputError : ''}
                />
                {errors.title && <span className={styles.errorText}>{errors.title}</span>}
              </div>
            </div>

            {/* Email and Phone */}
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="email">{t.email}</label>
                <input
                  type="email" // Use email type for better mobile keyboards
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t.emailPlaceholder}
                  className={errors.email ? styles.inputError : ''}
                />
                {errors.email && <span className={styles.errorText}>{errors.email}</span>}
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="phone">{t.phone}</label>
                <input
                  type="tel" // Use tel type for better mobile keyboards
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

            {/* Department */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <label htmlFor="department">{t.department}</label>
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder={t.departmentPlaceholder}
                  className={errors.department ? styles.inputError : ''}
                />
                {errors.department && <span className={styles.errorText}>{errors.department}</span>}
              </div>
            </div>

            {/* Notes */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <label htmlFor="notes">{t.notes}</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder={t.notesPlaceholder}
                  rows={3}
                  className={errors.notes ? styles.inputError : ''}
                />
                {errors.notes && <span className={styles.errorText}>{errors.notes}</span>}
              </div>
            </div>

            {/* Primary Contact Checkbox */}
            <div className={styles.formRow}>
              <div className={styles.formGroup} style={{ flexBasis: '100%' }}>
                <div className={styles.checkboxContainer}>
                  <input
                    type="checkbox"
                    id="isPrimary"
                    name="isPrimary"
                    checked={formData.isPrimary}
                    onChange={handleChange}
                  />
                  <label htmlFor="isPrimary" className={styles.checkboxLabel}>
                    {t.primaryContact}
                  </label>
                </div>
              </div>
            </div>

          </div>

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" className={styles.saveButton}>
              <FiSave />
              {isEditing ? t.update : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPersonnelModal; 