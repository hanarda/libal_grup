import React, { useRef, useState, useEffect } from 'react';
import styles from './RMFormsModal.module.css';
import axios from 'axios';
import AddFormModal from './AddFormModal';
import EditFormModal from './EditFormModal';

const RMFormsModal = ({ isOpen, onClose }) => {
  const contentRef = useRef(null);
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingForm, setEditingForm] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchForms();
    }
  }, [isOpen]);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/raw-material-management/forms');
      setForms(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching raw material forms:', err);
      setError('Failed to load forms. Please try again.');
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

  const handleOpenEditModal = (form) => {
    setEditingForm(form);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingForm(null);
  };

  const handleFormAdded = () => {
    // Refresh the forms list when a new form is added
    fetchForms();
  };

  const handleFormUpdated = (updatedForm) => {
    // Update the local state with the updated form
    setForms(prev => prev.map(f => 
      f.id === updatedForm.id ? updatedForm : f
    ));
    
    // Refresh the forms list to ensure we have the latest data including any measurement rows changes
    fetchForms();
  };

  const handleToggleStatus = async (id) => {
    if (actionLoading) return;
    
    const form = forms.find(f => f.id === id);
    if (!form) return;
    
    const currentStatus = form.status?.toUpperCase() === 'AKTIF';
    const newStatus = !currentStatus;
    
    setActionLoading(true);
    try {
      await axios.patch(`/api/raw-material-management/forms/${id}/status`, {
        active: newStatus
      });
      
      // Update local state
      setForms(prev => prev.map(f => {
        if (f.id === id) {
          return {
            ...f,
            status: newStatus ? 'aktif' : 'pasif'
          };
        }
        return f;
      }));
      
    } catch (err) {
      console.error('Error updating form status:', err);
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
            <div className={styles.modalTitle}>Ham Malzeme Biçim Bilgileri</div>
            <div className={styles.modalDivider}></div>
            <button className={styles.addButton} onClick={handleOpenAddModal}>
              <span style={{ fontSize: 20, marginRight: 8 }}>+</span> Yeni Biçim Ekle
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
                    <th>Biçim Adı</th>
                    <th>Bilgi</th>
                    <th>Durum</th>
                    <th>Oluşturulma Tarihi</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {forms.length === 0 ? (
                    <tr>
                      <td colSpan="5" className={styles.noData}>Hiç biçim bulunamadı</td>
                    </tr>
                  ) : (
                    forms.map((form) => (
                      <tr key={form.id}>
                        <td className={styles.nameCell}>{form.formName}</td>
                        <td><span className={styles.infoCell}>{form.info}</span></td>
                        <td>
                          <span className={form.status?.toUpperCase() === 'PASIF' ? styles.statusBadgeInactive : styles.statusBadge}>{form.status}</span>
                        </td>
                        <td>{form.createdDate ? new Date(form.createdDate).toLocaleDateString() : '-'}</td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button 
                              className={styles.editButton}
                              onClick={() => handleOpenEditModal(form)}
                              disabled={actionLoading}
                            >
                              Düzenle
                            </button>
                            <button 
                              className={styles.toggleStatusButton}
                              onClick={() => handleToggleStatus(form.id)}
                              disabled={actionLoading}
                            >
                              {form.status?.toUpperCase() === 'AKTIF' ? 'Pasif Yap' : 'Aktif Yap'}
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
      
      <AddFormModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        onFormAdded={handleFormAdded}
      />
      
      <EditFormModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onFormUpdated={handleFormUpdated}
        form={editingForm}
      />
    </>
  );
};

export default RMFormsModal; 