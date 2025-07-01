import React, { useState, useEffect } from 'react';
import styles from './AuthorizedPersonnelModal.module.css';
import { FiX, FiPlus, FiUsers, FiMail, FiPhone, FiBriefcase, FiTrash2, FiEdit, FiStar } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { toast } from 'react-toastify';
import axios from 'axios';
// Import AddPersonnelModal
import AddPersonnelModal from './AddPersonnelModal.jsx';

// Translations object
const translations = {
  en: {
    modalTitle: "{customerName}'s Authorized Personnel",
    addPersonnel: "Add New Personnel",
    noPersonnel: "No authorized personnel found for this customer.",
    nameLabel: "Name",
    titleLabel: "Title",
    emailLabel: "Email",
    phoneLabel: "Phone",
    departmentLabel: "Department",
    // New translations
    primaryContact: "Primary Contact",
    edit: "Edit",
    delete: "Delete",
    confirmDelete: "Are you sure you want to delete this personnel?",
    loading: "Loading personnel data...",
    error: "Error loading personnel",
    deleteSuccess: "Personnel deleted successfully",
    deleteError: "Error deleting personnel"
  },
  tr: {
    modalTitle: "{customerName} Yetkili Kişileri",
    addPersonnel: "Yeni Yetkili Ekle",
    noPersonnel: "Bu müşteri için yetkili kişi bulunamadı.",
    nameLabel: "Ad Soyad",
    titleLabel: "Ünvan",
    emailLabel: "E-posta",
    phoneLabel: "Telefon",
    departmentLabel: "Departman",
    // New translations
    primaryContact: "Ana İletişim",
    edit: "Düzenle",
    delete: "Sil",
    confirmDelete: "Bu yetkili kişiyi silmek istediğinizden emin misiniz?",
    loading: "Yetkili kişiler yükleniyor...",
    error: "Yetkili kişiler yüklenirken hata oluştu",
    deleteSuccess: "Yetkili kişi başarıyla silindi",
    deleteError: "Yetkili kişi silinirken hata oluştu"
  }
};

