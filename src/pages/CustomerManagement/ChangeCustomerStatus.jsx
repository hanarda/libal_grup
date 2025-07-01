import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiAlertTriangle, FiPause, FiAlertCircle } from 'react-icons/fi';
import styles from './ChangeCustomerStatus.module.css';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Change Customer Status",
    active: "Active",
    inactive: "Inactive",
    pending: "Pending",
    activeDescription: "Customer is fully operational and can place orders.",
    inactiveDescription: "Customer account is disabled and cannot place orders.",
    pendingDescription: "Customer account is waiting for approval or review.",
    cancel: "Cancel",
    save: "Save Changes",
    successMessage: "Status changed successfully",
    currentStatus: "Current Status",
    newStatus: "New Status",
    saveError: "Failed to update status. Please try again."
  },
  tr: {
    modalTitle: "Müşteri Durumunu Değiştir",
    active: "Aktif",
    inactive: "Pasif",
    pending: "Beklemede",
    activeDescription: "Müşteri tam olarak işlevseldir ve sipariş verebilir.",
    inactiveDescription: "Müşteri hesabı devre dışı ve sipariş veremez.",
    pendingDescription: "Müşteri hesabı onay veya inceleme bekliyor.",
    cancel: "İptal",
    save: "Değişiklikleri Kaydet",
    successMessage: "Durum başarıyla değiştirildi",
    currentStatus: "Mevcut Durum",
    newStatus: "Yeni Durum",
    saveError: "Durum güncellenemedi. Lütfen tekrar deneyin."
  }
};

// Status option configurations
const statusOptions = [
  {
    id: 'Aktif',
    numericValue: 1,
    enValue: 'Active',
    icon: FiCheck,
    color: '#00c292',
    bgColor: 'rgba(0, 194, 146, 0.15)'
  },
  {
    id: 'Pasif',
    numericValue: 0,
    enValue: 'Inactive',
    icon: FiX,
    color: '#f44336',
    bgColor: 'rgba(244, 67, 54, 0.15)'
  },
  {
    id: 'Beklemede',
    numericValue: 2,
    enValue: 'Pending',
    icon: FiPause,
    color: '#ff9800',
    bgColor: 'rgba(255, 152, 0, 0.15)'
  }
];

// Mappings
const statusNumberToId = {
  1: 'Aktif',
  0: 'Pasif',
  2: 'Beklemede'
};

const statusIdToNumber = {
  'Aktif': 1,
  'Pasif': 0,
  'Beklemede': 2
};

