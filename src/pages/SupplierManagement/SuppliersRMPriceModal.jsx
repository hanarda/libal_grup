import React, { useState, useEffect } from 'react';
import styles from './SuppliersRMPriceModal.module.css';
import { FiPlus, FiTrash2, FiSave, FiX, FiUpload, FiEdit2, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations
const translations = {
  en: {
    title: "Raw Material Prices",
    description: "Manage raw material prices for this supplier",
    noData: "No price data found for this supplier",
    addButton: "Add Price",
    saveButton: "Save",
    updateButton: "Update",
    cancelButton: "Cancel",
    uploadButton: "Upload File",
    deleteButton: "Delete",
    editButton: "Edit",
    toggleStatusButton: "Toggle Status",
    // Form fields
    rawMaterialGroup: "Raw Material Group",
    priceFileName: "Price File",
    active: "Active",
    // Table headers
    idHeader: "ID",
    rawMaterialGroupHeader: "Raw Material Group",
    priceFileNameHeader: "Price File",
    activeHeader: "Status",
    // Messages
    addSuccess: "Price added successfully",
    updateSuccess: "Price updated successfully",
    deleteSuccess: "Price deleted successfully",
    errorMessage: "An error occurred",
    confirmDelete: "Are you sure you want to delete this price entry?",
    // Status
    activeStatus: "Active",
    inactiveStatus: "Inactive",
    // Form validation
    requiredField: "This field is required",
    // Placeholder for material group select
    selectMaterialGroup: "Select a material group",
  },
  tr: {
    title: "Hammadde Fiyatları",
    description: "Bu tedarikçi için hammadde fiyatlarını yönetin",
    noData: "Bu tedarikçi için fiyat verisi bulunamadı",
    addButton: "Fiyat Ekle",
    saveButton: "Kaydet",
    updateButton: "Güncelle",
    cancelButton: "İptal",
    uploadButton: "Dosya Yükle",
    deleteButton: "Sil",
    editButton: "Düzenle",
    toggleStatusButton: "Durumu Değiştir",
    // Form fields
    rawMaterialGroup: "Hammadde Grubu",
    priceFileName: "Fiyat Dosyası",
    active: "Aktif",
    // Table headers
    idHeader: "ID",
    rawMaterialGroupHeader: "Hammadde Grubu",
    priceFileNameHeader: "Fiyat Dosyası",
    activeHeader: "Durum",
    // Messages
    addSuccess: "Fiyat başarıyla eklendi",
    updateSuccess: "Fiyat başarıyla güncellendi",
    deleteSuccess: "Fiyat başarıyla silindi",
    errorMessage: "Bir hata oluştu",
    confirmDelete: "Bu fiyat kaydını silmek istediğinize emin misiniz?",
    // Status
    activeStatus: "Aktif",
    inactiveStatus: "Pasif",
    // Form validation
    requiredField: "Bu alan zorunludur",
    // Placeholder for material group select
    selectMaterialGroup: "Hammadde grubu seçin",
  }
};

const SuppliersRMPriceModal = ({ isOpen, onClose, supplier, endpoint = "customers" }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for prices data
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [materialGroups, setMaterialGroups] = useState([
    // Default fallback groups in case API fails
    { ID: 1, groupName: 'Aluminum', groupNameEN: 'Aluminum', info: 'Aluminum materials', Active: 1 },
    { ID: 2, groupName: 'Steel', groupNameEN: 'Steel', info: 'Steel materials', Active: 1 },
    { ID: 3, groupName: 'Copper', groupNameEN: 'Copper', info: 'Copper materials', Active: 1 },
    { ID: 4, groupName: 'Plastic', groupNameEN: 'Plastic', info: 'Plastic materials', Active: 1 }
  ]);
  const [materialGroupsLoaded, setMaterialGroupsLoaded] = useState(false);
  
  // State for form
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    rawMaterialGroupID: '',
    priceFileName: '',
    Active: 1
  });
  const [formErrors, setFormErrors] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [editingID, setEditingID] = useState(null);
  const [selectedPriceID, setSelectedPriceID] = useState(null);

  // Fetch material groups and prices data on component mount
  useEffect(() => {
    if (isOpen && supplier) {
      console.log('Modal opened for supplier ID:', supplier.ID);
      fetchMaterialGroups();
      fetchPrices();
      setSelectedPriceID(null);
      setShowAddForm(false);
      setEditingID(null);
    }
  }, [isOpen, supplier]);

  // Fetch raw material groups
  const fetchMaterialGroups = async () => {
    try {
      console.log('Fetching material groups...');
      
      // API endpoint for material groups
      const response = await fetch('http://localhost:5000/api/raw-materials/groups');
      console.log('Material groups response status:', response.status);
      
      if (!response.ok) {
        console.error('API Error Response:', response.status, response.statusText);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Material groups data received:', data);
      
      if (Array.isArray(data) && data.length > 0) {
        // Use the data directly since it matches the expected structure
        setMaterialGroups(data);
        console.log('Material groups set successfully:', data.length, 'groups');
      } else {
        console.log('No material groups or invalid data received, using defaults');
        // Keep the default groups that were set in initial state
      }
      setMaterialGroupsLoaded(true);
    } catch (error) {
      console.error('Error fetching material groups:', error);
      // Don't set error state to prevent blocking the UI
      // We'll just use the default material groups
      console.log('Using default material groups due to fetch error');
      setMaterialGroupsLoaded(true);
    }
  };

  // Fetch prices for the supplier
  const fetchPrices = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching prices for supplier ID:', supplier.ID);

      // Use the customerId field from the supplier object
      const supplierId = supplier.ID;
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplierId}/raw-material-prices`);
      console.log('Prices response status:', response.status);
      
      if (!response.ok) {
        console.error('API Error Response:', response.status, response.statusText);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Prices data received:', data);
      
      setPrices(data);
      console.log('Prices set successfully:', data.length, 'prices');
    } catch (error) {
      console.error('Error fetching prices:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle form field changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
    });
    
    // Clear error for this field if it exists
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: null
      });
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setFormData({
        ...formData,
        priceFileName: file.name
      });
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.rawMaterialGroupID) {
      errors.rawMaterialGroupID = t.requiredField;
    }
    if (!formData.priceFileName && !selectedFile && !editingID) {
        if (!editingID || (editingID && !formData.priceFileName && !selectedFile)) {
             errors.priceFileName = t.requiredField;
        }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add new price or Update existing price
  const handleSavePrice = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const supplierId = supplier.ID;
    let url = `http://localhost:5000/api/${endpoint}/${supplierId}/raw-material-prices`;
    let method = 'POST';

    if (editingID) {
      url += `/${editingID}`;
      method = 'PUT';
      console.log('Updating price for ID:', editingID);
    } else {
      console.log('Adding new price for supplier ID:', supplier.ID);
    }
    
    console.log('Form data:', formData);
    
    try {
      let response;
      const currentPriceData = editingID ? prices.find(p => p.ID === editingID) : {};

      if (selectedFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('rawMaterialGroupID', formData.rawMaterialGroupID);
        formDataToSend.append('Active', formData.Active);
        formDataToSend.append('priceFile', selectedFile);
        
        console.log('File attached for save/update:', selectedFile ? selectedFile.name : 'No new file');
        
        response = await fetch(url, {
          method: method,
          body: formDataToSend,
        });
      } else {
        const payload = { ...formData };
        if (method === 'PUT' && !payload.priceFileName && currentPriceData && currentPriceData.priceFileName) {
            // If priceFileName was cleared in form for an existing entry, it should be explicitly set to null or handled by backend
            // For now, we send what's in formData. If it's empty, it will be sent as empty.
            // If we want to ensure existing filename is kept if field is untouched and no new file,
            // then payload.priceFileName = formData.priceFileName || currentPriceData.priceFileName;
        }
        response = await fetch(url, {
          method: method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
      }
        
      console.log(`${editingID ? 'Update' : 'Add'} price response status:`, response.status);
        
      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error Response:', response.status, response.statusText, errorData);
        throw new Error(`HTTP error! Status: ${response.status}. ${errorData}`);
      }
        
        const result = await response.json();
        console.log(`${editingID ? 'Update' : 'Add'} price result:`, result);
      
      fetchPrices();
      
      setFormData({
        rawMaterialGroupID: '',
        priceFileName: '',
        Active: 1
      });
      setSelectedFile(null);
      setShowAddForm(false);
      setEditingID(null);
      
      alert(editingID ? t.updateSuccess : t.addSuccess);
    } catch (error) {
      console.error(`Error ${editingID ? 'updating' : 'adding'} price:`, error);
      alert(`${t.errorMessage}: ${error.message}`);
    }
  };
  
  // Start editing a price
  const handleStartEdit = (price) => {
    console.log('Starting edit for price:', price);
    setEditingID(price.ID);
    setFormData({
      rawMaterialGroupID: price.rawMaterialGroupID.toString(),
      priceFileName: price.priceFileName || '',
      Active: price.Active
    });
    setSelectedFile(null);
    setShowAddForm(true);
  };

  // Update price status
  const handleUpdatePriceStatus = async (priceId, isActive) => {
    try {
      console.log('Updating price status - ID:', priceId, 'Current active:', isActive);
      
      const supplierId = supplier.ID;
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplierId}/raw-material-prices/${priceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ Active: isActive ? 0 : 1 }),
      });
      
      console.log('Update price status response:', response.status);
      
      if (!response.ok) {
        console.error('API Error Response:', response.status, response.statusText);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      // Refresh prices data
      fetchPrices();
      
      alert(t.updateSuccess);
    } catch (error) {
      console.error('Error updating price status:', error);
      alert(`${t.errorMessage}: ${error.message}`);
    }
  };

  // Delete price
  const handleDeletePrice = async (priceId) => {
    if (window.confirm(t.confirmDelete)) {
      try {
        console.log('Deleting price - ID:', priceId);
        
        const supplierId = supplier.ID;
        
        const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplierId}/raw-material-prices/${priceId}`, {
          method: 'DELETE',
        });
        
        console.log('Delete price response:', response.status);
        
        if (!response.ok) {
          console.error('API Error Response:', response.status, response.statusText);
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        // Refresh prices data
        fetchPrices();
        
        alert(t.deleteSuccess);
      } catch (error) {
        console.error('Error deleting price:', error);
        alert(`${t.errorMessage}: ${error.message}`);
      }
    }
  };

  // Get material group name by ID
  const getMaterialGroupName = (groupId) => {
    if (!groupId) return 'Unknown';
    
    const group = materialGroups.find(g => parseInt(g.ID) === parseInt(groupId));
    return group ? (language === 'en' ? group.groupNameEN : group.groupName) || `Group ${groupId}` : `Group ${groupId}`;
  };

  const handleRowClick = (priceId) => {
    if (showAddForm && editingID === priceId) {
        // If form is open for editing this row, don't change selection
        // or close form - user might want to click row again to close form without saving
        // For now, do nothing special here.
        return;
    }
    if (showAddForm && editingID && editingID !== priceId) {
        // If form is open for another item, ask to save/discard or auto-close?
        // For now, allow selection change, form remains for previous item or gets closed.
        // Simplest: close form if another row is clicked while editing.
         if (window.confirm("You have unsaved changes. Are you sure you want to select another item and discard changes?")) {
            setShowAddForm(false);
            setSelectedPriceID(null);
         }
         return; // Don't change selection if user cancels confirm
    }
    setSelectedPriceID(prevSelectedId => (prevSelectedId === priceId ? null : priceId));
     // If form is open for "add new" (editingID is null), and user clicks a row, close the "add new" form.
    if (showAddForm && !editingID) {
        setShowAddForm(false);
    }
  };
  
  const selectedPriceData = prices.find(p => p.ID === selectedPriceID);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{t.title}</h2>
          <button className={styles.closeButton} onClick={() => { setShowAddForm(false); setSelectedPriceID(null); onClose(); }}>
            <FiX />
          </button>
        </div>
        
        <div className={styles.modalContent}>
          <p className={styles.modalDescription}>{t.description}</p>
          
          {/* Add button and form */}
          {!showAddForm ? (
            <button 
              className={`${styles.addButton} ${styles.mainActionButton}`}
              onClick={() => {
                setSelectedPriceID(null);
                setEditingID(null);
                setFormData({ rawMaterialGroupID: '', priceFileName: '', Active: 1 });
                setSelectedFile(null);
                setShowAddForm(true);
              }}
            >
              <FiPlus /> {t.addButton}
            </button>
          ) : (
            <form onSubmit={handleSavePrice} className={styles.form}>
              <div className={styles.formGroup}>
                <label>{t.rawMaterialGroup}</label>
                <select 
                  name="rawMaterialGroupID"
                  value={formData.rawMaterialGroupID}
                  onChange={handleInputChange}
                  className={formErrors.rawMaterialGroupID ? styles.inputError : ''}
                >
                  <option value="">{t.selectMaterialGroup}</option>
                  {materialGroups.map(group => (
                    <option key={group.ID} value={group.ID}>
                      {language === 'en' ? group.groupNameEN : group.groupName}
                    </option>
                  ))}
                </select>
                {formErrors.rawMaterialGroupID && (
                  <div className={styles.errorText}>{formErrors.rawMaterialGroupID}</div>
                )}
              </div>
              
              <div className={styles.formGroup}>
                <label>{t.priceFileName}</label>
                <div className={styles.fileInputContainer}>
                  <input 
                    type="text"
                    name="priceFileName"
                    value={formData.priceFileName}
                    onChange={handleInputChange}
                    placeholder={t.priceFileName}
                    className={formErrors.priceFileName ? styles.inputError : ''}
                    readOnly={!!selectedFile}
                  />
                  <label className={styles.fileInputButton}>
                    <FiUpload /> {t.uploadButton}
                    <input 
                      type="file"
                      onChange={handleFileChange}
                      className={styles.hiddenFileInput}
                    />
                  </label>
                </div>
                {selectedFile && <div className={styles.selectedFileName}>Selected file: {selectedFile.name}</div>}
                {formErrors.priceFileName && (
                  <div className={styles.errorText}>{formErrors.priceFileName}</div>
                )}
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox"
                    name="Active"
                    checked={formData.Active === 1}
                    onChange={handleInputChange}
                  />
                  {t.active}
                </label>
              </div>
              
              <div className={styles.formActions}>
                <button type="submit" className={`${styles.saveButton} ${styles.mainActionButton}`}>
                  <FiSave /> {editingID ? t.updateButton : t.saveButton}
                </button>
                <button 
                  type="button" 
                  className={`${styles.cancelButton} ${styles.mainActionButton}`}
                  onClick={() => {
                    setShowAddForm(false);
                    setSelectedPriceID(null);
                  }}
                >
                  {t.cancelButton}
                </button>
              </div>
            </form>
          )}
          
          {/* Overall Action Buttons - visible when a row is selected AND form is NOT shown */}
          <br></br>
          {selectedPriceID && !showAddForm && selectedPriceData && (
            <div className={styles.overallActionsContainer}>
              <button
                onClick={() => handleStartEdit(selectedPriceData)}
                className={`${styles.mainActionButton} ${styles.editAction}`}
                title={t.editButton}
              >
                <FiEdit2 /> {t.editButton}
              </button>
              <button
                onClick={() => handleUpdatePriceStatus(selectedPriceData.ID, selectedPriceData.Active === 1)}
                className={`${styles.mainActionButton} ${styles.statusToggleAction}`}
                title={selectedPriceData.Active === 1 ? t.inactiveStatus : t.activeStatus}
              >
                {selectedPriceData.Active === 1 ? <FiToggleRight /> : <FiToggleLeft />}
                {selectedPriceData.Active === 1 ? t.inactiveStatus : t.activeStatus}
              </button>
            </div>
          )}

          {/* Prices data table */}
          {loading ? (
            <div className={styles.loading}>Loading...</div>
          ) : error ? (
            <div className={styles.error}>{error}</div>
          ) : prices.length === 0 ? (
            <div className={styles.noData}>{t.noData}</div>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>{t.idHeader}</th>
                    <th>{t.rawMaterialGroupHeader}</th>
                    <th>{t.priceFileNameHeader}</th>
                    <th>{t.activeHeader}</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.map(price => (
                    <tr 
                      key={price.ID} 
                      onClick={() => handleRowClick(price.ID)}
                      className={price.ID === selectedPriceID ? styles.selectedRow : ''}
                    >
                      <td>{price.ID}</td>
                      <td>{getMaterialGroupName(price.rawMaterialGroupID)}</td>
                      <td>{price.priceFileName || '-'}</td>
                      <td>
                        <span className={price.Active === 1 ? styles.active : styles.inactive}>
                          {price.Active === 1 ? t.activeStatus : t.inactiveStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuppliersRMPriceModal;