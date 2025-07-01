import React, { useRef, useState, useEffect } from 'react';
import styles from './EditStandardModal.module.css';
import axios from 'axios';

const EditStandardModal = ({ isOpen, onClose, onStandardUpdated, standard }) => {
  const [formData, setFormData] = useState({
    standardName: '',
    info: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (standard) {
      setFormData({
        standardName: standard.standardName || '',
        info: standard.info || ''
      });
    }
  }, [standard]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.standardName.trim()) {
      setError('Standart adı zorunludur.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.put(`/api/raw-material-management/standards/${standard.id}`, {
        standardName: formData.standardName.trim(),
        info: formData.info.trim()
      });

      if (response.status === 200) {
        if (onStandardUpdated) onStandardUpdated(response.data);
        onClose();
      }
    } catch (err) {
      console.error('Error updating raw material standard:', err);
      setError(err.response?.data?.error || 'Standart güncellenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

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
        <h2 className={styles.modalTitle}>Ham Malzeme Standart Düzenle</h2>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.formGroup}>
          <label htmlFor="standardName" className={styles.label}>Standart Adı</label>
          <input
            type="text"
            id="standardName"
            name="standardName"
            className={styles.input}
            value={formData.standardName}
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

export default EditStandardModal; 