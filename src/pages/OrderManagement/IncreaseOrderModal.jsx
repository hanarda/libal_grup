import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import styles from './IncreaseOrderModal.module.css';
import IncreaseOrderDetailsModal from './IncreaseOrderDetailsModal';

const IncreaseOrderModal = ({ isOpen, onClose, orderData }) => {
  const [selectedType, setSelectedType] = useState('');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Reset selectedType when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedType('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const orderTypes = [
    { 
      id: 'fire', 
      label: 'Fireden Kaynaklanan Bağlı Ek Sipariş'
    },
    { 
      id: 'stock', 
      label: 'İş Devam Ederken Bağlı Ek Stok Sipariş'
    }
  ];

  const handleProceed = () => {
    if (selectedType) {
      setShowDetailsModal(true);
    }
  };

  const handleDetailsModalClose = () => {
    setShowDetailsModal(false);
    onClose(); // Close the parent modal when details modal is closed
  };

  return (
    <>
      <div className={styles.modalOverlay}>
        <div className={styles.modalContent}>
          <div className={styles.modalHeader}>
            <h2>Bağlı Sipariş Türü Seçin</h2>
            <button onClick={onClose} className={styles.closeButton} title="Kapat">
              <FiX />
            </button>
          </div>

          <div className={styles.modalBody}>
            <div className={styles.formGroup}>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className={styles.selectInput}
              >
                <option value="">Bir seçenek seçin</option>
                {orderTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.modalFooter}>
              <button 
                onClick={onClose} 
                className={styles.secondaryButton}
              >
                İptal
              </button>
              <button
                onClick={handleProceed}
                className={styles.primaryButton}
                disabled={!selectedType}
              >
                Devam Et
              </button>
            </div>
          </div>
        </div>
      </div>

      <IncreaseOrderDetailsModal
        isOpen={showDetailsModal}
        onClose={handleDetailsModalClose}
        orderData={orderData}
        orderType={selectedType}
      />
    </>
  );
};

export default IncreaseOrderModal; 