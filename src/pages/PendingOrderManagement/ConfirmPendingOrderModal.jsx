import React, { useState } from 'react';
import styles from './ConfirmPendingOrderModal.module.css';
import { FiX, FiCheckCircle, FiLoader } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import { toast } from 'react-toastify';

// Mock translations (Subset needed for confirmation)
const translations = {
  en: {
    confirmationTitle: "Confirm Order",
    confirmationMessage: "The order meets all option requirements. Do you want to proceed with the update?",
    proceedButton: "Proceed",
    cancelConfirmationButton: "Cancel",
    confirmOrderButton: "Confirm Order",
    confirming: "Confirming...",
    successMessage: "Order confirmed successfully!",
    errorMessage: "Failed to confirm order. Please try again.",
  },
  tr: {
    confirmationTitle: "Siparişi Onayla",
    confirmationMessage: "Sipariş, tüm opsiyon gereksinimlerini karşılıyor. Güncelleme ile devam etmek istiyor musunuz?",
    proceedButton: "Devam Et",
    cancelConfirmationButton: "İptal",
    confirmOrderButton: "Siparişi Onayla",
    confirming: "Onaylanıyor...",
    successMessage: "Sipariş başarıyla onaylandı!",
    errorMessage: "Sipariş onaylanamadı. Lütfen tekrar deneyin.",
  },
};

const ConfirmPendingOrderModal = ({ isOpen, onClose, orderData }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.tr;
  const [isLoading, setIsLoading] = useState(false);

  // Reset loading state when modal closes
  React.useEffect(() => {
    if (!isOpen) {
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleConfirmOrder = async () => {
    if (!orderData || !orderData.ID) {
        console.error("Order data is missing for confirmation.");
        toast.error(t.errorMessage);
        return;
    }
        
    try {
      setIsLoading(true);
      // Call API to activate order in Orders table and deactivate in PendingOrders
      const confirmResponse = await axios.post(`/api/pending-orders/${orderData.ID}/confirm`);
      console.log("Order confirmed successfully:", confirmResponse.data);

      toast.success(t.successMessage);
      
      // Close modal after success
      setTimeout(() => {
        onClose(true); // Pass true to indicate successful confirmation
      }, 1500);
    } catch (error) {
      console.error("Error confirming order:", error);
      // Log detailed error information if available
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
          <h2>{t.confirmationTitle}{orderData?.orderNo ? ` - ${orderData.orderNo}` : ""}</h2>
          <button onClick={onClose} className={styles.closeIcon} disabled={isLoading}>
            <FiX />
          </button>
        </div>
        <div className={styles.modalBody}>
          <div className={`${styles.confirmationContent} ${styles.confirmationSuccess}`}>
            <FiCheckCircle className={styles.confirmationSuccessIcon} />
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
                {t.cancelConfirmationButton}
              </button>
              <button
                className={`${styles.footerButton} ${styles.updateButton}`}
                onClick={handleConfirmOrder}
                disabled={isLoading}
              >
                {t.confirmOrderButton}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPendingOrderModal; 