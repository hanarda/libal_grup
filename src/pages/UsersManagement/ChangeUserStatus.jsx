import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiAlertTriangle, FiAlertCircle } from 'react-icons/fi';
import styles from './ChangeUserStatus.module.css';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Change User Status",
    active: "Active",
    inactive: "Inactive",
    activeDescription: "User can log in and has access to the system.",
    inactiveDescription: "User account is disabled and cannot access the system.",
    cancel: "Cancel",
    save: "Save Changes",
    successMessage: "Status changed successfully",
    currentStatus: "Current Status",
    newStatus: "New Status",
    saveError: "Failed to update status. Please try again.",
    loadingStatus: "Loading status options..."
  },
  tr: {
    modalTitle: "Kullanıcı Durumunu Değiştir",
    active: "Aktif",
    inactive: "Pasif",
    activeDescription: "Kullanıcı giriş yapabilir ve sisteme erişimi vardır.",
    inactiveDescription: "Kullanıcı hesabı devre dışı ve sisteme erişemez.",
    cancel: "İptal",
    save: "Değişiklikleri Kaydet",
    successMessage: "Durum başarıyla değiştirildi",
    currentStatus: "Mevcut Durum",
    newStatus: "Yeni Durum",
    saveError: "Durum güncellenemedi. Lütfen tekrar deneyin.",
    loadingStatus: "Durum seçenekleri yükleniyor..."
  }
};

// Fallback status options in case API fails
const fallbackStatusOptions = [
  {
    id: 1,
    value: 'Aktif',
    valueEn: 'Active',
    icon: FiCheck,
    color: '#00c292',
    bgColor: 'rgba(0, 194, 146, 0.15)'
  },
  {
    id: 2,
    value: 'Beklemede',
    valueEn: 'Pending',
    icon: FiAlertTriangle,
    color: '#f6bf26',  // Yellow color for pending
    bgColor: 'rgba(246, 191, 38, 0.15)'  // Light yellow background
  },
  {
    id: 0,
    value: 'Pasif',
    valueEn: 'Inactive',
    icon: FiX,
    color: '#f44336',
    bgColor: 'rgba(244, 67, 54, 0.15)'
  }
];

// Mappings - updated to include pending status
const statusNumberToId = {
  1: 'Aktif',
  2: 'Beklemede',
  0: 'Pasif'
};

const statusIdToNumber = {
  'Aktif': 1,
  'Beklemede': 2,
  'Pasif': 0
};

