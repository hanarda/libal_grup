import React, { useState, useEffect } from 'react';
import styles from './SupplierTransportersModal.module.css';
import { FiX, FiPlus, FiTruck, FiArrowUp, FiArrowDown, FiTrash } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "{supplierName}'s Transporters",
    addTransport: "Add New Transport",
    noTransports: "No transport methods found for this supplier.",
    transportTypeLabel: "Transport Type",
    preferenceLabel: "Preference",
    deleteTransport: "Delete Transport",
    loadingTransports: "Loading transport methods...",
    errorLoading: "Error loading transport methods",
    transportDeleted: "Transport method successfully deleted",
    confirmDelete: "Are you sure you want to delete this transport method?",
    yes: "Yes",
    no: "No",
    cancel: "Cancel",
    save: "Save",
    requiredField: "This field is required",
    successAdd: "Transport method added successfully",
    successEdit: "Transport method updated successfully",
    formTitle: "Add New Transport Method",
    formDescription: "Select a transport method to add to this supplier.",
    moveUp: "Move Up",
    moveDown: "Move Down",
    active: "Active",
    inactive: "Inactive"
  },
  tr: {
    modalTitle: "{supplierName} Nakliyeciler",
    addTransport: "Yeni Nakliye Ekle",
    noTransports: "Bu tedarikçi için nakliye yöntemi bulunamadı.",
    transportTypeLabel: "Nakliye Tipi",
    preferenceLabel: "Tercih Sırası",
    deleteTransport: "Nakliye Yöntemini Sil",
    loadingTransports: "Nakliye yöntemleri yükleniyor...",
    errorLoading: "Nakliye yöntemleri yüklenirken hata oluştu",
    transportDeleted: "Nakliye yöntemi başarıyla silindi",
    confirmDelete: "Bu nakliye yöntemini silmek istediğinizden emin misiniz?",
    yes: "Evet",
    no: "Hayır",
    cancel: "İptal",
    save: "Kaydet",
    requiredField: "Bu alan zorunludur",
    successAdd: "Nakliye yöntemi başarıyla eklendi",
    successEdit: "Nakliye yöntemi başarıyla güncellendi",
    formTitle: "Yeni Nakliye Yöntemi Ekle",
    formDescription: "Bu tedarikçiye eklemek için bir nakliye yöntemi seçin.",
    moveUp: "Yukarı Taşı",
    moveDown: "Aşağı Taşı",
    active: "Aktif",
    inactive: "Pasif"
  }
};

// Transport types - normally would come from API
const transportTypes = [
  { id: 1, name: "Kargo", nameEn: "Courier" },
  { id: 2, name: "Özel Kargo", nameEn: "Special Courier" },
  { id: 3, name: "Deniz Yolu", nameEn: "Sea Freight" },
  { id: 4, name: "Hava Yolu", nameEn: "Air Freight" },
  { id: 5, name: "Kara Yolu", nameEn: "Road Transport" }
];

