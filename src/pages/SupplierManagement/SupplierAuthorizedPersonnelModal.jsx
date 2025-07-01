import React, { useState, useEffect, useCallback } from 'react';
import styles from './SupplierAuthorizedPersonnelModal.module.css';
import { FiX, FiPlus, FiUser, FiMail, FiPhone, FiTrash, FiEdit, FiStar } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "{supplierName}'s Authorized Personnel",
    addPerson: "Add New Personnel",
    noPeople: "No authorized personnel found for this supplier.",
    nameLabel: "Full Name",
    positionLabel: "Position",
    emailLabel: "Email",
    phoneLabel: "Phone",
    departmentLabel: "Department",
    notesLabel: "Notes",
    isPrimaryLabel: "Primary Contact",
    editPerson: "Edit Personnel",
    deletePerson: "Delete Personnel",
    loadingPeople: "Loading personnel...",
    errorLoading: "Error loading personnel",
    personDeleted: "Personnel successfully deleted",
    confirmDelete: "Are you sure you want to delete this personnel?",
    primaryContact: "Primary Contact",
    yes: "Yes",
    no: "No",
    cancel: "Cancel",
    save: "Save",
    requiredField: "This field is required",
    successAdd: "Personnel added successfully",
    successEdit: "Personnel updated successfully",
    formTitle: "Add New Personnel",
    formTitleEdit: "Edit Personnel",
    formDescription: "Enter the details of the authorized personnel.",
    formDescriptionEdit: "Edit the details of the authorized personnel."
  },
  tr: {
    modalTitle: "{supplierName} Yetkili Personel",
    addPerson: "Yeni Personel Ekle",
    noPeople: "Bu tedarikçi için yetkili personel bulunamadı.",
    nameLabel: "Ad Soyad",
    positionLabel: "Pozisyon",
    emailLabel: "E-posta",
    phoneLabel: "Telefon",
    departmentLabel: "Departman",
    notesLabel: "Notlar",
    isPrimaryLabel: "Ana Yetkili",
    editPerson: "Personeli Düzenle",
    deletePerson: "Personeli Sil",
    loadingPeople: "Personel yükleniyor...",
    errorLoading: "Personel yüklenirken hata oluştu",
    personDeleted: "Personel başarıyla silindi",
    confirmDelete: "Bu personeli silmek istediğinizden emin misiniz?",
    primaryContact: "Ana Yetkili",
    yes: "Evet",
    no: "Hayır",
    cancel: "İptal",
    save: "Kaydet",
    requiredField: "Bu alan zorunludur",
    successAdd: "Personel başarıyla eklendi",
    successEdit: "Personel başarıyla güncellendi",
    formTitle: "Yeni Personel Ekle",
    formTitleEdit: "Personeli Düzenle",
    formDescription: "Yetkili personel bilgilerini girin.",
    formDescriptionEdit: "Yetkili personel bilgilerini düzenleyin."
  }
};

