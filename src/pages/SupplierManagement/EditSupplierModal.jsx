import React, { useState, useEffect } from 'react';
import styles from './EditSupplierModal.module.css';
import { FiX, FiSave, FiChevronDown, FiAlertCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// ID-to-Key Mappings (Should match AddSupplierModal and Page Component)
const paymentMethodMap = { 1: "Kredi Kartı", 2: "Havale", 3: "Peşin", 4: "Vadeli" };
const deliveryMethodMap = { 1: "Kargo", 2: "Özel Kargo", 3: "Deniz Yolu", 4: "Hava Yolu", 5: "Kara Yolu" };
const currencyTypeMap = { 1: "TRY", 2: "USD", 3: "EUR", 4: "GBP" };
const supplierTypeMap = { 1: "Raw Material", 2: "Service", 3: "External Process", 4: "Internal Process" };
const statusMap = { 1: "Aktif", 0: "Pasif" };

// Translations object
const translations = {
  en: {
    modalTitle: "Edit Supplier",
    save: "Save Changes",
    cancel: "Cancel",
    generalInfo: "General Information",
    contactInfo: "Contact Information",
    additionalInfo: "Additional Information",
    // Form fields
    title: "Company Name",
    supplierType: "Supplier Type",
    paymentMethod: "Payment Method",
    deliveryMethod: "Delivery Method",
    currencyType: "Currency Type",
    exportNumber: "Export Number",
    taxNumber: "Tax Number",
    eoriNumber: "EORI Number",
    libalNumber: "Libal Number",
    deliveryTime: "Delivery Time",
    taxOffice: "Tax Office",
    isDomestic: "Domestic Supplier",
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
    categorySupplierType: 'Supplier Types',
    categoryStatus: 'Supplier Statuses',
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
      // Supplier Types
      "Raw Material": "Raw Material",
      "Service": "Service",
      "External Process": "External Process",
      "Internal Process": "Internal Process",
      // Statuses
      "Aktif": "Active",
      "Pasif": "Inactive",
    },
    isDomesticOptions: { 1: "Yes", 0: "No" },
    // Validation messages
    required: "This field is required",
    invalidTaxNumberFormat: "Invalid format. Tax number must contain only digits.",
    invalidEoriNumberFormat: "Invalid format. EORI must start with 2 letters followed by digits (e.g., DE123456).",
    supplierUpdatedSuccessful: "Supplier updated successfully",
    updateError: "Failed to update supplier. Please try again.",
    saveError: "Failed to save changes. Please try again.",
    fetchError: "Failed to fetch supplier data. Please try again.",
    yes: "Yes",
    no: "No",
    // Loading state
    loadingOptions: "Loading options...",
    loadingSupplier: "Loading supplier data..."
  },
  tr: {
    modalTitle: "Tedarikçi Düzenle",
    save: "Değişiklikleri Kaydet",
    cancel: "İptal",
    generalInfo: "Genel Bilgiler",
    contactInfo: "İletişim Bilgileri",
    additionalInfo: "Ek Bilgiler",
    // Form fields
    title: "Firma Adı",
    supplierType: "Tedarikçi Tipi",
    paymentMethod: "Ödeme Şekli",
    deliveryMethod: "Teslim Şekli",
    currencyType: "Döviz Tipi",
    exportNumber: "Export Numarası",
    taxNumber: "Vergi Numarası",
    eoriNumber: "Eori Numarası",
    libalNumber: "Libal Numarası",
    deliveryTime: "Teslimat Süresi",
    taxOffice: "Vergi Dairesi",
    isDomestic: "Yurtiçi Tedarikçi",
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
    categorySupplierType: 'Tedarikçi Tipleri',
    categoryStatus: 'Tedarikçi Durumları',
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
       "Raw Material": "Hammadde",
       "Service": "Hizmet",
       "External Process": "Dış Proses",
       "Internal Process": "İç Proses",
       "Aktif": "Aktif",
       "Pasif": "Pasif",
    },
    isDomesticOptions: {
       1: "Evet",
       0: "Hayır"
     },
    // Validation messages
    required: "Bu alan zorunludur",
    invalidTaxNumberFormat: "Geçersiz format. Vergi numarası sadece rakamlardan oluşmalıdır.",
    invalidEoriNumberFormat: "Geçersiz format. EORI 2 harfle başlayıp rakamlarla devam etmelidir (örn. DE123456).",
    supplierUpdatedSuccessful: "Tedarikçi başarıyla güncellendi",
    updateError: "Tedarikçi güncellenemedi. Lütfen tekrar deneyin.",
    yes: "Evet",
    no: "Hayır",
    // Loading state
    loadingOptions: "Seçenekler yükleniyor...",
    loadingSupplier: "Tedarikçi bilgileri yükleniyor..."
  }
};

