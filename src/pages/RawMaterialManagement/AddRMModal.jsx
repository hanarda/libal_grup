import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiX } from 'react-icons/fi';
import styles from './AddRMModal.module.css';
import { useLanguage } from '../../context/LanguageContext';

// Translation object
const translations = {
  en: {
    title: "Add Raw Material",
    materialGroup: "Raw Material Group",
    materialStandard: "Raw Material Standard",
    materialName: "Raw Material Name",
    materialStandardNo: "Raw Material Standard NO",
    info: "Info",
    specificWeight: "Specific Weight",
    close: "Close",
    clear: "Clear",
    add: "Add",
    adding: "Adding...",
    pleaseChoose: "Please Choose",
    addingNewMaterial: "Adding...",
    addNewMaterial: "Add New RawMaterial Name",
    enterMaterialName: "Enter new raw material name",
    errorGroup: "Raw Material Group is required",
    errorStandard: "Raw Material Standard is required",
    errorName: "Raw Material Name is required",
    errorNameExists: "This material name already exists",
    errorEmptyName: "Material name cannot be empty",
    errorAddName: "Failed to add new material name",
    errorGeneral: "Failed to add raw material. Please try again.",
    errorLoadGroups: "Failed to load groups. Please try again.",
    errorLoadStandards: "Failed to load standards. Please try again.",
    errorLoadNames: "Failed to load material names. Please try again."
  },
  tr: {
    title: "Hammadde Ekle",
    materialGroup: "Hammadde Grubu",
    materialStandard: "Hammadde Standardı",
    materialName: "Hammadde Adı",
    materialStandardNo: "Hammadde Standart NO",
    info: "Bilgi",
    specificWeight: "Özgül Ağırlık",
    close: "Kapat",
    clear: "Temizle",
    add: "Ekle",
    adding: "Ekleniyor...",
    pleaseChoose: "Lütfen Seçin",
    addingNewMaterial: "Ekleniyor...",
    addNewMaterial: "Yeni Hammadde Adı Ekle",
    enterMaterialName: "Yeni hammadde adı girin",
    errorGroup: "Hammadde Grubu gereklidir",
    errorStandard: "Hammadde Standardı gereklidir",
    errorName: "Hammadde Adı gereklidir",
    errorNameExists: "Bu hammadde adı zaten mevcut",
    errorEmptyName: "Hammadde adı boş olamaz",
    errorAddName: "Yeni hammadde adı eklenemedi",
    errorGeneral: "Hammadde eklenemedi. Lütfen tekrar deneyin.",
    errorLoadGroups: "Gruplar yüklenemedi. Lütfen tekrar deneyin.",
    errorLoadStandards: "Standartlar yüklenemedi. Lütfen tekrar deneyin.",
    errorLoadNames: "Hammadde adları yüklenemedi. Lütfen tekrar deneyin."
  }
};

