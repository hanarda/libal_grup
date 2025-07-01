import React, { useState, useEffect } from 'react';
import styles from './OrderTypeModal.module.css'; // Use new CSS module
import { FiX, FiPlus, FiCreditCard, FiFileText, FiAlertCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import AddOrderTypeModal from './AddOrderTypeModal';

// Translations object - adjusted for Order Types
const translations = {
  en: {
    modalTitle: "{customerName}'s Order Types",
    addOrderType: "Add New Order Type",
    noOrderTypes: "No order types found for this customer.",
    orderTypeName: "Order Type Name",
    description: "Description",
    defaultTerms: "Default Terms",
    loadingOrderTypes: "Loading order types...",
    errorLoading: "Error loading order types. Please try again.",
    deleteConfirm: "Are you sure you want to delete this order type?",
    deleteSuccess: "Order type deleted successfully",
    deleteError: "Error deleting order type",
    // Order type options
    exact: "EXACT",
    minMax: "MIN/MAX",
    ob: "OB",
    oc: "OC",
    stock: "STOCK",
    rawMaterial: "RAW MATERIAL",
    orderTypeLabel: "Order Type"
  },
  tr: {
    modalTitle: "{customerName} Sipariş Tipleri",
    addOrderType: "Yeni Sipariş Tipi Ekle",
    noOrderTypes: "Bu müşteri için sipariş tipi bulunamadı.",
    orderTypeName: "Sipariş Tipi Adı",
    description: "Açıklama",
    defaultTerms: "Varsayılan Koşullar",
    loadingOrderTypes: "Sipariş tipleri yükleniyor...",
    errorLoading: "Sipariş tipleri yüklenirken hata oluştu. Lütfen tekrar deneyin.",
    deleteConfirm: "Bu sipariş tipini silmek istediğinizden emin misiniz?",
    deleteSuccess: "Sipariş tipi başarıyla silindi",
    deleteError: "Sipariş tipi silinirken hata oluştu",
    // Order type options
    exact: "EXACT",
    minMax: "MIN/MAX",
    ob: "OB",
    oc: "OC",
    stock: "STOCK",
    rawMaterial: "HAM MADDE",
    orderTypeLabel: "Sipariş Türü"
  }
};

// Order type options mapping
const ORDER_TYPE_OPTIONS = [
  { value: 1, label: "exact" },
  { value: 2, label: "minMax" },
  { value: 3, label: "ob" },
  { value: 4, label: "oc" },
  { value: 5, label: "stock" },
  { value: 6, label: "rawMaterial" }
];

const OrderTypeModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [orderTypes, setOrderTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAddOrderTypeModalOpen, setIsAddOrderTypeModalOpen] = useState(false);

  const getOrderTypeLabel = (typeValue) => {
    if (!typeValue) return null;
    
    const option = ORDER_TYPE_OPTIONS.find(opt => opt.value === parseInt(typeValue));
    return option ? t[option.label] : null;
  };

  const fetchOrderTypes = async () => {
    if (!customer || !customer.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`/api/customers/${customer.id}/order-types`);
      
      // Transform the data to match the component's expected format
      const formattedOrderTypes = response.data.map(orderType => ({
        id: orderType.ID,
        name: orderType.CustomerOrderType,
        type: orderType.OrderType || null,
        typeLabel: getOrderTypeLabel(orderType.OrderType),
        active: orderType.Active === 1
      }));
      
      setOrderTypes(formattedOrderTypes);
    } catch (error) {
      console.error('Error fetching order types:', error);
      setError(error.response?.data?.error || error.message || t.errorLoading);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && customer) {
      fetchOrderTypes();
    } else {
      setOrderTypes([]);
      setError(null);
    }
  }, [isOpen, customer]);

  const handleAddNewOrderType = () => {
    setIsAddOrderTypeModalOpen(true);
  };

  const handleAddOrderTypeSubmit = (newOrderTypeData) => {
    // Add the type label based on the selected type value
    const typeLabel = getOrderTypeLabel(newOrderTypeData.type);
    setOrderTypes(prev => [...prev, { ...newOrderTypeData, typeLabel }]);
    setIsAddOrderTypeModalOpen(false);
  };

  const handleDeleteOrderType = async (orderTypeId) => {
    if (!window.confirm(t.deleteConfirm)) return;
    
    try {
      await axios.delete(`/api/customers/${customer.id}/order-types/${orderTypeId}`);
      setOrderTypes(orderTypes.filter(ot => ot.id !== orderTypeId));
      alert(t.deleteSuccess);
    } catch (error) {
      console.error('Error deleting order type:', error);
      alert(t.deleteError);
    }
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
              className={styles.addOrderTypeButton}
              onClick={handleAddNewOrderType}
            >
              <FiPlus size={18} /> {t.addOrderType}
            </button>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {isLoading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{t.loadingOrderTypes}</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <FiAlertCircle size={32} color="#ef4444" />
              <p>{error}</p>
            </div>
          ) : orderTypes.length > 0 ? (
            <ul className={styles.orderTypeList}>
              {orderTypes.map(orderType => (
                <li key={orderType.id} className={styles.orderTypeItem}>
                  <FiFileText size={24} className={styles.orderTypeIcon} />
                  <div className={styles.orderTypeDetails}>
                    <p className={styles.orderTypeName}>{orderType.name}</p>
                    {orderType.typeLabel && (
                      <p className={styles.orderTypeDescription}>
                        <span className={styles.orderTypeLabel}>{t.orderTypeLabel}:</span> {orderType.typeLabel}
                      </p>
                    )}
                  </div>
                  <button 
                    className={styles.deleteButton} 
                    onClick={() => handleDeleteOrderType(orderType.id)}
                    title="Delete"
                  >
                    <FiX size={18} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.noOrderTypes}>
              <FiCreditCard size={40} color="#94a3b8" />
              <p>{t.noOrderTypes}</p>
            </div>
          )}
        </div>
      </div>

      <AddOrderTypeModal
        isOpen={isAddOrderTypeModalOpen}
        onClose={() => setIsAddOrderTypeModalOpen(false)}
        onAddOrderType={handleAddOrderTypeSubmit}
        customer={customer}
      />
    </div>
  );
};

export default OrderTypeModal; 