import React, { useState, useEffect } from 'react';
import styles from './RejectOrderModal.module.css';
import { FiX, FiAlertTriangle, FiLoader } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import { toast } from 'react-toastify';

// Translations object
const translations = {
  en: {
    modalTitle: "Reject Order",
    confirmationMessage: "Are you sure you want to reject this order? This action cannot be undone.",
    cancelButton: "Cancel",
    rejectButton: "Reject Order",
    confirming: "Rejecting order...",
    successMessage: "Order rejected successfully",
    errorMessage: "Failed to reject order"
  },
  tr: {
    modalTitle: "Siparişi Reddet",
    confirmationMessage: "Bu siparişi reddetmek istediğinizden emin misiniz? Bu işlem geri alınamaz.",
    cancelButton: "İptal",
    rejectButton: "Siparişi Reddet",
    confirming: "Sipariş reddediliyor...",
    successMessage: "Sipariş başarıyla reddedildi",
    errorMessage: "Sipariş reddedilemedi"
  }
};

const RejectOrderModal = ({ isOpen, onClose, orderData }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  const [isLoading, setIsLoading] = useState(false);

  // Reset loading state when modal is opened or orderData changes
  useEffect(() => {
    if (isOpen) {
      setIsLoading(false);
    }
  }, [isOpen, orderData]);

  const handleRejectOrder = async () => {
    if (!orderData || !orderData.ID) {
      console.error("Order data is missing for rejection.");
      toast.error(t.errorMessage);
      return;
    }

    try {
      setIsLoading(true);
      // Call API to delete the order from PendingOrders table
      const response = await axios.delete(`/api/pending-orders/${orderData.ID}`);
      console.log("Order rejected successfully:", response.data);

      toast.success(t.successMessage);
      
      // Close modal after success
      setTimeout(() => {
        onClose(true); // Pass true to indicate successful rejection
      }, 1500);
    } catch (error) {
      console.error("Error rejecting order:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      } else if (error.request) {
        console.error("Error request data:", error.request);
      } else {
        console.error("Error message:", error.message);
      }
      toast.error(t.errorMessage);
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button onClick={onClose} className={styles.closeIcon} disabled={isLoading}>
            <FiX />
          </button>
        </div>
        <div className={styles.modalBody}>
          <div className={`${styles.confirmationContent} ${styles.confirmationWarning}`}>
            <FiAlertTriangle className={styles.confirmationWarningIcon} />
            <p>{t.confirmationMessage}</p>
            {isLoading && (
              <div className={styles.loadingIndicator}>
                <FiLoader className={styles.spinner} />
                <span>{t.confirming}</span>
              </div>
            )}
            <div className={styles.confirmationActions}>
              <button
                onClick={onClose}
                className={`${styles.footerButton} ${styles.clearButton}`}
                disabled={isLoading}
              >
                {t.cancelButton}
              </button>
              <button
                className={`${styles.footerButton} ${styles.rejectButton}`}
                onClick={handleRejectOrder}
                disabled={isLoading}
              >
                {t.rejectButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RejectOrderModal; 