import React, { useState, useEffect } from 'react';
import styles from './CustomerAddressModal.module.css';
import { FiX, FiPlus, FiMapPin, FiTrash, FiEdit } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import AddCustomerAddressModal from './AddCustomerAddress.module.jsx';

// Translations object
const translations = {
  en: {
    modalTitle: "{customerName}'s Addresses",
    addAddress: "Add New Address",
    noAddresses: "No addresses found for this customer.",
    addressTitleLabel: "Title",
    addressTypeLabel: "Type",
    addressLine1Label: "Address Line 1",
    addressLine2Label: "Address Line 2",
    cityLabel: "City",
    countryLabel: "Country",
    postalCodeLabel: "Postal Code",
    types: {
      'Fatura': 'Invoice',
      'Teslimat': 'Delivery',
      'Diğer': 'Other'
    },
    editAddress: "Edit Address",
    deleteAddress: "Delete Address",
    loadingAddresses: "Loading addresses...",
    errorLoading: "Error loading addresses",
    addressDeleted: "Address successfully deleted",
    confirmDelete: "Are you sure you want to delete this address?"
  },
  tr: {
    modalTitle: "{customerName} Adresleri",
    addAddress: "Yeni Adres Ekle",
    noAddresses: "Bu müşteri için adres bulunamadı.",
    addressTitleLabel: "Başlık",
    addressTypeLabel: "Tip",
    addressLine1Label: "Adres Satırı 1",
    addressLine2Label: "Adres Satırı 2",
    cityLabel: "Şehir",
    countryLabel: "Ülke",
    postalCodeLabel: "Posta Kodu",
    types: {
      'Fatura': 'Fatura',
      'Teslimat': 'Teslimat',
      'Diğer': 'Diğer'
    },
    editAddress: "Adresi Düzenle",
    deleteAddress: "Adresi Sil",
    loadingAddresses: "Adresler yükleniyor...",
    errorLoading: "Adresler yüklenirken hata oluştu",
    addressDeleted: "Adres başarıyla silindi",
    confirmDelete: "Bu adresi silmek istediğinizden emin misiniz?"
  }
};

const CustomerAddressModal = ({ isOpen, onClose, customer }) => {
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

  // Fetch addresses for the customer when modal opens or customer changes
  useEffect(() => {
    if (isOpen && customer && customer.id) {
      fetchCustomerAddresses(customer.id);
    } else {
      setAddresses([]); // Clear addresses when modal is closed or no customer
    }
  }, [isOpen, customer]);

  // Function to fetch customer addresses from the API
  const fetchCustomerAddresses = async (customerId) => {
    setIsLoading(true);
    setError(null);
    
    console.log('=== FETCHING ADDRESSES ===');
    console.log('Customer ID:', customerId);
    
    try {
      const response = await fetch(`http://localhost:5000/api/customers/${customerId}/addresses`);
      
      const responseData = await response.json();
      console.log('Address fetch response:', responseData);
      
      if (!response.ok) {
        console.error('Error fetching addresses:', response.status, responseData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      // Map the API data to our component's expected format
      const mappedAddresses = responseData.map(address => ({
        id: address.ID,
        addressTitle: address.addressType || "Address",
        addressType: address.addressType || "Diğer",
        addressLine1: address.streetAddress || "",
        addressLine2: "",
        city: address.City || "",
        country: address.Country || "",
        postalCode: address.zipCode || "",
        active: address.Active === "1" // Convert to boolean
      }));
      
      console.log('Mapped addresses:', mappedAddresses);
      setAddresses(mappedAddresses);
    } catch (error) {
      console.error('Error fetching customer addresses:', error);
      setError("Failed to load customer addresses");
    } finally {
      setIsLoading(false);
    }
  };

  // Open the Add Address modal
  const handleAddNewAddress = () => {
    setEditingAddress(null); // Clear any editing state
    setIsAddAddressModalOpen(true);
  };

  // Handle submission from the Add Address modal
  const handleAddAddressSubmit = async (newAddressData) => {
    // Check if editing or adding new
    if (editingAddress) {
      await updateAddress(editingAddress.id, newAddressData);
    } else {
      await saveNewAddress(newAddressData);
    }
  };

  // Function to save a new address to the database
  const saveNewAddress = async (addressData) => {
    try {
      const apiData = {
        customerID: customer.id,
        addressType: addressData.addressType,
        streetAddress: addressData.addressLine1,
        zipCode: addressData.postalCode,
        Country: addressData.country,
        City: addressData.city,
        Active: "1"
      };

      console.log('=== ADDRESS SUBMISSION ===');
      console.log('Customer ID:', customer.id);
      console.log('Form data:', addressData);
      console.log('API data being sent:', apiData);
      
      const response = await fetch(`http://localhost:5000/api/customers/${customer.id}/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      const responseData = await response.json();
      console.log('Response from server:', responseData);
      
      if (!response.ok) {
        console.error('Server returned error:', response.status, responseData);
        throw new Error(responseData.message || `HTTP error! Status: ${response.status}`);
      }

      console.log('Address successfully added with ID:', responseData.addressId);
      
      // Refresh the addresses list
      fetchCustomerAddresses(customer.id);
    } catch (error) {
      console.error('Error adding address:', error);
      alert('Failed to add address: ' + error.message);
    }
  };

  // Function to update an existing address
  const updateAddress = async (addressId, addressData) => {
    try {
      const apiData = {
        addressType: addressData.addressTitle,
        streetAddress: addressData.addressLine1,
        zipCode: addressData.postalCode,
        Country: addressData.country,
        City: addressData.city
      };

      const response = await fetch(`http://localhost:5000/api/customers/${customer.id}/addresses/${addressId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }

      // Refresh the addresses list
      fetchCustomerAddresses(customer.id);
    } catch (error) {
      console.error('Error updating address:', error);
      // You might want to show an error message to the user here
    }
  };

  // Function to delete an address
  const handleDeleteAddress = async (addressId, event) => {
    event.stopPropagation(); // Prevent event bubbling
    
    if (window.confirm(t.confirmDelete)) {
      try {
        const response = await fetch(`http://localhost:5000/api/customers/${customer.id}/addresses/${addressId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        // Show success message or toast notification
        alert(t.addressDeleted);
        
        // Refresh the addresses list
        fetchCustomerAddresses(customer.id);
      } catch (error) {
        console.error('Error deleting address:', error);
        // Show error message to user
      }
    }
  };

  // Function to handle edit address
  const handleEditAddress = (address, event) => {
    event.stopPropagation(); // Prevent event bubbling
    setEditingAddress(address);
    setIsAddAddressModalOpen(true);
  };

  if (!isOpen || !customer) return null;

  const customerName = customer.title || "Customer";
  const modalTitle = t.modalTitle.replace("{customerName}", customerName);

  // Helper to translate address type
  const translateType = (type) => {
    return t.types[type] || type;
  };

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
          {addresses.map(address => (
            <li key={address.id} className={styles.addressItem}>
              <div className={styles.addressHeader}>
                <span className={styles.addressTitle}>{address.addressTitle}</span>
                <span className={styles.addressType}>{translateType(address.addressType)}</span>
                <div className={styles.addressActions}>
                  <button 
                    className={styles.editButton} 
                    onClick={(e) => handleEditAddress(address, e)}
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

        {/* Render the AddCustomerAddressModal */}
        <AddCustomerAddressModal
          isOpen={isAddAddressModalOpen}
          onClose={() => setIsAddAddressModalOpen(false)}
          onAddAddress={handleAddAddressSubmit}
          editAddress={editingAddress}
        />
      </div>
    </div>
  );
};

export default CustomerAddressModal; 