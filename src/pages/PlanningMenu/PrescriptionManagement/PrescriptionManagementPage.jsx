import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './PrescriptionManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit, FiSettings, FiFilter, FiDownload, FiRefreshCw, FiX, FiChevronLeft, FiAlertCircle, FiExternalLink } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';
import SetPrescriptionModal from './SetPrescriptionModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Prescription Management",
    pageDescription: "Manage and track your prescriptions",
    addButton: "Add New Prescription",
    selectedPrescription: "Selected Prescription",
    searchPlaceholder: "Search prescriptions...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading prescriptions...",
    noDataText: "No prescriptions found",
    showingText: "Showing",
    ofText: "of",
    prescriptionsText: "prescriptions",
    previousButton: "Previous",
    nextButton: "Next",
    allDefinitions: "All Definitions",
    addNewPrescription: "Add New Prescription",
    // Action button labels
    viewDetails: "View Details",
    closePrescription: "Set Prescription",
    changeQuantity: "Change Prescription",
    edit: "Edit",
    // Column headers
    id: "ID",
    orderID: "Order ID",
    orderNumber: "Order Number",
    libalProductID: "Product ID",
    productName: "Product Name",
    libalProductCode: "Libal Product Code",
    willBeProducedQuantity: "Will Be Produced Quantity",
    customerProductCode: "Customer Product Code",
    orderDate: "Order Date",
    dueDate: "Due Date",
    status: "Status",
    statusOptions: {
      1: "Approved",
      0: "Not Approved"
    },
    hamMalzemede: "Ham Malzemede Bilgi Eksiği Var Mı",
    active: "Active",
    createdDate: "Created Date",
    createdBy: "Created By",
    // Filter placeholders
    idFilter: "ID...",
    orderIDFilter: "Order ID...",
    orderNumberFilter: "Order Number...",
    libalProductIDFilter: "Product ID...",
    productNameFilter: "Product Name...",
    libalProductCodeFilter: "Libal Product Code...",
    willBeProducedQuantityFilter: "Will Be Produced Quantity...",
    customerProductCodeFilter: "Customer Product Code...",
    orderDateFilter: "Order Date...",
    dueDateFilter: "Due Date...",
    statusFilter: "Status...",
    hamMalzemedeFilter: "Ham Malzemede Bilgi Eksiği Var Mı...",
    activeFilter: "Active...",
    createdDateFilter: "Created Date...",
    createdByFilter: "Created By...",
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
    pageTitle: "Reçete Yönetimi",
    pageDescription: "Reçetelerinizi yönetin ve takip edin",
    addButton: "Yeni Reçete Ekle",
    selectedPrescription: "Seçili Reçete",
    searchPlaceholder: "Reçete ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Reçeteler yükleniyor...",
    noDataText: "Reçete bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    prescriptionsText: "reçete",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    allDefinitions: "Tüm Tanımlamalar",
    addNewPrescription: "Yeni Reçete Ekle",
    // Column headers
    id: "ID",
    orderID: "Sipariş ID",
    orderNumber: "Sipariş Numarası",
    libalProductID: "Ürün ID",
    productName: "Ürün Adı",
    libalProductCode: "Libal Ürün Kodu",
    willBeProducedQuantity: "Üretilecek Miktar",
    customerProductCode: "Müşteri Ürün Kodu",
    orderDate: "Sipariş Tarihi",
    dueDate: "Termin Tarihi",
    status: "Durum",
    statusOptions: {
      1: "Onaylandı",
      0: "Onaylanmadı"
    },
    hamMalzemede: "Ham Malzemede Bilgi Eksiği Var Mı",
    active: "Aktif",
    createdDate: "Oluşturulma Tarihi",
    createdBy: "Oluşturan",
    // Filter placeholders
    idFilter: "ID...",
    orderIDFilter: "Sipariş ID...",
    orderNumberFilter: "Sipariş Numarası...",
    libalProductIDFilter: "Ürün ID...",
    productNameFilter: "Ürün Adı...",
    libalProductCodeFilter: "Libal Ürün Kodu...",
    willBeProducedQuantityFilter: "Üretilecek Miktar...",
    customerProductCodeFilter: "Müşteri Ürün Kodu...",
    orderDateFilter: "Sipariş Tarihi...",
    dueDateFilter: "Termin Tarihi...",
    statusFilter: "Durum...",
    hamMalzemedeFilter: "Ham Malzemede Bilgi Eksiği Var Mı...",
    activeFilter: "Aktif...",
    createdDateFilter: "Oluşturulma Tarihi...",
    createdByFilter: "Oluşturan...",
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
    // Action button labels
    viewDetails: "Detay Görüntüle",
    closePrescription: "Reçete Ayarla",
    changeQuantity: "Reçete Değiştir",
    edit: "Düzenle",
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

const PrescriptionManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for prescriptions data
  const [prescriptions, setPrescriptions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    orderID: '',
    orderNumber: '',
    libalProductID: '',
    productName: '',
    libalProductCode: '',
    willBeProducedQuantity: '',
    customerProductCode: '',
    orderDate: '',
    dueDate: '',
    status: '',
    hamMalzemede: '',
    Active: '',
    createdDate: '',
    createdBy: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    orderID: false,
    orderNumber: true,
    libalProductID: false,
    productName: false,
    libalProductCode: true,
    willBeProducedQuantity: true,
    customerProductCode: true,
    orderDate: true,
    dueDate: true,
    status: true,
    hamMalzemede: true,
    Active: false,
    createdDate: false,
    createdBy: false
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    orderID: false,
    orderNumber: false,
    libalProductID: false,
    productName: false,
    libalProductCode: false,
    willBeProducedQuantity: false,
    customerProductCode: false,
    orderDate: false,
    dueDate: false,
    status: false,
    hamMalzemede: false,
    Active: false,
    createdDate: false,
    createdBy: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    orderID: 120,
    orderNumber: 150,
    libalProductID: 120,
    productName: 250,
    libalProductCode: 180,
    willBeProducedQuantity: 180,
    customerProductCode: 180,
    orderDate: 150,
    dueDate: 150,
    status: 120,
    hamMalzemede: 250,
    Active: 100,
    createdDate: 150,
    createdBy: 150
  });

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

  // Action buttons configuration
  const actionButtons = [
    { id: 'closePrescription', label: t.closePrescription, icon: FiSettings, color: '#FFFFFF', bgColor: '#22C55E' },
    { id: 'changeQuantity', label: t.changeQuantity, icon: FiEdit, color: '#FFFFFF', bgColor: '#EF4444' }
  ];

  // Fetch prescriptions from API
  const fetchPrescriptions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);
      params.append('sortBy', sortConfig.key);
      params.append('sortDir', sortConfig.direction === 'ascending' ? 'asc' : 'desc');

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
      console.log("Fetching prescriptions with query:", queryString);

      let url = `http://localhost:5000/api/prescriptions?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      const formattedPrescriptions = data.prescriptions.map(prescription => ({
        ...prescription,
        createdDate: prescription.createdDate ? new Date(prescription.createdDate).toLocaleDateString() : null,
        Active: typeof prescription.Active === 'boolean' ? (prescription.Active ? 1 : 0) : prescription.Active,
        libalProductCode: prescription.libalProductID,
        status: prescription.Active
      }));

      setPrescriptions(formattedPrescriptions);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      setError("We cannot fetch the prescriptions right now. Please check if the server is running and the API endpoint is correct (/api/prescriptions).");
      setPrescriptions([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load prescriptions on component mount and when dependencies change
  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  // Handle refresh
  const handleRefresh = () => {
    fetchPrescriptions();
  };

  // Find selected prescription
  const selectedPrescription = React.useMemo(() => {
    return prescriptions.find(prescription => prescription.ID === selectedPrescriptionId) || null;
  }, [prescriptions, selectedPrescriptionId]);

  // Pagination logic
  const currentItems = prescriptions;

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
  const handleSelectPrescription = (prescriptionId) => {
    if (didResizeRef.current) {
      didResizeRef.current = false;
      return;
    }
    setSelectedPrescriptionId(prescriptionId === selectedPrescriptionId ? null : prescriptionId);
  };

  // Close prescription details
  const handleCloseDetails = () => {
    setSelectedPrescriptionId(null);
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
      orderID: '',
      orderNumber: '',
      libalProductID: '',
      productName: '',
      libalProductCode: '',
      willBeProducedQuantity: '',
      customerProductCode: '',
      orderDate: '',
      dueDate: '',
      status: '',
      hamMalzemede: '',
      Active: '',
      createdDate: '',
      createdBy: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = prescriptions.map(prescription =>
      exportColumns.map(key => {
        let value = prescription[key];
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
    link.setAttribute('download', `prescriptions-${new Date().toISOString().slice(0, 10)}.csv`);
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
    if (action === 'closePrescription') {
      if (selectedPrescription) {
        console.log('PrescriptionManagementPage opening SetPrescriptionModal with orderNo:', selectedPrescription.orderNumber || 'No order number available');
        setIsSetPrescriptionModalOpen(true);
      } else {
        console.warn('Close Prescription clicked but no prescription is selected.');
      }
    } else if (action === 'changeQuantity') {
      if (selectedPrescription) {
        console.log('PrescriptionManagementPage opening SetPrescriptionModal for change with orderNo:', selectedPrescription.orderNumber || 'No order number available');
        setIsSetPrescriptionModalOpen(true); // Open the SetPrescriptionModal for Change Prescription too
      } else {
        console.warn('Change Prescription clicked but no prescription is selected.');
      }
    } else if (action === 'viewDetails') {
      if (selectedPrescription) {
        console.log("View Details for:", selectedPrescription);
        // Modal would be opened here if implemented
      } else {
        console.warn('View Details clicked but no prescription is selected.');
      }
    } else if (action === 'edit') {
      if (selectedPrescription) {
        setIsSetPrescriptionModalOpen(true);
      } else {
        console.warn('Edit clicked but no prescription is selected.');
      }
    }
  };

  const [isSetPrescriptionModalOpen, setIsSetPrescriptionModalOpen] = useState(false);

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <div className={styles.headerActions}>
        </div>
      </div>

      {selectedPrescription && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to prescriptions list" : "Reçete listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedPrescription}: {selectedPrescription.orderNumber || selectedPrescription.ID}</h2>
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
                {selectedPrescription.orderNumber ? String(selectedPrescription.orderNumber).charAt(0) : 'P'}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedPrescription.orderNumber || '-'}</h3>
                  {selectedPrescription.Active !== undefined && (
                    <span className={`${styles.statusBadge} ${getStatusColor(selectedPrescription.Active)}`}>
                      {getDisplayValue(selectedPrescription.Active, null, 'activeOptions')}
                    </span>
                  )}
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <span>{t.orderID}: {selectedPrescription.orderID || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span>{t.productName}: {selectedPrescription.productName || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span>{t.libalProductID}: {selectedPrescription.libalProductID || '-'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedPrescription.createdDate || '-'}</div>
                <div className={styles.statLabel}>{t.createdDate}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedPrescription.createdBy || '-'}</div>
                <div className={styles.statLabel}>{t.createdBy}</div>
              </div>
            </div>
          </div>
          
          <div className={styles.actionButtonsContainer}>
            {actionButtons.map(button => (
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
                    currentItems.map(prescription => (
                      <tr 
                        key={prescription.ID} 
                        className={`${styles.tableRow} ${selectedPrescriptionId === prescription.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectPrescription(prescription.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedPrescriptionId === prescription.ID}
                              onChange={() => {}}
                              name="selectedPrescription"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${prescription.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(prescription[key])}`}>
                                  {getDisplayValue(prescription[key], null, 'activeOptions')}
                                </span>
                              ) : key === 'status' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(prescription[key])}`}>
                                  {getDisplayValue(prescription[key], null, 'statusOptions')}
                                </span>
                              ) : (
                                prescription[key] !== null && prescription[key] !== undefined ? String(prescription[key]) : '-'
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
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.prescriptionsText}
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

      <SetPrescriptionModal
        isOpen={isSetPrescriptionModalOpen}
        onClose={() => setIsSetPrescriptionModalOpen(false)}
        prescription={selectedPrescription}
        onConfirm={(prescription) => {
          console.log('Prescription confirmed:', prescription);
          setIsSetPrescriptionModalOpen(false);
        }}
      />
    </div>
  );
};

export default PrescriptionManagementPage; 