const ChangeUserStatus = ({ isOpen, onClose, user, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // State for selected status (using the string ID like 'Aktif')
  const [selectedStatusId, setSelectedStatusId] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  
  // State for status options from ConstantDefinitions table
  const [statusOptions, setStatusOptions] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState(false);
  
  // Fetch status options from database
  useEffect(() => {
    if (isOpen) {
      fetchStatusOptions();
    }
  }, [isOpen]);

  const fetchStatusOptions = async () => {
    setLoadingStatus(true);
    try {
      const response = await fetch('http://localhost:5000/api/customers/definitions');
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      // Check if status exists in the fetched data
      if (data.status && data.status.options && data.status.options.length > 0) {
        // Transform the data to include icon, color and bgColor
        const transformedOptions = data.status.options.map(option => {
          // Find the matching fallback option for colors and icons
          const matchingFallback = fallbackStatusOptions.find(fb => fb.id === option.id);
          
          return {
            id: option.id,
            value: option.value,
            valueEn: option.valueEn,
            icon: matchingFallback ? matchingFallback.icon : 
                 (option.id === 1 ? FiCheck : 
                  option.id === 2 ? FiAlertTriangle : FiX),
            color: matchingFallback ? matchingFallback.color : 
                  (option.id === 1 ? '#00c292' : 
                   option.id === 2 ? '#f6bf26' : '#f44336'),
            bgColor: matchingFallback ? matchingFallback.bgColor : 
                    (option.id === 1 ? 'rgba(0, 194, 146, 0.15)' : 
                     option.id === 2 ? 'rgba(246, 191, 38, 0.15)' : 'rgba(244, 67, 54, 0.15)')
          };
        });
        
        setStatusOptions(transformedOptions);
      } else {
        // Use fallback options if no status definitions found
        setStatusOptions(fallbackStatusOptions);
      }
    } catch (error) {
      console.error('Error fetching status options:', error);
      // Fallback to default options if API call fails
      setStatusOptions(fallbackStatusOptions);
    } finally {
      setLoadingStatus(false);
    }
  };
  
  // Set initial status when user changes
  useEffect(() => {
    if (user) {
      // Convert Active property to status ID - fix for active=0 case
      const activeValue = user.active !== undefined ? user.active : user.Active;
      const initialStatusId = statusNumberToId[activeValue];
      setSelectedStatusId(initialStatusId);
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    } else {
      setSelectedStatusId(null); // Reset if no user
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [user, isOpen]);

  // Handle status option click (sets the string ID)
  const handleStatusSelect = (statusId) => {
    setSelectedStatusId(statusId);
  };

  // Get display status based on language (input is numeric ID)
  const getDisplayStatus = (statusId) => {
    const status = statusOptions.find(option => option.id === statusId);
    if (!status) return '?'; // Handle case where status ID might be invalid
    return language === 'en' ? status.valueEn : status.value;
  };

  // Get status color (input is numeric ID)
  const getStatusColor = (statusId) => {
    const status = statusOptions.find(option => option.id === statusId);
    return status ? status.color : '#64748b'; // Default color if not found
  };

  // Get status background color (input is numeric ID)
  const getStatusBgColor = (statusId) => {
    const status = statusOptions.find(option => option.id === statusId);
    return status ? status.bgColor : 'rgba(100, 116, 139, 0.15)'; // Default color if not found
  };

  // Get status icon (input is numeric ID)
  const GetStatusIcon = (statusId) => {
    const status = statusOptions.find(option => option.id === statusId);
    return status ? status.icon : FiAlertTriangle; // Default icon if not found
  };

  // Handle save with API call
  const handleSave = async () => {
    if (!selectedStatusId || !user) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const numericStatus = statusIdToNumber[selectedStatusId];

    // Prepare data for the API
    const userData = {
      userName: user.userName,
      Name: user.name || user.Name,
      Surname: user.surname || user.Surname,
      Departman: user.departman || user.Departman,
      eMail: user.email || user.eMail,
      Phone: user.phone || user.Phone,
      isAdmin: user.isAdmin,
      Active: numericStatus // This is the field we're updating
    };

    const apiUrl = `http://localhost:5000/api/users/${user.id || user.ID}`;
    console.log('Updating user status:', apiUrl);
    console.log('Status update data:', userData);

    try {
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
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

      // If successful
      onSave(); // Trigger refresh in parent
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose(); // Close the modal after success message
      }, 1500);

    } catch (error) {
      console.error('Error updating user status:', error);
      setSubmitError(error.message || t.saveError);
    } finally {
      setIsSubmitting(false);
    }
  };

  // If modal is not open or no user, don't render anything
  if (!isOpen || !user) return null;
  
  // Get current status - fix for active=0 case
  const activeValue = user.active !== undefined ? user.active : user.Active;
  const currentStatusId = statusNumberToId[activeValue];
  
  // If status options are still loading or not ready, show loading state
  if (loadingStatus || statusOptions.length === 0) {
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
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{t.loadingStatus}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Get the icon component for current status
  const CurrentStatusIconComponent = GetStatusIcon(activeValue);
  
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
                  backgroundColor: getStatusBgColor(activeValue),
                  color: getStatusColor(activeValue)
                }}
              >
                {CurrentStatusIconComponent && <CurrentStatusIconComponent className={styles.statusIcon} />}
                <span>{getDisplayStatus(activeValue)}</span>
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
                    className={`${styles.statusOption} ${selectedStatusId === statusNumberToId[option.id] ? styles.selected : ''}`}
                    onClick={() => handleStatusSelect(statusNumberToId[option.id])}
                  >
                    <div 
                      className={styles.statusHeader}
                      style={{ 
                        backgroundColor: option.bgColor,
                        color: option.color
                      }}
                    >
                      <StatusOptionIcon size={20} />
                      <span>{language === 'en' ? option.valueEn : option.value}</span>
                    </div>
                    <div className={styles.statusDescription}>
                      {option.id === 1 ? t.activeDescription : t.inactiveDescription}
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

export default ChangeUserStatus;