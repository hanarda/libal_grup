import React, { useRef, useState } from 'react';
import styles from './AddGroupModal.module.css';
import axios from 'axios';

const AddGroupModal = ({ isOpen, onClose, onGroupAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    info: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const contentRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleReset = () => {
    setFormData({
      name: '',
      nameEn: '',
      info: ''
    });
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Grup adı zorunludur.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/raw-material-management/groups', {
        name: formData.name.trim(),
        nameEn: formData.nameEn.trim(),
        info: formData.info.trim()
      });

      if (response.status === 201) {
        handleReset();
        if (onGroupAdded) onGroupAdded();
        onClose();
      }
    } catch (err) {
      console.error('Error adding raw material group:', err);
      setError(err.response?.data?.error || 'Grup eklenirken bir hata oluştu.');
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
        <h2 className={styles.modalTitle}>Ham Malzeme Grup Ekle</h2>
        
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
            Kapat
          </button>
          <button 
            className={styles.resetButton} 
            onClick={handleReset}
            disabled={loading}
          >
            Temizle
          </button>
          <button 
            className={styles.submitButton} 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Ekleniyor...' : 'Ekle'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddGroupModal; 