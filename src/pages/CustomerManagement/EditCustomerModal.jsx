import React, { useState, useEffect } from 'react';
import styles from './EditCustomerModal.module.css';
import { FiX, FiSave, FiChevronDown, FiAlertCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// ID-to-Key Mappings (Adjust IDs based on your DB lookup tables)
const paymentMethodMap = { 1: "Kredi Kartı", 2: "Havale", 3: "Peşin", 4: "Vadeli" };
const deliveryMethodMap = { 1: "Kargo", 2: "Özel Kargo", 3: "Deniz Yolu", 4: "Hava Yolu", 5: "Kara Yolu" };
const currencyTypeMap = { 1: "TRY", 2: "USD", 3: "EUR", 4: "GBP" };
const shippingDayMap = { 1: "Pazartesi", 2: "Salı", 3: "Çarşamba", 4: "Perşembe", 5: "Cuma" };
const statusMap = { 1: "Aktif", 0: "Pasif", 2: "Beklemede" }; // Based on statusOptionsNum keys

// Translations object
const translations = {
  en: {
    modalTitle: "Edit Customer",
    save: "Save Changes",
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
    isDomesticOptions: {
      1: "Yes",
      0: "No"
    },
    // Validation messages
    required: "This field is required",
    invalidFormat: "Invalid format",
    invalidTaxNumberFormat: "Invalid format. Tax number must contain only digits.",
    invalidEoriNumberFormat: "Invalid format. EORI must start with 2 letters followed by digits (e.g., DE123456).",
    changesSuccessful: "Changes saved successfully",
    saveError: "Failed to save changes. Please try again.",
    yes: "Yes",
    no: "No",
    // Loading state
    loadingOptions: "Loading options..."
  },
  tr: {
    modalTitle: "Müşteri Düzenle",
    save: "Değişiklikleri Kaydet",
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
    invalidFormat: "Geçersiz format",
    invalidTaxNumberFormat: "Geçersiz format. Vergi numarası sadece rakamlardan oluşmalıdır.",
    invalidEoriNumberFormat: "Geçersiz format. EORI 2 harfle başlayıp rakamlarla devam etmelidir (örn. DE123456).",
    changesSuccessful: "Değişiklikler başarıyla kaydedildi",
    saveError: "Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.",
    yes: "Evet",
    no: "Hayır",
    // Loading state
    loadingOptions: "Seçenekler yükleniyor..."
  }
};

const EditCustomerModal = ({ isOpen, onClose, customer, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Add state for option definitions
  const [definitions, setDefinitions] = useState({});
  const [loadingDefinitions, setLoadingDefinitions] = useState(false);
  const [definitionsError, setDefinitionsError] = useState(null);
  
  // Helper function to translate option values
  const translateOptionValue = (value, valueEn) => {
    // If language is English and valueEn exists, use it directly
    if (language === 'en' && valueEn) {
      return valueEn;
    }
    // Otherwise fall back to the translations dictionary or the original value
    return t.optionValues[value] || value;
  };

  // Form state - Use integers or null for DB int fields
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    paymentMethod: null, // Use null as default for optional int fields
    deliveryMethod: null,
    currencyType: null,
    exportNumber: '',
    taxNumber: '',
    eoriNumber: '',
    libalNumber: '',
    deliveryTime: null, // Keep as string (nvarchar)
    shippingDay: null,
    taxOffice: '',
    isDomestic: 0, // Default to 0 (No)
    status: 1, // Default to 1 (Active)
    customerType: 1, // Default to 1 (Customer)
    supplierType: null // Default to null
  });
  
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null); // State for submission errors
  const [isSubmitting, setIsSubmitting] = useState(false); // State for submission status

  // Fetch definitions from the API when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchDefinitions();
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
  
  // Set form data when customer changes
  useEffect(() => {
    if (customer) {
      // Ensure incoming integer fields are treated as numbers, default to null if invalid/missing
      const parseToIntOrNull = (value) => {
        const num = parseInt(value, 10);
        return isNaN(num) ? null : num;
      };

      const parseDeliveryTimeToInt = (value) => {
        // Allow null, handle special cases like "", undefined
        if (value === null || value === undefined || value === "") return null;
        // Otherwise parse as integer or return null for invalid values
        const num = parseInt(value, 10);
        return isNaN(num) ? null : num;
      };

      setFormData({
        id: customer.id,
        title: customer.title || '',
        paymentMethod: parseToIntOrNull(customer.paymentMethod),
        deliveryMethod: parseToIntOrNull(customer.deliveryMethod),
        currencyType: parseToIntOrNull(customer.currencyType),
        exportNumber: customer.exportNumber || '',
        taxNumber: customer.taxNumber || '',
        eoriNumber: customer.eoriNumber || '',
        libalNumber: customer.libalNumber || '',
        deliveryTime: parseDeliveryTimeToInt(customer.deliveryTime),
        shippingDay: parseToIntOrNull(customer.shippingDay),
        taxOffice: customer.taxOffice || '',
        isDomestic: parseToIntOrNull(customer.isDomestic) || 0,
        status: parseToIntOrNull(customer.status) || 1,
        customerType: parseToIntOrNull(customer.customerType) || 1,
        supplierType: parseToIntOrNull(customer.supplierType)
      });
      setErrors({});
    } else {
       // Reset form if needed
       setFormData({
         id: '', title: '', paymentMethod: null, deliveryMethod: null, currencyType: null,
         exportNumber: '', taxNumber: '', eoriNumber: '', libalNumber: '',
         deliveryTime: null, shippingDay: null, taxOffice: '', isDomestic: 0,
         status: 1, customerType: 1, supplierType: null
       });
    }
  }, [customer]);
  
  // Generic input change handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    let processedValue;
    // Handle integer select fields
    if (['paymentMethod', 'deliveryMethod', 'currencyType', 'shippingDay', 'status'].includes(name)) {
      processedValue = value === '' ? null : parseInt(value, 10); // Store int or null
    }
    // Handle deliveryTime number input
    else if (name === 'deliveryTime') {
        processedValue = value === '' ? null : parseInt(value, 10);
        // If parsing results in NaN (e.g., non-numeric input), treat as null
        if (isNaN(processedValue)) {
            processedValue = null;
        }
    }
    // Handle checkbox for isDomestic (store 0 or 1)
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
    // Handle other fields (text, etc.) - Trim string values
    else {
      processedValue = typeof value === 'string' ? value.trim() : value;
    }

    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));

    // Clear validation error for the field when changed
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  // Validate form - Now returns the errors object
  const validateForm = () => {
    const newErrors = {};
    if (!formData.title) newErrors.title = t.required;
    // Check for null or '' for required integer/select fields
    if (formData.paymentMethod === null || formData.paymentMethod === '') newErrors.paymentMethod = t.required;
    if (formData.deliveryMethod === null || formData.deliveryMethod === '') newErrors.deliveryMethod = t.required;
    if (formData.currencyType === null || formData.currencyType === '') newErrors.currencyType = t.required;
    if (formData.status === null || formData.status === '') newErrors.status = t.required;
    if (!formData.deliveryTime) newErrors.deliveryTime = t.required;
    if (formData.shippingDay === null || formData.shippingDay === '') newErrors.shippingDay = t.required;

    // Check required text fields
    if (!formData.exportNumber) newErrors.exportNumber = t.required;
    if (!formData.taxOffice) newErrors.taxOffice = t.required;

    // Add check for required EORI number
    if (!formData.eoriNumber) {
      newErrors.eoriNumber = t.required;
    }
    // Check EORI format - only if a value exists and it wasn't already marked as required
    else if (!/^[A-Z]{2}\d+$/.test(formData.eoriNumber)) {
      newErrors.eoriNumber = t.invalidEoriNumberFormat;
    }

    // Add check for required Tax number
    if (!formData.taxNumber) {
        newErrors.taxNumber = t.required;
    }
    // Check tax number format (only if not blank and wasn't marked as required)
    else if (!/^[0-9]+$/.test(formData.taxNumber)) {
      newErrors.taxNumber = t.invalidTaxNumberFormat;
    }

    // Add validation for deliveryTime being a positive integer
    if (formData.deliveryTime === null) {
        newErrors.deliveryTime = t.required;
    } else if (!Number.isInteger(formData.deliveryTime) || formData.deliveryTime < 0) {
        newErrors.deliveryTime = t.invalidFormat; // Or a more specific message
    }

    return newErrors; // Return the errors object directly
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null); // Clear previous submission errors

    const validationErrors = validateForm(); // Get errors directly

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors); // Update state with errors found
      console.log("Form validation failed", validationErrors);
      return; // Stop submission
    }

    // If validation passes, clear any previous display errors
    setErrors({});

    setIsSubmitting(true); // Indicate submission start

    // Prepare data for API - ensure types match backend expectation (already handled by state/handleChange)
    const dataToSave = {
      id: formData.id,
      customerTitle: formData.title,
      paymentMethod: formData.paymentMethod,
      workingWay: formData.deliveryMethod,
      currencyType: formData.currencyType,
      exportCustomerID: formData.exportNumber,
      taxNumber: formData.taxNumber,
      eoriNumber: formData.eoriNumber,
      libalCustomerID: formData.libalNumber,
      deliveryTime: formData.deliveryTime,
      shippingDay: formData.shippingDay,
      taxAdministration: formData.taxOffice,
      isDomestic: formData.isDomestic === 1 ? 1 : 0,
      Active: formData.status,
      customerType: formData.customerType || 1,
      supplierType: formData.supplierType
    };

    const apiUrl = `http://localhost:5000/api/customers/${formData.id}`;
    console.log('Attempting to PUT to URL:', apiUrl);
    console.log('Data being sent:', dataToSave); // Log the data being sent

    try {
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSave),
      });

      if (!response.ok) {
        // Attempt to parse error response, otherwise use generic message
        let errorDetails = `HTTP error! Status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorDetails = errorData.message || errorData.error || errorDetails;
        } catch (parseError) {
            console.error("Could not parse error response as JSON", parseError);
            // Optionally try to read as text: const textError = await response.text(); console.log(textError);
        }
        throw new Error(errorDetails);
      }

      // If successful:
      onSave(); // Call the prop to trigger data refresh in the parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close the modal after success message
      }, 1500);

    } catch (error) {
      console.error('Error updating customer:', error);
      // Display the error message from the caught error
      setSubmitError(error.message || t.saveError);
    } finally {
      setIsSubmitting(false); // Indicate submission end
    }
  };

  if (!isOpen) return null;

  // Create options for dropdowns from fetched definitions
  // Default to empty arrays if data is not loaded yet
  const paymentMethodOptions = definitions.paymentMethod?.options?.filter(opt => opt.active).map(opt => ({
    id: opt.id,
    value: opt.value,
    valueEn: opt.valueEn
  })) || [];
  
  const deliveryMethodOptions = definitions.deliveryMethod?.options?.filter(opt => opt.active).map(opt => ({
    id: opt.id,
    value: opt.value,
    valueEn: opt.valueEn
  })) || [];
  
  const currencyTypeOptions = definitions.currencyType?.options?.filter(opt => opt.active).map(opt => ({
    id: opt.id,
    value: opt.value,
    valueEn: opt.valueEn
  })) || [];
  
  const shippingDayOptions = definitions.shippingDay?.options?.filter(opt => opt.active).map(opt => ({
    id: opt.id,
    value: opt.value,
    valueEn: opt.valueEn
  })) || [];
  
  const statusOptions = definitions.status?.options?.filter(opt => opt.active).map(opt => ({
    id: opt.id,
    value: opt.value,
    valueEn: opt.valueEn
  })) || [];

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
            {t.changesSuccessful}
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
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.generalInfo}</h3>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="title">{t.title} *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title || ''}
                    onChange={handleChange}
                    placeholder={t.titlePlaceholder}
                    className={errors.title ? styles.inputError : ''}
                  />
                  {errors.title && <span className={styles.errorText}>{errors.title}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="status">{t.status} *</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="status"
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
                          {translateOptionValue(opt.value, opt.valueEn)}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.status && <span className={styles.errorText}>{errors.status}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="currencyType">{t.currencyType} *</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="currencyType"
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
                          {translateOptionValue(opt.value, opt.valueEn)}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.currencyType && <span className={styles.errorText}>{errors.currencyType}</span>}
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="paymentMethod">{t.paymentMethod} *</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="paymentMethod"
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
                          {translateOptionValue(opt.value, opt.valueEn)}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.paymentMethod && <span className={styles.errorText}>{errors.paymentMethod}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="deliveryMethod">{t.deliveryMethod} *</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="deliveryMethod"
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
                          {translateOptionValue(opt.value, opt.valueEn)}
                        </option>
                      ))}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                  {errors.deliveryMethod && <span className={styles.errorText}>{errors.deliveryMethod}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="deliveryTime">{t.deliveryTime} *</label>
                  <input
                    type="number"
                    id="deliveryTime"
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

            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.contactInfo}</h3> 
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="exportNumber">{t.exportNumber} *</label>
                  <input
                    type="text"
                    id="exportNumber"
                    name="exportNumber"
                    value={formData.exportNumber || ''}
                    onChange={handleChange}
                    placeholder={t.exportNumberPlaceholder}
                    className={errors.exportNumber ? styles.inputError : ''}
                  />
                   {errors.exportNumber && <span className={styles.errorText}>{errors.exportNumber}</span>}
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="taxNumber">{t.taxNumber} *</label>
                  <input
                    type="text"
                    id="taxNumber"
                    name="taxNumber"
                    value={formData.taxNumber || ''}
                    onChange={handleChange}
                    placeholder={t.taxNumberPlaceholder}
                    className={errors.taxNumber ? styles.inputError : ''}
                  />
                  {errors.taxNumber && <span className={styles.errorText}>{errors.taxNumber}</span>}
                </div>
                 <div className={styles.formGroup}>
                  <label htmlFor="eoriNumber">{t.eoriNumber} *</label>
                  <input
                    type="text"
                    id="eoriNumber"
                    name="eoriNumber"
                    value={formData.eoriNumber || ''}
                    onChange={handleChange}
                    placeholder={t.eoriNumberPlaceholder}
                    className={errors.eoriNumber ? styles.inputError : ''}
                  />
                   {errors.eoriNumber && <span className={styles.errorText}>{errors.eoriNumber}</span>} 
                </div>
              </div>

              <div className={styles.formRow}>
                 <div className={styles.formGroup}>
                   <label htmlFor="libalNumber">{t.libalNumber} </label>
                   <input
                     type="text"
                     id="libalNumber"
                     name="libalNumber"
                     value={formData.libalNumber || ''}
                     placeholder={t.libalNumberPlaceholder}
                     readOnly
                     className={styles.readOnlyInput}
                   />
                 </div>
                  <div className={styles.formGroup}>
                   <label htmlFor="taxOffice">{t.taxOffice} *</label>
                   <input
                     type="text"
                     id="taxOffice"
                     name="taxOffice"
                     value={formData.taxOffice || ''}
                     onChange={handleChange}
                     placeholder={t.taxOfficePlaceholder}
                     className={errors.taxOffice ? styles.inputError : ''}
                   />
                    {errors.taxOffice && <span className={styles.errorText}>{errors.taxOffice}</span>}
                 </div>
                 <div className={styles.formGroup}>
                   <label htmlFor="shippingDay">{t.shippingDay} *</label>
                   <div className={styles.selectWrapper}>
                     <select
                       id="shippingDay"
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
                           {translateOptionValue(opt.value, opt.valueEn)}
                         </option>
                       ))}
                     </select>
                     <FiChevronDown className={styles.selectIcon} />
                   </div>
                   {errors.shippingDay && <span className={styles.errorText}>{errors.shippingDay}</span>}
                 </div>
              </div>
              
               <div className={styles.formRow}>
                 <div className={styles.formGroup}>
                   <label htmlFor="isDomestic" className={styles.checkboxLabel}>
                     <input
                       type="checkbox"
                       id="isDomestic"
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

export default EditCustomerModal; 