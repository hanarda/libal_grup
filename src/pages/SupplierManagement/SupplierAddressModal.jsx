import React, { useState, useEffect, useCallback } from 'react';
import styles from './SupplierAddressModal.module.css';
import { FiX, FiPlus, FiMapPin, FiTrash, FiEdit } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import AddSupplierAddressModal from './AddSupplierAddress.module.jsx';

// Translations object
const translations = {
  en: {
    modalTitle: "{supplierName}'s Addresses",
    addAddress: "Add New Address",
    noAddresses: "No addresses found for this supplier.",
    addressTitleLabel: "Address",
    addressLine1Label: "Address Line 1",
    addressLine2Label: "Address Line 2",
    cityLabel: "City",
    countryLabel: "Country",
    postalCodeLabel: "Postal Code",
    editAddress: "Edit Address",
    deleteAddress: "Delete Address",
    loadingAddresses: "Loading addresses...",
    errorLoading: "Error loading addresses",
    addressDeleted: "Address successfully deleted",
    confirmDelete: "Are you sure you want to delete this address?"
  },
  tr: {
    modalTitle: "{supplierName} Adresleri",
    addAddress: "Yeni Adres Ekle",
    noAddresses: "Bu tedarikçi için adres bulunamadı.",
    addressTitleLabel: "Adres",
    addressLine1Label: "Adres Satırı 1",
    addressLine2Label: "Adres Satırı 2",
    cityLabel: "Şehir",
    countryLabel: "Ülke",
    postalCodeLabel: "Posta Kodu",
    editAddress: "Adresi Düzenle",
    deleteAddress: "Adresi Sil",
    loadingAddresses: "Adresler yükleniyor...",
    errorLoading: "Adresler yüklenirken hata oluştu",
    addressDeleted: "Adres başarıyla silindi",
    confirmDelete: "Bu adresi silmek istediğinizden emin misiniz?"
  }
};

