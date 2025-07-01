import React from 'react';
import { FiX, FiPlus, FiMinus, FiDivide } from 'react-icons/fi';
import styles from './OrderManagementPage.module.css';

const ChangeQuantityModal = ({ isOpen, onClose, onSelectOption }) => {
  if (!isOpen) return null;

  const options = [
    { id: 'increase', label: 'Siparişi Artır', icon: FiPlus, color: '#22C55E' },
    { id: 'decrease', label: 'Siparişi Azalt', icon: FiMinus, color: '#EF4444' },
    { id: 'split', label: 'Siparişi Böl', icon: FiDivide, color: '#3B82F6' }
  ];

  const handleOptionClick = (optionId) => {
    onSelectOption(optionId);
    onClose();
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
        <div className={styles.modalHeader}>
          <h2>Miktar Değiştir</h2>
          <button onClick={onClose} className={styles.closeButton} title="Kapat">
            <FiX />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.quantityOptions}>
            {options.map(option => (
              <button
                key={option.id}
                className={styles.quantityOption}
                onClick={() => handleOptionClick(option.id)}
                style={{ backgroundColor: option.color }}
              >
                <option.icon size={24} color="#FFFFFF" />
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeQuantityModal; 