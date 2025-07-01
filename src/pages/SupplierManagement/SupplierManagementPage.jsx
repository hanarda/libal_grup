import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './SupplierManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiX, FiChevronLeft, FiAlertCircle, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import AddSupplierModal from './AddSupplierModal';
import EditSupplierModal from './EditSupplierModal';
import ChangeSupplierStatus from './ChangeSupplierStatus';
import SupplierAddressModal from './SupplierAddressModal';
import SupplierAuthorizedPersonnelModal from './SupplierAuthorizedPersonnelModal';
import SupplierTransportersModal from './SupplierTransportersModal';
import SupplierAbilitiesModal from './SupplierAbilitiesModal';
import SuppliersRMPriceModal from './SuppliersRMPriceModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Supplier Management",
    pageDescription: "Manage and track your suppliers",
    addButton: "Add New Supplier",
    selectedSupplier: "Selected Supplier",
    searchPlaceholder: "Search suppliers...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading suppliers...",
    noDataText: "No suppliers found",
    showingText: "Showing",
    ofText: "of",
    suppliersText: "suppliers",
    previousButton: "Previous",
    nextButton: "Next",
    // Action buttons
    edit: "Edit",
    statusBtn: "Status",
    addresses: "Addresses",
    authorities: "Authorities",
    transporters: "Transporters",
    abilities: "Abilities",
    internalPrice: "Internal Process Price",
    externalPrice: "External Process Price",
    materialPrice: "Raw Material Price",
    orderType: "Order Type",
    // Column headers
    ID: "ID",
    supplierType: "Supplier Type",
    customerTitle: "Customer Title",
    taxNumber: "Tax Number",
    eoriNumber: "EORI Number",
    libalCustomerID: "Libal Customer ID",
    workingWay: "Working Way",
    paymentMethod: "Payment Method",
    currencyType: "Currency Type",
    isDomestic: "Is Domestic",
    exportCustomerID: "Export Customer ID",
    deliveryTime: "Delivery Time",
    Active: "Active",
    updateDate: "Update Date",
    updateBy: "Updated By",
    createdDate: "Created Date",
    // Filter placeholders
    idFilter: "ID...",
    supplierTypeFilter: "Supplier Type...",
    customerTitleFilter: "Customer Title...",
    taxNumberFilter: "Tax Number...",
    eoriNumberFilter: "EORI Number...",
    libalCustomerIDFilter: "Libal Customer ID...",
    workingWayFilter: "Working Way...",
    paymentMethodFilter: "Payment Method...",
    currencyTypeFilter: "Currency Type...",
    isDomesticFilter: "Is Domestic...",
    exportCustomerIDFilter: "Export Customer ID...",
    deliveryTimeFilter: "Delivery Time...",
    activeFilter: "Active...",
    updateDateFilter: "Update Date...",
    updateByFilter: "Updated By...",
    createdDateFilter: "Created Date...",
    allFilter: "All",
    // Status values
    activeStatus: "Active",
    inactive: "Inactive",
    // Column visibility
    showHideColumns: "Show/Hide Columns",
    // boolean options
    yes: "Yes",
    no: "No",
    activeOptions: {
      1: "Active",
      0: "Inactive"
    },
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
  },
  tr: {
    pageTitle: "Tedarikçi Yönetimi",
    pageDescription: "Tedarikçilerinizi yönetin ve takip edin",
    addButton: "Yeni Tedarikçi Ekle",
    selectedSupplier: "Seçili Tedarikçi",
    searchPlaceholder: "Tedarikçi ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Tedarikçiler yükleniyor...",
    noDataText: "Tedarikçi bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    suppliersText: "tedarikçi",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Action buttons
    edit: "Düzenle",
    statusBtn: "Durum",
    addresses: "Adresler",
    authorities: "Yetkililer",
    transporters: "Nakliyeciler",
    abilities: "Yetenekler",
    internalPrice: "İç Proses Fiyat",
    externalPrice: "Dış Proses Fiyat",
    materialPrice: "HM Fiyat",
    orderType: "Sipariş Tipi",
    // Column headers
    ID: "ID",
    supplierType: "Tedarikçi Tipi",
    customerTitle: "Müşteri Ünvanı",
    taxNumber: "Vergi Numarası",
    eoriNumber: "EORI Numarası",
    libalCustomerID: "Libal Müşteri ID",
    workingWay: "Çalışma Şekli",
    paymentMethod: "Ödeme Yöntemi",
    currencyType: "Para Birimi",
    isDomestic: "Yerli mi",
    exportCustomerID: "İhracat Müşteri ID",
    deliveryTime: "Teslimat Süresi",
    Active: "Aktif",
    updateDate: "Güncelleme Tarihi",
    updateBy: "Güncelleyen",
    createdDate: "Oluşturulma Tarihi",
    // Filter placeholders
    idFilter: "ID...",
    supplierTypeFilter: "Tedarikçi Tipi...",
    customerTitleFilter: "Müşteri Ünvanı...",
    taxNumberFilter: "Vergi Numarası...",
    eoriNumberFilter: "EORI Numarası...",
    libalCustomerIDFilter: "Libal Müşteri ID...",
    workingWayFilter: "Çalışma Şekli...",
    paymentMethodFilter: "Ödeme Yöntemi...",
    currencyTypeFilter: "Para Birimi...",
    isDomesticFilter: "Yerli mi...",
    exportCustomerIDFilter: "İhracat Müşteri ID...",
    deliveryTimeFilter: "Teslimat Süresi...",
    activeFilter: "Aktif...",
    updateDateFilter: "Güncelleme Tarihi...",
    updateByFilter: "Güncelleyen...",
    createdDateFilter: "Oluşturulma Tarihi...",
    allFilter: "Tümü",
    // Status values
    activeStatus: "Aktif",
    inactive: "Pasif",
    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    // boolean options
    yes: "Evet",
    no: "Hayır",
    activeOptions: {
      1: "Aktif",
      0: "Pasif"
    },
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
  }
};