const SupplierAddressModal = ({ isOpen, onClose, supplier, endpoint = 'suppliers' }) => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for addresses
  const [addresses, setAddresses] = useState([]);
  // State to control the Add Address Modal visibility
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  // State for loading and error handling
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // State for editing an address
  const [editingAddress, setEditingAddress] = useState(null);

  // Fetch addresses for the supplier when modal opens or supplier changes
  useEffect(() => {
    if (isOpen && supplier && supplier.ID) {
      fetchAddresses();
    } else {
      setAddresses([]); // Clear addresses when modal is closed or no supplier
    }
  }, [isOpen, supplier]);

  // Fetch addresses from API
  const fetchAddresses = useCallback(async () => {
    if (!supplier || !supplier.ID) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Fetching addresses for ${endpoint} ID:`, supplier.ID);
      const url = `http://localhost:5000/api/${endpoint}/${supplier.ID}/addresses`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch addresses: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Received addresses:', data);
      
      // Map database fields to client-side field names
      const mappedAddresses = data.map(address => ({
        id: address.ID,
        addressLine1: address.streetAddress,
        addressLine2: address.addressLine2 || "",
        city: address.City,
        country: address.Country,
        postalCode: address.zipCode,
        addressType: address.addressType || "Primary",
        // Preserve original data for API operations
        _original: address
      }));
      
      setAddresses(mappedAddresses);
    } catch (err) {
      console.error('Error fetching addresses:', err);
      setError(err.message || 'Failed to load addresses');
    } finally {
      setIsLoading(false);
    }
  }, [supplier, endpoint]);

  // Open the Add Address modal
  const handleAddNewAddress = () => {
    setEditingAddress(null); // Clear any editing state
    setIsAddAddressModalOpen(true);
  };

  // Set up address for editing
  const handleEditAddressClick = async (address, e) => {
    if (e) e.stopPropagation();
    
    // Set the address for editing - use the original database fields if available
    setEditingAddress(address._original || address);
    setIsAddAddressModalOpen(true);
  };

  // Handle the edit address form submission
  const handleEditAddressSubmit = async (formData) => {
    if (!editingAddress) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const addressId = editingAddress.ID;
      console.log(`Updating address ${addressId} for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/addresses/${addressId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to update address`);
      }
      
      // Clear form and refresh list
      await fetchAddresses();
      setIsAddAddressModalOpen(false);
    } catch (err) {
      console.error('Error updating address:', err);
      setError(err.message || 'Failed to update address');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle submission from the Add Address modal
  const handleAddAddressSubmit = async (newAddressData) => {
    // Check if editing or adding new
    if (editingAddress) {
      await handleEditAddressSubmit(newAddressData);
    } else {
      await handleAddAddress(newAddressData);
    }
  };

  // Add new address
  const handleAddAddress = async (formData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log(`Adding address for ${endpoint} ID ${supplier.ID}:`, formData);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to add address`);
      }
      
      // Clear form and refresh list
      await fetchAddresses();
      setIsAddAddressModalOpen(false);
    } catch (err) {
      console.error('Error adding address:', err);
      setError(err.message || 'Failed to add address');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Delete address
  const handleDeleteAddress = async (addressId, e) => {
    if (e) e.stopPropagation();
    if (!confirm(t.confirmDelete)) return;
    
    setIsLoading(true);
    
    try {
      // Find the address by client-side ID to get the database ID
      const address = addresses.find(a => a.id === addressId);
      const dbId = address?._original?.ID || addressId;
      
      console.log(`Deleting address ${dbId} for ${endpoint} ID ${supplier.ID}`);
      const response = await fetch(`http://localhost:5000/api/${endpoint}/${supplier.ID}/addresses/${dbId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Failed to delete address`);
      }
      
      await fetchAddresses();
    } catch (err) {
      console.error('Error deleting address:', err);
      setError(err.message || 'Failed to delete address');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !supplier) return null;

  const supplierName = supplier.customerTitle || "Supplier";
  const modalTitle = t.modalTitle.replace("{supplierName}", supplierName);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>{t.loadingAddresses}</p>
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

    if (addresses.length > 0) {
      return (
        <ul className={styles.addressList}>
          {addresses.map((address, index) => (
            <li key={address.id} className={styles.addressItem}>
              <div className={styles.addressHeader}>
                <span className={styles.addressTitle}>{`${t.addressTitleLabel} - ${index + 1}`}</span>
                <div className={styles.addressActions}>
                  <button 
                    className={styles.editButton} 
                    onClick={(e) => handleEditAddressClick(address, e)}
                    title={t.editAddress}
                  >
                    <FiEdit size={16} />
                  </button>
                  <button 
                    className={styles.deleteButton} 
                    onClick={(e) => handleDeleteAddress(address.id, e)}
                    title={t.deleteAddress}
                  >
                    <FiTrash size={16} />
                  </button>
                </div>
              </div>
              <div className={styles.addressDetails}>
                <p><strong>{t.addressLine1Label}:</strong> {address.addressLine1}</p>
                {address.addressLine2 && <p><strong>{t.addressLine2Label}:</strong> {address.addressLine2}</p>}
                <p><strong>{t.cityLabel}:</strong> {address.city}</p>
                <p><strong>{t.countryLabel}:</strong> {address.country}</p>
                <p><strong>{t.postalCodeLabel}:</strong> {address.postalCode}</p>
              </div>
            </li>
          ))}
        </ul>
      );
    } else {
      return (
        <div className={styles.noAddresses}>
          <FiMapPin size={40} color="#94a3b8" />
          <p>{t.noAddresses}</p>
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
            <button 
              className={styles.addAddressButton} 
              onClick={handleAddNewAddress}
            >
              <FiPlus size={18} /> {t.addAddress}
            </button>
            <button className={styles.closeButton} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.modalContent}>
          {renderContent()}
        </div>

        {/* Render the AddSupplierAddressModal */}
        <AddSupplierAddressModal
          isOpen={isAddAddressModalOpen}
          onClose={() => setIsAddAddressModalOpen(false)}
          onAddAddress={handleAddAddressSubmit}
          editAddress={editingAddress}
        />
      </div>
    </div>
  );
};

export default SupplierAddressModal; 