const SupplierAuthorizedPersonnelModal = ({ isOpen, onClose, supplier, endpoint = 'suppliers' }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for personnel data
  const [personnel, setPersonnel] = useState([]);
  // State for loading and error handling
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // State for form and editing
  const [isAddFormVisible, setIsAddFormVisible] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState(null);
  // Form data state
  const [formData, setFormData] = useState({
    fullName: '',
    position: '',
    email: '',
    phone: '',
    department: '',
    isPrimary: false,
    notes: ''
  });
  // Form validation errors
  const [formErrors, setFormErrors] = useState({});

  // Fetch personnel when modal opens or supplier changes
  useEffect(() => {
    if (isOpen && supplier && supplier.ID) {
      fetchPersonnel();
    } else {
      setPersonnel([]); // Clear personnel when modal is closed or no supplier
    }
  }, [isOpen, supplier]);

  // Reset form when form visibility changes
  useEffect(() => {
    if (!isAddFormVisible && !editingPersonnel) {
      resetForm();
    }
  }, [isAddFormVisible, editingPersonnel]);

  // Set form data when editing personnel
  useEffect(() => {
    if (editingPersonnel) {
      setFormData({
        fullName: editingPersonnel.fullName || '',
        position: editingPersonnel.position || '',
        email: editingPersonnel.email || '',
        phone: editingPersonnel.phone || '',
        department: editingPersonnel.department || '',
        isPrimary: editingPersonnel.isPrimary === 1,
        notes: editingPersonnel.notes || ''
      });
    }
  }, [editingPersonnel]);

  // Fetch personnel from API
  const fetchPersonnel = useCallback(async () => {
    if (!supplier || !supplier.ID) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Fetching personnel for ${endpoint} ID:`, supplier.ID);
      const url = `http://localhost:5000/api/${endpoint}/${supplier.ID}/personnel`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch personnel: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Received personnel:', data);
      setPersonnel(data || []);
    } catch (err) {
      console.error('Error fetching personnel:', err);
      setError(err.message || 'Failed to load personnel');
    } finally {
      setIsLoading(false);
    }
  }, [supplier, endpoint]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear validation error when user types
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = t.requiredField;
    }
    
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    if (editingPersonnel) {
      await handleEditPersonnel(formData);
    } else {
      await handleAddPersonnel(formData);
    }
  };

  // Add new personnel 
  const handleAddPersonnel = async (formData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Adding personnel for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/personnel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to add personnel`);
      }
      
      // Clear form and refresh list
      resetForm();
      await fetchPersonnel();
    } catch (err) {
      console.error('Error adding personnel:', err);
      setError(err.message || 'Failed to add personnel');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Edit existing personnel
  const handleEditPersonnel = async (formData) => {
    if (!editingPersonnel) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Updating personnel for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/personnel/${editingPersonnel.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to update personnel`);
      }
      
      // Clear form and refresh list
      resetForm();
      await fetchPersonnel();
    } catch (err) {
      console.error('Error updating personnel:', err);
      setError(err.message || 'Failed to update personnel');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Delete personnel
  const handleDeletePersonnel = async (personnelId) => {
    if (!confirm(t.confirmDelete)) return;
    
    setIsLoading(true);
    
    try {
      console.log(`Deleting personnel ${personnelId} for ${endpoint} ID ${supplier.ID}`);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/personnel/${personnelId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to delete personnel`);
      }
      
      await fetchPersonnel();
    } catch (err) {
      console.error('Error deleting personnel:', err);
      setError(err.message || 'Failed to delete personnel');
    } finally {
      setIsLoading(false);
    }
  };

  // Reset form data and errors
  const resetForm = () => {
    setFormData({
      fullName: '',
      position: '',
      email: '',
      phone: '',
      department: '',
      isPrimary: false,
      notes: ''
    });
    setFormErrors({});
  };

  // Cancel form editing/adding
  const handleCancelForm = () => {
    resetForm();
    if (editingPersonnel) {
      setEditingPersonnel(null);
    } else {
      setIsAddFormVisible(false);
    }
  };

  // If modal is not open or no supplier is selected, don't render anything
  if (!isOpen || !supplier) return null;

  const supplierName = supplier.customerTitle || "Supplier";
  const modalTitle = t.modalTitle.replace("{supplierName}", supplierName);

  // Render the form for adding/editing personnel
  const renderForm = () => {
    const formTitle = editingPersonnel ? t.formTitleEdit : t.formTitle;
    const formDescription = editingPersonnel ? t.formDescriptionEdit : t.formDescription;
    
    return (
      <div className={styles.formContainer}>
        <h3>{formTitle}</h3>
        <p className={styles.formDescription}>{formDescription}</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="fullName">
              {t.nameLabel} <span className={styles.requiredIndicator}>*</span>
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              className={formErrors.fullName ? styles.inputError : ''}
            />
            {formErrors.fullName && <p className={styles.errorText}>{formErrors.fullName}</p>}
          </div>
          
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="position">{t.positionLabel}</label>
              <input
                type="text"
                id="position"
                name="position"
                value={formData.position}
                onChange={handleInputChange}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="department">{t.departmentLabel}</label>
              <input
                type="text"
                id="department"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
              />
            </div>
          </div>
          
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="email">{t.emailLabel}</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="phone">{t.phoneLabel}</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="notes">{t.notesLabel}</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={3}
            />
          </div>
          
          <div className={styles.formCheckbox}>
            <input
              type="checkbox"
              id="isPrimary"
              name="isPrimary"
              checked={formData.isPrimary}
              onChange={handleInputChange}
            />
            <label htmlFor="isPrimary">{t.isPrimaryLabel}</label>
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
              {t.save}
            </button>
          </div>
        </form>
      </div>
    );
  };

  // Render the list of personnel
  const renderPersonnelList = () => {
    if (isLoading) {
      return (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>{t.loadingPeople}</p>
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

    if (personnel.length > 0) {
      return (
        <div className={styles.personnelList}>
          {personnel.map(person => (
            <div key={person.ID} className={styles.personnelCard}>
              <div className={styles.personnelHeader}>
                <div className={styles.personnelName}>
                  <FiUser className={styles.personnelIcon} />
                  <span>{person.fullName}</span>
                  {person.isPrimary === 1 && (
                    <span className={styles.primaryBadge}>
                      <FiStar className={styles.primaryIcon} />
                      {t.primaryContact}
                    </span>
                  )}
                </div>
                <div className={styles.personnelActions}>
                  <button
                    className={styles.editButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPersonnel(person);
                      setIsAddFormVisible(false);
                    }}
                    title={t.editPerson}
                  >
                    <FiEdit size={16} />
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePersonnel(person.ID);
                    }}
                    title={t.deletePerson}
                  >
                    <FiTrash size={16} />
                  </button>
                </div>
              </div>
              
              <div className={styles.personnelDetails}>
                {person.position && (
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>{t.positionLabel}:</span>
                    <span>{person.position}</span>
                  </div>
                )}
                
                {person.department && (
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>{t.departmentLabel}:</span>
                    <span>{person.department}</span>
                  </div>
                )}
                
                {person.email && (
                  <div className={styles.detailItem}>
                    <FiMail className={styles.detailIcon} />
                    <a href={`mailto:${person.email}`} className={styles.detailLink}>
                      {person.email}
                    </a>
                  </div>
                )}
                
                {person.phone && (
                  <div className={styles.detailItem}>
                    <FiPhone className={styles.detailIcon} />
                    <a href={`tel:${person.phone}`} className={styles.detailLink}>
                      {person.phone}
                    </a>
                  </div>
                )}
                
                {person.notes && (
                  <div className={styles.notes}>
                    <span className={styles.detailLabel}>{t.notesLabel}:</span>
                    <p>{person.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      );
    } else {
      return (
        <div className={styles.noPersonnel}>
          <FiUser size={40} color="#94a3b8" />
          <p>{t.noPeople}</p>
        </div>
      );
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <div className={styles.headerActions}>
            {!isAddFormVisible && !editingPersonnel && (
              <button
                className={styles.addButton}
                onClick={() => setIsAddFormVisible(true)}
              >
                <FiPlus size={18} /> {t.addPerson}
              </button>
            )}
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {isAddFormVisible && !editingPersonnel ? renderForm() : null}
          {editingPersonnel ? renderForm() : null}
          {!isAddFormVisible && !editingPersonnel ? renderPersonnelList() : null}
        </div>
      </div>
    </div>
  );
};

export default SupplierAuthorizedPersonnelModal; 