const AddRMModal = ({ isOpen, onClose, onRawMaterialAdded }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // Form data state
  const [formData, setFormData] = useState({
    rawMaterialGroupID: '',
    rawMaterialStandardID: '',
    rawMaterialName: '',
    rawMaterialStandardNO: '',
    specificWeight: '',
    info: '',
  });

  // Options for dropdowns
  const [groups, setGroups] = useState([]);
  const [standards, setStandards] = useState([]);
  const [materialNames, setMaterialNames] = useState([]);
  
  // Loading & error states
  const [loading, setLoading] = useState(false);
  const [fetchingOptions, setFetchingOptions] = useState({
    groups: false,
    standards: false,
    materialNames: false
  });
  const [error, setError] = useState(null);
  
  const modalRef = useRef(null);

  // State for new material name input
  const [newMaterialName, setNewMaterialName] = useState('');
  const [addingNewName, setAddingNewName] = useState(false);

  // Fetch dropdown options when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchGroups();
      fetchStandards();
      fetchMaterialNames();
    }
  }, [isOpen]);

  // Fetch raw material groups
  const fetchGroups = async () => {
    setFetchingOptions(prev => ({ ...prev, groups: true }));
    try {
      const response = await axios.get('/api/raw-material-management/groups');
      setGroups(response.data);
    } catch (err) {
      console.error('Error fetching raw material groups:', err);
      setError(t.errorLoadGroups);
    } finally {
      setFetchingOptions(prev => ({ ...prev, groups: false }));
    }
  };

  // Fetch raw material standards
  const fetchStandards = async () => {
    setFetchingOptions(prev => ({ ...prev, standards: true }));
    try {
      const response = await axios.get('/api/raw-material-management/standards');
      setStandards(response.data);
    } catch (err) {
      console.error('Error fetching raw material standards:', err);
      setError(t.errorLoadStandards);
    } finally {
      setFetchingOptions(prev => ({ ...prev, standards: false }));
    }
  };

  // Fetch raw material names
  const fetchMaterialNames = async () => {
    setFetchingOptions(prev => ({ ...prev, materialNames: true }));
    try {
      const response = await axios.get('/api/raw-material-management/raw-material-names');
      setMaterialNames(response.data);
    } catch (err) {
      console.error('Error fetching raw material names:', err);
      setError(t.errorLoadNames);
    } finally {
      setFetchingOptions(prev => ({ ...prev, materialNames: false }));
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Prevent negative values for specificWeight
    if (name === 'specificWeight' && value < 0) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle clearing the form
  const handleClear = () => {
    setFormData({
      rawMaterialGroupID: '',
      rawMaterialStandardID: '',
      rawMaterialName: '',
      rawMaterialStandardNO: '',
      specificWeight: '',
      info: '',
    });
    setError(null);
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validate form data
    if (!formData.rawMaterialGroupID) {
      setError(t.errorGroup);
      return;
    }
    if (!formData.rawMaterialStandardID) {
      setError(t.errorStandard);
      return;
    }
    if (!formData.rawMaterialName || formData.rawMaterialName.trim() === '') {
      setError(t.errorName);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/raw-material-management/raw-materials', {
        rawMaterialGroupID: parseInt(formData.rawMaterialGroupID),
        rawMaterialStandardID: parseInt(formData.rawMaterialStandardID),
        rawMaterialName: formData.rawMaterialName.trim(),
        rawMaterialStandardNO: formData.rawMaterialStandardNO.trim(),
        specificWeight: formData.specificWeight ? parseFloat(formData.specificWeight) : null,
        info: formData.info ? formData.info.trim() : null,
      });

      if (response.status === 201) {
        handleClear();
        if (onRawMaterialAdded) {
          onRawMaterialAdded();
        }
        onClose();
      }
    } catch (err) {
      console.error('Error adding raw material:', err);
      setError(err.response?.data?.error || t.errorGeneral);
    } finally {
      setLoading(false);
    }
  };

  // Handle clicking outside the modal to close
  const handleOutsideClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  // Handle adding a new material name
  const handleAddNewMaterialName = async () => {
    if (!newMaterialName.trim()) {
      setError(t.errorEmptyName);
      return;
    }

    setAddingNewName(true);
    try {
      // Check if the name already exists
      if (materialNames.includes(newMaterialName.trim())) {
        setError(t.errorNameExists);
        setAddingNewName(false);
        return;
      }

      // Set the value directly in the form
      setFormData(prev => ({
        ...prev,
        rawMaterialName: newMaterialName.trim()
      }));

      // Update the options list locally
      setMaterialNames(prev => [...prev, newMaterialName.trim()]);
      
      // Clear the input
      setNewMaterialName('');
      setError(null);
    } catch (err) {
      console.error('Error adding new material name:', err);
      setError(t.errorAddName);
    } finally {
      setAddingNewName(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={handleOutsideClick}>
      <div className={`${styles.modalContent} ${styles.slideIn}`} ref={modalRef}>
        <h2 className={styles.modalTitle}>{t.title}</h2>

        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.formContainer}>
          <div className={styles.row}>
            <div className={styles.formButton}>
              <div className={styles.addNewNameContainer}>
                <input
                  type="text"
                  value={newMaterialName}
                  onChange={(e) => setNewMaterialName(e.target.value)}
                  placeholder={t.enterMaterialName}
                  className={styles.input}
                  disabled={loading || addingNewName}
                />
                <button 
                  className={styles.addButton} 
                  onClick={handleAddNewMaterialName}
                  disabled={loading || addingNewName || !newMaterialName.trim()}
                >
                  {addingNewName ? t.addingNewMaterial : t.addNewMaterial}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.materialGroup}</label>
              <div className={styles.selectContainer}>
                <select
                  name="rawMaterialGroupID"
                  value={formData.rawMaterialGroupID}
                  onChange={handleChange}
                  className={styles.select}
                  disabled={loading || fetchingOptions.groups}
                >
                  <option value="">{t.pleaseChoose}</option>
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </select>
                {formData.rawMaterialGroupID && (
                  <button 
                    className={styles.clearSelectionButton} 
                    onClick={() => setFormData(prev => ({ ...prev, rawMaterialGroupID: '' }))}
                  >
                    <FiX />
                  </button>
                )}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>{t.materialStandard}</label>
              <div className={styles.selectContainer}>
                <select
                  name="rawMaterialStandardID"
                  value={formData.rawMaterialStandardID}
                  onChange={handleChange}
                  className={styles.select}
                  disabled={loading || fetchingOptions.standards}
                >
                  <option value="">{t.pleaseChoose}</option>
                  {standards.map(standard => (
                    <option key={standard.id} value={standard.id}>
                      {standard.standardName}
                    </option>
                  ))}
                </select>
                {formData.rawMaterialStandardID && (
                  <button 
                    className={styles.clearSelectionButton} 
                    onClick={() => setFormData(prev => ({ ...prev, rawMaterialStandardID: '' }))}
                  >
                    <FiX />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.materialName}</label>
              <div className={styles.selectContainer}>
                <select
                  name="rawMaterialName"
                  value={formData.rawMaterialName}
                  onChange={handleChange}
                  className={styles.select}
                  disabled={loading || fetchingOptions.materialNames}
                >
                  <option value="">{t.pleaseChoose}</option>
                  {materialNames.map(name => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                {formData.rawMaterialName && (
                  <button 
                    className={styles.clearSelectionButton} 
                    onClick={() => setFormData(prev => ({ ...prev, rawMaterialName: '' }))}
                  >
                    <FiX />
                  </button>
                )}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>{t.materialStandardNo}</label>
              <input
                type="text"
                name="rawMaterialStandardNO"
                value={formData.rawMaterialStandardNO}
                onChange={handleChange}
                className={styles.input}
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.info}</label>
              <input
                type="text"
                name="info"
                value={formData.info}
                onChange={handleChange}
                className={styles.input}
                disabled={loading}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>{t.specificWeight}</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="specificWeight"
                value={formData.specificWeight}
                onChange={handleChange}
                className={styles.input}
                disabled={loading}
              />
            </div>
          </div>
        </div>

        <div className={styles.buttonRow}>
          <button 
            className={styles.closeButton} 
            onClick={onClose}
            disabled={loading}
          >
            {t.close}
          </button>
          <button 
            className={styles.clearButton} 
            onClick={handleClear}
            disabled={loading}
          >
            {t.clear}
          </button>
          <button 
            className={styles.addButton} 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? t.adding : t.add}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddRMModal; 