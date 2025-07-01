import React, { useState, useEffect } from 'react';
import styles from './RawMaterialPriceModal.module.css'; // Use new CSS module
import { FiX, FiPlus, FiDollarSign } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
// Import AddRawMaterialPriceModal later
// import AddRawMaterialPriceModal from './AddRawMaterialPriceModal'; 

// Translations object - adjusted for Raw Material Prices
const translations = {
  en: {
    modalTitle: "{customerName}'s Raw Material Prices",
    addPrice: "Add New Price",
    noPrices: "No raw material prices found for this customer.",
    materialCode: "Material Code",
    materialName: "Material Name",
    price: "Price",
    currency: "Currency",
    unit: "Unit",
    lastUpdated: "Last Updated"
  },
  tr: {
    modalTitle: "{customerName} Hammadde Fiyatları",
    addPrice: "Yeni Fiyat Ekle",
    noPrices: "Bu müşteri için hammadde fiyatı bulunamadı.",
    materialCode: "Malzeme Kodu",
    materialName: "Malzeme Adı",
    price: "Fiyat",
    currency: "Para Birimi",
    unit: "Birim",
    lastUpdated: "Son Güncelleme"
  }
};

const RawMaterialPriceModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [prices, setPrices] = useState([]);
  const [isAddPriceModalOpen, setIsAddPriceModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen && customer) {
      // TODO: Replace with API call to fetch raw material prices by customer.id
      const placeholderPrices = [
        {
          id: 201,
          materialCode: "STL-001",
          materialName: "Çelik Sac 1mm",
          price: 1.20,
          currency: "EUR",
          unit: "Kg",
          lastUpdated: "2024-03-01"
        },
        {
          id: 202,
          materialCode: "ALU-005",
          materialName: "Alüminyum Profil 50x50",
          price: 4.50,
          currency: "EUR",
          unit: "Metre",
          lastUpdated: "2024-01-20"
        }
      ];
      setPrices(placeholderPrices);
    } else {
      setPrices([]);
    }
  }, [isOpen, customer]);

  const handleAddNewPrice = () => {
    // TODO: Implement logic to open AddRawMaterialPriceModal
    console.log("Add New Raw Material Price clicked");
    // setIsAddPriceModalOpen(true);
  };

  const handleAddPriceSubmit = (newPriceData) => {
    // TODO: Implement API call to add raw material price
    console.log("New raw material price submitted:", newPriceData);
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
                  <th>{t.materialCode}</th>
                  <th>{t.materialName}</th>
                  <th>{t.price}</th>
                  <th>{t.currency}</th>
                  <th>{t.unit}</th>
                  <th>{t.lastUpdated}</th>
                </tr>
              </thead>
              <tbody>
                {prices.map(price => (
                  <tr key={price.id}>
                    <td>{price.materialCode}</td>
                    <td>{price.materialName}</td>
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
              <FiDollarSign size={40} color="#94a3b8" />
              <p>{t.noPrices}</p>
            </div>
          )}
        </div>
      </div>

      {/* Render AddRawMaterialPriceModal when ready */}
      {/* 
      <AddRawMaterialPriceModal
        isOpen={isAddPriceModalOpen}
        onClose={() => setIsAddPriceModalOpen(false)}
        onAddPrice={handleAddPriceSubmit}
      />
      */}
    </div>
  );
};

export default RawMaterialPriceModal; 