import React, { useState, useEffect } from 'react';
import styles from './InternalProcessPriceModal.module.css';
import { FiX, FiPlus, FiList, FiDollarSign } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
// Import AddInternalPriceModal
import AddInternalPriceModal from './AddInternalPriceModal.jsx'; 

// Translations object
const translations = {
  en: {
    modalTitle: "{customerName}'s Internal Process Prices",
    addPrice: "Add New Price",
    noPrices: "No internal process prices found for this customer.",
    processName: "Process Name",
    price: "Price",
    currency: "Currency",
    unit: "Unit",
    lastUpdated: "Last Updated"
  },
  tr: {
    modalTitle: "{customerName} İç Proses Fiyatları",
    addPrice: "Yeni Fiyat Ekle",
    noPrices: "Bu müşteri için iç proses fiyatı bulunamadı.",
    processName: "Proses Adı",
    price: "Fiyat",
    currency: "Para Birimi",
    unit: "Birim",
    lastUpdated: "Son Güncelleme"
  }
};

const InternalProcessPriceModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for prices (initially placeholder)
  const [prices, setPrices] = useState([]);
  // State for Add Price Modal
  const [isAddPriceModalOpen, setIsAddPriceModalOpen] = useState(false);

  // Fetch prices for the customer when modal opens or customer changes
  useEffect(() => {
    if (isOpen && customer) {
      // TODO: Replace with API call to fetch internal prices by customer.id
      const placeholderPrices = [
        {
          id: 1,
          processName: "CNC İşleme",
          price: 25.50,
          currency: "EUR",
          unit: "Saat",
          lastUpdated: "2024-01-15"
        },
        {
          id: 2,
          processName: "Kaynak",
          price: 18.00,
          currency: "EUR",
          unit: "Saat",
          lastUpdated: "2023-11-20"
        },
        {
          id: 3,
          processName: "Montaj",
          price: 15.75,
          currency: "EUR",
          unit: "Adet",
          lastUpdated: "2024-02-01"
        }
      ];
      setPrices(placeholderPrices);
    } else {
      setPrices([]); // Clear when closed or no customer
    }
  }, [isOpen, customer]);

  // Handler for opening the Add Price modal
  const handleAddNewPrice = () => {
    // Open the AddInternalPriceModal
    setIsAddPriceModalOpen(true);
  };

  // Handler for submitting new price data
  const handleAddPriceSubmit = (newPriceData) => {
    // TODO: Implement API call to add price
    console.log("New internal price submitted:", newPriceData);
    // For static demo:
    setPrices(prev => [...prev, { ...newPriceData, id: Date.now(), lastUpdated: new Date().toISOString().slice(0,10) }]);
    // Close the add modal: (Handled by AddInternalPriceModal itself)
  };

  // Format currency
  const formatCurrency = (value, currencyCode) => {
    return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'de-DE', { 
      style: 'currency', 
      currency: currencyCode, 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(value);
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
              className={styles.addPriceButton}
              onClick={handleAddNewPrice}
            >
              <FiPlus size={18} /> {t.addPrice}
            </button>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {prices.length > 0 ? (
            <table className={styles.priceTable}>
              <thead>
                <tr>
                  <th>{t.processName}</th>
                  <th>{t.price}</th>
                  <th>{t.currency}</th>
                  <th>{t.unit}</th>
                  <th>{t.lastUpdated}</th>
                </tr>
              </thead>
              <tbody>
                {prices.map(price => (
                  <tr key={price.id}>
                    <td>{price.processName}</td>
                    <td className={styles.priceValue}>{formatCurrency(price.price, price.currency)}</td>
                    <td>{price.currency}</td>
                    <td>{price.unit}</td>
                    <td>{price.lastUpdated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.noPrices}>
              <FiList size={40} color="#94a3b8" />
              <p>{t.noPrices}</p>
            </div>
          )}
        </div>
      </div>

      {/* Render AddInternalPriceModal */}
      <AddInternalPriceModal
        isOpen={isAddPriceModalOpen}
        onClose={() => setIsAddPriceModalOpen(false)}
        onAddPrice={handleAddPriceSubmit}
      />
    </div>
  );
};

export default InternalProcessPriceModal; 