// Helper function to generate pagination items
const getPaginationItems = (currentPage, totalPages, pageNeighbours = 1) => {
  const totalNumbers = (pageNeighbours * 2) + 3;
  const totalBlocks = totalNumbers + 2;

  if (totalPages <= totalBlocks) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const startPage = Math.max(2, currentPage - pageNeighbours);
  const endPage = Math.min(totalPages - 1, currentPage + pageNeighbours);
  let pages = Array.from({ length: (endPage - startPage) + 1 }, (_, i) => startPage + i);

  const hasLeftSpill = startPage > 2;
  const hasRightSpill = (totalPages - endPage) > 1;
  const spillOffset = totalNumbers - (pages.length + 1);

  let finalPages = [];

  switch (true) {
    case (hasLeftSpill && !hasRightSpill):
      const extraPagesLeft = Array.from({ length: spillOffset + 1 }, (_, i) => startPage - 1 - i).reverse();
      finalPages = [1, '...', ...extraPagesLeft, ...pages, totalPages];
      break;

    case (!hasLeftSpill && hasRightSpill):
      const extraPagesRight = Array.from({ length: spillOffset + 1 }, (_, i) => endPage + 1 + i);
      finalPages = [1, ...pages, ...extraPagesRight, '...', totalPages];
      break;

    default:
      finalPages = [1, '...', ...pages, '...', totalPages];
      break;
  }

  return finalPages;
};

const RawMaterialManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for suppliers data
  const [suppliers, setSuppliers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSupplierId, setSelectedSupplierId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    supplierType: '',
    customerTitle: '',
    taxNumber: '',
    eoriNumber: '',
    libalCustomerID: '',
    workingWay: '',
    paymentMethod: '',
    currencyType: '',
    isDomestic: '',
    exportCustomerID: '',
    deliveryTime: '',
    Active: '',
    updateDate: '',
    updateBy: '',
    createdDate: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    Active: true,
    customerTitle: true,
    taxNumber: true,
    eoriNumber: true,
    libalCustomerID: true,
    supplierType: false,
    workingWay: false,
    paymentMethod: false,
    currencyType: false,
    isDomestic: false,
    exportCustomerID: false,
    deliveryTime: false,
    updateDate: false,
    updateBy: false,
    createdDate: false
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    supplierType: false,
    customerTitle: false,
    taxNumber: false,
    eoriNumber: false,
    libalCustomerID: false,
    workingWay: false,
    paymentMethod: false,
    currencyType: false,
    isDomestic: false,
    exportCustomerID: false,
    deliveryTime: false,
    Active: false,
    updateDate: false,
    updateBy: false,
    createdDate: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 100,
    supplierType: 120,
    customerTitle: 200,
    taxNumber: 150,
    eoriNumber: 150,
    libalCustomerID: 150,
    workingWay: 120,
    paymentMethod: 120,
    currencyType: 120,
    isDomestic: 100,
    exportCustomerID: 150,
    deliveryTime: 120,
    Active: 100,
    updateDate: 150,
    updateBy: 120,
    createdDate: 150
  });

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

  // Add modal states (only keeping the ones we need)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isPersonnelModalOpen, setIsPersonnelModalOpen] = useState(false);
  const [isTransportersModalOpen, setIsTransportersModalOpen] = useState(false);
  const [isAbilitiesModalOpen, setIsAbilitiesModalOpen] = useState(false);
  const [isRMPriceModalOpen, setIsRMPriceModalOpen] = useState(false);

  // Action buttons configuration - common buttons
  const commonActionButtons = [
    { id: 'edit', label: t.edit, icon: FiEdit2, color: '#6B7280', bgColor: '#F3F4F6' },
    { id: 'status', label: t.statusBtn, icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#EF4444' },
    { id: 'addresses', label: t.addresses, icon: FiMapPin, color: '#975A16', bgColor: '#FCD34D' },
    { id: 'authorities', label: t.authorities, icon: FiUsers, color: '#FFFFFF', bgColor: '#0EA5E9' },
    { id: 'transporters', label: t.transporters, icon: FiTruck, color: '#FFFFFF', bgColor: '#10B981' },
  ];
  
  // Type-specific buttons
  const materialPriceButton = { id: 'materialPrice', label: t.materialPrice, icon: FiList, color: '#FFFFFF', bgColor: '#F59E0B' };
  const abilitiesButton = { id: 'abilities', label: t.abilities, icon: FiList, color: '#FFFFFF', bgColor: '#8B5CF6' };
  
  // Get action buttons based on supplier type
  const getActionButtons = (supplier) => {
    if (!supplier) return commonActionButtons;
    
    const buttons = [...commonActionButtons];
    
    // If supplier type is 1, show Raw Material Price button
    if (supplier.supplierType === 1) {
      buttons.push(materialPriceButton);
    } 
    // If supplier type is 2, show Abilities button
    else if (supplier.supplierType === 2) {
      buttons.push(abilitiesButton);
    }
    // Default - include both buttons (can modify as needed)
    else {
      buttons.push(abilitiesButton);
      buttons.push(materialPriceButton);
    }
    
    return buttons;
  };

  // Fetch suppliers from API
  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);
      params.append('sortBy', sortConfig.key);
      params.append('sortDir', sortConfig.direction === 'ascending' ? 'asc' : 'desc');
      params.append('customerType', '2');

      if (searchTerm) {
        params.append('searchTerm', searchTerm);
      }

      Object.entries(columnFilters).forEach(([key, value]) => {
        if (value) {
          const paramKey = key === 'ID' ? 'idFilter' : `${key.charAt(0).toLowerCase() + key.slice(1)}Filter`;
          params.append(paramKey, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching suppliers with query:", queryString);

      let url = `http://localhost:5000/api/customers?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      const formattedSuppliers = data.customers.map(customer => ({
        ...customer,
        updateDate: customer.updateDate ? new Date(customer.updateDate).toLocaleDateString() : null,
        createdDate: customer.createdDate ? new Date(customer.createdDate).toLocaleDateString() : null,
        Active: typeof customer.Active === 'boolean' ? (customer.Active ? 1 : 0) : customer.Active
      }));

      setSuppliers(formattedSuppliers);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching suppliers:', error);
      setError("We cannot fetch the suppliers right now. Please check if the server is running and the API endpoint is correct (/api/customers).");
      setSuppliers([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load suppliers on component mount and when dependencies change
  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // Handle refresh
  const handleRefresh = () => {
    fetchSuppliers();
  };

  // Find selected supplier
  const selectedSupplier = React.useMemo(() => {
    return suppliers.find(supplier => supplier.ID === selectedSupplierId) || null;
  }, [suppliers, selectedSupplierId]);

  // Pagination logic
  const currentItems = suppliers;

  // Handle page change
  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Request sort
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setCurrentPage(1);
    setSortConfig({ key, direction });
  };

  // Handle row selection
  const handleSelectSupplier = (supplierId) => {
    if (didResizeRef.current) {
      didResizeRef.current = false;
      return;
    }
    setSelectedSupplierId(supplierId === selectedSupplierId ? null : supplierId);
  };

  // Close supplier details
  const handleCloseDetails = () => {
    setSelectedSupplierId(null);
  };

  // Get status color based on Active field
  const getStatusColor = (statusId) => {
    if (statusId === 1) {
      return styles.statusActive;
    } else if (statusId === 0) {
      return styles.statusInactive;
    } else {
      return styles.statusDefault;
    }
  };

  // Helper function to get display text for boolean/mapped values
  const getDisplayValue = (value, map = null, optionsKey = null) => {
    if (value === null || value === undefined) return '-';
    if (map && map[value] !== undefined) {
      return map[value];
    }
    if (optionsKey && t[optionsKey] && t[optionsKey][value] !== undefined) {
      return t[optionsKey][value];
    }
    if (typeof value === 'number' && (value === 1 || value === 0)) {
      return value === 1 ? t.yes : t.no;
    }
    return String(value);
  };

  // Column resizing handlers
  const handleResizeStart = (e, columnId) => {
    e.preventDefault();
    e.stopPropagation();
    didResizeRef.current = false;
    resizingColumnRef.current = columnId;
    startXRef.current = e.clientX;
    startWidthRef.current = columnWidths[columnId];
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
    
    document.body.classList.add('resizing');
  };

  const handleResizeMove = (e) => {
    if (resizingColumnRef.current) {
      const columnId = resizingColumnRef.current;
      const diffX = e.clientX - startXRef.current;
      const newWidth = Math.max(50, startWidthRef.current + diffX);
      
      setColumnWidths(prev => ({
        ...prev,
        [columnId]: newWidth
      }));
    }
  };

  const handleResizeEnd = () => {
    if (resizingColumnRef.current) {
      const distanceMoved = Math.abs(startXRef.current - event.clientX);
      if (distanceMoved > 5) {
        didResizeRef.current = true;
      }
    }
    resizingColumnRef.current = null;
    startXRef.current = null;
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
    document.body.classList.remove('resizing');
  };

  // Clean up event listeners on component unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.classList.remove('resizing');
    };
  }, []);

  // Handle column filter change
  const handleColumnFilterChange = (column, value) => {
    setColumnFilters(prev => ({
      ...prev,
      [column]: value
    }));
    setCurrentPage(1);
  };

  // Toggle filter visibility for a column
  const toggleFilterVisibility = (column) => {
    setVisibleFilters(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  // Toggle column visibility
  const toggleColumnVisibility = (column) => {
    setVisibleColumns(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isFilterDropdownOpen && !event.target.closest(`.${styles.filterDropdownContainer}, .${styles.actionButton}`)) {
        const filterButton = document.getElementById('filter-button');
        if (filterButton && !filterButton.contains(event.target)) {
          setIsFilterDropdownOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Check if any column filters are active
  const areColumnFiltersActive = () => {
    return Object.values(columnFilters).some(filter => filter !== '');
  };

  // Handle clearing column filters
  const handleClearColumnFilters = () => {
    setColumnFilters({
      ID: '',
      supplierType: '',
      customerTitle: '',
      taxNumber: '',
      eoriNumber: '',
      libalCustomerID: '',
      workingWay: '',
      paymentMethod: '',
      currencyType: '',
      isDomestic: '',
      exportCustomerID: '',
      deliveryTime: '',
      Active: '',
      updateDate: '',
      updateBy: '',
      createdDate: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = suppliers.map(supplier =>
      exportColumns.map(key => {
        let value = supplier[key];
        if (key === 'Active') {
          return getDisplayValue(value, null, 'activeOptions');
        }
        return value !== null && value !== undefined ? value : '-';
      })
    );
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const BOM = '﻿';
    const csvContentWithBOM = BOM + csvContent;

    const blob = new Blob([csvContentWithBOM], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `suppliers-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle search term change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle action button click
  const handleActionClick = (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action}`);
    
    // Handle different actions
    if (action === 'edit' && selectedSupplierId) {
      setIsEditModalOpen(true);
    } else if (action === 'status' && selectedSupplierId) {
      setIsStatusModalOpen(true);
    } else if (action === 'addresses' && selectedSupplierId) {
      setIsAddressModalOpen(true);
    } else if (action === 'authorities' && selectedSupplierId) {
      setIsPersonnelModalOpen(true);
    } else if (action === 'transporters' && selectedSupplierId) {
      setIsTransportersModalOpen(true);
    } else if (action === 'abilities' && selectedSupplierId) {
      setIsAbilitiesModalOpen(true);
    } else if (action === 'materialPrice' && selectedSupplierId) {
      setIsRMPriceModalOpen(true);
    }
  };

  // Handle save from edit modal
  const handleSaveSupplier = () => {
    // The EditSupplierModal handles the API call and success/error messages.
    // This function is called on successful save to refresh the data.
    fetchSuppliers();
    console.log('Supplier data potentially updated, refreshing list.');
  };

  // Handle adding a new supplier via API
  const handleAddSupplier = async (newSupplierData) => {
    try {
      // Map frontend data to backend API structure
      const apiData = {
        title: newSupplierData.title,
        supplierType: newSupplierData.supplierType,
        paymentMethod: newSupplierData.paymentMethod,
        deliveryMethod: newSupplierData.deliveryMethod,
        currencyType: newSupplierData.currencyType,
        exportNumber: newSupplierData.exportNumber,
        taxNumber: newSupplierData.taxNumber,
        eoriNumber: newSupplierData.eoriNumber,
        libalNumber: newSupplierData.libalNumber,
        deliveryTime: newSupplierData.deliveryTime,
        isDomestic: newSupplierData.isDomestic,
        status: newSupplierData.status,
        customerType: 2
      };

      console.log('Sending supplier data to API:', apiData);

      const response = await fetch('http://localhost:5000/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      }

      // If successful, refresh data
      console.log('Supplier added successfully');
      fetchSuppliers();

    } catch (error) {
      console.error('Error adding supplier:', error);
      setError(error.message || "Failed to add supplier. Please try again.");
      // Re-throw to potentially stop the modal from closing
      throw error;
    }
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <button 
          className={styles.addButton} 
          onClick={() => setIsAddModalOpen(true)}
        >
          <FiPlus /> {t.addButton}
        </button>
      </div>

      {/* Add Modal for new suppliers */}
      {isAddModalOpen && (
        <AddSupplierModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddSupplier}
        />
      )}

      {/* Edit Modal for updating suppliers */}
      {isEditModalOpen && selectedSupplierId && (
        <EditSupplierModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleSaveSupplier}
          supplierId={selectedSupplierId}
          endpoint="customers"
        />
      )}

      {/* Status Modal */}
      {isStatusModalOpen && selectedSupplierId && (
        <ChangeSupplierStatus
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          onSave={handleSaveSupplier}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {/* Address Modal */}
      {isAddressModalOpen && selectedSupplier && (
        <SupplierAddressModal
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {/* Personnel Modal */}
      {isPersonnelModalOpen && selectedSupplier && (
        <SupplierAuthorizedPersonnelModal
          isOpen={isPersonnelModalOpen}
          onClose={() => setIsPersonnelModalOpen(false)}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {/* Transporters Modal */}
      {isTransportersModalOpen && selectedSupplier && (
        <SupplierTransportersModal
          isOpen={isTransportersModalOpen}
          onClose={() => setIsTransportersModalOpen(false)}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {/* Abilities Modal */}
      {isAbilitiesModalOpen && selectedSupplier && (
        <SupplierAbilitiesModal
          isOpen={isAbilitiesModalOpen}
          onClose={() => setIsAbilitiesModalOpen(false)}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {/* Raw Material Price Modal */}
      {isRMPriceModalOpen && selectedSupplier && (
        <SuppliersRMPriceModal
          isOpen={isRMPriceModalOpen}
          onClose={() => setIsRMPriceModalOpen(false)}
          supplier={selectedSupplier}
          endpoint="customers"
        />
      )}

      {selectedSupplier && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to suppliers list" : "Tedarikçi listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedSupplier}: {selectedSupplier.customerTitle || selectedSupplier.ID}</h2>
            </div>
            <div className={styles.detailsInlineActions}>
              <button
                className={styles.closeButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Close details" : "Detayları kapat"}
              >
                <FiX />
              </button>
            </div>
          </div>
          
          <div className={styles.detailsInlineContent}>
            <div className={styles.detailsInlineProfile}>
              <div className={styles.customerAvatar}>
                {selectedSupplier.customerTitle ? String(selectedSupplier.customerTitle).charAt(0) : 'R'}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedSupplier.customerTitle || '-'}</h3>
                  {selectedSupplier.Active !== undefined && (
                    <span className={`${styles.statusBadge} ${getStatusColor(selectedSupplier.Active)}`}>
                      {getDisplayValue(selectedSupplier.Active, null, 'activeOptions')}
                    </span>
                  )}
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <span>{selectedSupplier.taxNumber || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span>{t.taxNumber}: {selectedSupplier.taxNumber || '-'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedSupplier.specificWeight || '-'}</div>
                <div className={styles.statLabel}>{t.specificWeight}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedSupplier.rawMaterialGroupID || '-'}</div>
                <div className={styles.statLabel}>{t.rawMaterialGroupID}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedSupplier.rawMaterialStandardID || '-'}</div>
                <div className={styles.statLabel}>{t.rawMaterialStandardID}</div>
              </div>
            </div>
          </div>

          <div className={styles.actionButtonsContainer}>
            {getActionButtons(selectedSupplier).map(button => (
              <button
                key={button.id}
                className={styles.actionMenuButton}
                style={{ backgroundColor: button.bgColor }}
                onClick={(e) => handleActionClick(button.id, e)}
                title={button.label}
              >
                <button.icon color={button.color} size={20} />
                <span style={{ color: button.color }}>{button.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div className={styles.searchContainer}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              className={styles.searchInput}
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className={styles.tableActions}>
            <div className={styles.filterDropdownContainer}>
              <button
                id="filter-button"
                className={styles.actionButton}
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              >
                <FiFilter /> {t.filterButton}
              </button>
              
              {isFilterDropdownOpen && (
                <div className={styles.filterDropdown}>
                  <div className={styles.filterDropdownHeader}>
                    <h4>{t.showHideColumns}</h4>
                  </div>
                  <div className={styles.filterDropdownContent}>
                    <div className={styles.columnVisibilityControls}>
                      {Object.keys(visibleColumns).map(key => (
                        <label key={key} className={styles.columnVisibilityLabel}>
                          <input
                            type="checkbox"
                            checked={visibleColumns[key]}
                            onChange={() => toggleColumnVisibility(key)}
                          />
                          <span>{t[key.charAt(0).toLowerCase() + key.slice(1)] || key}</span> 
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button className={styles.actionButton} onClick={handleExport}>
              <FiDownload /> {t.exportButton}
            </button>
            <button className={styles.actionButton} onClick={handleRefresh}>
              <FiRefreshCw /> {t.refreshButton}
            </button>
          </div>
        </div>

        <div className={styles.tableContainer}>
          {loading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{t.loadingText}</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <p>{error}</p>
              <button onClick={handleRefresh} className={styles.actionButton} style={{marginTop: '10px'}}>
                <FiRefreshCw /> {t.refreshButton}
              </button>
            </div>
          ) : (
            <>
              <table className={`${styles.table} ${styles.resizableTable}`}>
                <colgroup>
                  <col style={{ width: '40px' }} />
                  {Object.keys(visibleColumns).map(key => 
                    visibleColumns[key] && <col key={key} style={{ width: `${columnWidths[key]}px` }} />
                  )}
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.radioCell}></th>
                    {Object.keys(visibleColumns).map(key => 
                      visibleColumns[key] && (
                        <th 
                          key={key} 
                          onClick={() => {
                            if (didResizeRef.current) {
                              didResizeRef.current = false;
                              return;
                            }
                            requestSort(key);
                          }}
                          className={styles.sortableHeader}
                          style={{ width: `${columnWidths[key]}px` }}
                        >
                          {t[key.charAt(0).toLowerCase() + key.slice(1)] || key}
                          {sortConfig.key === key && (
                            <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                          )}
                          <div 
                            className={styles.resizer} 
                            onMouseDown={(e) => handleResizeStart(e, key)}
                          ></div>
                          <FiSearch 
                            className={styles.columnSearchIcon} 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFilterVisibility(key);
                            }} 
                          />
                        </th>
                      )
                    )}
                  </tr>
                  {(areColumnFiltersActive() || Object.values(visibleFilters).some(v => v)) && (
                    <tr className={styles.filterRow}>
                      <th>
                        {areColumnFiltersActive() && (
                          <button 
                            className={`${styles.clearButton} ${styles.clearColumnFilterButton}`}
                            onClick={handleClearColumnFilters}
                            title={t.clearColumnFilters}
                          >
                            <FiX size={14} />
                          </button>
                        )}
                      </th>
                      {Object.keys(visibleColumns).map(key => 
                        visibleColumns[key] && (
                          <th key={`${key}-filter`}>
                            {visibleFilters[key] && (
                              key === 'Active' ? (
                                <select
                                  className={styles.columnFilter}
                                  value={columnFilters[key]}
                                  onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                >
                                  <option value="">{t.allFilter}</option>
                                  <option value="1">{t.activeStatus}</option>
                                  <option value="0">{t.inactive}</option>
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  className={styles.columnFilter}
                                  placeholder={t[`${key.charAt(0).toLowerCase() + key.slice(1)}Filter`] || `${key}...`}
                                  value={columnFilters[key]}
                                  onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                />
                              )
                            )}
                          </th>
                        )
                      )}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map(supplier => (
                      <tr 
                        key={supplier.ID} 
                        className={`${styles.tableRow} ${selectedSupplierId === supplier.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectSupplier(supplier.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedSupplierId === supplier.ID}
                              onChange={() => {}}
                              name="selectedSupplier"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${supplier.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(supplier[key])}`}>
                                  {getDisplayValue(supplier[key], null, 'activeOptions')}
                                </span>
                              ) : (
                                supplier[key] !== null && supplier[key] !== undefined ? String(supplier[key]) : '-'
                              )}
                            </td>
                          )
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={Object.values(visibleColumns).filter(v => v).length + 1} className={styles.noData}>
                        {t.noDataText}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className={styles.tablePagination}>
                <div className={styles.paginationInfo}>
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.suppliersText}
                </div>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t.previousButton}
                  </button>

                  {getPaginationItems(currentPage, totalPages, 1).map((page, index) => {
                    if (page === '...') {
                      return <span key={`ellipsis-${index}`} className={styles.paginationEllipsis}>...</span>;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => paginate(page)}
                        className={`${styles.paginationNumber} ${currentPage === page ? styles.activePage : ''}`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages || totalPages === 0}
                  >
                    {t.nextButton}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RawMaterialManagementPage; 