import React, { useRef, useEffect, useState } from 'react';
import styles from './AllDefinitionsModal.module.css';
import { FiLayers, FiGlobe, FiTool } from 'react-icons/fi';
import GroupDefinitionsModal from './GroupDefinitionsModal';
import RMStandardsModal from './RMStandardsModal';
import RMFormsModal from './RMFormsModal';

const definitionCards = [
  {
    key: 'group',
    label: 'Grup',
    color: '#e74c3c',
    icon: <FiLayers size={36} />,
    textColor: '#fff',
  },
  {
    key: 'standard',
    label: 'Standart',
    color: '#ffc107',
    icon: <FiGlobe size={36} />,
    textColor: '#222',
  },
  {
    key: 'shape',
    label: 'Biçim',
    color: '#17b6c9',
    icon: <FiTool size={36} />,
    textColor: '#fff',
  },
];

const AllDefinitionsModal = ({ isOpen, onClose }) => {
  const contentRef = useRef(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isStandardModalOpen, setIsStandardModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [isOpen, onClose]);

  const handleOpenGroupModal = () => {
    setIsGroupModalOpen(true);
    onClose();
  };

  const handleOpenStandardModal = () => {
    setIsStandardModalOpen(true);
    onClose();
  };

  const handleOpenFormModal = () => {
    setIsFormModalOpen(true);
    onClose();
  };

  if (!isOpen && !isGroupModalOpen && !isStandardModalOpen && !isFormModalOpen) return null;
  
  if (isGroupModalOpen) {
    return <GroupDefinitionsModal isOpen={isGroupModalOpen} onClose={() => setIsGroupModalOpen(false)} />;
  }

  if (isStandardModalOpen) {
    return <RMStandardsModal isOpen={isStandardModalOpen} onClose={() => setIsStandardModalOpen(false)} />;
  }

  if (isFormModalOpen) {
    return <RMFormsModal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} />;
  }

  return (
    <>
      <div
        className={styles.modalOverlay}
        onClick={e => {
          if (contentRef.current && !contentRef.current.contains(e.target)) {
            onClose();
          }
        }}
      >
        <div className={styles.modalContent} ref={contentRef}>
          <div className={styles.modalTitle}>Tüm Tanımlamalar</div>
          <div className={styles.divider}></div>
          <div className={styles.cardsContainer}>
            {definitionCards.map(card => (
              <div
                key={card.key}
                className={styles.card}
                style={{ backgroundColor: card.color, color: card.textColor }}
                onClick={card.key === 'group' 
                  ? handleOpenGroupModal 
                  : card.key === 'standard' 
                    ? handleOpenStandardModal 
                    : card.key === 'shape'
                      ? handleOpenFormModal
                      : undefined}
              >
                <div className={styles.icon}>{card.icon}</div>
                <div className={styles.label}>{card.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default AllDefinitionsModal; 