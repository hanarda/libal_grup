import React, { useState, useEffect } from 'react';
import styles from './AddCustomerModal.module.css'; // Use the new CSS module
import { FiX, FiSave, FiChevronDown, FiAlertCircle } from 'react-icons/fi'; // Added FiAlertCircle
import { useLanguage } from '../../context/LanguageContext';

// ID-to-Key Mappings (Should match EditModal and Page Component)
const paymentMethodMap = { 1: "Kredi Kartı", 2: "Havale", 3: "Peşin", 4: "Vadeli" };
const deliveryMethodMap = { 1: "Kargo", 2: "Özel Kargo", 3: "Deniz Yolu", 4: "Hava Yolu", 5: "Kara Yolu" };
const currencyTypeMap = { 1: "TRY", 2: "USD", 3: "EUR", 4: "GBP" };
const shippingDayMap = { 1: "Pazartesi", 2: "Salı", 3: "Çarşamba", 4: "Perşembe", 5: "Cuma" };
const statusMap = { 1: "Aktif", 0: "Pasif", 2: "Beklemede" };

// Translations object - Use consistent structure with EditModal
const translations = {
  en: {
    modalTitle: "Add New Customer",
    save: "Add Customer",
    cancel: "Cancel",
    generalInfo: "General Information",
    contactInfo: "Contact Information",
    additionalInfo: "Additional Information",
    // Form fields
    title: "Company Name",
    paymentMethod: "Payment Method",
    deliveryMethod: "Delivery Method",
    currencyType: "Currency Type",
    exportNumber: "Export Number",
    taxNumber: "Tax Number",
    eoriNumber: "Eori Number",
    libalNumber: "Libal Number",
    deliveryTime: "Delivery Time",
    shippingDay: "Shipping Day",
    taxOffice: "Tax Office",
    isDomestic: "Domestic Customer",
    status: "Status",
    // Placeholders
    titlePlaceholder: "Enter company name",
    exportNumberPlaceholder: "Enter export number",
    taxNumberPlaceholder: "Enter tax number",
    eoriNumberPlaceholder: "Enter EORI number",
    libalNumberPlaceholder: "Enter Libal number",
    deliveryTimePlaceholder: "Enter delivery time (days)",
    taxOfficePlaceholder: "Enter tax office name",
    // Option values
    categoryPaymentMethod: 'Payment Methods',
    categoryDeliveryMethod: 'Delivery Methods',
    categoryCurrencyType: 'Currency Types',
    categoryShippingDay: 'Shipping Days',
    categoryStatus: 'Customer Statuses',
    // Option Value Translations
    optionValues: {
      // Payment Methods
      "Kredi Kartı": "Credit Card",
      "Havale": "Wire Transfer",
      "Peşin": "Cash",
      "Vadeli": "Credit",
      // Delivery Methods
      "Kargo": "Courier",
      "Özel Kargo": "Special Courier",
      "Deniz Yolu": "Sea Freight",
      "Hava Yolu": "Air Freight",
      "Kara Yolu": "Road Transport",
      // Currency Types (often same)
      "TRY": "TRY",
      "USD": "USD",
      "EUR": "EUR",
      "GBP": "GBP",
      // Shipping Days
      "Pazartesi": "Monday",
      "Salı": "Tuesday",
      "Çarşamba": "Wednesday",
      "Perşembe": "Thursday",
      "Cuma": "Friday",
      // Statuses
      "Aktif": "Active",
      "Pasif": "Inactive",
      "Beklemede": "Pending",
    },
    isDomesticOptions: { 1: "Yes", 0: "No" },
    // Validation messages (using consistent keys with EditModal)
    required: "This field is required",
    invalidTaxNumberFormat: "Invalid format. Tax number must contain only digits.",
    invalidEoriNumberFormat: "Invalid format. EORI must start with 2 letters followed by digits (e.g., DE123456).",
    customerAddedSuccessful: "Customer added successfully",
    addError: "Failed to add customer. Please try again.", // Specific error message
    saveError: "Failed to save changes. Please try again.", // Consistent key with Add
    yes: "Yes",
    no: "No",
    // Loading state
    loadingOptions: "Loading options..."
  },
  tr: {
    modalTitle: "Yeni Müşteri Ekle",
    save: "Müşteri Ekle",
    cancel: "İptal",
    generalInfo: "Genel Bilgiler",
    contactInfo: "İletişim Bilgileri",
    additionalInfo: "Ek Bilgiler",
    // Form fields
    title: "Firma Adı",
    paymentMethod: "Ödeme Şekli",
    deliveryMethod: "Teslim Şekli",
    currencyType: "Döviz Tipi",
    exportNumber: "Export Numarası",
    taxNumber: "Vergi Numarası",
    eoriNumber: "Eori Numarası",
    libalNumber: "Libal Numarası",
    deliveryTime: "Teslimat Süresi",
    shippingDay: "Nakliye Günü",
    taxOffice: "Vergi Dairesi",
    isDomestic: "Yurtiçi Müşteri",
    status: "Durum",
    // Placeholders
    titlePlaceholder: "Firma adı giriniz",
    exportNumberPlaceholder: "Export numarası giriniz",
    taxNumberPlaceholder: "Vergi numarası giriniz",
    eoriNumberPlaceholder: "EORI numarası giriniz",
    libalNumberPlaceholder: "Libal numarası giriniz",
    deliveryTimePlaceholder: "Teslimat süresi giriniz (gün)",
    taxOfficePlaceholder: "Vergi dairesi adı giriniz",
    // Option values
    categoryPaymentMethod: 'Ödeme Şekilleri',
    categoryDeliveryMethod: 'Teslimat Şekilleri',
    categoryCurrencyType: 'Döviz Tipleri',
    categoryShippingDay: 'Nakliye Günleri',
    categoryStatus: 'Müşteri Durumları',
    optionValues: {
       "Kredi Kartı": "Kredi Kartı",
       "Havale": "Havale",
       "Peşin": "Peşin",
       "Vadeli": "Vadeli",
       "Kargo": "Kargo",
       "Özel Kargo": "Özel Kargo",
       "Deniz Yolu": "Deniz Yolu",
       "Hava Yolu": "Hava Yolu",
       "Kara Yolu": "Kara Yolu",
       "TRY": "TRY",
       "USD": "USD",
       "EUR": "EUR",
       "GBP": "GBP",
       "Pazartesi": "Pazartesi",
       "Salı": "Salı",
       "Çarşamba": "Çarşamba",
       "Perşembe": "Perşembe",
       "Cuma": "Cuma",
       "Aktif": "Aktif",
       "Pasif": "Pasif",
       "Beklemede": "Beklemede",
    },
    isDomesticOptions: {
       1: "Evet",
       0: "Hayır"
     },
    // Validation messages
    required: "Bu alan zorunludur",
    invalidTaxNumberFormat: "Geçersiz format. Vergi numarası sadece rakamlardan oluşmalıdır.",
    invalidEoriNumberFormat: "Geçersiz format. EORI 2 harfle başlayıp rakamlarla devam etmelidir (örn. DE123456).",
    customerAddedSuccessful: "Müşteri başarıyla eklendi",
    addError: "Müşteri eklenemedi. Lütfen tekrar deneyin.",
    yes: "Evet",
    no: "Hayır",
    // Loading state
    loadingOptions: "Seçenekler yükleniyor..."
  }
};

