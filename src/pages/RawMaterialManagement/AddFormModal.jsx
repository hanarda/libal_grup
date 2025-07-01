import React, { useRef, useState } from 'react';
import styles from './AddFormModal.module.css';
import axios from 'axios';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const measureTypeOptions = [
  { value: 0, label: 'Uzunluk' },
  { value: 1, label: 'Ağırlık' },
  { value: 2, label: 'Hacim' }
];

const AddFormModal = ({ isOpen, onClose, onFormAdded }) => {
  const [formData, setFormData] = useState({
    formName: '',
    info: ''
  });
  const [measureRows, setMeasureRows] = useState([
    { measureName: '', measureNameEN: '', measureType: 0 }
  ]);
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

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...measureRows];
    updatedRows[index] = {
      ...updatedRows[index],
      [field]: value
    };
    setMeasureRows(updatedRows);
  };

  const addMeasureRow = () => {
    setMeasureRows([
      ...measureRows,
      { measureName: '', measureNameEN: '', measureType: 0 }
    ]);
  };

  const removeMeasureRow = (index) => {
    if (measureRows.length <= 1) return; // Keep at least one row
    const updatedRows = measureRows.filter((_, i) => i !== index);
    setMeasureRows(updatedRows);
  };

  const handleReset = () => {
    setFormData({
      formName: '',
      info: ''
    });
    setMeasureRows([{ measureName: '', measureNameEN: '', measureType: 0 }]);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!formData.formName.trim()) {
      setError('Biçim adı zorunludur.');
      return;
    }

    // Check if at least one measure row has a name
    const hasValidRow = measureRows.some(row => row.measureName.trim() !== '');
    if (!hasValidRow) {
      setError('En az bir ölçüm adı girilmelidir.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // First, create the form
      const formResponse = await axios.post('/api/raw-material-management/forms', {
        formName: formData.formName.trim(),
        info: formData.info.trim()
      });

      if (formResponse.status === 201) {
        const formId = formResponse.data.id;
        
        // Then, add the measure rows
        const validRows = measureRows.filter(row => row.measureName.trim() !== '');
        if (validRows.length > 0) {
          await axios.post(`/api/raw-material-management/forms/${formId}/rows`, {
            rows: validRows
          });
        }
        
        handleReset();
        if (onFormAdded) onFormAdded();
        onClose();
      }
    } catch (err) {
      console.error('Error adding raw material form:', err);
      setError(err.response?.data?.error || 'Biçim eklenirken bir hata oluştu.');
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
        <h2 className={styles.modalTitle}>Ham Malzeme Biçim Ekle</h2>
        
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.formGroup}>
          <label htmlFor="formName" className={styles.label}>Biçim Adı</label>
          <input
            type="text"
            id="formName"
            name="formName"
            className={styles.input}
            value={formData.formName}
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
        
        <div className={styles.measureRowsSection}>
          <div className={styles.measureRowsHeader}>
            <h3>Ölçüm Tanımları</h3>
            <button 
              type="button" 
              className={styles.addRowButton}
              onClick={addMeasureRow}
              disabled={loading}
            >
              <FiPlus size={16} /> Ölçüm Ekle
            </button>
          </div>
          
          <div className={styles.measureRowsTable}>
            <div className={styles.measureRowsTableHeader}>
              <div className={styles.measureNameCell}>Ölçüm Adı</div>
              <div className={styles.measureNameENCell}>Ölçüm Adı (EN)</div>
              <div className={styles.measureTypeCell}>Ölçüm Tipi</div>
              <div className={styles.rowActionsCell}></div>
            </div>
            
            {measureRows.map((row, index) => (
              <div key={index} className={styles.measureRow}>
                <div className={styles.measureNameCell}>
                  <input
                    type="text"
                    value={row.measureName}
                    onChange={(e) => handleRowChange(index, 'measureName', e.target.value)}
                    className={styles.rowInput}
                    placeholder="Ölçüm adı"
                    disabled={loading}
                  />
                </div>
                <div className={styles.measureNameENCell}>
                  <input
                    type="text"
                    value={row.measureNameEN}
                    onChange={(e) => handleRowChange(index, 'measureNameEN', e.target.value)}
                    className={styles.rowInput}
                    placeholder="Ölçüm adı (İngilizce)"
                    disabled={loading}
                  />
                </div>
                <div className={styles.measureTypeCell}>
                  <select
                    value={row.measureType}
                    onChange={(e) => handleRowChange(index, 'measureType', parseInt(e.target.value))}
                    className={styles.rowSelect}
                    disabled={loading}
                  >
                    {measureTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.rowActionsCell}>
                  <button
                    type="button"
                    className={styles.removeRowButton}
                    onClick={() => removeMeasureRow(index)}
                    disabled={loading || measureRows.length <= 1}
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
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

export default AddFormModal; 