import React, { useState, useEffect } from 'react';
import styles from './ConstantDefinitionsPage.module.css';
import { FiPlus, FiEdit2, FiToggleLeft } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext'; // Assuming LanguageContext is in src/context

// Initial definitions (Values are kept in the base language, Turkish in this case)
const initialDefinitions = {
  paymentMethod: {
    // title: 'Payment Methods', // Title removed, will come from translations
    translationKey: 'paymentMethods', // Key for translation lookup
    options: [
      { id: 1, value: "Kredi Kartı" },
      { id: 2, value: "Havale" },
      { id: 3, value: "Peşin" },
      { id: 4, value: "Vadeli" },
    ],
  },
  deliveryMethod: {
    // title: 'Delivery Methods',
    translationKey: 'deliveryMethods',
    options: [
      { id: 1, value: "Kargo" },
      { id: 2, value: "Özel Kargo" },
      { id: 3, value: "Deniz Yolu" },
      { id: 4, value: "Hava Yolu" },
      { id: 5, value: "Kara Yolu" },
    ],
  },
  currencyType: {
    // title: 'Currency Types',
    translationKey: 'currencyTypes',
    options: [
      { id: 1, value: "TRY" },
      { id: 2, value: "USD" },
      { id: 3, value: "EUR" },
      { id: 4, value: "GBP" },
    ],
  },
  shippingDay: {
    // title: 'Shipping Days',
    translationKey: 'shippingDays',
    options: [
      { id: 1, value: "Pazartesi" },
      { id: 2, value: "Salı" },
      { id: 3, value: "Çarşamba" },
      { id: 4, value: "Perşembe" },
      { id: 5, value: "Cuma" },
    ],
  },
  status: {
    // title: 'Customer Statuses',
    translationKey: 'statuses',
    options: [
      { id: 1, value: "Aktif" }, // Note: ID 1 is Aktif
      { id: 0, value: "Pasif" }, // Note: ID 0 is Pasif
      { id: 2, value: "Beklemede" },
    ],
  },
  // Note: isDomestic (Yes/No) might be handled differently as it's often a boolean toggle,
  // but we can include it if needed for management.
  // isDomestic: {
  //   title: 'Domestic Options',
  //   options: [
  //     { id: 1, value: "Evet" },
  //     { id: 0, value: "Hayır" },
  //   ]
  // }
};

// Translations object
const translations = {
  en: {
    pageTitle: "Constant Definitions",
    pageDescription: "Manage the options for various dropdowns and selections.",
    addIdPlaceholder: "New ID (e.g., 6)",
    addValuePlaceholder: "New Value (e.g., New Option)",
    addValueEnPlaceholder: "English Value (e.g., New Option)",
    editButtonTitle: "Edit",
    toggleStatusTitle: "Toggle Status",
    saveButton: "Save",
    cancelButton: "Cancel",
    turkishValue: "Turkish Value",
    englishValue: "English Value",
    addButton: "Add",
    // Definition Titles (Match translationKey in initialDefinitions)
    paymentMethod: 'Payment Methods',
    deliveryMethod: 'Delivery Methods',
    currencyType: 'Currency Types',
    shippingDay: 'Shipping Days',
    status: 'Customer Statuses',
    adminStatus: 'Admin Status Types',
    // Option Value Translations (Keys are the base Turkish values from initialDefinitions)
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
      // Admin Statuses
      "Süper Admin": "Super Admin",
      "Normal Kullanıcı": "Normal User",
    }
  },
  tr: {
    pageTitle: "Sabit Tanımlar",
    pageDescription: "Uygulama genelinde kullanılan çeşitli seçim alanları için seçenekleri yönetin.",
    addIdPlaceholder: "Yeni ID (örn. 6)",
    addValuePlaceholder: "Yeni Değer (örn. Yeni Seçenek)",
    addValueEnPlaceholder: "İngilizce Değer (örn. Yeni Seçenek)",
    editButtonTitle: "Düzenle",
    toggleStatusTitle: "Durumu Değiştir",
    saveButton: "Kaydet",
    cancelButton: "İptal",
    turkishValue: "Türkçe Değer",
    englishValue: "İngilizce Değer",
    addButton: "Ekle",
    // Definition Titles
    paymentMethod: 'Ödeme Şekilleri',
    deliveryMethod: 'Teslimat Şekilleri',
    currencyType: 'Döviz Tipleri',
    shippingDay: 'Nakliye Günleri',
    status: 'Müşteri Durumları',
    adminStatus: 'Yönetici Durumları',
    // Option Value Translations (Turkish to Turkish - identity mapping)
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
       "Süper Admin": "Süper Admin",
       "Normal Kullanıcı": "Normal Kullanıcı",
    }
  }
};


