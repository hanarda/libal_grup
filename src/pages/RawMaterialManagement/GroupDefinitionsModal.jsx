import React, { useRef, useState, useEffect } from 'react';
import styles from './GroupDefinitionsModal.module.css';
import axios from 'axios';
import AddGroupModal from './AddGroupModal';
import EditGroupModal from './EditGroupModal';

const GroupDefinitionsModal = ({ isOpen, onClose }) => {
  const contentRef = useRef(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchGroups();
    }
  }, [isOpen]);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/raw-material-management/groups');
      setGroups(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching raw material groups:', err);
      setError('Failed to load groups. Please try again.');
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

  const handleOpenEditModal = (group) => {
    setEditingGroup(group);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingGroup(null);
  };

  const handleGroupAdded = () => {
    // Refresh the groups list when a new group is added
    fetchGroups();
  };

  const handleGroupUpdated = (updatedGroup) => {
    // Update the local state with the updated group
    setGroups(prev => prev.map(g => 
      g.id === updatedGroup.id ? updatedGroup : g
    ));
  };

  const handleToggleStatus = async (id) => {
    if (actionLoading) return;
    
    const group = groups.find(g => g.id === id);
    if (!group) return;
    
    const currentStatus = group.status?.toUpperCase() === 'AKTIF';
    const newStatus = !currentStatus;
    
    setActionLoading(true);
    try {
      await axios.patch(`/api/raw-material-management/groups/${id}/status`, {
        active: newStatus
      });
      
      // Update local state
      setGroups(prev => prev.map(g => {
        if (g.id === id) {
          return {
            ...g,
            status: newStatus ? 'aktif' : 'pasif'
          };
        }
        return g;
      }));
      
    } catch (err) {
      console.error('Error updating group status:', err);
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
            <div className={styles.modalTitle}>Ham Malzeme Grup Bilgileri</div>
            <div className={styles.modalDivider}></div>
            <button className={styles.addButton} onClick={handleOpenAddModal}>
              <span style={{ fontSize: 20, marginRight: 8 }}>+</span> Yeni Grup Ekle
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
                    <th>Grup Adı</th>
                    <th>Grup Adı(ingilizce)</th>
                    <th>Bilgi</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.length === 0 ? (
                    <tr>
                      <td colSpan="5" className={styles.noData}>Hiç grup bulunamadı</td>
                    </tr>
                  ) : (
                    groups.map((g) => (
                      <tr key={g.id}>
                        <td className={styles.nameCell}>{g.name}</td>
                        <td className={styles.nameEnCell}>{g.nameEn}</td>
                        <td><span className={styles.infoCell}>{g.info}</span></td>
                        <td>
                          <span className={g.status?.toUpperCase() === 'PASIF' ? styles.statusBadgeInactive : styles.statusBadge}>{g.status}</span>
                        </td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button 
                              className={styles.editButton}
                              onClick={() => handleOpenEditModal(g)}
                              disabled={actionLoading}
                            >
                              Düzenle
                            </button>
                            <button 
                              className={styles.toggleStatusButton}
                              onClick={() => handleToggleStatus(g.id)}
                              disabled={actionLoading}
                            >
                              {g.status?.toUpperCase() === 'AKTIF' ? 'Pasif Yap' : 'Aktif Yap'}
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
      
      <AddGroupModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        onGroupAdded={handleGroupAdded}
      />
      
      <EditGroupModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        onGroupUpdated={handleGroupUpdated}
        group={editingGroup}
      />
    </>
  );
};

export default GroupDefinitionsModal; 