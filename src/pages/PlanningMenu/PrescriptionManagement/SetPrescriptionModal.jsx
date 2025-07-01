import React, { useState, useEffect } from 'react';
import styles from './SetPrescriptionModal.module.css';
import { FiX, FiEdit, FiCheckCircle, FiStar, FiHeart, FiPlus, FiList } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';
import EditPrescriptionModal from './EditPrescriptionModal';
import PrescriptionSelectionModal from './PrescriptionSelectionModal';

const translations = {
  en: {
    title: 'Set Prescription',
    close: 'Close',
    choose: 'Choose',
    edit: 'Edit',
    status: 'Status',
    quickConfirm: 'Quick Confirm',
    makeFavorite: 'Make Favorite',
    addFromPrescription: 'Add from Prescription',
    addNewPrescription: 'Add New Prescription',
    prescriptionAdded: 'Prescription added successfully',
    variationNumber: 'Variation Number',
    productCode: 'Product Code',
    material: 'Material',
    group: 'Group',
    form: 'Form',
    measure: 'Measure (mm)',
    standard: 'Standard',
    favorite: 'Favorite',
    orderNumber: 'Order Number',
    noData: 'No prescription data available',
    orderInfo: 'Order Info',
    orderId: 'Order ID',
    productInfo: 'Product Information',
    productId: 'Product ID',
    loading: 'Loading...',
    rawMaterialInfo: 'Raw Material Information',
    rawMaterialId: 'Raw Material ID',
    rawMaterialName: 'Material Name',
    groupId: 'Group ID',
    groupName: 'Group Name',
    standardId: 'Standard ID',
    standardName: 'Standard Name',
    prescriptionStatus: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    createdDate: 'Created Date'
  },
  tr: {
    title: 'Reçete Ayarla',
    close: 'Kapat',
    choose: 'Seç',
    edit: 'Düzenle',
    status: 'Durum',
    quickConfirm: 'Hızlı Onay',
    makeFavorite: 'Favori Yap',
    addFromPrescription: 'Reçeteden Ekle',
    addNewPrescription: 'Yeni Reçete Ekle',
    prescriptionAdded: 'Reçete başarıyla eklendi',
    variationNumber: 'Varyasyon No',
    productCode: 'Ürün Kodu',
    material: 'Malzeme',
    group: 'Grup',
    form: 'Form',
    measure: 'Ölçü (mm)',
    standard: 'Standart',
    favorite: 'Favori',
    orderNumber: 'Sipariş Numarası',
    noData: 'Reçete verisi bulunamadı',
    orderInfo: 'Sipariş Bilgisi',
    orderId: 'Sipariş ID',
    productInfo: 'Ürün Bilgisi',
    productId: 'Ürün ID',
    loading: 'Yükleniyor...',
    rawMaterialInfo: 'Ham Madde Bilgisi',
    rawMaterialId: 'Ham Madde ID',
    rawMaterialName: 'Malzeme Adı',
    groupId: 'Grup ID',
    groupName: 'Grup Adı',
    standardId: 'Standart ID',
    standardName: 'Standart Adı',
    prescriptionStatus: 'Durum',
    active: 'Aktif',
    inactive: 'Pasif',
    createdDate: 'Oluşturulma Tarihi'
  },
};

const actionButtons = [
  { key: 'edit', icon: FiEdit, color: '#6b7280', bg: '#e5e7eb' },
  { key: 'status', icon: FiCheckCircle, color: '#22C55E', bg: '#e0fbe6' },
  { key: 'quickConfirm', icon: FiCheckCircle, color: '#3b82f6', bg: '#dbeafe' },
  { key: 'makeFavorite', icon: FiHeart, color: '#ef4444', bg: '#fee2e2' },
];

