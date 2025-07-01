import React, { useRef, useState, useEffect } from 'react';
import styles from './RMStandardsModal.module.css';
import axios from 'axios';
import AddStandardModal from './AddStandardModal';
import EditStandardModal from './EditStandardModal';

const RMStandardsModal = ({ isOpen, onClose }) => {
  const contentRef = useRef(null);
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStandard, setEditingStandard] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchStandards();
    }
  }, [isOpen]);

  const fetchStandards = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/raw-material-management/standards');
      setStandards(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching raw material standards:', err);
      setError('Failed to load standards. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (standard) => {
    setEditingStandard(standard);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingStandard(null);
  };

  const handleStandardAdded = () => {
    // Refresh the standards list when a new standard is added
    fetchStandards();
  };

  const handleStandardUpdated = (updatedStandard) => {
    // Update the local state with the updated standard
    setStandards(prev => prev.map(s => 
      s.id === updatedStandard.id ? updatedStandard : s
    ));
  };

  const handleToggleStatus = async (id) => {
    if (actionLoading) return;
    
    const standard = standards.find(s => s.id === id);
    if (!standard) return;
    
    const currentStatus = standard.status?.toUpperCase() === 'AKTIF';
    const newStatus = !currentStatus;
    
    setActionLoading(true);
    try {
      await axios.patch(`/api/raw-material-management/standards/${id}/status`, {
        active: newStatus
      });
      
      // Update local state
      setStandards(prev => prev.map(s => {
        if (s.id === id) {
          return {
            ...s,
            status: newStatus ? 'aktif' : 'pasif'
          };
        }
        return s;
      }));
      
    } catch (err) {
      console.error('Error updating standard status:', err);
      alert('Durum değiştirilemedi. Lütfen tekrar deneyin.');
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;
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
        <div className={styles.modalContent} ref={contentRef} style={{ minWidth: 700, maxWidth: '95vw', padding: '2.2rem 2.2rem 1.5rem 2.2rem' }}>
          <div className={styles.modalHeader}>
            <div className={styles.modalTitle}>Ham Malzeme Standart Bilgileri</div>
            <div className={styles.modalDivider}></div>
            <button className={styles.addButton} onClick={handleOpenAddModal}>
              <span style={{ fontSize: 20, marginRight: 8 }}>+</span> Yeni Standart Ekle
            </button>
          </div>
          
          <div className={styles.tableContainer}>
            {loading ? (
              <div className={styles.loading}>Yükleniyor...</div>
            ) : error ? (
              <div className={styles.error}>{error}</div>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Standart Adı</th>
                    <th>Bilgi</th>
                    <th>Durum</th>
                    <th>Oluşturulma Tarihi</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {standards.length === 0 ? (
                    <tr>
                      <td colSpan="5" className={styles.noData}>Hiç standart bulunamadı</td>
                    </tr>
                  ) : (
                    standards.map((standard) => (
                      <tr key={standard.id}>
                        <td className={styles.nameCell}>{standard.standardName}</td>
                        <td><span className={styles.infoCell}>{standard.info}</span></td>
                        <td>
                          <span className={standard.status?.toUpperCase() === 'PASIF' ? styles.statusBadgeInactive : styles.statusBadge}>{standard.status}</span>
                        </td>
                        <td>{standard.createdDate ? new Date(standard.createdDate).toLocaleDateString() : '-'}</td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button 
                              className={styles.editButton}
                              onClick={() => handleOpenEditModal(standard)}
                              disabled={actionLoading}
                            >
                              Düzenle
                            </button>
                            <button 
                              className={styles.toggleStatusButton}
                              onClick={() => handleToggleStatus(standard.id)}
                              disabled={actionLoading}
                            >
                              {standard.status?.toUpperCase() === 'AKTIF' ? 'Pasif Yap' : 'Aktif Yap'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
          <button onClick={onClose} className={styles.closeButton}>Kapat</button>
        </div>
      </div>
      
      <AddStandardModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        onStandardAdded={handleStandardAdded}
      />
      
      <EditStandardModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onStandardUpdated={handleStandardUpdated}
        standard={editingStandard}
      />
    </>
  );
};

export default RMStandardsModal; 