const SupplierTransportersModal = ({ isOpen, onClose, supplier, endpoint = 'suppliers' }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for transports data
  const [transports, setTransports] = useState([]);
  // State for loading and error handling
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // State for form and editing
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);
  // Form data state
  const [selectedTransportType, setSelectedTransportType] = useState('');
  // Form validation errors
  const [formErrors, setFormErrors] = useState({});
  // State to track available transport types (not already assigned)
  const [availableTransportTypes, setAvailableTransportTypes] = useState([]);

  // Fetch transporters when component mounts or supplier changes
  useEffect(() => {
    if (isOpen && supplier && supplier.ID) {
      fetchTransporters();
      fetchTransporterOptions();
    } else {
      setTransports([]);
    }
  }, [isOpen, supplier]);

  // Update available transport types whenever transports change
  useEffect(() => {
    // Filter out transport types that are already assigned
    const assignedTransportIds = transports.map(t => t.transportsID);
    const availableTypes = transportTypes.filter(type => 
      !assignedTransportIds.includes(type.id)
    );
    setAvailableTransportTypes(availableTypes);
    
    // Reset selected transport if it's no longer available
    if (selectedTransportType && !availableTypes.some(t => t.id === parseInt(selectedTransportType))) {
      setSelectedTransportType('');
    }
  }, [transports, selectedTransportType]);

  // Fetch transporters data for this supplier
  const fetchTransporters = async () => {
    if (!supplier || !supplier.ID) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Fetching transporters for ${endpoint} ID:`, supplier.ID);
      const url = `http://localhost:5000/api/${endpoint}/${supplier.ID}/transports`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch transporters: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Received transporters:', data);
      
      // Map transports data and add transport names if not already included
      const mappedData = data.map(transport => {
        // If transportName already exists in the data, use it
        if (transport.transportName) {
          return transport;
        }
        
        // Otherwise, look up the name from the transportTypes array
        const transportType = transportTypes.find(type => type.id === transport.transportsID);
        const transportName = transportType 
          ? (language === 'en' ? transportType.nameEn : transportType.name)
          : `Transport ${transport.transportsID}`;
          
        return {
          ...transport,
          transportName
        };
      });
      
      setTransports(mappedData);
    } catch (err) {
      console.error('Error fetching transporters:', err);
      setError(err.message || 'Failed to load transporters');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch transporter options
  const fetchTransporterOptions = async () => {
    // No need to make an API call as we already have the transport types defined locally
    // This function exists for future extensibility if transport types need to be fetched from API
    
    // Filter out transport types that are already assigned to this supplier
    const assignedTransportIds = transports.map(t => t.transportsID);
    const availableTypes = transportTypes.filter(type => 
      !assignedTransportIds.includes(type.id)
    );
    
    setAvailableTransportTypes(availableTypes);
    
    // If there's a selected transport type that's no longer available, reset it
    if (selectedTransportType && !availableTypes.some(t => t.id === parseInt(selectedTransportType))) {
      setSelectedTransportType('');
    }
  };

  // Handle form input changes
  const handleTransportTypeChange = (e) => {
    setSelectedTransportType(e.target.value);
    
    // Clear validation error when user selects a value
    if (formErrors.transportType) {
      setFormErrors(prev => ({ ...prev, transportType: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!selectedTransportType) {
      newErrors.transportType = t.requiredField;
    }
    
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    await createTransport();
  };

  // Function to create new transport
  const createTransport = async () => {
    try {
      const apiData = {
        transportsID: parseInt(selectedTransportType),
        // Preference will be auto-assigned on the server
        Active: "1"
      };
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/transports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }
      
      // On success, refresh transports list and close form
      alert(t.successAdd);
      fetchTransporters();
      resetForm();
      setIsAddFormVisible(false);
    } catch (error) {
      console.error('Error adding transport:', error);
      alert(error.message);
    }
  };

  // Function to update transport preferences
  const updateTransportPreference = async (transportId, newPreferenceID) => {
    try {
      const apiData = {
        preferenceID: newPreferenceID
      };
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/transports/${transportId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }
      
      // Refresh transports list to show updated order
      fetchTransporters();
    } catch (error) {
      console.error('Error updating transport preference:', error);
      alert(error.message);
    }
  };

  // Function to delete transport
  const handleDeleteTransport = async (transportId, event) => {
    event.stopPropagation(); // Prevent event bubbling
    
    if (window.confirm(t.confirmDelete)) {
      try {
        const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/transports/${transportId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        // Show success message
        alert(t.transportDeleted);
        
        // Refresh the transports list
        fetchTransporters();
      } catch (error) {
        console.error('Error deleting transport:', error);
        alert(error.message);
      }
    }
  };

  // Function to move transport up in preference order
  const handleMoveUp = (transport, index) => {
    if (index === 0) return; // Already at the top
    
    const previousTransport = transports[index - 1];
    
    // Swap preference IDs
    updateTransportPreference(transport.ID, previousTransport.preferenceID);
    updateTransportPreference(previousTransport.ID, transport.preferenceID);
  };

  // Function to move transport down in preference order
  const handleMoveDown = (transport, index) => {
    if (index === transports.length - 1) return; // Already at the bottom
    
    const nextTransport = transports[index + 1];
    
    // Swap preference IDs
    updateTransportPreference(transport.ID, nextTransport.preferenceID);
    updateTransportPreference(nextTransport.ID, transport.preferenceID);
  };

  // Reset form data and errors
  const resetForm = () => {
    setSelectedTransportType('');
    setFormErrors({});
  };

  // Cancel form editing/adding
  const handleCancelForm = () => {
    resetForm();
    setIsAddFormVisible(false);
  };

  // If modal is not open or no supplier is selected, don't render anything
  if (!isOpen || !supplier) return null;

  const supplierName = supplier.customerTitle || "Supplier";
  const modalTitle = t.modalTitle.replace("{supplierName}", supplierName);

  // Render the form for adding transport
  const renderForm = () => {
    return (
      <div className={styles.formContainer}>
        <h3>{t.formTitle}</h3>
        <p className={styles.formDescription}>{t.formDescription}</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="transportType">
              {t.transportTypeLabel} <span className={styles.requiredIndicator}>*</span>
            </label>
            <select
              id="transportType"
              name="transportType"
              value={selectedTransportType}
              onChange={handleTransportTypeChange}
              className={formErrors.transportType ? styles.inputError : ''}
            >
              <option value="">-- {t.transportTypeLabel} --</option>
              {availableTransportTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {language === 'en' ? type.nameEn : type.name}
                </option>
              ))}
            </select>
            {formErrors.transportType && (
              <p className={styles.errorText}>{formErrors.transportType}</p>
            )}
          </div>
          
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancelForm}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={availableTransportTypes.length === 0}
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Render the list of transports
  const renderTransportsList = () => {
    if (isLoading) {
      return (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>{t.loadingTransports}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className={styles.errorState}>
          <p>{t.errorLoading}: {error}</p>
        </div>
      );
    }

    if (transports.length > 0) {
      return (
        <div className={styles.transportsList}>
          {transports.map((transport, index) => (
            <div key={transport.ID} className={styles.transportItem}>
              <div className={styles.transportInfo}>
                <div className={styles.transportIcon}>
                  <FiTruck size={20} />
                </div>
                <div className={styles.transportDetails}>
                  <span className={styles.transportName}>{transport.transportName}</span>
                  <span className={styles.transportPreference}>
                    {t.preferenceLabel}: {transport.preferenceID}
                  </span>
                </div>
                <div className={styles.transportStatus}>
                  <span className={transport.Active === "1" ? styles.activeStatus : styles.inactiveStatus}>
                    {transport.Active === "1" ? t.active : t.inactive}
                  </span>
                </div>
              </div>
              <div className={styles.transportActions}>
                <button
                  className={styles.moveButton}
                  onClick={() => handleMoveUp(transport, index)}
                  disabled={index === 0}
                  title={t.moveUp}
                >
                  <FiArrowUp size={16} />
                </button>
                <button
                  className={styles.moveButton}
                  onClick={() => handleMoveDown(transport, index)}
                  disabled={index === transports.length - 1}
                  title={t.moveDown}
                >
                  <FiArrowDown size={16} />
                </button>
                <button
                  className={styles.deleteButton}
                  onClick={(e) => handleDeleteTransport(transport.ID, e)}
                  title={t.deleteTransport}
                >
                  <FiTrash size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    } else {
      return (
        <div className={styles.noTransports}>
          <FiTruck size={40} color="#94a3b8" />
          <p>{t.noTransports}</p>
        </div>
      );
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <div className={styles.headerActions}>
            {!isAddFormVisible && (
              <button
                className={styles.addButton}
                onClick={() => setIsAddFormVisible(true)}
                disabled={availableTransportTypes.length === 0}
              >
                <FiPlus size={18} /> {t.addTransport}
              </button>
            )}
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {isAddFormVisible ? renderForm() : null}
          {!isAddFormVisible ? renderTransportsList() : null}
        </div>
      </div>
    </div>
  );
};

export default SupplierTransportersModal; 