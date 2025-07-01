import React, { useRef, useState, useEffect } from 'react';
import styles from './AddGroupModal.module.css';
import axios from 'axios';

const EditGroupModal = ({ isOpen, onClose, onGroupUpdated, group }) => {
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    info: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (group && isOpen) {
      // Set the form data with the current group data
      setFormData({
        name: group.name || '',
        nameEn: group.nameEn || '',
        info: group.info || ''
      });
    }
  }, [group, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Grup adı zorunludur.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Using PUT to update the group
      const response = await axios.put(`/api/raw-material-management/groups/${group.id}`, {
        name: formData.name.trim(),
        nameEn: formData.nameEn.trim(),
        info: formData.info.trim()
      });

      if (response.status === 200) {
        if (onGroupUpdated) onGroupUpdated(response.data);
        onClose();
      }
    } catch (err) {
      console.error('Error updating raw material group:', err);
      setError(err.response?.data?.error || 'Grup güncellenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !group) return null;

  return (
    <div
      className={styles.modalOverlay}
      onClick={e => {
        if (contentRef.current && !contentRef.current.contains(e.target)) {
          onClose();
        }
      }}
    >
      <div className={styles.modalContent} ref={contentRef}>
        <h2 className={styles.modalTitle}>Ham Malzeme Grup Düzenle</h2>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.formGroup}>
          <label htmlFor="name" className={styles.label}>Grup Adı</label>
          <input
            type="text"
            id="name"
            name="name"
            className={styles.input}
            value={formData.name}
            onChange={handleChange}
            disabled={loading}
          />
        </div>
        
        <div className={styles.formGroup}>
          <label htmlFor="nameEn" className={styles.label}>Grup Adı(İngilizce)</label>
          <input
            type="text"
            id="nameEn"
            name="nameEn"
            className={styles.input}
            value={formData.nameEn}
            onChange={handleChange}
            disabled={loading}
          />
        </div>
        
        <div className={styles.formGroup}>
          <label htmlFor="info" className={styles.label}>Bilgi</label>
          <input
            type="text"
            id="info"
            name="info"
            className={styles.input}
            value={formData.info}
            onChange={handleChange}
            disabled={loading}
          />
        </div>
        
        <div className={styles.buttonGroup}>
          <button 
            className={styles.cancelButton} 
            onClick={onClose}
            disabled={loading}
          >
            İptal
          </button>
          <button 
            className={styles.submitButton} 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Güncelleniyor...' : 'Güncelle'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditGroupModal; 