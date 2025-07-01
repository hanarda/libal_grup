import React, { useState, useEffect } from 'react';
import styles from './ExternalProcessPriceModal.module.css'; // Use new CSS module
import { FiX, FiPlus, FiExternalLink, FiDollarSign } from 'react-icons/fi'; // Use FiExternalLink icon
import { useLanguage } from '../../context/LanguageContext';
// Import AddExternalPriceModal
import AddExternalPriceModal from './AddExternalPriceModal.jsx'; 

// Translations object - adjusted for External Prices
const translations = {
  en: {
    modalTitle: "{customerName}'s External Process Prices",
    addPrice: "Add New Price",
    noPrices: "No external process prices found for this customer.",
    supplierName: "Supplier Name", // Added Supplier
    processName: "Process Name",
    price: "Price",
    currency: "Currency",
    unit: "Unit",
    lastUpdated: "Last Updated"
  },
  tr: {
    modalTitle: "{customerName} Dış Proses Fiyatları",
    addPrice: "Yeni Fiyat Ekle",
    noPrices: "Bu müşteri için dış proses fiyatı bulunamadı.",
    supplierName: "Tedarikçi Adı", // Added Supplier
    processName: "Proses Adı",
    price: "Fiyat",
    currency: "Para Birimi",
    unit: "Birim",
    lastUpdated: "Son Güncelleme"
  }
};

const ExternalProcessPriceModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [prices, setPrices] = useState([]);
  // Activate state for Add Price Modal
  const [isAddPriceModalOpen, setIsAddPriceModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen && customer) {
      // TODO: Replace with API call to fetch external prices by customer.id
      const placeholderPrices = [
        {
          id: 101,
          supplierName: "Metal Kaplama A.Ş.",
          processName: "Galvaniz Kaplama",
          price: 0.85,
          currency: "EUR",
          unit: "Kg",
          lastUpdated: "2024-03-10"
        },
        {
          id: 102,
          supplierName: "Boya Sanayi Ltd.",
          processName: "Toz Boyama",
          price: 12.50,
          currency: "TRY",
          unit: "m²",
          lastUpdated: "2024-02-25"
        }
      ];
      setPrices(placeholderPrices);
    } else {
      setPrices([]);
    }
  }, [isOpen, customer]);

  // Update handler to open AddExternalPriceModal
  const handleAddNewPrice = () => {
    setIsAddPriceModalOpen(true);
  };

  const handleAddPriceSubmit = (newPriceData) => {
    // TODO: Implement API call to add external price
    console.log("New external price submitted:", newPriceData);
    setPrices(prev => [...prev, { ...newPriceData, id: Date.now(), lastUpdated: new Date().toISOString().slice(0,10) }]);
    // Close the add modal: setIsAddPriceModalOpen(false);
  };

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
                  <th>{t.supplierName}</th> {/* Added Supplier Header */}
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
                    <td>{price.supplierName}</td> {/* Added Supplier Data */}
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
              {/* Use appropriate icon */}
              <FiExternalLink size={40} color="#94a3b8" /> 
              <p>{t.noPrices}</p>
            </div>
          )}
        </div>
      </div>

      {/* Render AddExternalPriceModal */}
      <AddExternalPriceModal
        isOpen={isAddPriceModalOpen}
        onClose={() => setIsAddPriceModalOpen(false)}
        onAddPrice={handleAddPriceSubmit}
      />
    </div>
  );
};

export default ExternalProcessPriceModal; 