const AddCustomerModal = ({ isOpen, onClose, onAdd }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Add state for option definitions
  const [definitions, setDefinitions] = useState({});
  const [loadingDefinitions, setLoadingDefinitions] = useState(false);
  const [definitionsError, setDefinitionsError] = useState(null);
  
  // Helper function to translate option values
  const translateOptionValue = (value) => {
    return t.optionValues[value] || value; // Return translated value or original if not found
  };

  // Initial state using nulls and defaults for integer fields
  const initialFormData = {
    title: '',
    paymentMethod: null,
    deliveryMethod: null,
    currencyType: null,
    exportNumber: '',
    taxNumber: '',
    eoriNumber: '',
    deliveryTime: null,
    shippingDay: null,
    taxOffice: '',
    isDomestic: 0, // Default to No (0)
    status: 1, // Default to Active (1)
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch definitions from the API when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchDefinitions();
      setFormData(initialFormData);
      setErrors({});
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);
  
  // Function to fetch definitions from the API
  const fetchDefinitions = async () => {
    try {
      setLoadingDefinitions(true);
      setDefinitionsError(null);
      
      const response = await fetch('http://localhost:5000/api/customers/definitions');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setDefinitions(data || {});
    } catch (err) {
      console.error('Error fetching definitions:', err);
      setDefinitionsError('Failed to load definition options');
    } finally {
      setLoadingDefinitions(false);
    }
  };

  // Input change handler (same as updated EditModal)
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let processedValue;
    if (['paymentMethod', 'deliveryMethod', 'currencyType', 'shippingDay', 'status'].includes(name)) {
      processedValue = value === '' ? null : parseInt(value, 10);
    }
    // Handle deliveryTime number input
    else if (name === 'deliveryTime') {
        processedValue = value === '' ? null : parseInt(value, 10);
        // If parsing results in NaN (e.g., non-numeric input), treat as null
        if (isNaN(processedValue)) {
            processedValue = null;
        }
    }
    else if (name === 'isDomestic' && type === 'checkbox') {
      processedValue = checked ? 1 : 0;
    }
    // Handle digit-only fields: exportNumber and taxNumber
    else if (['exportNumber', 'taxNumber'].includes(name)) {
      // Allow only digits
      if (/^[0-9]*$/.test(value)) {
        processedValue = value;
      } else {
        // If the input is not digits, don't update the state (effectively ignoring the non-digit input)
        return;
      }
    }
    else {
      processedValue = typeof value === 'string' ? value.trim() : value;
    }
    setFormData(prev => ({ ...prev, [name]: processedValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Validate form (adapted from EditModal, includes required checks for text inputs)
  const validateForm = () => {
    const newErrors = {};
    // Required fields
    if (!formData.title?.trim()) newErrors.title = t.required;
    if (formData.paymentMethod === null) newErrors.paymentMethod = t.required;
    if (formData.deliveryMethod === null) newErrors.deliveryMethod = t.required;
    if (formData.currencyType === null) newErrors.currencyType = t.required;
    if (formData.status === null) newErrors.status = t.required;
    if (!formData.deliveryTime) newErrors.deliveryTime = t.required;
    if (formData.shippingDay === null) newErrors.shippingDay = t.required;
    if (!formData.exportNumber?.trim()) newErrors.exportNumber = t.required;
    if (!formData.taxOffice?.trim()) newErrors.taxOffice = t.required;

    // Required EORI
    if (!formData.eoriNumber?.trim()) {
      newErrors.eoriNumber = t.required;
    } else if (!/^[A-Z]{2}\d+$/.test(formData.eoriNumber)) {
      newErrors.eoriNumber = t.invalidEoriNumberFormat;
    }

    // Required Tax Number
    if (!formData.taxNumber?.trim()) {
      newErrors.taxNumber = t.required;
    } else if (!/^\d+$/.test(formData.taxNumber)) {
      newErrors.taxNumber = t.invalidTaxNumberFormat;
    }

    // Add validation for deliveryTime being a positive integer
    if (formData.deliveryTime === null) {
        newErrors.deliveryTime = t.required;
    } else if (!Number.isInteger(formData.deliveryTime) || formData.deliveryTime < 0) {
        newErrors.deliveryTime = t.invalidFormat; // Or a more specific message
    }

    return newErrors;
  };

  // Handle form submission - Call API via onAdd prop
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      console.log("Form validation failed", validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    // Prepare data (already correctly typed in state)
    const dataToAdd = { ...formData };

    console.log('Attempting to POST customer data:', dataToAdd);

    try {
      // Call the onAdd handler passed from parent, which should contain the fetch call
      await onAdd(dataToAdd);

      // If onAdd succeeds (doesn't throw)
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close modal after success
      }, 1500);

    } catch (error) {
      console.error('Error adding customer (caught in modal):', error);
      setSubmitError(error.message || t.addError);
    } finally {
      setIsSubmitting(false);
    }
  };


  if (!isOpen) return null;

  // Create options for dropdowns from fetched definitions
  // Default to empty arrays if data is not loaded yet
  const paymentMethodOptions = definitions.paymentMethod?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || [];
  const deliveryMethodOptions = definitions.deliveryMethod?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || [];
  const currencyTypeOptions = definitions.currencyType?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || [];
  const shippingDayOptions = definitions.shippingDay?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || [];
  const statusOptions = definitions.status?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || [];

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        {/* Header, Success, Error messages... */}
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose} disabled={isSubmitting}>
            <FiX />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successMessage}>
            {t.customerAddedSuccessful}
          </div>
        )}

        {submitError && (
          <div className={styles.errorMessage}>
            <FiAlertCircle /> {submitError}
          </div>
        )}
        
        {definitionsError && (
          <div className={styles.errorMessage}>
            <FiAlertCircle /> {definitionsError}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            {/* General Info Section */}
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.generalInfo}</h3>
              <div className={styles.formRow}>
                {/* Title */}
                <div className={styles.formGroup}>
                  <label htmlFor="add-title">{t.title} *</label>
                  <input
                    type="text"
                    id="add-title" // Use unique ID prefix
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder={t.titlePlaceholder}
                    className={errors.title ? styles.inputError : ''}
                  />
                  {errors.title && <span className={styles.errorText}>{errors.title}</span>}
                </div>
                {/* Status */}
                 <div className={styles.formGroup}>
                   <label htmlFor="add-status">{t.status} *</label>
                   <div className={styles.selectWrapper}>
                     <select
                       id="add-status"
                       name="status"
                       value={formData.status ?? ''}
                       onChange={handleChange}
                       className={errors.status ? styles.inputError : ''}
                       disabled={loadingDefinitions}
                     >
                        <option value="" disabled>
                          {loadingDefinitions ? t.loadingOptions : `-- ${t.status} --`}
                        </option>
                        {statusOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>
                            {translateOptionValue(opt.value)}
                          </option>
                        ))}
                     </select>
                     <FiChevronDown className={styles.selectIcon} />
                   </div>
                   {errors.status && <span className={styles.errorText}>{errors.status}</span>}
                 </div>
                {/* Currency Type */}
                <div className={styles.formGroup}>
                  <label htmlFor="add-currencyType">{t.currencyType} *</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="add-currencyType"
                      name="currencyType"
                      value={formData.currencyType ?? ''}
                      onChange={handleChange}
                      className={errors.currencyType ? styles.inputError : ''}
                      disabled={loadingDefinitions}
                    >
                      <option value="" disabled>
                        {loadingDefinitions ? t.loadingOptions : `-- ${t.currencyType} --`}
                      </option>
                      {currencyTypeOptions.map(opt => (
                        <option key={opt.id} value={opt.id}>
                          {translateOptionValue(opt.value)}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.currencyType && <span className={styles.errorText}>{errors.currencyType}</span>}
                </div>
              </div>
              {/* Row 2 */} 
              <div className={styles.formRow}>
                 {/* Payment Method */}
                 <div className={styles.formGroup}>
                   <label htmlFor="add-paymentMethod">{t.paymentMethod} *</label>
                   <div className={styles.selectWrapper}>
                     <select
                       id="add-paymentMethod"
                       name="paymentMethod"
                       value={formData.paymentMethod ?? ''}
                       onChange={handleChange}
                       className={errors.paymentMethod ? styles.inputError : ''}
                       disabled={loadingDefinitions}
                     >
                       <option value="" disabled>
                         {loadingDefinitions ? t.loadingOptions : `-- ${t.paymentMethod} --`}
                       </option>
                       {paymentMethodOptions.map(opt => (
                         <option key={opt.id} value={opt.id}>
                           {translateOptionValue(opt.value)}
                         </option>
                       ))}
                     </select>
                     <FiChevronDown className={styles.selectIcon} />
                   </div>
                   {errors.paymentMethod && <span className={styles.errorText}>{errors.paymentMethod}</span>}
                 </div>
                 {/* Delivery Method */}
                 <div className={styles.formGroup}>
                   <label htmlFor="add-deliveryMethod">{t.deliveryMethod} *</label>
                   <div className={styles.selectWrapper}>
                     <select
                       id="add-deliveryMethod"
                       name="deliveryMethod"
                       value={formData.deliveryMethod ?? ''}
                       onChange={handleChange}
                       className={errors.deliveryMethod ? styles.inputError : ''}
                       disabled={loadingDefinitions}
                     >
                       <option value="" disabled>
                         {loadingDefinitions ? t.loadingOptions : `-- ${t.deliveryMethod} --`}
                       </option>
                       {deliveryMethodOptions.map(opt => (
                         <option key={opt.id} value={opt.id}>
                           {translateOptionValue(opt.value)}
                         </option>
                       ))}
                     </select>
                     <FiChevronDown className={styles.selectIcon} />
                   </div>
                   {errors.deliveryMethod && <span className={styles.errorText}>{errors.deliveryMethod}</span>}
                 </div>
                 {/* Delivery Time */}
                 <div className={styles.formGroup}>
                   <label htmlFor="add-deliveryTime">{t.deliveryTime} *</label>
                   <input
                     type="number"
                     id="add-deliveryTime"
                     name="deliveryTime"
                     value={formData.deliveryTime === null ? '' : formData.deliveryTime}
                     onChange={handleChange}
                     placeholder={t.deliveryTimePlaceholder}
                     className={errors.deliveryTime ? styles.inputError : ''}
                     min="0"
                     step="1"
                   />
                   {errors.deliveryTime && <span className={styles.errorText}>{errors.deliveryTime}</span>}
                 </div>
              </div>
            </div>

            {/* Contact Information Section */} 
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.contactInfo}</h3>
              {/* Row 1 */} 
              <div className={styles.formRow}>
                {/* Export Number */}
                <div className={styles.formGroup}>
                  <label htmlFor="add-exportNumber">{t.exportNumber} *</label>
                  <input
                    type="text"
                    id="add-exportNumber"
                    name="exportNumber"
                    value={formData.exportNumber || ''}
                    onChange={handleChange}
                    placeholder={t.exportNumberPlaceholder}
                    className={errors.exportNumber ? styles.inputError : ''}
                  />
                  {errors.exportNumber && <span className={styles.errorText}>{errors.exportNumber}</span>}
                </div>
                {/* Tax Number */} 
                <div className={styles.formGroup}>
                  <label htmlFor="add-taxNumber">{t.taxNumber} *</label>
                  <input
                    type="text"
                    id="add-taxNumber"
                    name="taxNumber"
                    value={formData.taxNumber || ''}
                    onChange={handleChange}
                    placeholder={t.taxNumberPlaceholder}
                    className={errors.taxNumber ? styles.inputError : ''}
                  />
                  {errors.taxNumber && <span className={styles.errorText}>{errors.taxNumber}</span>}
                </div>
                {/* EORI Number */} 
                 <div className={styles.formGroup}>
                  <label htmlFor="add-eoriNumber">{t.eoriNumber} *</label>
                  <input
                    type="text"
                    id="add-eoriNumber"
                    name="eoriNumber"
                    value={formData.eoriNumber || ''}
                    onChange={handleChange}
                    placeholder={t.eoriNumberPlaceholder}
                    className={errors.eoriNumber ? styles.inputError : ''}
                  />
                   {errors.eoriNumber && <span className={styles.errorText}>{errors.eoriNumber}</span>}
                </div>
              </div>
              {/* Row 2 */} 
              <div className={styles.formRow}>
                {/* Tax Office */} 
                 <div className={styles.formGroup}>
                   <label htmlFor="add-taxOffice">{t.taxOffice} *</label>
                   <input
                     type="text"
                     id="add-taxOffice"
                     name="taxOffice"
                     value={formData.taxOffice || ''}
                     onChange={handleChange}
                     placeholder={t.taxOfficePlaceholder}
                     className={errors.taxOffice ? styles.inputError : ''}
                   />
                   {errors.taxOffice && <span className={styles.errorText}>{errors.taxOffice}</span>}
                 </div>
                 {/* Shipping Day */} 
                 <div className={styles.formGroup}>
                   <label htmlFor="add-shippingDay">{t.shippingDay} *</label>
                   <div className={styles.selectWrapper}>
                     <select
                       id="add-shippingDay"
                       name="shippingDay"
                       value={formData.shippingDay ?? ''}
                       onChange={handleChange}
                       className={errors.shippingDay ? styles.inputError : ''}
                       disabled={loadingDefinitions}
                     >
                       <option value="" disabled>
                         {loadingDefinitions ? t.loadingOptions : `-- ${t.shippingDay} --`}
                       </option>
                       {shippingDayOptions.map(opt => (
                         <option key={opt.id} value={opt.id}>
                           {translateOptionValue(opt.value)}
                         </option>
                       ))}
                     </select>
                     <FiChevronDown className={styles.selectIcon} />
                   </div>
                   {errors.shippingDay && <span className={styles.errorText}>{errors.shippingDay}</span>}
                 </div>
              </div>
              {/* Row 3 */} 
              <div className={styles.formRow}>
                {/* Is Domestic */} 
                 <div className={styles.formGroup}>
                   <label htmlFor="add-isDomestic" className={styles.checkboxLabel}>
                     <input
                       type="checkbox"
                       id="add-isDomestic"
                       name="isDomestic"
                       checked={formData.isDomestic === 1}
                       onChange={handleChange}
                     />
                     <span className={styles.customCheckbox}></span>
                     {t.isDomestic}
                   </label>
                 </div>
                 <div className={styles.formGroup}></div>
                 <div className={styles.formGroup}></div>
               </div>
            </div>
          </div>

          {/* Footer */}
          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isSubmitting}>
              {t.cancel}
            </button>
            <button type="submit" className={styles.saveButton} disabled={isSubmitting}>
              {isSubmitting ? <div className={styles.spinner}></div> : <FiSave />}
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCustomerModal; 