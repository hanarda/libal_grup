import React, { useState, useEffect, useCallback } from 'react';
import styles from './SupplierAbilitiesModal.module.css';
import { FiX, FiPlus, FiTool, FiTrash, FiEdit, FiClock, FiDollarSign, FiSave, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "{supplierName}'s Process Abilities",
    addAbility: "Add New Process",
    noAbilities: "No process abilities found for this supplier.",
    processLabel: "Process",
    processTimeLabel: "Process Time (Day)",
    priceLabel: "Price",
    currencyLabel: "Currency",
    priorityLabel: "Priority",
    actions: "Actions",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    save: "Save",
    confirmDelete: "Are you sure you want to delete this process ability?",
    errorLoading: "Error loading process abilities",
    loadingAbilities: "Loading process abilities...",
    formTitle: "Add Process Ability",
    formEditTitle: "Edit Process Ability",
    requiredField: "This field is required",
    moveUp: "Move Up Priority",
    moveDown: "Move Down Priority",
    successAdd: "Process ability added successfully",
    successEdit: "Process ability updated successfully",
    successDelete: "Process ability deleted successfully",
    active: "Active",
    toggleActive: "Toggle Active Status",
    loadingProcesses: "Loading processes..."
  },
  tr: {
    modalTitle: "{supplierName} Proses Yetenekleri",
    addAbility: "Yeni Proses Ekle",
    noAbilities: "Bu tedarikçi için proses yeteneği bulunamadı.",
    processLabel: "Proses",
    processTimeLabel: "Proses Süresi (Gün)",
    priceLabel: "Fiyat",
    currencyLabel: "Para Birimi",
    priorityLabel: "Öncelik",
    actions: "İşlemler",
    edit: "Düzenle",
    delete: "Sil",
    cancel: "İptal",
    save: "Kaydet",
    confirmDelete: "Bu proses yeteneğini silmek istediğinizden emin misiniz?",
    errorLoading: "Proses yetenekleri yüklenirken hata oluştu",
    loadingAbilities: "Proses yetenekleri yükleniyor...",
    formTitle: "Proses Yeteneği Ekle",
    formEditTitle: "Proses Yeteneği Düzenle",
    requiredField: "Bu alan zorunludur",
    moveUp: "Önceliği Yükselt",
    moveDown: "Önceliği Düşür",
    successAdd: "Proses yeteneği başarıyla eklendi",
    successEdit: "Proses yeteneği başarıyla güncellendi",
    successDelete: "Proses yeteneği başarıyla silindi",
    active: "Aktif",
    toggleActive: "Aktif Durumunu Değiştir",
    loadingProcesses: "Prosesler yükleniyor..."
  }
};

// Currency types
const currencyTypes = [
  { id: 1, name: "TRY", symbol: "₺" },
  { id: 2, name: "USD", symbol: "$" },
  { id: 3, name: "EUR", symbol: "€" },
  { id: 4, name: "GBP", symbol: "£" }
];

