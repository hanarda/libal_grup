import React, { useRef, useState } from 'react';
import styles from './AddStandardModal.module.css';
import axios from 'axios';

const AddStandardModal = ({ isOpen, onClose, onStandardAdded }) => {
  const [formData, setFormData] = useState({
    standardName: '',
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
      standardName: '',
      info: ''
    });
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.standardName.trim()) {
      setError('Standart adı zorunludur.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/raw-material-management/standards', {
        standardName: formData.standardName.trim(),
        info: formData.info.trim()
      });

      if (response.status === 201) {
        handleReset();
        if (onStandardAdded) onStandardAdded();
        onClose();
      }
    } catch (err) {
      console.error('Error adding raw material standard:', err);
      setError(err.response?.data?.error || 'Standart eklenirken bir hata oluştu.');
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
        <h2 className={styles.modalTitle}>Ham Malzeme Standart Ekle</h2>
        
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

export default AddStandardModal; 