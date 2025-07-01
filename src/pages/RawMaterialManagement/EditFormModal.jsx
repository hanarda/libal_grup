import React, { useRef, useState, useEffect } from 'react';
import styles from './EditFormModal.module.css';
import axios from 'axios';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const measureTypeOptions = [
  { value: 0, label: 'Uzunluk' },
  { value: 1, label: 'Ağırlık' },
  { value: 2, label: 'Hacim' }
];

const EditFormModal = ({ isOpen, onClose, onFormUpdated, form }) => {
  const [formData, setFormData] = useState({
    formName: '',
    info: ''
  });
  const [measureRows, setMeasureRows] = useState([
    { measureName: '', measureNameEN: '', measureType: 0 }
  ]);
  const [loading, setLoading] = useState(false);
  const [fetchingRows, setFetchingRows] = useState(false);
  const [error, setError] = useState(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (form) {
      setFormData({
        formName: form.formName || '',
        info: form.info || ''
      });
      
      // Fetch measurement rows when form changes
      if (form.id) {
        fetchMeasurementRows(form.id);
      }
    }
  }, [form]);

  const fetchMeasurementRows = async (formId) => {
    setFetchingRows(true);
    try {
      const response = await axios.get(`/api/raw-material-management/forms/${formId}/rows`);
      
      if (response.data && response.data.length > 0) {
        // Map the response data to match the expected structure
        const formattedRows = response.data.map(row => ({
          measureName: row.measureName || '',
          measureNameEN: row.measureNameEN || '',
          measureType: row.measureType || 0
        }));
        setMeasureRows(formattedRows);
      } else {
        // If no rows, set a default empty row
        setMeasureRows([{ measureName: '', measureNameEN: '', measureType: 0 }]);
      }
    } catch (err) {
      console.error('Error fetching measurement rows:', err);
      setMeasureRows([{ measureName: '', measureNameEN: '', measureType: 0 }]);
    } finally {
      setFetchingRows(false);
    }
  };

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
      // First, update the form
      const formResponse = await axios.put(`/api/raw-material-management/forms/${form.id}`, {
        formName: formData.formName.trim(),
        info: formData.info.trim()
      });

      if (formResponse.status === 200) {
        // Then, update the measure rows
        const validRows = measureRows.filter(row => row.measureName.trim() !== '');
        if (validRows.length > 0) {
          await axios.put(`/api/raw-material-management/forms/${form.id}/rows`, {
            rows: validRows
          });
        }
        
        if (onFormUpdated) onFormUpdated(formResponse.data);
        onClose();
      }
    } catch (err) {
      console.error('Error updating raw material form:', err);
      setError(err.response?.data?.error || 'Biçim güncellenirken bir hata oluştu.');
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
        <h2 className={styles.modalTitle}>Ham Malzeme Biçim Düzenle</h2>
        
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
          
          {fetchingRows ? (
            <div className={styles.loadingRows}>Ölçüm bilgileri yükleniyor...</div>
          ) : (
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
          )}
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

export default EditFormModal; 