const AuthorizedPersonnelModal = ({ isOpen, onClose, customer }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for personnel
  const [personnel, setPersonnel] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State for Add/Edit Personnel Modal
  const [isAddPersonnelModalOpen, setIsAddPersonnelModalOpen] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState(null);

  // Fetch personnel for the customer when modal opens or customer changes
  useEffect(() => {
    if (isOpen && customer) {
      fetchPersonnel();
    } else {
      setPersonnel([]); // Clear when closed or no customer
    }
  }, [isOpen, customer]);

  // Function to fetch personnel from API
  const fetchPersonnel = async () => {
    if (!customer?.id) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`/api/customers/${customer.id}/personnel`);
      setPersonnel(response.data);
    } catch (err) {
      console.error('Error fetching personnel:', err);
      setError(err.message || 'Failed to load personnel');
      toast.error(t.error);
    } finally {
      setLoading(false);
    }
  };

  // Handler for opening the Add Personnel modal
  const handleAddNewPersonnel = () => {
    setEditingPersonnel(null); // Ensure we're not in edit mode
    setIsAddPersonnelModalOpen(true);
  };

  // Handler for opening the Edit Personnel modal
  const handleEditPersonnel = (person) => {
    setEditingPersonnel(person);
    setIsAddPersonnelModalOpen(true);
  };

  // Handler for submitting new/edited personnel data
  const handlePersonnelSubmit = async (personnelData) => {
    if (!customer?.id) return;
    
    try {
      if (editingPersonnel) {
        // Update existing personnel
        await axios.put(`/api/customers/${customer.id}/personnel/${editingPersonnel.ID}`, {
          fullName: personnelData.name,
          position: personnelData.title,
          email: personnelData.email,
          phone: personnelData.phone,
          department: personnelData.department,
          isPrimary: personnelData.isPrimary ? 1 : 0,
          notes: personnelData.notes || null,
          Active: 1
        });
      } else {
        // Add new personnel
        await axios.post(`/api/customers/${customer.id}/personnel`, {
          fullName: personnelData.name,
          position: personnelData.title,
          email: personnelData.email,
          phone: personnelData.phone,
          department: personnelData.department,
          isPrimary: personnelData.isPrimary ? 1 : 0,
          notes: personnelData.notes || null
        });
      }
      
      // Refresh personnel list
      fetchPersonnel();
      return true;
    } catch (err) {
      console.error('Error saving personnel:', err);
      toast.error(err.response?.data?.error || 'Failed to save personnel');
      return false;
    }
  };

  // Handler for deleting personnel
  const handleDeletePersonnel = async (personnelId) => {
    if (!customer?.id || !personnelId) return;
    
    if (!window.confirm(t.confirmDelete)) return;
    
    try {
      await axios.delete(`/api/customers/${customer.id}/personnel/${personnelId}`);
      toast.success(t.deleteSuccess);
      fetchPersonnel();
    } catch (err) {
      console.error('Error deleting personnel:', err);
      toast.error(t.deleteError);
    }
  };

  if (!isOpen || !customer) return null;

  const customerName = customer.title || "Customer";
  const modalTitle = t.modalTitle.replace("{customerName}", customerName);

  // Helper to get initials for avatar
  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
    return (parts[0][0]?.toUpperCase() || '') + (parts[parts.length - 1][0]?.toUpperCase() || '');
  };

  // Render loading state
  if (loading) {
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.modalContainer}>
          <div className={styles.modalHeader}>
            <h2>{modalTitle}</h2>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>{t.loading}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{modalTitle}</h2>
          <div className={styles.headerActions}>
            <button 
              className={styles.addPersonnelButton}
              onClick={handleAddNewPersonnel}
            >
              <FiPlus size={18} /> {t.addPersonnel}
            </button>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {error && (
            <div className={styles.errorState}>
              <p>{error}</p>
            </div>
          )}
          
          {!error && personnel.length > 0 ? (
            <ul className={styles.personnelList}>
              {personnel.map(person => (
                <li key={person.ID} className={styles.personnelItem}>
                  <div className={styles.personnelHeader}>
                    <div className={styles.personnelAvatar}>
                      {getInitials(person.fullName)}
                    </div>
                    <div className={styles.personnelNameTitle}>
                      <div className={styles.nameWithBadge}>
                        <p className={styles.personnelName}>{person.fullName}</p>
                        {person.isPrimary === 1 && (
                          <span className={styles.primaryBadge} title={t.primaryContact}>
                            <FiStar size={14} />
                          </span>
                        )}
                      </div>
                      <p className={styles.personnelTitle}>{person.position || '-'}</p>
                    </div>
                    <div className={styles.personnelActions}>
                      <button 
                        className={styles.editButton} 
                        onClick={() => handleEditPersonnel(person)}
                        title={t.edit}
                      >
                        <FiEdit size={16} />
                      </button>
                      <button 
                        className={styles.deleteButton} 
                        onClick={() => handleDeletePersonnel(person.ID)}
                        title={t.delete}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className={styles.personnelDetails}>
                    <p>
                      <FiMail size={16} className={styles.detailIcon} /> 
                      {person.email || '-'}
                    </p>
                    <p>
                      <FiPhone size={16} className={styles.detailIcon} /> 
                      {person.phone || '-'}
                    </p>
                    <p>
                      <FiBriefcase size={16} className={styles.detailIcon} /> 
                      {person.department || '-'}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.noPersonnel}>
              <FiUsers size={40} color="#94a3b8" />
              <p>{t.noPersonnel}</p>
            </div>
          )}
        </div>
      </div>

      {/* Render AddPersonnelModal */}
      <AddPersonnelModal
        isOpen={isAddPersonnelModalOpen}
        onClose={() => setIsAddPersonnelModalOpen(false)}
        onAddPersonnel={handlePersonnelSubmit}
        editingPersonnel={editingPersonnel}
      />
    </div>
  );
};

export default AuthorizedPersonnelModal; 