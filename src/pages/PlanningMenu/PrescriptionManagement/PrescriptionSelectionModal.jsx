import React, { useState, useEffect } from 'react';
import styles from './PrescriptionSelectionModal.module.css';
import { FiX, FiSearch } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';

const translations = {
  en: {
    title: 'Select Prescription',
    close: 'Close',
    select: 'Select',
    search: 'Search',
    variationNumber: 'Variation Number',
    productCode: 'Product Code',
    material: 'Material',
    group: 'Group',
    form: 'Form',
    standard: 'Standard',
    status: 'Status',
    orderNumber: 'Order Number',
    loading: 'Loading prescriptions...',
    noData: 'No prescriptions found',
    active: 'Active',
    inactive: 'Inactive'
  },
  tr: {
    title: 'Reçete Seç',
    close: 'Kapat',
    select: 'Seç',
    search: 'Ara',
    variationNumber: 'Varyasyon No',
    productCode: 'Ürün Kodu',
    material: 'Malzeme',
    group: 'Grup',
    form: 'Form',
    standard: 'Standart',
    status: 'Durum',
    orderNumber: 'Sipariş Numarası',
    loading: 'Reçeteler yükleniyor...',
    noData: 'Reçete bulunamadı',
    active: 'Aktif',
    inactive: 'Pasif'
  },
};

const PrescriptionSelectionModal = ({ isOpen, onClose, onSelectPrescription }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (isOpen) {
      fetchPrescriptions();
    }
  }, [isOpen, page, searchTerm]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Call the API to get prescriptions with pagination and search
      const response = await axios.get(`http://localhost:5000/api/prescriptions`, {
        params: {
          page,
          limit: 10,
          searchTerm
        }
      });
      
      setPrescriptions(response.data.prescriptions || []);
      setTotalPages(response.data.totalPages || 1);
      
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
      setError(err.response?.data?.error || 'Failed to fetch prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1); // Reset to first page when search changes
  };

  const handleSelectPrescription = async (prescription) => {
    try {
      // Get more details about the prescription, if needed
      // Find the related order and product information
      const orderResponse = await axios.get(`http://localhost:5000/api/prescriptions/order/find-by-number/${prescription.orderNumber}`);
      const orderInfo = orderResponse.data;
      
      const productsResponse = await axios.get(`http://localhost:5000/api/prescriptions/order/products/${orderInfo.ID}`);
      const products = productsResponse.data;
      
      // Find the specific product that matches this prescription
      const product = products.find(p => p.libalProductID === prescription.libalProductID);
      
      if (product) {
        // Get raw material details
        const materialResponse = await axios.get(`http://localhost:5000/api/prescriptions/product/material/${product.libalProductID}`);
        const materialInfo = materialResponse.data[0];
        
        // Prepare the prescription data with all necessary information
        // BUT don't include the existing prescriptionDbId so it creates a new one
        const prescriptionTemplate = {
          // Instead of copying the ID directly, we'll pass it as originalPrescriptionId
          // so the backend can copy the other fields
          originalPrescriptionId: materialInfo?.prescriptionID,
          orderNumber: prescription.orderNumber,
          productCode: product.customerProductCode,
          libalProductID: product.libalProductID,
          rawMaterialID: materialInfo?.rawMaterialID,
          rawMaterialName: materialInfo?.rawMaterialName,
          rawMaterialGroup: materialInfo?.groupName,
          rawMaterialGroupID: materialInfo?.rawMaterialGroupID,
          rawMaterialStandard: materialInfo?.StandardName,
          rawMaterialStandardID: materialInfo?.rawMaterialStandardID,
          rawMaterialStandardNO: materialInfo?.rawMaterialStandardNO,
          specificWeight: materialInfo?.specificWeight,
          info: materialInfo?.info,
          active: materialInfo?.Active === 1,
          quantity: materialInfo?.rawMaterialQuantity || '',
          measurementUnit: 'kg',
          materialForm: 'AA',
          length: '',
          // Pass the original values for the fields from the database
          rawMaterialMeasureType: materialInfo?.rawMaterialMeasureType,
          rawMaterialFormID: materialInfo?.rawMaterialFormID,
          variationNumber: materialInfo?.variationNumber,
          isFavorite: materialInfo?.isFavorite === 1,
          devCode: materialInfo?.devCode,
          // Flag to indicate this is a new prescription based on a template
          isNewFromTemplate: true
        };
        
        onSelectPrescription(prescriptionTemplate);
        onClose();
      }
    } catch (err) {
      console.error('Error fetching prescription details:', err);
      setError(err.response?.data?.error || 'Failed to fetch prescription details');
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{t.title}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <div className={styles.searchContainer}>
          <FiSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder={t.search}
            value={searchTerm}
            onChange={handleSearchChange}
            className={styles.searchInput}
          />
        </div>
        
        <div className={styles.tableContainer}>
          {loading ? (
            <div className={styles.loadingMessage}>{t.loading}</div>
          ) : error ? (
            <div className={styles.errorMessage}>{error}</div>
          ) : prescriptions.length === 0 ? (
            <div className={styles.noDataMessage}>{t.noData}</div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.orderNumber}</th>
                  <th>{t.productCode}</th>
                  <th>{t.material}</th>
                  <th>{t.group}</th>
                  <th>{t.status}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((prescription) => (
                  <tr key={prescription.ID}>
                    <td>{prescription.orderNumber}</td>
                    <td>{prescription.customerProductCode}</td>
                    <td>{prescription.rawMaterialName}</td>
                    <td>{prescription.groupName}</td>
                    <td>
                      <span className={prescription.Active ? styles.activeStatus : styles.inactiveStatus}>
                        {prescription.Active ? t.active : t.inactive}
                      </span>
                    </td>
                    <td>
                      <button 
                        className={styles.selectButton}
                        onClick={() => handleSelectPrescription(prescription)}
                      >
                        {t.select}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        {!loading && prescriptions.length > 0 && (
          <div className={styles.pagination}>
            <button 
              onClick={() => setPage(prev => Math.max(prev - 1, 1))} 
              disabled={page === 1}
            >
              &lt;
            </button>
            <span>{page} / {totalPages}</span>
            <button 
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))} 
              disabled={page === totalPages}
            >
              &gt;
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrescriptionSelectionModal;
