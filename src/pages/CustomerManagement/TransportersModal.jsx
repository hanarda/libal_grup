import React, { useState, useEffect } from 'react';
import styles from './TransportersModal.module.css';
import { FiX, FiPlus, FiTruck, FiUser, FiPhone } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
// Import AddTransporterModal
import AddTransporterModal from './AddTransporterModal.jsx'; 

// Translations object
const translations = {
  en: {
    modalTitle: "{customerName}'s Transporters",
    addTransporter: "Add New Transporter",
    noTransporters: "No transporters found for this customer.",
    transporterNameLabel: "Transporter Name",
    contactPersonLabel: "Contact Person",
    phoneLabel: "Phone",
  },
  tr: {
    modalTitle: "{customerName} Nakliyecileri",
    addTransporter: "Yeni Nakliyeci Ekle",
    noTransporters: "Bu müşteri için nakliyeci bulunamadı.",
    transporterNameLabel: "Nakliyeci Adı",
    contactPersonLabel: "Yetkili Kişi",
    phoneLabel: "Telefon",
  }
};

const TransportersModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for transporters (initially placeholder)
  const [transporters, setTransporters] = useState([]);
  // State for Add Transporter Modal
  const [isAddTransporterModalOpen, setIsAddTransporterModalOpen] = useState(false);

  // Fetch transporters for the customer when modal opens or customer changes
  useEffect(() => {
    if (isOpen && customer) {
      // TODO: Replace with API call to fetch transporters by customer.id
      const placeholderTransporters = [
        {
          id: 1,
          name: "ABC Lojistik A.Ş.",
          contactPerson: "Ali Veli",
          phone: "+90 212 555 0011"
        },
        {
          id: 2,
          name: "Hızlı Kargo Ltd.",
          contactPerson: "Zeynep Çelik",
          phone: "+90 312 444 0022"
        },
        {
          id: 3,
          name: "Global Taşımacılık",
          contactPerson: "Hasan Kara",
          phone: "+90 232 333 0033"
        }
      ];
      setTransporters(placeholderTransporters);
    } else {
      setTransporters([]); // Clear when closed or no customer
    }
  }, [isOpen, customer]);

  // Handler for opening the Add Transporter modal
  const handleAddNewTransporter = () => {
    // Open the AddTransporterModal
    setIsAddTransporterModalOpen(true);
  };

  // Handler for submitting new transporter data
  const handleAddTransporterSubmit = (newTransporterData) => {
    // TODO: Implement API call to add transporter
    console.log("New transporter submitted:", newTransporterData);
    // For static demo:
    setTransporters(prev => [...prev, { ...newTransporterData, id: Date.now() }]);
    // Close the add modal: (Handled by AddTransporterModal itself)
  };

  if (!isOpen || !customer) return null;

  const customerName = customer.title || "Customer";
  const modalTitle = t.modalTitle.replace("{customerName}", customerName);

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <div className={styles.headerActions}>
            <button 
              className={styles.addTransporterButton}
              onClick={handleAddNewTransporter}
            >
              <FiPlus size={18} /> {t.addTransporter}
            </button>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {transporters.length > 0 ? (
            <ul className={styles.transporterList}>
              {transporters.map(transporter => (
                <li key={transporter.id} className={styles.transporterItem}>
                  <div className={styles.transporterInfo}>
                    <FiTruck size={24} className={styles.transporterIcon} />
                    <div>
                      <p className={styles.transporterName}>{transporter.name}</p>
                      <p className={styles.transporterContact}>
                        <FiUser size={14} style={{ marginRight: '4px' }} /> 
                        {transporter.contactPerson || '-'}
                      </p>
                    </div>
                  </div>
                  <div className={styles.transporterPhone}>
                    <FiPhone size={16} className={styles.phoneIcon} />
                    {transporter.phone || '-'}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.noTransporters}>
              <FiTruck size={40} color="#94a3b8" />
              <p>{t.noTransporters}</p>
            </div>
          )}
        </div>
      </div>

      {/* Render AddTransporterModal */}
      <AddTransporterModal
        isOpen={isAddTransporterModalOpen}
        onClose={() => setIsAddTransporterModalOpen(false)}
        onAddTransporter={handleAddTransporterSubmit}
      />
    </div>
  );
};

export default TransportersModal; 