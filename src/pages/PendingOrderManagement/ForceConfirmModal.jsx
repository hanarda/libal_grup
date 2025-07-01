import React, { useState } from 'react';
import styles from './ConfirmPendingOrderModal.module.css'; // Reuse styles for consistency
import { FiX, FiAlertTriangle, FiLoader } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import { toast } from 'react-toastify';

// Add translations for this specific modal
const translations = {
  en: {
    forceConfirmTitle: "Confirm Despite Requirements",
    forceConfirmMessage: "The order does not meet the option requirements. Do you still want to confirm the order?",
    confirmAnywayButton: "Confirm Anyway",
    cancelButton: "Cancel",
    confirming: "Confirming...",
    successMessage: "Order confirmed successfully!",
    errorMessage: "Failed to confirm order. Please try again.",
  },
  tr: {
    forceConfirmTitle: "Gereksinimlere Rağmen Onayla",
    forceConfirmMessage: "Sipariş, opsiyon gereksinimlerini karşılamıyor. Yine de siparişi onaylamak istiyor musunuz?",
    confirmAnywayButton: "Yine de Onayla",
    cancelButton: "İptal",
    confirming: "Onaylanıyor...",
    successMessage: "Sipariş başarıyla onaylandı!",
    errorMessage: "Sipariş onaylanamadı. Lütfen tekrar deneyin.",
  },
};

const ForceConfirmModal = ({ isOpen, onClose, orderData }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.tr;
  const [isLoading, setIsLoading] = useState(false);

  // Reset loading state when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleForceConfirm = async () => {
    if (!orderData || !orderData.ID) {
        console.error("Order data is missing for force confirmation.");
        toast.error(t.errorMessage);
        return;
    }

    try {
      setIsLoading(true);
      // Call API to activate order in Orders table and deactivate in PendingOrders
      const confirmResponse = await axios.post(`/api/pending-orders/${orderData.ID}/confirm`);
      console.log("Order confirmed (forced) successfully:", confirmResponse.data);

      toast.success(t.successMessage);
      
      // Close modal after success
      setTimeout(() => {
        onClose(true); // Pass true to indicate successful confirmation
      }, 1500);
    } catch (error) {
      console.error("Error force confirming order:", error);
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
          <h2>{t.forceConfirmTitle}</h2>
          <button onClick={onClose} className={styles.closeIcon} disabled={isLoading}>
            <FiX />
          </button>
        </div>
        <div className={styles.modalBody}>
          <div className={`${styles.confirmationContent} ${styles.confirmationWarning}`}>
            <FiAlertTriangle className={styles.confirmationWarningIcon} />
            <p>{t.forceConfirmMessage}</p>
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
                className={`${styles.footerButton} ${styles.updateButton}`}
                onClick={handleForceConfirm}
                disabled={isLoading}
              >
                {t.confirmAnywayButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForceConfirmModal; 