const ConstantDefinitionsPage = () => {
  const { language } = useLanguage(); // Get current language
  const t = translations[language]; // Get translations for the current language

  // State to hold the fetched data from the API
  const [definitions, setDefinitions] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State to hold the input values for the "New Value" fields for each definition card
  const [newValues, setNewValues] = useState({});
  const [newValuesEn, setNewValuesEn] = useState({});
  
  // State for editing
  const [editingItem, setEditingItem] = useState(null);
  const [editValues, setEditValues] = useState({ value: '', valueEn: '' });

  // Fetch data from the API
  const fetchConstantDefinitions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('http://localhost:5000/api/customers/definitions');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      setDefinitions(data || {});
    } catch (err) {
      console.error('Error fetching definitions:', err);
      setError('Failed to load definitions. Please try again later.');
      setDefinitions({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConstantDefinitions();
  }, []);

  // Helper function to translate option values
  const translateOptionValue = (value) => {
    return t.optionValues[value] || value; // Return translated value or original if not found
  };

  // Calculate the next available ID for a given definition key
  const getNextId = (definitionKey) => {
    const options = definitions[definitionKey]?.options || [];
    if (options.length === 0) {
      return 1; // Start from 1 if no options exist
    }
    const maxId = Math.max(...options.map(opt => opt.id));
    // Handle cases where maxId might be non-numeric or negative if data is inconsistent
    return (Number.isInteger(maxId) && maxId >= 0) ? maxId + 1 : 1;
  };

  // Handle change for the "New Value" input (Turkish)
  const handleNewValueChange = (definitionKey, value) => {
    setNewValues(prev => ({
      ...prev,
      [definitionKey]: value
    }));
  };

  // Handle change for the "New Value" input (English)
  const handleNewValueEnChange = (definitionKey, value) => {
    setNewValuesEn(prev => ({
      ...prev,
      [definitionKey]: value
    }));
  };

  // Start editing an item
  const handleStartEdit = (option) => {
    setEditingItem(option);
    setEditValues({ 
      value: option.value,
      valueEn: option.valueEn || ''
    });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditValues({ value: '', valueEn: '' });
  };

  // Handle edit form changes
  const handleEditInputChange = (field, value) => {
    setEditValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Add a new definition option
  const handleAdd = async (definitionKey) => {
    const nextId = getNextId(definitionKey);
    const newValue = newValues[definitionKey] || ''; // Get Turkish value from state
    const newValueEn = newValuesEn[definitionKey] || ''; // Get English value from state
    
    if (!newValue.trim()) {
      alert('Please enter a Turkish value');
      return;
    }
    
    if (!newValueEn.trim()) {
      alert('Please enter an English value');
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/customers/definitions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          definitionType: definitionKey,
          optionId: nextId,
          optionValue: newValue,
          optionValueEn: newValueEn
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }
      
      // Success - refresh the data
      fetchConstantDefinitions();
      
      // Reset the input fields
      setNewValues(prev => ({ ...prev, [definitionKey]: '' }));
      setNewValuesEn(prev => ({ ...prev, [definitionKey]: '' }));
      
    } catch (err) {
      console.error('Error adding definition:', err);
      alert(`Failed to add definition: ${err.message}`);
    }
  };

  // Edit an existing definition option
  const handleEdit = async (definitionKey, option) => {
    if (!editingItem || editingItem.dbId !== option.dbId) {
      // Start editing mode
      handleStartEdit(option);
      return;
    }
    
    // We're already editing, so save the changes
    if (!editValues.value.trim()) {
      alert('Turkish value cannot be empty');
      return;
    }
    
    if (!editValues.valueEn.trim()) {
      alert('English value cannot be empty');
      return;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/customers/definitions/${option.dbId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          optionValue: editValues.value,
          optionValueEn: editValues.valueEn
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }
      
      // Success - refresh the data
      fetchConstantDefinitions();
      
      // Exit editing mode
      setEditingItem(null);
      setEditValues({ value: '', valueEn: '' });
      
    } catch (err) {
      console.error('Error editing definition:', err);
      alert(`Failed to edit definition: ${err.message}`);
    }
  };

  // Toggle active status of a definition option
  const handleToggleStatus = async (definitionKey, option) => {
    try {
      const response = await fetch(`http://localhost:5000/api/customers/definitions/status/${option.dbId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }
      
      // Success - refresh the data
      fetchConstantDefinitions();
      
    } catch (err) {
      console.error('Error toggling definition status:', err);
      alert(`Failed to toggle status: ${err.message}`);
    }
  };

  return (
    <div className={styles.constantDefinitionsPage}>
      <h1>{t.pageTitle}</h1>
      <p>{t.pageDescription}</p>

      {loading && <div className={styles.loadingState}>Loading definitions...</div>}
      {error && <p className={styles.errorMessage}>{error}</p>}
      
      {!loading && !error && Object.keys(definitions).length > 0 ? (
        <div className={styles.definitionsGrid}>
          {Object.entries(definitions).map(([key, definition]) => {
            const nextId = getNextId(key);
            return (
              <div key={key} className={styles.definitionCard}>
                <h2 className={styles.cardTitle}>
                  {t[key] || definition.translationKey}
                </h2>
                <ul className={styles.optionsList}>
                  {definition.options && definition.options.length > 0 ? (
                    definition.options.map(option => (
                      <li key={option.dbId} className={`${styles.optionItem} ${option.active ? '' : styles.inactiveOption}`}>
                        <span className={styles.optionId}>ID: {option.id}</span>
                        
                        {editingItem && editingItem.dbId === option.dbId ? (
                          <div className={styles.editForm}>
                            <div className={styles.editField}>
                              <label className={styles.editLabel}>{t.turkishValue}:</label>
                              <input
                                type="text"
                                value={editValues.value}
                                onChange={(e) => handleEditInputChange('value', e.target.value)}
                                className={styles.editInput}
                              />
                            </div>
                            <div className={styles.editField}>
                              <label className={styles.editLabel}>{t.englishValue}:</label>
                              <input
                                type="text"
                                value={editValues.valueEn}
                                onChange={(e) => handleEditInputChange('valueEn', e.target.value)}
                                className={styles.editInput}
                              />
                            </div>
                            <div className={styles.editActions}>
                              <button 
                                className={`${styles.actionButton} ${styles.saveButton}`}
                                onClick={() => handleEdit(key, option)}
                              >
                                {t.saveButton}
                              </button>
                              <button 
                                className={`${styles.actionButton} ${styles.cancelButton}`}
                                onClick={handleCancelEdit}
                              >
                                {t.cancelButton}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className={styles.optionValues}>
                              <span className={styles.optionValue} title={t.turkishValue}>{option.value}</span>
                              <span className={styles.optionValueEn} title={t.englishValue}>{option.valueEn || ''}</span>
                            </div>
                            <div className={styles.optionActions}>
                              <button
                                className={`${styles.actionButton} ${styles.editButton}`}
                                onClick={() => handleEdit(key, option)}
                                title={t.editButtonTitle}
                              >
                                <FiEdit2 />
                              </button>
                              <button
                                className={`${styles.actionButton} ${styles.toggleButton}`}
                                onClick={() => handleToggleStatus(key, option)}
                                title={t.toggleStatusTitle}
                              >
                                <FiToggleLeft />
                              </button>
                            </div>
                          </>
                        )}
                      </li>
                    ))
                  ) : (
                    <li className={styles.noOptions}>No options available</li>
                  )}
                </ul>
                <div className={styles.addSection}>
                  <input
                    type="number"
                    value={nextId}
                    readOnly
                    className={`${styles.addInput} ${styles.readOnlyInput}`}
                    title="Next available ID (auto-generated)"
                  />
                  <div className={styles.addInputsContainer}>
                    <input
                      type="text"
                      placeholder={t.addValuePlaceholder}
                      value={newValues[key] || ''}
                      onChange={(e) => handleNewValueChange(key, e.target.value)}
                      className={styles.addInput}
                    />
                    <input
                      type="text"
                      placeholder={t.addValueEnPlaceholder}
                      value={newValuesEn[key] || ''}
                      onChange={(e) => handleNewValueEnChange(key, e.target.value)}
                      className={styles.addInput}
                    />
                  </div>
                  <button
                    className={styles.addButton}
                    onClick={() => handleAdd(key)}
                  >
                    <FiPlus /> {t.addButton}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : !loading && !error ? (
        <p>No definitions found. Please add some definitions.</p>
      ) : null}
    </div>
  );
};

export default ConstantDefinitionsPage;