const SetPrescriptionModal = ({ isOpen, onClose, prescription, onConfirm }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rows, setRows] = useState([]);
  const [orderInfo, setOrderInfo] = useState(null);
  const [orderProducts, setOrderProducts] = useState([]);
  const [rawMaterials, setRawMaterials] = useState({});
  const [measureValues, setMeasureValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [buttonLoading, setButtonLoading] = useState({
    status: false,
    makeFavorite: false
  });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPrescriptionSelectionModalOpen, setIsPrescriptionSelectionModalOpen] = useState(false);
  const [selectedPrescriptionForEdit, setSelectedPrescriptionForEdit] = useState(null);
  const [allPrescriptions, setAllPrescriptions] = useState({}); // Store all prescriptions by productID

  // Fetch prescriptions when the modal opens
  useEffect(() => {
    // Clear error when modal opens
    setError(null);
    
    if (isOpen && prescription && prescription.libalProductID) {
      setLoading(true);
      setOrderInfo(null);
      setOrderProducts([]);
      setRawMaterials({});
      setAllPrescriptions({});
      
      // Directly fetch prescriptions for the specific libalProductID
      fetchPrescriptionsByProductId(prescription.libalProductID).then(() => {
        setLoading(false);
      }).catch(err => {
        console.error('Error fetching prescriptions:', err);
        setError('Failed to fetch prescriptions');
        setLoading(false);
      });
      
    } else if (isOpen && prescription && prescription.orderNumber) {
      // Fallback to order-based fetching if no libalProductID
      setLoading(true);
      setOrderInfo(null);
      setOrderProducts([]);
      setRawMaterials({});
      setAllPrescriptions({});
      
      const fetchOrderInfo = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/api/prescriptions/order/find-by-number/${prescription.orderNumber}`);
          setOrderInfo(response.data);
          console.log('Order info found:', response.data);
          
          // Now fetch products for this order
          if (response.data && response.data.ID) {
            await fetchOrderProducts(response.data.ID);
          }
        } catch (err) {
          console.error('Error fetching order info:', err);
          setError(err.response?.data?.error || 'Failed to fetch order info');
          setLoading(false);
        }
      };
      
      fetchOrderInfo();
    } else {
      setOrderInfo(null);
      setOrderProducts([]);
      setRawMaterials({});
      setAllPrescriptions({});
    }
  }, [isOpen, prescription]);
  
  // Fetch products for an order
  const fetchOrderProducts = async (orderID) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/prescriptions/order/products/${orderID}`);
      setOrderProducts(response.data);
      console.log('Order products found:', response.data);
      
      // Fetch prescriptions for each product
      if (response.data && response.data.length > 0) {
        const fetchPromises = response.data.map(product => {
          if (product.libalProductID) {
            return fetchPrescriptionsByProductId(product.libalProductID);
          }
          return Promise.resolve();
        });
        
        await Promise.all(fetchPromises);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching order products:', err);
      setError(err.response?.data?.error || 'Failed to fetch product information');
      setLoading(false);
    }
  };
  
  // Fetch all prescriptions with the same libalProductID
  const fetchPrescriptionsByProductId = async (libalProductID) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/prescriptions/by-product/${libalProductID}`);
      console.log(`Found ${response.data.length} prescriptions for libalProductID ${libalProductID}:`, response.data);
      
      // Store prescriptions by product ID
      setAllPrescriptions(prev => ({
        ...prev,
        [libalProductID]: response.data
      }));
      
      return response.data;
    } catch (err) {
      console.error(`Error fetching prescriptions for product ${libalProductID}:`, err);
      return [];
    }
  };

  // Update rows when prescriptions data changes
  useEffect(() => {
    if (Object.keys(allPrescriptions).length > 0) {
      const newRows = [];
      
      // Process each product's prescriptions
      Object.entries(allPrescriptions).forEach(([productId, prescriptions]) => {
        prescriptions.forEach((prescription) => {
          // Debug: Log form data for each prescription
          console.log('=== PRESCRIPTION ROW CONSTRUCTION DEBUG ===');
          console.log('Prescription ID:', prescription.ID);
          console.log('rawMaterialFormID:', prescription.rawMaterialFormID);
          console.log('rawMaterialFormName:', prescription.rawMaterialFormName);
          console.log('measureValues:', prescription.measureValues);
          console.log('rawMaterialMeasureType:', prescription.rawMaterialMeasureType);
          console.log('Full prescription object:', prescription);
          console.log('==========================================');
          
          newRows.push({
            variationNumber: prescription.variationNumber || 1,
            productCode: String(prescription.libalProductID || '-'),
            material: prescription.rawMaterialName || '-',
            group: prescription.groupName || '-',
            form: prescription.rawMaterialFormID || '-',
            materialForm: prescription.rawMaterialFormName || 'AA',
            measure: prescription.rawMaterialQuantity ? String(prescription.rawMaterialQuantity) : '-',
            standard: prescription.StandardName || '-',
            favorite: prescription.isFavorite === 1,
            status: prescription.Active === 1,
            orderNumber: prescription.orderNumber || orderInfo?.orderNo || prescription?.orderNumber || '-',
            orderQuantity: orderInfo?.orderQuantity || null, // Include orderQuantity from orderInfo
            productId: prescription.libalProductID,
            prescriptionId: prescription.ID,
            rawMaterialId: prescription.rawMaterialID || '-',
            rawMaterialName: prescription.rawMaterialName || '-',
            groupName: prescription.groupName || '-',
            standardName: prescription.StandardName || '-',
            rawMaterialQuantity: prescription.rawMaterialQuantity || '',
            prescriptionDbId: prescription.ID || '-',
            createdDate: prescription.createdDate ? new Date(prescription.createdDate).toLocaleString() : '-',
            measureValues: prescription.measureValues || '',
            rawMaterialMeasureType: prescription.rawMaterialMeasureType || ''
          });
        });
      });
      
      setRows(newRows);
    }
  }, [allPrescriptions, orderInfo, prescription]);

  // Handlers for status and favorite buttons
  const handleStatusUpdate = async () => {
    if (!rows.length || selectedIdx === undefined) return;
    
    const selectedRow = rows[selectedIdx];
    const prescriptionDbId = selectedRow.prescriptionDbId;
    
    if (!prescriptionDbId || prescriptionDbId === '-') {
      console.error('No valid prescription ID found');
      return;
    }
    
    try {
      setButtonLoading(prev => ({ ...prev, status: true }));
      
      // Toggle the status (Active field)
      const newStatus = !selectedRow.status;
      
      const response = await axios.put(`http://localhost:5000/api/prescriptions/status/${prescriptionDbId}`, {
        status: newStatus
      });
      
      console.log('Status update response:', response.data);
      
      // Update the row in the UI
      const updatedRows = [...rows];
      updatedRows[selectedIdx] = {
        ...selectedRow,
        status: newStatus
      };
      setRows(updatedRows);
      
    } catch (err) {
      console.error('Error updating prescription status:', err);
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setButtonLoading(prev => ({ ...prev, status: false }));
    }
  };
  
  const handleFavoriteUpdate = async () => {
    if (!rows.length || selectedIdx === undefined) return;
    
    const selectedRow = rows[selectedIdx];
    const prescriptionDbId = selectedRow.prescriptionDbId;
    
    if (!prescriptionDbId || prescriptionDbId === '-') {
      console.error('No valid prescription ID found');
      return;
    }
    
    try {
      setButtonLoading(prev => ({ ...prev, makeFavorite: true }));
      
      // Toggle the favorite status
      const newFavoriteStatus = !selectedRow.favorite;
      
      const response = await axios.put(`http://localhost:5000/api/prescriptions/favorite/${prescriptionDbId}`, {
        isFavorite: newFavoriteStatus
      });
      
      console.log('Favorite update response:', response.data);
      
      // Update rows: if making this a favorite, unfavorite others with same productId
      const updatedRows = rows.map((row, idx) => {
        if (newFavoriteStatus && row.productId === selectedRow.productId) {
          // When making a favorite, only the selected one should be favorite
          return {
            ...row,
            favorite: idx === selectedIdx
          };
        } else if (idx === selectedIdx) {
          // Just toggle the selected row
          return {
            ...row,
            favorite: newFavoriteStatus
          };
        }
        return row;
      });
      
      setRows(updatedRows);
      
    } catch (err) {
      console.error('Error updating prescription favorite status:', err);
      setError(err.response?.data?.error || 'Failed to update favorite status');
    } finally {
      setButtonLoading(prev => ({ ...prev, makeFavorite: false }));
    }
  };

  // Handle edit prescription
  const handleEdit = () => {
    if (!rows.length || selectedIdx === undefined) return;
    
    const selectedRow = rows[selectedIdx];
    
    // Debug: Log the Raw Material Form information
    console.log('=== RAW MATERIAL FORM DEBUG ===');
    console.log('Selected row data:', selectedRow);
    console.log('Raw Material Form ID (from selectedRow.form):', selectedRow.form);
    console.log('Raw Material Form Name (from selectedRow.materialForm):', selectedRow.materialForm || 'NOT SET');
    console.log('Full selectedRow object:', JSON.stringify(selectedRow, null, 2));
    console.log('==============================');
    
    // Preserve the original orderNo from the parent prescription
    const prescriptionWithOrderNo = {
      ...selectedRow,
      orderNumber: prescription?.orderNumber || selectedRow.orderNumber,
      // Add materialForm field for EditPrescriptionModal
      materialForm: selectedRow.materialForm || selectedRow.form || 'AA'
    };
    
    console.log('SetPrescriptionModal passing prescription to EditPrescriptionModal with orderNo:', prescriptionWithOrderNo.orderNumber || 'No order number available');
    console.log('Raw Material Form being passed to EditPrescriptionModal:', prescriptionWithOrderNo.materialForm);
    
    setSelectedPrescriptionForEdit(prescriptionWithOrderNo);
    setIsEditModalOpen(true);
  };
  
  // Handle save prescription after edit
  const handleSaveEdit = (editedData) => {
    console.log('Edited prescription data:', editedData);
    
    // Refresh the prescriptions list using the libalProductID from the original prescription prop
    const productIdToRefresh = prescription?.libalProductID || editedData.libalProductID;
    if (productIdToRefresh) {
      fetchPrescriptionsByProductId(productIdToRefresh);
    }
    
    setIsEditModalOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <span className={styles.title}>
            {t.title} {prescription ? 
              (prescription.libalProductID ? 
                `- Product ID: ${prescription.libalProductID}` : 
                `- ${prescription.orderNumber || prescription.ID}`) 
              : ''
            }
          </span>
          <div className={styles.headerButtons}>
            <button 
              className={styles.actionButton} 
              onClick={() => setIsPrescriptionSelectionModalOpen(true)}
              title={t.addFromPrescription}
            >
              <FiList size={16} style={{ marginRight: 5 }} /> {t.addFromPrescription}
            </button>
            <button 
              className={styles.actionButton} 
              onClick={() => {
                // Get the libalProductID from the current prescription
                const currentLibalProductID = prescription?.libalProductID || 
                  (orderProducts.length > 0 ? orderProducts[0].libalProductID : null);
                
                if (!currentLibalProductID) {
                  console.error('No libalProductID available for new prescription');
                  setError('Cannot create new prescription: No product ID available');
                  // Clear error after 5 seconds
                  setTimeout(() => setError(null), 5000);
                  return;
                }
                
                setSelectedPrescriptionForEdit({
                  // Initialize with empty values for a new prescription
                  rawMaterialID: null,
                  rawMaterialName: '',
                  rawMaterialGroup: '',
                  rawMaterialGroupID: null,
                  rawMaterialStandard: '',
                  rawMaterialStandardID: null,
                  rawMaterialStandardNO: '',
                  specificWeight: null,
                  info: '',
                  active: true,
                  quantity: '',
                  measurementUnit: 'kg',
                  materialForm: 'AA',
                  length: '',
                  libalProductID: currentLibalProductID,
                  isNewPrescription: true,  // Flag to indicate this is a new prescription
                  prescriptionDbId: null,    // Explicitly set to null for new prescriptions
                  orderNumber: prescription?.orderNumber // Preserve the original orderNo
                });
                setIsEditModalOpen(true);
              }}
              title={t.addNewPrescription}
            >
              <FiPlus size={16} style={{ marginRight: 5 }} /> {t.addNewPrescription}
            </button>
            <button className={styles.closeButton} onClick={onClose} title={t.close}>
              <FiX size={22} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className={styles.loadingSection}>
            <p>{t.loading}</p>
          </div>
        ) : (
          <>
            {error && (
              <div className={styles.errorSection}>
                <p style={{ color: '#ef4444', margin: '10px 20px' }}>{error}</p>
              </div>
            )}
            {prescription && (
              <div className={styles.currentProduct}>
                <div className={styles.productTitle}>
                  {prescription.customerProductCode || 
                   prescription.libalProductID || 
                   prescription.libalProductCode || '-'}
                </div>
              </div>
            )}
          </>
        )}

        <div className={styles.actionRow}>
          {actionButtons.map(btn => (
            <button
              key={btn.key}
              className={styles.actionBtn}
              style={{ 
                backgroundColor: btn.bg, 
                color: btn.color,
                opacity: buttonLoading[btn.key] ? 0.7 : 1,
                cursor: buttonLoading[btn.key] ? 'not-allowed' : 'pointer'
              }}
              onClick={() => {
                if (buttonLoading[btn.key]) return;
                
                if (btn.key === 'status') {
                  handleStatusUpdate();
                } else if (btn.key === 'makeFavorite') {
                  handleFavoriteUpdate();
                } else if (btn.key === 'edit') {
                  handleEdit();
                } else {
                  console.log(`${btn.key} clicked`);
                }
              }}
              disabled={buttonLoading[btn.key] || rows.length === 0}
            >
              <btn.icon size={18} style={{ marginRight: 6 }} />
              {buttonLoading[btn.key] ? `${t[btn.key]}...` : t[btn.key]}
            </button>
          ))}
        </div>
        <div className={styles.tableWrapper}>
          {loading ? (
            <div className={styles.loadingMessage}>{t.loading}</div>
          ) : rows.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{t.variationNumber}</th>
                  <th>{t.productCode}</th>
                  <th>{t.rawMaterialId}</th>
                  <th>{t.material}</th>
                  <th>{t.measure}</th>
                  <th>{t.createdDate || 'Created Date'}</th>
                  <th>{t.prescriptionStatus}</th>
                  <th>{t.favorite}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr
                    key={`${row.prescriptionDbId}-${idx}`}
                    className={selectedIdx === idx ? styles.selectedRow : ''}
                    onClick={() => setSelectedIdx(idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>{row.variationNumber || 1}</td>
                    <td>{row.productCode || '-'}</td>
                    <td>{row.rawMaterialId || '-'}</td>
                    <td>{row.material || '-'}</td>
                    <td>{row.measure || '-'}</td>
                    <td>{row.createdDate || '-'}</td>
                    <td style={{ color: row.status ? '#22C55E' : '#ef4444' }}>
                      {row.status ? t.active : t.inactive}
                    </td>
                    <td>{row.favorite ? <FiStar color="#ef4444" /> : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.noDataMessage}>{error || t.noData}</div>
          )}
        </div>
        <div className={styles.footerRow}>
          <button className={styles.footerCloseBtn} onClick={onClose}>{t.close}</button>
          <button 
            className={styles.footerChooseBtn} 
            onClick={() => {
              if (onConfirm && rows.length > 0) {
                const selectedRow = rows[selectedIdx];
                // Ensure libalProductID is included in the returned data
                const prescriptionData = {
                  ...selectedRow,
                  libalProductID: selectedRow.productId || selectedRow.libalProductID // Ensure we have libalProductID
                };
                console.log('Confirming prescription with libalProductID:', prescriptionData.libalProductID);
                onConfirm(prescriptionData);
              }
            }}
            disabled={rows.length === 0 || loading}
          >
            {t.choose}
          </button>
        </div>
      </div>
      
      {/* Edit Prescription Modal */}
      {isEditModalOpen && console.log('Data passed to EditPrescriptionModal:', selectedPrescriptionForEdit || rows[selectedIdx])}
      <EditPrescriptionModal 
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedPrescriptionForEdit(null);
          setError(null); // Clear any errors
        }}
        prescription={selectedPrescriptionForEdit || rows[selectedIdx]}
        onSave={(updatedPrescription) => {
          setIsEditModalOpen(false);
          setSelectedPrescriptionForEdit(null);
          
          console.log('Prescription saved:', updatedPrescription);
          
          // Refresh the list of prescriptions for the current product
          const productIdToRefresh = prescription?.libalProductID || updatedPrescription.libalProductID;
          if (productIdToRefresh) {
            fetchPrescriptionsByProductId(productIdToRefresh);
          }
        }}
      />
      
      {/* Prescription Selection Modal */}
      <PrescriptionSelectionModal
        isOpen={isPrescriptionSelectionModalOpen}
        onClose={() => setIsPrescriptionSelectionModalOpen(false)}
        onSelectPrescription={(selectedPrescription) => {
          // Ensure the selected prescription has the current libalProductID and original orderNo
          const prescriptionWithProductId = {
            ...selectedPrescription,
            libalProductID: prescription?.libalProductID || selectedPrescription.libalProductID,
            isNewFromTemplate: true,  // Flag to indicate this is a new prescription from template
            orderNumber: prescription?.orderNumber // Preserve the original orderNo
          };
          setSelectedPrescriptionForEdit(prescriptionWithProductId);
          setIsPrescriptionSelectionModalOpen(false);
          setIsEditModalOpen(true);
        }}
      />
    </div>
  );
};

export default SetPrescriptionModal;