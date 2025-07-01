import React, { useState, useEffect } from 'react';
import { FiX, FiTrash2, FiPackage, FiUser, FiCalendar, FiHash, FiMove, FiCheck } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import styles from './RawMaterialReserveModal.module.css';

const RawMaterialReserveModal = ({ 
  isOpen, 
  onClose, 
  onConfirm,
  t, 
  selectedOrder 
}) => {
  const [availableStock, setAvailableStock] = useState([
    // Sample available stock data
    {
      id: 1,
      availableAmount: 50.25,
      documentNumber: '5757538',
      supplier: 'ÇELIK A.Ş.',
      acceptDate: '2024-12-15'
    },
    {
      id: 2,
      availableAmount: 75.80,
      documentNumber: '5757539',
      supplier: 'METALURJİ LTD.',
      acceptDate: '2024-12-20'
    },
    {
      id: 3,
      availableAmount: 120.00,
      documentNumber: '5757540',
      supplier: 'DEMİR & ÇELİK',
      acceptDate: '2024-12-25'
    }
  ]);
  
  const [reservedMaterials, setReservedMaterials] = useState([
    // Sample data - this would come from API
    {
      id: 'reserved-1',
      originalId: null,
      usedAmount: 0.06,
      documentNumber: '5757537',
      supplier: 'MERT ÇELİK',
      acceptDate: '2025-01-01'
    }
  ]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [quantityToReserve, setQuantityToReserve] = useState('');
  const [pendingReservation, setPendingReservation] = useState(null);

  // Sample data for required and reserved amounts
  const requiredAmount = selectedOrder?.RMOrderQuantity || selectedOrder?.Quantity || 183.59;
  const reservedAmount = reservedMaterials.reduce((sum, item) => sum + item.usedAmount, 0);
  const rawMaterialName = selectedOrder?.RawMaterialName || 'AA 22 11SMn30';

  // Fetch available stock data
  const fetchAvailableStock = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // TODO: Replace with actual API call
      // const response = await fetch(`http://localhost:5000/api/raw-material-confirmation/available-stock/${selectedOrder?.RawMaterialID}`);
      // const data = await response.json();
      // setAvailableStock(data);
      
      // For now, using sample data above
      
    } catch (error) {
      console.error('Error fetching available stock:', error);
      setError('Failed to load available stock data');
      toast.error(t.failedToLoadStock || 'Failed to load stock data');
    } finally {
      setLoading(false);
    }
  };

  // Load data when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchAvailableStock();
    }
  }, [isOpen]);

  // Handle modal close
  const handleClose = () => {
    setError(null);
    setShowQuantityModal(false);
    setPendingReservation(null);
    onClose();
  };

  // Handle confirm reservation
  const handleConfirm = async () => {
    try {
      setLoading(true);
      
      // Create work order for the reservation
      const workOrderData = {
        orderNumber: parseInt(selectedOrder?.OrderNumber) || selectedOrder?.ID || 1,
        libalProductID: selectedOrder?.libalProductID || selectedOrder?.ID || 1,
        customerProductCode: selectedOrder?.ProductCode || selectedOrder?.CustomerProductCode || 'DEFAULT',
        customerRevision: selectedOrder?.CustomerRevision || null,
        orderDate: new Date().toISOString().split('T')[0], // Today's date
        deliveryDate: selectedOrder?.DeliveryDate || null,
        status: '0'
      };

      console.log('Selected Order Data:', selectedOrder);
      console.log('Work Order Data being sent:', workOrderData);

      // Call API to create work order
      const response = await fetch('http://localhost:5000/api/raw-material-confirmation/create-work-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workOrderData)
      });

      if (!response.ok) {
        throw new Error('Failed to create work order');
      }

      const result = await response.json();
      console.log('Work order created:', result);
      
      // Call the parent's onConfirm function
      if (onConfirm) {
        await onConfirm(reservedMaterials);
      }
      
      toast.success(t.reserveSuccessMessage || 'Material reserved successfully!');
      handleClose();
    } catch (error) {
      console.error('Error confirming reservation:', error);
      toast.error(t.reserveFailedMessage || 'Failed to reserve material');
    } finally {
      setLoading(false);
    }
  };

  // Handle remove reserved item
  const handleRemoveReserved = (itemId) => {
    const removedItem = reservedMaterials.find(item => item.id === itemId);
    
    // If this was moved from available stock, return it back
    if (removedItem && removedItem.originalId) {
      setAvailableStock(prev => [...prev, {
        id: removedItem.originalId,
        availableAmount: removedItem.usedAmount,
        documentNumber: removedItem.documentNumber,
        supplier: removedItem.supplier,
        acceptDate: removedItem.acceptDate
      }]);
    }
    
    setReservedMaterials(prev => prev.filter(item => item.id !== itemId));
    toast.success(t.itemRemovedFromReservation || 'Item removed from reservation');
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, item, source) => {
    setDraggedItem({ ...item, source });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnReserved = (e) => {
    e.preventDefault();
    
    if (draggedItem && draggedItem.source === 'available') {
      // Show quantity selection modal
      setPendingReservation(draggedItem);
      setQuantityToReserve(draggedItem.availableAmount.toString());
      setShowQuantityModal(true);
    }
    
    setDraggedItem(null);
  };

  const handleDropOnAvailable = (e) => {
    e.preventDefault();
    
    if (draggedItem && draggedItem.source === 'reserved') {
      // Move back to available stock
      const reservedItem = draggedItem;
      
      // Remove from reserved
      setReservedMaterials(prev => prev.filter(item => item.id !== reservedItem.id));
      
      // Add back to available (restore or add new)
      if (reservedItem.originalId) {
        setAvailableStock(prev => [...prev, {
          id: reservedItem.originalId,
          availableAmount: reservedItem.usedAmount,
          documentNumber: reservedItem.documentNumber,
          supplier: reservedItem.supplier,
          acceptDate: reservedItem.acceptDate
        }]);
      }
      
      toast.success(t.itemReturnedToStock || 'Item returned to available stock');
    }
    
    setDraggedItem(null);
  };

  // Handle quantity confirmation
  const handleQuantityConfirm = () => {
    const quantity = parseFloat(quantityToReserve);
    
    if (isNaN(quantity) || quantity <= 0) {
      toast.error(t.invalidQuantity || 'Please enter a valid quantity');
      return;
    }
    
    if (quantity > pendingReservation.availableAmount) {
      toast.error(t.quantityExceedsAvailable || 'Quantity exceeds available amount');
      return;
    }
    
    // Remove from available stock
    setAvailableStock(prev => prev.filter(item => item.id !== pendingReservation.id));
    
    // Add to reserved materials
    const newReservedItem = {
      id: `reserved-${Date.now()}`,
      originalId: pendingReservation.id,
      usedAmount: quantity,
      documentNumber: pendingReservation.documentNumber,
      supplier: pendingReservation.supplier,
      acceptDate: pendingReservation.acceptDate
    };
    
    setReservedMaterials(prev => [...prev, newReservedItem]);
    
    // If there's remaining quantity, add it back to available stock
    const remainingQuantity = pendingReservation.availableAmount - quantity;
    if (remainingQuantity > 0) {
      setAvailableStock(prev => [...prev, {
        ...pendingReservation,
        availableAmount: remainingQuantity
      }]);
    }
    
    toast.success(t.materialReserved || `${quantity} kg reserved successfully`);
    
    // Close quantity modal
    setShowQuantityModal(false);
    setPendingReservation(null);
    setQuantityToReserve('');
  };

  // Handle quantity modal close
  const handleQuantityCancel = () => {
    setShowQuantityModal(false);
    setPendingReservation(null);
    setQuantityToReserve('');
  };

  if (!isOpen) return null;

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4ade80',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <div className={styles.modalOverlay}>
        <div className={styles.modalContent}>
          <div className={styles.modalHeader}>
            <h2>{t.rawMaterialReserve || 'Ham Malzeme Rezerve'}</h2>
            <button className={styles.closeButton} onClick={handleClose}>
              <FiX />
            </button>
          </div>

          <div className={styles.modalBody}>
            {/* Material Info Section */}
            <div className={styles.materialInfo}>
              <div className={styles.materialName}>
                <FiPackage className={styles.materialIcon} />
                <span className={styles.materialLabel}>
                  {t.rawMaterialName || 'Ham Malzeme Adı'}: 
                </span>
                <span className={styles.materialValue}>{rawMaterialName}</span>
              </div>
              <div className={styles.amountInfo}>
                <span className={styles.requiredAmount}>
                  {t.requiredAmount || 'Gereken Miktar'}: {requiredAmount} kg
                </span>
                <span className={styles.reservedAmount}>
                  {t.reservedAmount || 'Rezerve Edilen Miktar'}: {reservedAmount.toFixed(2)} kg
                </span>
              </div>
            </div>

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            {/* Drag and Drop Instructions */}
            <div className={styles.instructionBanner}>
              <FiMove className={styles.instructionIcon} />
              <span>{t.dragDropInstruction || 'Drag items from Available Stock to Reserved Materials to reserve them'}</span>
            </div>

            {/* Main Content - Two Sections */}
            <div className={styles.contentSections}>
              {/* Available Stock Section */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>
                  {t.availableStock || 'Stoktaki Ham Malzemeler'}
                </h3>
                <div 
                  className={styles.tableContainer}
                  onDrop={handleDropOnAvailable}
                  onDragOver={handleDragOver}
                >
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th></th>
                        <th>{t.availableStock || 'Kullanılabilir Stok'}</th>
                        <th>{t.documentNumber || 'Döküm Numarası'}</th>
                        <th>{t.supplier || 'Tedarikçi'}</th>
                        <th>{t.acceptDate || 'Kabul Tarihi'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className={styles.loadingCell}>
                            {t.loadingText || 'Yükleniyor...'}
                          </td>
                        </tr>
                      ) : availableStock.length === 0 ? (
                        <tr>
                          <td colSpan="5" className={styles.noDataCell}>
                            {t.noRowsToShow || 'No Rows To Show'}
                          </td>
                        </tr>
                      ) : (
                        availableStock.map(item => (
                          <tr 
                            key={item.id} 
                            className={`${styles.tableRow} ${styles.draggableRow}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item, 'available')}
                          >
                            <td className={styles.dragHandle}>
                              <FiMove className={styles.dragIcon} />
                            </td>
                            <td>
                              <span className={styles.amountValue}>{item.availableAmount} kg</span>
                            </td>
                            <td>
                              <span className={styles.documentValue}>{item.documentNumber}</span>
                            </td>
                            <td>
                              <span className={styles.supplierValue}>{item.supplier}</span>
                            </td>
                            <td>
                              <span className={styles.dateValue}>{item.acceptDate}</span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reserved Materials Section */}
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>
                  {t.reservedMaterials || 'Rezerve Edilen Ham Malzemeler'}
                </h3>
                <div 
                  className={styles.tableContainer}
                  onDrop={handleDropOnReserved}
                  onDragOver={handleDragOver}
                >
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th></th>
                        <th>{t.usedAmount || 'Kullanılan'}</th>
                        <th>{t.documentNumber || 'Döküm Numarası'}</th>
                        <th>{t.supplier || 'Tedarikçi'}</th>
                        <th>{t.acceptDate || 'Kabul Tarihi'}</th>
                        <th className={styles.actionColumn}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservedMaterials.length === 0 ? (
                        <tr>
                          <td colSpan="6" className={styles.noDataCell}>
                            <div className={styles.dropZone}>
                              <FiPackage className={styles.dropZoneIcon} />
                              <span>{t.dropHereToReserve || 'Drop materials here to reserve them'}</span>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        reservedMaterials.map(item => (
                          <tr 
                            key={item.id} 
                            className={`${styles.tableRow} ${styles.draggableRow}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item, 'reserved')}
                          >
                            <td className={styles.dragHandle}>
                              <FiMove className={styles.dragIcon} />
                            </td>
                            <td>
                              <span className={styles.amountValue}>{item.usedAmount} kg</span>
                            </td>
                            <td>
                              <span className={styles.documentValue}>{item.documentNumber}</span>
                            </td>
                            <td>
                              <span className={styles.supplierValue}>{item.supplier}</span>
                            </td>
                            <td>
                              <span className={styles.dateValue}>{item.acceptDate}</span>
                            </td>
                            <td className={styles.actionColumn}>
                              <button
                                className={styles.deleteButton}
                                onClick={() => handleRemoveReserved(item.id)}
                                title={t.deleteReservation || 'Rezervasyonu Sil'}
                              >
                                <FiTrash2 />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button
              className={`${styles.footerButton} ${styles.cancelButton}`}
              onClick={handleClose}
              disabled={loading}
            >
              {t.closeButton || 'Kapat'}
            </button>
            <button
              className={`${styles.footerButton} ${styles.confirmButton}`}
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? (t.confirming || 'Onaylanıyor...') : (t.confirmButton || 'Onayla')}
            </button>
          </div>
        </div>
      </div>

      {/* Quantity Selection Modal */}
      {showQuantityModal && pendingReservation && (
        <div className={styles.quantityModalOverlay}>
          <div className={styles.quantityModal}>
            <div className={styles.quantityModalHeader}>
              <h3>{t.selectQuantity || 'Miktar Seçin'}</h3>
            </div>
            <div className={styles.quantityModalBody}>
              <p>
                {t.availableAmount || 'Mevcut Miktar'}: <strong>{pendingReservation.availableAmount} kg</strong>
              </p>
              <p>
                {t.supplier || 'Tedarikçi'}: <strong>{pendingReservation.supplier}</strong>
              </p>
              <div className={styles.quantityInputGroup}>
                <label>{t.quantityToReserve || 'Rezerve Edilecek Miktar'}:</label>
                <div className={styles.quantityInputWrapper}>
                  <input
                    type="number"
                    value={quantityToReserve}
                    onChange={(e) => setQuantityToReserve(e.target.value)}
                    min="0"
                    max={pendingReservation.availableAmount}
                    step="0.01"
                    className={styles.quantityInput}
                    placeholder="0.00"
                  />
                  <span className={styles.quantityUnit}>kg</span>
                </div>
              </div>
            </div>
            <div className={styles.quantityModalFooter}>
              <button
                className={`${styles.quantityButton} ${styles.quantityCancelButton}`}
                onClick={handleQuantityCancel}
              >
                {t.cancelButton || 'İptal'}
              </button>
              <button
                className={`${styles.quantityButton} ${styles.quantityConfirmButton}`}
                onClick={handleQuantityConfirm}
              >
                <FiCheck />
                {t.confirmButton || 'Onayla'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RawMaterialReserveModal; 