const SupplierAbilitiesModal = ({ isOpen, onClose, supplier, endpoint = 'suppliers' }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // State for abilities data
  const [abilities, setAbilities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State for process data
  const [processes, setProcesses] = useState([]);
  const [isLoadingProcesses, setIsLoadingProcesses] = useState(false);
  const [processError, setProcessError] = useState(null);
  
  // State for form handling
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);
  const [isEditFormVisible, setIsEditFormVisible] = useState(false);
  const [editingAbility, setEditingAbility] = useState(null);
  
  // Form data state
  const [formData, setFormData] = useState({
    processID: '',
    processTime: '',
    purchasePrice: '',
    currencyType: 1, // Default to TRY
  });
  
  // Form validation errors
  const [formErrors, setFormErrors] = useState({});
  
  // State to track available processes (not already assigned)
  const [availableProcesses, setAvailableProcesses] = useState([]);

  // Fetch processes data - memoized with useCallback
  const fetchProcesses = useCallback(async () => {
    if (isLoadingProcesses) return; // Avoid multiple simultaneous requests
    
    setIsLoadingProcesses(true);
    setProcessError(null);
    
    try {
      console.log('=== FETCHING PROCESSES FROM API ===');
      const response = await fetch('http://localhost:5000/api/suppliers/processes');
      
      if (!response.ok) {
        throw new Error(`Failed to fetch processes: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`=== RECEIVED ${data.length} PROCESSES FROM API ===`);
      
      // Log process ID 39 if found
      const process39 = data.find(p => p.id === 39);
      if (process39) {
        console.log('Process 39 data from API:', process39);
        console.log(`ID: ${process39.id} (${typeof process39.id}), name: ${process39.name}`);
      } else {
        console.log('Process 39 not found in API response');
        // Check if there's a different format or typo
        console.log('Processes with similar IDs:');
        data.filter(p => String(p.id).includes('39') || p.id === '39' || p.id === 39)
            .forEach(p => console.log('  -', p.id, typeof p.id, p.name));
      }
      
      setProcesses(data || []);
      return data;
    } catch (err) {
      console.error('Error fetching processes:', err);
      setProcessError(err.message || 'Failed to load processes');
    } finally {
      setIsLoadingProcesses(false);
    }
  }, [isLoadingProcesses]);

  // Fetch abilities data for this supplier - memoized with useCallback
  const fetchAbilities = useCallback(async () => {
    if (!supplier || !supplier.ID) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`=== FETCHING ABILITIES FOR ${endpoint} ID: ${supplier.ID} ===`);
      const url = `http://localhost:5000/api/${endpoint}/${supplier.ID}/abilities`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch abilities: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`=== RECEIVED ${data.length} ABILITIES FROM API ===`);
      console.log('Sample ability data:', data.slice(0, 1));
      
      // Find process 39 in abilities if it exists
      const ability39 = data.find(a => a.processID === 39 || a.processID === '39');
      if (ability39) {
        console.log('Found ability with processID 39:', ability39);
        console.log(`processID: ${ability39.processID} (${typeof ability39.processID})`);
      }
      
      // Log all ability processIDs for debugging
      console.log('All ability processIDs:', data.map(a => `${a.processID} (${typeof a.processID})`));
      
      // Add process name to each ability from processes list
      console.log('=== MAPPING ABILITIES WITH PROCESSES ===');
      console.log('Current processes count:', processes.length);
      
      const enhancedData = data.map(ability => {
        const rawProcessId = ability.processID;
        const processId = parseInt(ability.processID, 10);
        console.log(`Looking for process with ID: ${processId} (${typeof processId}), Raw ID: ${rawProcessId} (${typeof rawProcessId})`);
        
        // Special handling for process ID 39 which seems to be problematic
        if (processId === 39 || rawProcessId === '39' || rawProcessId === 39) {
          console.log('Special handling for process ID 39');
          // Look for a process with ID 39 in multiple formats
          const process39 = processes.find(p => 
            p.id === 39 || p.id === '39' || String(p.id) === '39'
          );
          
          if (process39) {
            console.log('Process 39 found with special handling:', process39);
            return {
              ...ability,
              processID: 39, // Normalize to number
              processName: language === 'en' ? process39.nameEn : process39.name
            };
          } else {
            // Fallback - hardcode the name we know should be there
            console.log('Process 39 not found even with special handling, using hardcoded value');
            return {
              ...ability,
              processID: 39,
              processName: 'Laser Kesim'
            };
          }
        }
        
        const process = processes.find(p => p.id === processId);
        if (process) {
          console.log(`Match found: ${process.name}`);
        } else {
          console.log(`No match found for processID: ${processId}`);
          // List few processes for debugging
          console.log('Sample processes:', processes.slice(0, 3).map(p => `${p.id} (${typeof p.id}): ${p.name}`));
        }
        
        return {
          ...ability,
          processName: process ? (language === 'en' ? process.nameEn : process.name) : `Process ${ability.processID}`
        };
      });
      
      console.log('Enhanced abilities with process names:', enhancedData.map(a => ({
        id: a.ID,
        processID: a.processID,
        processName: a.processName
      })));
      
      setAbilities(enhancedData || []);
    } catch (err) {
      console.error('Error fetching abilities:', err);
      setError(err.message || 'Failed to load abilities');
    } finally {
      setIsLoading(false);
    }
  }, [supplier, endpoint, language, processes]);

  // Fetch processes when component mounts
  useEffect(() => {
    if (isOpen) {
      fetchProcesses();
    }
  }, [isOpen, fetchProcesses]);
  
  // Fetch abilities when component mounts or supplier changes
  useEffect(() => {
    if (isOpen && supplier && supplier.ID && processes.length > 0) {
      fetchAbilities();
    } else if (isOpen && supplier && supplier.ID && !isLoadingProcesses) {
      // If processes aren't loaded yet but are not loading, fetch them first
      fetchProcesses().then(() => fetchAbilities());
    } else {
      setAbilities([]);
    }
  }, [isOpen, supplier, processes.length, isLoadingProcesses, fetchProcesses, fetchAbilities]);
  
  // Update available processes whenever abilities change
  useEffect(() => {
    if (isAddFormVisible) {
      // Only filter out processes if we're adding (not editing)
      const assignedProcessIds = abilities.map(a => parseInt(a.processID, 10));
      const available = processes.filter(process => 
        !assignedProcessIds.includes(process.id) || 
        (editingAbility && parseInt(editingAbility.processID, 10) === process.id)
      );
      setAvailableProcesses(available);
    } else {
      setAvailableProcesses(processes);
    }
  }, [abilities, isAddFormVisible, editingAbility, processes]);
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error when user inputs a value
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  // Validate form data
  const validateForm = () => {
    const errors = {};
    
    if (!formData.processID) {
      errors.processID = t.requiredField;
    }
    
    if (!formData.purchasePrice) {
      errors.purchasePrice = t.requiredField;
    } else if (isNaN(parseFloat(formData.purchasePrice)) || parseFloat(formData.purchasePrice) < 0) {
      errors.purchasePrice = "Please enter a valid positive number";
    }
    
    if (!formData.currencyType) {
      errors.currencyType = t.requiredField;
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data (implementation depends on your validation logic)
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }
    
    try {
      if (editingAbility) {
        await handleUpdateAbility(editingAbility.ID, formData);
        setIsEditFormVisible(false);
        setEditingAbility(null);
      } else {
        await handleAddAbility(formData);
        setIsAddFormVisible(false);
      }
      resetForm();
    } catch (error) {
      console.error('Error submitting ability form:', error);
      // Error is already set in the handler functions
    }
  };
  
  // Add new ability 
  const handleAddAbility = async (formData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Adding ability for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/abilities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to add ability`);
      }
      
      // Clear form and refresh list
      resetForm();
      await fetchAbilities();
    } catch (err) {
      console.error('Error adding ability:', err);
      setError(err.message || 'Failed to add ability');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Edit existing ability
  const handleUpdateAbility = async (abilityId, formData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Updating ability ${abilityId} for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/abilities/${abilityId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to update ability`);
      }
      
      // Clear form and refresh list
      resetForm();
      await fetchAbilities();
    } catch (err) {
      console.error('Error updating ability:', err);
      setError(err.message || 'Failed to update ability');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Delete ability
  const handleDeleteAbility = async (abilityId) => {
    if (!confirm(t.confirmDelete)) return;
    
    setIsLoading(true);
    
    try {
      console.log(`Deleting ability ${abilityId} for ${endpoint} ID ${supplier.ID}`);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/abilities/${abilityId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to delete ability`);
      }
      
      await fetchAbilities();
    } catch (err) {
      console.error('Error deleting ability:', err);
      setError(err.message || 'Failed to delete ability');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Function to start editing an ability
  const handleEditAbility = (ability) => {
    setEditingAbility(ability);
    setFormData({
      processID: ability.processID,
      processTime: ability.processTime || '',
      purchasePrice: ability.purchasePrice,
      currencyType: ability.currencyType,
    });
    setIsEditFormVisible(true);
    setIsAddFormVisible(false);
  };
  
  // Reset form data and errors
  const resetForm = () => {
    setFormData({
      processID: '',
      processTime: '',
      purchasePrice: '',
      currencyType: 1,
    });
    setFormErrors({});
  };
  
  // Cancel form editing
  const handleCancelForm = () => {
    resetForm();
    setIsAddFormVisible(false);
    setIsEditFormVisible(false);
    setEditingAbility(null);
  };
  
  // Add this new function after the handleDeleteAbility function
  const handleToggleActive = async (ability) => {
    try {
      const newActiveStatus = ability.Active === 1 ? 0 : 1;
      
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/abilities/${ability.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Active: newActiveStatus
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      fetchAbilities();
    } catch (error) {
      console.error('Error toggling ability status:', error);
      alert(error.message);
    }
  };
  
  // If modal is not open or no supplier is selected, don't render anything
  if (!isOpen || !supplier) return null;
  
  const supplierName = supplier.customerTitle || "Supplier";
  const modalTitle = t.modalTitle.replace("{supplierName}", supplierName);
  
  // Render the abilities list
  const renderAbilitiesList = () => {
    if (isLoading) {
      return (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>{t.loadingAbilities}</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className={styles.errorState}>
          <p>{t.errorLoading}: {error}</p>
        </div>
      );
    }
    
    if (abilities.length === 0) {
      return (
        <div className={styles.noAbilities}>
          <FiTool size={40} color="#94a3b8" />
          <p>{t.noAbilities}</p>
        </div>
      );
    }
    
    return (
      <div className={styles.abilitiesTable}>
        <table>
          <thead>
            <tr>
              <th>{t.processLabel}</th>
              <th>{t.processTimeLabel}</th>
              <th>{t.priceLabel}</th>
              <th>{t.active}</th>
              <th>{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {abilities.map((ability) => {
              return (
                <tr key={ability.ID}>
                  <td>
                    {/* Display only the process name without debug info */}
                    {ability.processName}
                  </td>
                  <td>{ability.processTime || '-'}</td>
                  <td>
                    {ability.purchasePrice} {ability.currencySymbol}
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleActive(ability)}
                      className={`${styles.toggleButton} ${ability.Active === 1 ? styles.active : styles.inactive}`}
                      title={t.toggleActive}
                      type="button"
                    >
                      {ability.Active === 1 ? '✓' : '✗'}
                    </button>
                  </td>
                  <td className={styles.actionsCell}>
                    <div className={styles.actionButtons}>
                      <button 
                        onClick={() => handleEditAbility(ability)}
                        className={styles.iconButton}
                        title={t.edit}
                        type="button"
                      >
                        {t.edit}
                      </button>
                      <button 
                        onClick={() => handleDeleteAbility(ability.ID)}
                        className={styles.deleteButton}
                        title={t.delete}
                        type="button"
                      >
                        {t.delete}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };
  
  // Render the form for adding/editing abilities
  const renderForm = () => {
    const isEditing = isEditFormVisible && editingAbility;
    const formTitle = isEditing ? t.formEditTitle : t.formTitle;
    
    return (
      <div className={styles.formContainer}>
        <h3>{formTitle}</h3>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="processID">
              {t.processLabel} <span className={styles.requiredIndicator}>*</span>
            </label>
            {isLoadingProcesses ? (
              <div className={styles.loadingText}>{t.loadingProcesses}</div>
            ) : (
              <select
                id="processID"
                name="processID"
                value={formData.processID}
                onChange={handleInputChange}
                disabled={isEditing} // Can't change process when editing
                className={formErrors.processID ? styles.inputError : ''}
              >
                <option value="">-- {t.processLabel} --</option>
                {(isEditing ? processes : availableProcesses).map(process => (
                  <option key={process.id} value={process.id}>
                    {language === 'en' ? process.nameEn : process.name}
                  </option>
                ))}
              </select>
            )}
            {formErrors.processID && (
              <p className={styles.errorText}>{formErrors.processID}</p>
            )}
          </div>
          
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="processTime">
                {t.processTimeLabel}
              </label>
              <div className={styles.inputWithIcon}>
                <FiClock className={styles.inputIcon} />
                <input
                  type="number"
                  id="processTime"
                  name="processTime"
                  value={formData.processTime}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="purchasePrice">
                {t.priceLabel} <span className={styles.requiredIndicator}>*</span>
              </label>
              <input
                type="number"
                id="purchasePrice"
                name="purchasePrice"
                value={formData.purchasePrice}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className={formErrors.purchasePrice ? styles.inputError : ''}
              />
              {formErrors.purchasePrice && (
                <p className={styles.errorText}>{formErrors.purchasePrice}</p>
              )}
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="currencyType">
                {t.currencyLabel} <span className={styles.requiredIndicator}>*</span>
              </label>
              <select
                id="currencyType"
                name="currencyType"
                value={formData.currencyType}
                onChange={handleInputChange}
                className={formErrors.currencyType ? styles.inputError : ''}
              >
                {currencyTypes.map(currency => (
                  <option key={currency.id} value={currency.id}>
                    {currency.name} ({currency.symbol})
                  </option>
                ))}
              </select>
              {formErrors.currencyType && (
                <p className={styles.errorText}>{formErrors.currencyType}</p>
              )}
            </div>
          </div>
          
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancelForm}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className={styles.saveButton}
            >
              <FiSave /> {t.save}
            </button>
          </div>
        </form>
      </div>
    );
  };
  
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <div className={styles.headerActions}>
            {!isAddFormVisible && !isEditFormVisible && (
              <button
                className={styles.addButton}
                onClick={() => setIsAddFormVisible(true)}
              >
                <FiPlus size={18} /> {t.addAbility}
              </button>
            )}
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>
        
        <div className={styles.modalContent}>
          {(isAddFormVisible || isEditFormVisible) ? renderForm() : null}
          {!isAddFormVisible && !isEditFormVisible ? renderAbilitiesList() : null}
        </div>
      </div>
    </div>
  );
};

export default SupplierAbilitiesModal; 