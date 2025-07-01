import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import styles from './AddOrderTypeModal.module.css';

// Translations object
const translations = {
  en: {
    modalTitle: "Add New Order Type",
    orderTypeName: "Order Type Name",
    orderTypePlaceholder: "Enter order type name",
    typeId: "Order Type",
    typeIdPlaceholder: "Select order type",
    cancel: "Cancel",
    save: "Save Order Type",
    requiredField: "This field is required",
    successMessage: "Order type added successfully",
    errorMessage: "Failed to add order type",
    // Order type options
    exact: "EXACT",
    minMax: "MIN/MAX",
    ob: "OB",
    oc: "OC",
    stock: "STOCK",
    rawMaterial: "RAW MATERIAL",
    selectType: "Select a type"
  },
  tr: {
    modalTitle: "Yeni Sipariş Tipi Ekle",
    orderTypeName: "Sipariş Tipi Adı",
    orderTypePlaceholder: "Sipariş tipi adını girin",
    typeId: "Sipariş Türü",
    typeIdPlaceholder: "Sipariş türü seçin",
    cancel: "İptal",
    save: "Sipariş Tipini Kaydet",
    requiredField: "Bu alan zorunludur",
    successMessage: "Sipariş tipi başarıyla eklendi",
    errorMessage: "Sipariş tipi eklenirken hata oluştu",
    // Order type options
    exact: "EXACT",
    minMax: "MIN/MAX",
    ob: "OB",
    oc: "OC",
    stock: "STOCK",
    rawMaterial: "HAM MADDE",
    selectType: "Bir tür seçin"
  }
};

// Order type options mapping
const ORDER_TYPE_OPTIONS = [
  { value: 1, label: "exact" },
  { value: 2, label: "minMax" },
  { value: 3, label: "ob" },
  { value: 4, label: "oc" },
  { value: 5, label: "stock" },
  { value: 6, label: "rawMaterial" }
];

const AddOrderTypeModal = ({ isOpen, onClose, onAddOrderType, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [formData, setFormData] = useState({
    customerOrderType: '',
    orderType: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!formData.customerOrderType.trim()) {
      newErrors.customerOrderType = t.requiredField;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error when user types
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await axios.post(`/api/customers/${customer.id}/order-types`, formData);
      
      // Form the response object to match the expected format in OrderTypeModal
      const newOrderType = {
        id: response.data.orderTypeId,
        name: formData.customerOrderType,
        type: formData.orderType || null
      };
      
      onAddOrderType(newOrderType);
      onClose();
    } catch (error) {
      console.error('Error adding order type:', error);
      setSubmitError(
        error.response?.data?.error || error.message || t.errorMessage
      );
    } finally {
      setIsSubmitting(false);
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

        <form className={styles.modalContent} onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="customerOrderType">{t.orderTypeName}*</label>
            <input
              type="text"
              id="customerOrderType"
              name="customerOrderType"
              value={formData.customerOrderType}
              onChange={handleChange}
              placeholder={t.orderTypePlaceholder}
              className={errors.customerOrderType ? styles.inputError : ''}
            />
            {errors.customerOrderType && (
              <p className={styles.errorText}>{errors.customerOrderType}</p>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="orderType">{t.typeId}</label>
            <select
              id="orderType"
              name="orderType"
              value={formData.orderType}
              onChange={handleChange}
              className={styles.selectInput}
            >
              <option value="">{t.selectType}</option>
              {ORDER_TYPE_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {t[option.label]}
                </option>
              ))}
            </select>
          </div>

          {submitError && <p className={styles.submitError}>{submitError}</p>}

          <div className={styles.formActions}>
            <button 
              type="button" 
              className={styles.cancelButton} 
              onClick={onClose}
            >
              {t.cancel}
            </button>
            <button 
              type="submit" 
              className={styles.saveButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? '...' : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddOrderTypeModal; 