const ChangeCustomerStatus = ({ isOpen, onClose, customer, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // State for selected status (using the string ID like 'Aktif')
  const [selectedStatusId, setSelectedStatusId] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  
  // Set initial status when customer changes
  useEffect(() => {
    if (customer) {
      const initialStatusId = statusNumberToId[customer.activeStatus]; // Convert number to string ID
      setSelectedStatusId(initialStatusId);
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    } else {
      setSelectedStatusId(null); // Reset if no customer
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [customer, isOpen]);

  // Handle status option click (sets the string ID)
  const handleStatusSelect = (statusId) => {
    setSelectedStatusId(statusId);
  };

  // Get display status based on language (input is string ID)
  const getDisplayStatus = (statusId) => {
    const status = statusOptions.find(option => option.id === statusId);
    if (!status) return '?'; // Handle case where status ID might be invalid
    return language === 'en' ? status.enValue : statusId;
  };

  // Get status color (input is string ID)
  const getStatusColor = (statusId) => {
    return statusOptions.find(option => option.id === statusId)?.color || '#64748b';
  };

  // Get status background color (input is string ID)
  const getStatusBgColor = (statusId) => {
    return statusOptions.find(option => option.id === statusId)?.bgColor || 'rgba(100, 116, 139, 0.15)';
  };

  // Get status icon (input is string ID)
  const GetStatusIcon = (statusId) => {
    const option = statusOptions.find(option => option.id === statusId);
    return option ? option.icon : FiAlertTriangle; // Default icon if not found
  };

  // Handle save - Now makes the API call
  const handleSave = async () => {
    if (!selectedStatusId || !customer) return;

    setIsSubmitting(true);
    setSubmitError(null); // Clear previous errors

    const numericStatus = statusIdToNumber[selectedStatusId];

    // Prepare data for the PUT request, mapping fields from the customer object
    // The backend PUT expects the full set of required fields from its validation
    const dataToSave = {
      id: customer.id,
      customerTitle: customer.title, // Map title to customerTitle 
      paymentMethod: customer.paymentMethod,
      workingWay: customer.deliveryMethod, // Map deliveryMethod to workingWay
      currencyType: customer.currencyType,
      exportCustomerID: customer.exportNumber, // Map exportNumber to exportCustomerID
      taxNumber: customer.taxNumber,
      eoriNumber: customer.eoriNumber,
      libalCustomerID: customer.libalNumber, // Map libalNumber to libalCustomerID
      deliveryTime: customer.deliveryTime,
      shippingDay: customer.shippingDay,
      taxAdministration: customer.taxOffice, // Map taxOffice to taxAdministration
      isDomestic: customer.isDomestic,
      Active: numericStatus, // Map status to Active - this is the value being changed
      customerType: customer.customerType || 1,
      supplierType: customer.supplierType
    };

    const apiUrl = `http://localhost:5000/api/customers/${customer.id}`;
    console.log('Attempting to PUT status update to URL:', apiUrl);
    console.log('Data being sent for status update:', dataToSave);

    try {
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSave),
      });

      if (!response.ok) {
        let errorDetails = `HTTP error! Status: ${response.status}`;
        try {
            const errorData = await response.json();
            errorDetails = errorData.message || errorData.error || errorDetails;
        } catch (parseError) {
            console.error("Could not parse error response as JSON", parseError);
        }
        throw new Error(errorDetails);
      }

      // If successful:
      onSave(); // Call the original prop to trigger refresh in parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close the modal after success message
      }, 1500);

    } catch (error) {
      console.error('Error updating customer status:', error);
      setSubmitError(error.message || t.saveError); // Use saveError translation
    } finally {
      setIsSubmitting(false);
    }
  };

  // If modal is not open or no customer, don't render anything
  if (!isOpen || !customer) return null;
  
  // Convert current numeric status to string ID for display
  const currentStatusId = statusNumberToId[customer.activeStatus];
  const CurrentStatusIconComponent = GetStatusIcon(currentStatusId);
  
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <div className={styles.modalContent}>
          {/* Success message */}
          {showSuccess && (
            <div className={styles.successMessage}>
              {t.successMessage}
            </div>
          )}
          
          {/* Submission error message */}
          {submitError && (
            <div className={styles.errorMessage}>
              <FiAlertCircle /> {submitError}
            </div>
          )}
          
          {/* Current status */}
          <div className={styles.currentStatusSection}>
            <h3>{t.currentStatus}</h3>
            <div className={styles.currentStatusDisplay}>
              <div 
                className={styles.statusBadge} 
                style={{ 
                  backgroundColor: getStatusBgColor(currentStatusId),
                  color: getStatusColor(currentStatusId)
                }}
              >
                {CurrentStatusIconComponent && <CurrentStatusIconComponent className={styles.statusIcon} />}
                <span>{getDisplayStatus(currentStatusId)}</span>
              </div>
            </div>
          </div>
          
          {/* New status selection */}
          <div className={styles.newStatusSection}>
            <h3>{t.newStatus}</h3>
            <div className={styles.statusOptions}>
              {statusOptions.map(option => {
                const StatusOptionIcon = option.icon;
                return (
                  <div 
                    key={option.id}
                    className={`${styles.statusOption} ${selectedStatusId === option.id ? styles.selected : ''}`}
                    onClick={() => handleStatusSelect(option.id)}
                  >
                    <div 
                      className={styles.statusHeader}
                      style={{ 
                        backgroundColor: option.bgColor,
                        color: option.color
                      }}
                    >
                      <StatusOptionIcon size={20} />
                      <span>{language === 'en' ? option.enValue : option.id}</span>
                    </div>
                    <div className={styles.statusDescription}>
                      {option.id === 'Aktif' ? t.activeDescription :
                       option.id === 'Pasif' ? t.inactiveDescription :
                       t.pendingDescription}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        <div className={styles.modalFooter}>
          <button 
            type="button" 
            className={styles.cancelButton} 
            onClick={onClose}
            disabled={isSubmitting}
          >
            {t.cancel}
          </button>
          <button 
            type="button" 
            className={styles.saveButton}
            onClick={handleSave}
            disabled={selectedStatusId === currentStatusId || isSubmitting}
          >
            {isSubmitting ? <div className={styles.spinner}></div> : t.save}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeCustomerStatus; 