// Hard-coded placeholder values for dropdowns if API doesn't return data
const supplierTypePlaceholders = [
  { id: 1, value: "Raw Material" },
  { id: 2, value: "Service" },
  { id: 3, value: "External Process" },
  { id: 4, value: "Internal Process" }
];

const paymentMethodPlaceholders = [
  { id: 1, value: "Kredi Kartı" },
  { id: 2, value: "Havale" },
  { id: 3, value: "Peşin" },
  { id: 4, value: "Vadeli" }
];

const deliveryMethodPlaceholders = [
  { id: 1, value: "Kargo" },
  { id: 2, value: "Özel Kargo" },
  { id: 3, value: "Deniz Yolu" },
  { id: 4, value: "Hava Yolu" },
  { id: 5, value: "Kara Yolu" }
];

const currencyTypePlaceholders = [
  { id: 1, value: "TRY" },
  { id: 2, value: "USD" },
  { id: 3, value: "EUR" },
  { id: 4, value: "GBP" }
];

const statusPlaceholders = [
  { id: 1, value: "Aktif" },
  { id: 0, value: "Pasif" }
];

const EditSupplierModal = ({ isOpen, onClose, onUpdate, supplierId, endpoint = 'suppliers' }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Add state for option definitions
  const [definitions, setDefinitions] = useState({});
  const [loadingDefinitions, setLoadingDefinitions] = useState(false);
  const [definitionsError, setDefinitionsError] = useState(null);
  
  // Add state for loading supplier data
  const [loadingSupplier, setLoadingSupplier] = useState(false);
  const [supplierError, setSupplierError] = useState(null);
  
  // Helper function to translate option values
  const translateOptionValue = (value) => {
    return t.optionValues[value] || value; // Return translated value or original if not found
  };

  // Initial state - update to match supplier table
  const initialFormData = {
    title: '',                 // customerTitle in DB
    supplierType: null,
    paymentMethod: null,
    deliveryMethod: null,      // workingWay in DB
    currencyType: null,
    exportNumber: '',          // exportCustomerID in DB
    taxNumber: '',
    eoriNumber: '',
    libalNumber: '',           // libalCustomerID in DB
    deliveryTime: '',          // Should be a number for API
    isDomestic: 0,             // Default to No (0)
    status: 1,                 // Active in DB
  };

  const [formData, setFormData] = useState(initialFormData);
  const [originalData, setOriginalData] = useState(null);
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch definitions from the API when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchDefinitions();
      if (supplierId) {
        fetchSupplierData(supplierId);
      }
      setErrors({});
      setShowSuccess(false);
      setSubmitError(null);
    }
  }, [isOpen, supplierId]);
  
  // Function to fetch definitions from the API
  const fetchDefinitions = async () => {
    try {
      setLoadingDefinitions(true);
      setDefinitionsError(null);
      
      const response = await fetch('http://localhost:5000/api/suppliers/definitions');
      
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

  // Function to fetch supplier data
  const fetchSupplierData = async (id) => {
    try {
      setLoadingSupplier(true);
      setSupplierError(null);
      
      console.log(`Fetching ${endpoint} data for ID:`, id);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${id}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Received supplier data:", data);
      
      // Adapt field names to match the form expectations
      const mappedData = {
        title: data.customerTitle || '',
        supplierType: data.supplierType,
        paymentMethod: data.paymentMethod,
        deliveryMethod: data.workingWay,
        currencyType: data.currencyType,
        exportNumber: data.exportCustomerID || '',
        taxNumber: data.taxNumber || '',
        eoriNumber: data.eoriNumber || '',
        libalNumber: data.libalCustomerID || '',
        deliveryTime: data.deliveryTime ? parseInt(data.deliveryTime, 10) : '', // Convert to number
        isDomestic: data.isDomestic,
        status: data.Active, // Note: In the Combined DB this is 'Active'
      };
      
      setFormData(mappedData);
      setOriginalData(mappedData);
      
    } catch (error) {
      console.error("Error fetching supplier data:", error);
      setSupplierError(t.fetchError);
    } finally {
      setLoadingSupplier(false);
    }
  };

  // Update handleChange for deliveryTime to be treated as a number
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let processedValue;
    if (['supplierType', 'paymentMethod', 'deliveryMethod', 'currencyType', 'status'].includes(name)) {
      processedValue = value === '' ? null : parseInt(value, 10);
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
        // If the input is not digits, don't update the state
        return;
      }
    }
    // Handle deliveryTime as a number
    else if (name === 'deliveryTime') {
      processedValue = value === '' ? '' : parseInt(value, 10);
    }
    else {
      processedValue = typeof value === 'string' ? value.trim() : value;
    }
    setFormData(prev => ({ ...prev, [name]: processedValue }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Update validateForm to handle deliveryTime as a string
  const validateForm = () => {
    const newErrors = {};
    // Required fields
    if (!formData.title?.trim()) newErrors.title = t.required;
    if (formData.supplierType === null) newErrors.supplierType = t.required;
    if (formData.paymentMethod === null) newErrors.paymentMethod = t.required;
    if (formData.deliveryMethod === null) newErrors.deliveryMethod = t.required;
    if (formData.currencyType === null) newErrors.currencyType = t.required;
    if (formData.status === null) newErrors.status = t.required;
    
    // Ensure deliveryTime is treated as a string
    if (!formData.deliveryTime || String(formData.deliveryTime).trim() === '') {
      newErrors.deliveryTime = t.required;
    }
    
    if (!formData.exportNumber?.trim()) newErrors.exportNumber = t.required;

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

    return newErrors;
  };

  // Check if any changes were made to the form
  const hasFormChanged = () => {
    if (!originalData) return false;
    
    return (
      formData.title !== originalData.title ||
      formData.supplierType !== originalData.supplierType ||
      formData.paymentMethod !== originalData.paymentMethod ||
      formData.deliveryMethod !== originalData.deliveryMethod ||
      formData.currencyType !== originalData.currencyType ||
      formData.exportNumber !== originalData.exportNumber ||
      formData.taxNumber !== originalData.taxNumber ||
      formData.eoriNumber !== originalData.eoriNumber ||
      formData.libalNumber !== originalData.libalNumber ||
      formData.deliveryTime !== originalData.deliveryTime ||
      formData.isDomestic !== originalData.isDomestic ||
      formData.status !== originalData.status
    );
  };

  // Handle form submission - update supplier via API
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate the form
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Check if form data has actually changed
    if (!hasFormChanged()) {
      onClose();
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      // Map form data to the API's expected format
      const apiData = {
        customerTitle: formData.title,
        supplierType: parseInt(formData.supplierType),
        paymentMethod: parseInt(formData.paymentMethod),
        workingWay: parseInt(formData.deliveryMethod),
        currencyType: parseInt(formData.currencyType),
        exportCustomerID: formData.exportNumber,
        taxNumber: formData.taxNumber,
        eoriNumber: formData.eoriNumber,
        libalCustomerID: formData.libalNumber,
        deliveryTime: formData.deliveryTime, // API expects this as sent
        isDomestic: parseInt(formData.isDomestic),
        Active: parseInt(formData.status),
        customerType: 2 // Ensure this is set to supplier when updating
      };
      
      console.log(`Updating ${endpoint} with ID ${supplierId}:`, apiData);
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplierId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });
      
      if (!response.ok) {
        let errorMessage = `HTTP error! Status: ${response.status}`;
        try {
          const errorData = await response.json();
          console.error('Server error response:', errorData);
          errorMessage = errorData.error || errorMessage;
          
          // If there are detailed validation errors, format them for display
          if (errorData.details) {
            errorMessage += ': ' + JSON.stringify(errorData.details);
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError);
        }
        throw new Error(errorMessage);
      }
      
      // Show success message and notify parent component
      setShowSuccess(true);
      if (onUpdate) {
        onUpdate();
      }
      
      // Close the modal after a brief delay
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (error) {
      console.error('Error updating supplier:', error);
      setSubmitError(error.message || t.updateError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Get options from definitions or use placeholders if no data
  const supplierTypeOptions = definitions.supplierType?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || supplierTypePlaceholders;
  const paymentMethodOptions = definitions.paymentMethod?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || paymentMethodPlaceholders;
  const deliveryMethodOptions = definitions.deliveryMethod?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || deliveryMethodPlaceholders;
  const currencyTypeOptions = definitions.currencyType?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || currencyTypePlaceholders;
  const statusOptions = definitions.status?.options?.filter(opt => opt.active).map(opt => ({ id: opt.id, value: opt.value })) || statusPlaceholders;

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
            {t.supplierUpdatedSuccessful}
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
        
        {supplierError && (
          <div className={styles.errorMessage}>
            <FiAlertCircle /> {supplierError}
          </div>
        )}
        
        {loadingSupplier ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>{t.loadingSupplier}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.modalForm}>
            <div className={styles.formScrollArea}>
              {/* General Info Section */}
              <div className={styles.formSection}>
                <h3 className={styles.sectionTitle}>{t.generalInfo}</h3>
                <div className={styles.formRow}>
                  {/* Title */}
                  <div className={styles.formGroup}>
                    <label htmlFor="edit-title">{t.title} *</label>
                    <input
                      type="text"
                      id="edit-title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder={t.titlePlaceholder}
                      className={errors.title ? styles.inputError : ''}
                    />
                    {errors.title && <span className={styles.errorText}>{errors.title}</span>}
                  </div>
                  {/* Supplier Type */}
                  <div className={styles.formGroup}>
                    <label htmlFor="edit-supplierType">{t.supplierType} *</label>
                    <div className={styles.selectWrapper}>
                      <select
                        id="edit-supplierType"
                        name="supplierType"
                        value={formData.supplierType ?? ''}
                        onChange={handleChange}
                        className={errors.supplierType ? styles.inputError : ''}
                        disabled={loadingDefinitions}
                      >
                         <option value="" disabled>
                           {loadingDefinitions ? t.loadingOptions : `-- ${t.supplierType} --`}
                         </option>
                         {supplierTypeOptions.map(opt => (
                           <option key={opt.id} value={opt.id}>
                             {translateOptionValue(opt.value)}
                           </option>
                         ))}
                      </select>
                      <FiChevronDown className={styles.selectIcon} />
                    </div>
                    {errors.supplierType && <span className={styles.errorText}>{errors.supplierType}</span>}
                  </div>
                  {/* Status */}
                   <div className={styles.formGroup}>
                     <label htmlFor="edit-status">{t.status} *</label>
                     <div className={styles.selectWrapper}>
                       <select
                         id="edit-status"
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
                </div>
                {/* Row 2 */} 
                <div className={styles.formRow}>
                   {/* Payment Method */}
                   <div className={styles.formGroup}>
                     <label htmlFor="edit-paymentMethod">{t.paymentMethod} *</label>
                     <div className={styles.selectWrapper}>
                       <select
                         id="edit-paymentMethod"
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
                     <label htmlFor="edit-deliveryMethod">{t.deliveryMethod} *</label>
                     <div className={styles.selectWrapper}>
                       <select
                         id="edit-deliveryMethod"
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
                   {/* Currency Type */}
                   <div className={styles.formGroup}>
                     <label htmlFor="edit-currencyType">{t.currencyType} *</label>
                     <div className={styles.selectWrapper}>
                       <select
                         id="edit-currencyType"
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
                {/* Row 3 */}
                <div className={styles.formRow}>
                  {/* Delivery Time - changed to text input */}
                  <div className={styles.formGroup}>
                    <label htmlFor="edit-deliveryTime">{t.deliveryTime} *</label>
                    <input
                      type="number"
                      id="edit-deliveryTime"
                      name="deliveryTime"
                      value={formData.deliveryTime}
                      onChange={handleChange}
                      placeholder={t.deliveryTimePlaceholder}
                      className={errors.deliveryTime ? styles.inputError : ''}
                      min="0"
                    />
                    {errors.deliveryTime && <span className={styles.errorText}>{errors.deliveryTime}</span>}
                  </div>
                  {/* Is Domestic */} 
                  <div className={styles.formGroup}>
                    <label htmlFor="edit-isDomestic" className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        id="edit-isDomestic"
                        name="isDomestic"
                        checked={formData.isDomestic === 1}
                        onChange={handleChange}
                      />
                      <span className={styles.customCheckbox}></span>
                      {t.isDomestic}
                    </label>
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
                    <label htmlFor="edit-exportNumber">{t.exportNumber} *</label>
                    <input
                      type="text"
                      id="edit-exportNumber"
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
                    <label htmlFor="edit-taxNumber">{t.taxNumber} *</label>
                    <input
                      type="text"
                      id="edit-taxNumber"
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
                    <label htmlFor="edit-eoriNumber">{t.eoriNumber} *</label>
                    <input
                      type="text"
                      id="edit-eoriNumber"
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
                  {/* Libal Number */}
                  <div className={styles.formGroup}>
                    <label htmlFor="edit-libalNumber">{t.libalNumber}</label>
                    <input
                      type="text"
                      id="edit-libalNumber"
                      name="libalNumber"
                      value={formData.libalNumber || ''}
                      onChange={handleChange}
                      placeholder={t.libalNumberPlaceholder}
                      className={errors.libalNumber ? styles.inputError : ''}
                    />
                    {errors.libalNumber && <span className={styles.errorText}>{errors.libalNumber}</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className={styles.modalFooter}>
              <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isSubmitting}>
                {t.cancel}
              </button>
              <button type="submit" className={styles.saveButton} disabled={isSubmitting || !hasFormChanged()}>
                {isSubmitting ? <div className={styles.spinner}></div> : <FiSave />}
                {t.save}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditSupplierModal; 