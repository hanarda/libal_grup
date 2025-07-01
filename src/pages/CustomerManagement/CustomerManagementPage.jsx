import React, { useState, useEffect, useRef } from 'react';
import styles from './CustomerManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import EditCustomerModal from './EditCustomerModal';
import ChangeCustomerStatus from './ChangeCustomerStatus';
import AddCustomerModal from './AddCustomerModal';
import CustomerAddressModal from './CustomerAddressModal';
import AuthorizedPersonnelModal from './AuthorizedPersonnelModal';
import TransportersModal from './TransportersModal';
import InternalProcessPriceModal from './InternalProcessPriceModal';
import ExternalProcessPriceModal from './ExternalProcessPriceModal';
import RawMaterialPriceModal from './RawMaterialPriceModal';
import OrderTypeModal from './OrderTypeModal'; // Import the new order type modal

// ID-to-Key Mappings (Should match those in EditCustomerModal and your DB lookups)
const paymentMethodMap = { 1: "Kredi Kartı", 2: "Havale", 3: "Peşin", 4: "Vadeli" };
const deliveryMethodMap = { 1: "Kargo", 2: "Özel Kargo", 3: "Deniz Yolu", 4: "Hava Yolu", 5: "Kara Yolu" };
const currencyTypeMap = { 1: "TRY", 2: "USD", 3: "EUR", 4: "GBP" };
const shippingDayMap = { 1: "Pazartesi", 2: "Salı", 3: "Çarşamba", 4: "Perşembe", 5: "Cuma" };
const statusMap = { 1: "Aktif", 0: "Pasif", 2: "Beklemede" };
const isDomesticMap = { 1: "Evet", 0: "Hayır" };

// Translations object
const translations = {
  en: {
    pageTitle: "Customer Management",
    pageDescription: "Manage and track your customer accounts",
    addButton: "Add New Customer",
    selectedCustomer: "Selected Customer",
    searchPlaceholder: "Search customers...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading customers...",
    noDataText: "No customers found",
    showingText: "Showing",
    ofText: "of",
    customersText: "customers",
    previousButton: "Previous",
    nextButton: "Next",
    // Column headers
    id: "ID",
    title: "Title",
    paymentMethod: "Payment Method",
    deliveryMethod: "Delivery Method",
    currencyType: "Currency Type",
    exportNumber: "Export Number",
    taxNumber: "Tax Number",
    eoriNumber: "Eori Number",
    libalNumber: "Libal Number",
    deliveryTime: "Delivery Time",
    shippingDay: "Shipping Day",
    taxOffice: "Tax Office",
    isDomestic: "Is Domestic?",
    status: "Status",
    // Action buttons
    edit: "Edit",
    statusBtn: "Status",
    addresses: "Addresses",
    authorities: "Authorities",
    transporters: "Transporters",
    internalPrice: "Internal Process Price",
    externalPrice: "External Process Price",
    materialPrice: "Raw Material Price",
    orderType: "Order Type",
    // Boolean values
    yes: "Yes",
    no: "No",
    // Filter placeholders
    idFilter: "ID...",
    titleFilter: "Title...",
    paymentMethodFilter: "Payment Method...",
    deliveryMethodFilter: "Delivery Method...",
    currencyTypeFilter: "Currency Type...",
    exportNumberFilter: "Export No...",
    taxNumberFilter: "Tax No...",
    eoriNumberFilter: "Eori No...",
    libalNumberFilter: "Libal No...",
    deliveryTimeFilter: "Delivery...",
    shippingDayFilter: "Shipping...",
    taxOfficeFilter: "Tax Office...",
    allFilter: "All",
    // Status values
    active: "Active",
    inactive: "Inactive",
    pending: "Pending",
    // Table data values
    paymentMethods: {
      "Kredi Kartı": "Credit Card",
      "Havale": "Wire Transfer",
      "Peşin": "Cash",
      "Vadeli": "Credit"
    },
    deliveryMethods: {
      "Kargo": "Courier",
      "Özel Kargo": "Special Courier",
      "Deniz Yolu": "Sea Freight",
      "Hava Yolu": "Air Freight", 
      "Kara Yolu": "Road Transport"
    },
    currencyTypesObj: {
        "TRY": "TRY",
        "USD": "USD",
        "EUR": "EUR",
        "GBP": "GBP"
    },
    days: {
      "Pazartesi": "Monday",
      "Salı": "Tuesday",
      "Çarşamba": "Wednesday",
      "Perşembe": "Thursday",
      "Cuma": "Friday"
    },
    statusOptionsObj: { // Corresponds to statusMap keys
      1: "Active",
      0: "Inactive",
      2: "Pending"
    },
    isDomesticOptions: { // Corresponds to isDomesticMap keys
      1: "Yes",
      0: "No"
    }
  },
  tr: {
    pageTitle: "Müşteri Yönetimi",
    pageDescription: "Müşteri hesaplarınızı yönetin ve takip edin",
    addButton: "Yeni Müşteri Ekle",
    selectedCustomer: "Seçili Müşteri",
    searchPlaceholder: "Müşteri ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Müşteriler yükleniyor...",
    noDataText: "Müşteri bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    customersText: "müşteri",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Column headers
    id: "ID",
    title: "Başlık",
    paymentMethod: "Ödeme Şekli",
    deliveryMethod: "Teslim Şekli",
    currencyType: "Döviz Tipi",
    exportNumber: "Export Numarası",
    taxNumber: "Vergi Numarası",
    eoriNumber: "Eori Numarası",
    libalNumber: "Libal Numarası",
    deliveryTime: "Teslimat Süresi",
    shippingDay: "Nakliye Günü",
    taxOffice: "Vergi Dairesi",
    isDomestic: "Yurtiçi mi?",
    status: "Durum",
    // Action buttons
    edit: "Düzenle",
    statusBtn: "Durum",
    addresses: "Adresler",
    authorities: "Yetkililer",
    transporters: "Nakliyeciler",
    internalPrice: "İç Proses Fiyat",
    externalPrice: "Dış Proses Fiyat",
    materialPrice: "HM Fiyat",
    orderType: "Sipariş Tipi",
    // Boolean values
    yes: "Evet",
    no: "Hayır",
    // Filter placeholders
    idFilter: "ID...",
    titleFilter: "Başlık...",
    paymentMethodFilter: "Ödeme Şekli...",
    deliveryMethodFilter: "Teslim Şekli...",
    currencyTypeFilter: "Döviz Tipi...",
    exportNumberFilter: "Export No...",
    taxNumberFilter: "Vergi No...",
    eoriNumberFilter: "Eori No...",
    libalNumberFilter: "Libal No...",
    deliveryTimeFilter: "Teslimat...",
    shippingDayFilter: "Nakliye...",
    taxOfficeFilter: "Vergi Dairesi...",
    allFilter: "Tümü",
    // Status values
    active: "Aktif",
    inactive: "Pasif",
    pending: "Beklemede",
    // Table data values
    paymentMethods: {
      "Kredi Kartı": "Kredi Kartı",
      "Havale": "Havale",
      "Peşin": "Peşin",
      "Vadeli": "Vadeli"
    },
    deliveryMethods: {
      "Kargo": "Kargo",
      "Özel Kargo": "Özel Kargo",
      "Deniz Yolu": "Deniz Yolu",
      "Hava Yolu": "Hava Yolu",
      "Kara Yolu": "Kara Yolu"
    },
    currencyTypesObj: {
        "TRY": "TRY",
        "USD": "USD",
        "EUR": "EUR",
        "GBP": "GBP"
    },
    days: {
      "Pazartesi": "Pazartesi",
      "Salı": "Salı",
      "Çarşamba": "Çarşamba",
      "Perşembe": "Perşembe",
      "Cuma": "Cuma"
    },
    statusOptionsObj: {
      1: "Aktif",
      0: "Pasif",
      2: "Beklemede"
    },
    isDomesticOptions: {
       1: "Evet",
       0: "Hayır"
     }
  }
};

const CustomerManagementPage = () => {
  // Get current language from context
  const { language } = useLanguage();
  const t = translations[language];

  // State for customers data
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'ascending' });
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  
  // Add modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isPersonnelModalOpen, setIsPersonnelModalOpen] = useState(false);
  const [isTransportersModalOpen, setIsTransportersModalOpen] = useState(false);
  const [isInternalPriceModalOpen, setIsInternalPriceModalOpen] = useState(false);
  const [isExternalPriceModalOpen, setIsExternalPriceModalOpen] = useState(false);
  const [isMaterialPriceModalOpen, setIsMaterialPriceModalOpen] = useState(false);
  const [isOrderTypeModalOpen, setIsOrderTypeModalOpen] = useState(false); // State for Order Type modal
  
  // Add filter dropdown state
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Add column filter state
  const [columnFilters, setColumnFilters] = useState({
    id: '',
    title: '',
    paymentMethod: '',
    deliveryMethod: '',
    currencyType: '',
    exportNumber: '',
    taxNumber: '',
    eoriNumber: '',
    libalNumber: '',
    deliveryTime: '',
    shippingDay: '',
    taxOffice: '',
    isDomestic: '',
    status: ''
  });

  // Add column visibility state - initially all columns are visible
  const [visibleColumns, setVisibleColumns] = useState({
    id: true,
    title: true,
    paymentMethod: true,
    deliveryMethod: true,
    currencyType: true,
    exportNumber: true,
    taxNumber: true,
    eoriNumber: true,
    libalNumber: true,
    deliveryTime: true,
    shippingDay: true,
    taxOffice: true,
    isDomestic: true,
    status: true
  });

  // Track which column filters are visible
  const [visibleFilters, setVisibleFilters] = useState({
    id: false,
    title: false,
    paymentMethod: false,
    deliveryMethod: false,
    currencyType: false,
    exportNumber: false,
    taxNumber: false,
    eoriNumber: false,
    libalNumber: false,
    deliveryTime: false,
    shippingDay: false,
    taxOffice: false,
    isDomestic: false,
    status: false
  });

  // Add column width state
  const [columnWidths, setColumnWidths] = useState({
    id: 80,
    title: 200,
    paymentMethod: 180,
    deliveryMethod: 180,
    currencyType: 150,
    exportNumber: 200,
    taxNumber: 180,
    eoriNumber: 180,
    libalNumber: 180,
    deliveryTime: 180,
    shippingDay: 160,
    taxOffice: 160,
    isDomestic: 150,
    status: 120
  });
  
  // Ref for the resizing state
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);

  // Action buttons configuration
  const actionButtons = [
    { id: 'edit', label: t.edit, icon: FiEdit2, color: '#6B7280', bgColor: '#F3F4F6' },
    { id: 'status', label: t.statusBtn, icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#EF4444' },
    { id: 'addresses', label: t.addresses, icon: FiMapPin, color: '#975A16', bgColor: '#FCD34D' },
    { id: 'authorities', label: t.authorities, icon: FiUsers, color: '#FFFFFF', bgColor: '#0EA5E9' },
    { id: 'transporters', label: t.transporters, icon: FiTruck, color: '#FFFFFF', bgColor: '#10B981' },
    { id: 'internalPrice', label: t.internalPrice, icon: FiList, color: '#FFFFFF', bgColor: '#8B5CF6' },
    { id: 'externalPrice', label: t.externalPrice, icon: FiExternalLink, color: '#FFFFFF', bgColor: '#EC4899' },
    { id: 'materialPrice', label: t.materialPrice, icon: FiDollarSign, color: '#FFFFFF', bgColor: '#14B8A6' },
    { id: 'orderType', label: t.orderType, icon: FiCreditCard, color: '#FFFFFF', bgColor: '#3B82F6' },
  ];

  // Helper function to get display text based on ID, map, category, and language
  const getDisplayValue = (id, map, category) => {
    if (id === null || id === undefined) return '-'; // Handle null/undefined IDs

    const key = map[id]; // Get the base key (e.g., "Kredi Kartı", "TRY", "Pazartesi")
    if (key === undefined) return id; // Return the ID itself if no mapping found

    // Use the translations object `t` directly with the category
    // Fallback to the key if the category or translation doesn't exist
    return t[category]?.[key] || key;
  };

  // Fetch data from API
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      // Set a very large limit to get all customers at once
      const response = await fetch('http://localhost:5000/api/customers?limit=1000');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Access the customers array from the response object
      const customersData = data.customers || data;
      
      // Map the data from API to match our frontend structure - using raw values
      const mappedCustomers = customersData.map(customer => ({
        id: customer.ID,
        title: customer.customerTitle,
        paymentMethod: customer.paymentMethod,
        deliveryMethod: customer.workingWay,
        currencyType: customer.currencyType,
        exportNumber: customer.exportCustomerID,
        taxNumber: customer.taxNumber,
        eoriNumber: customer.eoriNumber,
        libalNumber: customer.libalCustomerID,
        deliveryTime: customer.deliveryTime,
        shippingDay: customer.shippingDay,
        taxOffice: customer.taxAdministration,
        isDomestic: customer.isDomestic,
        status: customer.Active,
        activeStatus: customer.Active
      }));
      
      setCustomers(mappedCustomers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setError("We can not fetch the customers right now.");
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Handle Refresh
  const handleRefresh = () => {
    fetchCustomers();
  };

  // Find selected customer
  const selectedCustomer = React.useMemo(() => {
    return customers.find(customer => customer.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Sort customers
  const sortedCustomers = React.useMemo(() => {
    let sortableCustomers = [...customers];
    if (sortConfig.key) {
      sortableCustomers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableCustomers;
  }, [customers, sortConfig]);

  // Request sort
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Filter customers by search term and column filters
  const filteredCustomers = React.useMemo(() => {
    return sortedCustomers.filter(customer => {
      // Global search filter
      const searchTermLower = searchTerm.toLowerCase();
      const matchesGlobalSearch = searchTerm === '' || 
        (customer.title && String(customer.title).toLowerCase().includes(searchTermLower)) ||
        (customer.paymentMethod && String(customer.paymentMethod).toLowerCase().includes(searchTermLower)) ||
        (customer.deliveryMethod && String(customer.deliveryMethod).toLowerCase().includes(searchTermLower)) ||
        (customer.currencyType && String(customer.currencyType).toLowerCase().includes(searchTermLower)) ||
        (customer.exportNumber && String(customer.exportNumber).toLowerCase().includes(searchTermLower)) ||
        (customer.taxNumber && String(customer.taxNumber).toLowerCase().includes(searchTermLower)) ||
        (customer.eoriNumber && String(customer.eoriNumber).toLowerCase().includes(searchTermLower)) ||
        (customer.libalNumber && String(customer.libalNumber).toLowerCase().includes(searchTermLower));

      // Column-specific filters
      const matchesColumnFilters = Object.keys(columnFilters).every(column => {
        if (!columnFilters[column]) return true; // Skip empty filters
        
        // Special handling for isDomestic which is boolean
        if (column === 'isDomestic') {
          if (columnFilters[column].toLowerCase() === 'evet') {
            return customer[column] === true;
          } else if (columnFilters[column].toLowerCase() === 'hayır') {
            return customer[column] === false;
          } else {
            return String(customer[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
          }
        }
        
        // For other columns, do a simple string match
        return customer[column] !== undefined && 
               String(customer[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
      });

      return matchesGlobalSearch && matchesColumnFilters;
    });
  }, [sortedCustomers, searchTerm, columnFilters]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCustomers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle row selection (single select)
  const handleSelectCustomer = (customerId) => {
    if (selectedCustomerId === customerId) {
      setSelectedCustomerId(null); // Deselect if already selected
    } else {
      setSelectedCustomerId(customerId); // Select new customer
    }
  };

  // Close customer details
  const handleCloseDetails = () => {
    setSelectedCustomerId(null);
  };

  // Status badge color mapping
  const getStatusColor = (statusId) => {
    if (statusId === 1) { // Active
      return styles.statusActive;
    } else if (statusId === 0) { // Inactive
      return styles.statusInactive;
    } else if (statusId === 2) { // Pending
      return styles.statusPending;
    } else {
      return styles.statusDefault; // Add a default style if needed
    }
  };

  // Handle action button click
  const handleActionClick = (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action}`);
    
    // Handle different actions
    if (action === 'edit' && selectedCustomerId) {
      setIsEditModalOpen(true);
    } else if (action === 'status' && selectedCustomerId) {
      setIsStatusModalOpen(true);
    } else if (action === 'addresses' && selectedCustomerId) {
      setIsAddressModalOpen(true);
    } else if (action === 'authorities' && selectedCustomerId) {
      setIsPersonnelModalOpen(true);
    } else if (action === 'transporters' && selectedCustomerId) {
      setIsTransportersModalOpen(true);
    } else if (action === 'internalPrice' && selectedCustomerId) {
      setIsInternalPriceModalOpen(true);
    } else if (action === 'externalPrice' && selectedCustomerId) {
      setIsExternalPriceModalOpen(true);
    } else if (action === 'materialPrice' && selectedCustomerId) {
      setIsMaterialPriceModalOpen(true);
    } else if (action === 'orderType' && selectedCustomerId) {
      setIsOrderTypeModalOpen(true); // Open order type modal
    }
    // Implement other action handlers here
  };

  // Handle save from edit modal - now just refreshes data
  const handleSaveCustomer = () => {
    // The EditCustomerModal now handles the API call and success/error messages.
    // This function is now just called on successful save to refresh the data.
    fetchCustomers();
    console.log('Customer data potentially updated, refreshing list.');
  };

  // Handle adding a new customer via API
  const handleAddCustomer = async (newCustomerData) => {
    try {
      // Map frontend data to backend API structure
      const apiData = {
        customerTitle: newCustomerData.title,
        paymentMethod: newCustomerData.paymentMethod,
        workingWay: newCustomerData.deliveryMethod, // Map deliveryMethod to workingWay
        currencyType: newCustomerData.currencyType,
        exportCustomerID: newCustomerData.exportNumber,
        taxNumber: newCustomerData.taxNumber,
        eoriNumber: newCustomerData.eoriNumber,
        libalCustomerID: newCustomerData.libalNumber,
        deliveryTime: newCustomerData.deliveryTime,
        shippingDay: newCustomerData.shippingDay,
        taxAdministration: newCustomerData.taxOffice,
        isDomestic: newCustomerData.isDomestic,
        Active: newCustomerData.status, // Map status to Active
      };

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

      // If successful, close modal (handled by AddCustomerModal) and refresh data
      console.log('Customer added successfully');
      fetchCustomers(); // Refresh the customer list

    } catch (error) {
      console.error('Error adding customer:', error);
      setError(error.message || "Failed to add customer. Please try again.");
      // Keep the modal open in case of error, so user can retry or check data
      // Optionally, re-throw the error if AddCustomerModal needs to handle it
      throw error; // Re-throw to potentially stop the modal from closing
    }
  };

  // Column resizing handlers
  const handleResizeStart = (e, columnId) => {
    e.preventDefault();
    resizingColumnRef.current = columnId;
    startXRef.current = e.clientX;
    startWidthRef.current = columnWidths[columnId];
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
    
    // Add a class to the body to indicate resizing is happening
    document.body.classList.add('resizing');
  };

  const handleResizeMove = (e) => {
    if (resizingColumnRef.current) {
      const columnId = resizingColumnRef.current;
      const diffX = e.clientX - startXRef.current;
      const newWidth = Math.max(50, startWidthRef.current + diffX); // Set minimum width to 50px
      
      setColumnWidths(prev => ({
        ...prev,
        [columnId]: newWidth
      }));
    }
  };

  const handleResizeEnd = () => {
    resizingColumnRef.current = null;
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
    document.body.classList.remove('resizing');
  };

  // Clean up event listeners on component unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
    };
  }, []);

  // Handle column filter change
  const handleColumnFilterChange = (column, value) => {
    setColumnFilters(prev => ({
      ...prev,
      [column]: value
    }));
    // Reset to first page when filtering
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
      if (isFilterDropdownOpen && !event.target.closest(`.${styles.filterDropdownContainer}`)) {
        setIsFilterDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Handle CSV Export
  const handleExport = () => {
    // Column headers for CSV
    const headers = [
      t.id,
      t.title,
      t.paymentMethod,
      t.deliveryMethod,
      t.currencyType,
      t.exportNumber,
      t.taxNumber,
      t.eoriNumber,
      t.libalNumber,
      t.deliveryTime,
      t.shippingDay,
      t.taxOffice,
      t.isDomestic,
      t.status
    ];

    // Format data for CSV
    const csvData = filteredCustomers.map(customer => [
      customer.id,
      customer.title,
      getDisplayValue(customer.paymentMethod, paymentMethodMap, 'paymentMethods'),
      getDisplayValue(customer.deliveryMethod, deliveryMethodMap, 'deliveryMethods'),
      getDisplayValue(customer.currencyType, currencyTypeMap, 'currencyTypesObj'),
      customer.exportNumber || '-',
      customer.taxNumber || '-',
      customer.eoriNumber || '-',
      customer.libalNumber || '-',
      customer.deliveryTime || '-',
      getDisplayValue(customer.shippingDay, shippingDayMap, 'days'),
      customer.taxOffice || '-',
      getDisplayValue(customer.isDomestic, isDomesticMap, 'isDomesticOptions'),
      getDisplayValue(customer.status, statusMap, 'statusOptionsObj')
    ]);

    // Join with CSV format
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Add UTF-8 BOM to ensure Turkish characters are correctly recognized
    const BOM = '\uFEFF';
    const csvContentWithBOM = BOM + csvContent;

    // Create Blob and download with UTF-8 encoding
    const blob = new Blob([csvContentWithBOM], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `customer-data-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

      {selectedCustomer && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button 
                className={styles.backButton}
                onClick={handleCloseDetails}
                title="Back to customer list"
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedCustomer}: {selectedCustomer.title}</h2>
            </div>
            <div className={styles.detailsInlineActions}>
              <button 
                className={styles.closeButton} 
                onClick={handleCloseDetails}
                title="Close details"
              >
                <FiX />
              </button>
            </div>
          </div>
          
          <div className={styles.detailsInlineContent}>
            <div className={styles.detailsInlineProfile}>
              <div className={styles.customerAvatar}>
                {selectedCustomer.title.charAt(0)}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedCustomer.title}</h3>
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedCustomer.status)}`}>
                    {getDisplayValue(selectedCustomer.status, statusMap, 'statusOptionsObj')}
                  </span>
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <FiCreditCard className={styles.contactIcon} />
                    <span>{getDisplayValue(selectedCustomer.paymentMethod, paymentMethodMap, 'paymentMethods')}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <FiTruck className={styles.contactIcon} />
                    <span>{getDisplayValue(selectedCustomer.deliveryMethod, deliveryMethodMap, 'deliveryMethods')}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{getDisplayValue(selectedCustomer.currencyType, currencyTypeMap, 'currencyTypesObj')}</div>
                <div className={styles.statLabel}>{t.currencyType}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedCustomer.exportNumber || '-'}</div>
                <div className={styles.statLabel}>{t.exportNumber}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedCustomer.taxNumber || '-'}</div>
                <div className={styles.statLabel}>{t.taxNumber}</div>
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
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className={styles.tableActions}>
            <div className={styles.filterDropdownContainer}>
              <button 
                className={styles.actionButton}
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              >
                <FiFilter /> {t.filterButton}
              </button>
              
              {isFilterDropdownOpen && (
                <div className={styles.filterDropdown}>
                  <div className={styles.filterDropdownHeader}>
                    <h4>{language === 'en' ? 'Show/Hide Columns' : 'Sütunları Göster/Gizle'}</h4>
                  </div>
                  <div className={styles.filterDropdownContent}>
                    <div className={styles.columnVisibilityControls}>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.id}
                          onChange={() => toggleColumnVisibility('id')}
                        />
                        <span>{t.id}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.title}
                          onChange={() => toggleColumnVisibility('title')}
                        />
                        <span>{t.title}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.paymentMethod}
                          onChange={() => toggleColumnVisibility('paymentMethod')}
                        />
                        <span>{t.paymentMethod}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.deliveryMethod}
                          onChange={() => toggleColumnVisibility('deliveryMethod')}
                        />
                        <span>{t.deliveryMethod}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.currencyType}
                          onChange={() => toggleColumnVisibility('currencyType')}
                        />
                        <span>{t.currencyType}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.exportNumber}
                          onChange={() => toggleColumnVisibility('exportNumber')}
                        />
                        <span>{t.exportNumber}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.taxNumber}
                          onChange={() => toggleColumnVisibility('taxNumber')}
                        />
                        <span>{t.taxNumber}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.eoriNumber}
                          onChange={() => toggleColumnVisibility('eoriNumber')}
                        />
                        <span>{t.eoriNumber}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.libalNumber}
                          onChange={() => toggleColumnVisibility('libalNumber')}
                        />
                        <span>{t.libalNumber}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.deliveryTime}
                          onChange={() => toggleColumnVisibility('deliveryTime')}
                        />
                        <span>{t.deliveryTime}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.shippingDay}
                          onChange={() => toggleColumnVisibility('shippingDay')}
                        />
                        <span>{t.shippingDay}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.taxOffice}
                          onChange={() => toggleColumnVisibility('taxOffice')}
                        />
                        <span>{t.taxOffice}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.isDomestic}
                          onChange={() => toggleColumnVisibility('isDomestic')}
                        />
                        <span>{t.isDomestic}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.status}
                          onChange={() => toggleColumnVisibility('status')}
                        />
                        <span>{t.status}</span>
                      </label>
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
            </div>
          ) : (
            <>
              <table className={`${styles.table} ${styles.resizableTable}`}>
                <colgroup>
                  <col style={{ width: '40px' }} /> {/* Radio cell width */}
                  <col style={{ width: `${columnWidths.id}px` }} />
                  <col style={{ width: `${columnWidths.title}px` }} />
                  <col style={{ width: `${columnWidths.paymentMethod}px` }} />
                  <col style={{ width: `${columnWidths.deliveryMethod}px` }} />
                  <col style={{ width: `${columnWidths.currencyType}px` }} />
                  <col style={{ width: `${columnWidths.exportNumber}px` }} />
                  <col style={{ width: `${columnWidths.taxNumber}px` }} />
                  <col style={{ width: `${columnWidths.eoriNumber}px` }} />
                  <col style={{ width: `${columnWidths.libalNumber}px` }} />
                  <col style={{ width: `${columnWidths.deliveryTime}px` }} />
                  <col style={{ width: `${columnWidths.shippingDay}px` }} />
                  <col style={{ width: `${columnWidths.taxOffice}px` }} />
                  <col style={{ width: `${columnWidths.isDomestic}px` }} />
                  <col style={{ width: `${columnWidths.status}px` }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.radioCell}></th>
                    {visibleColumns.id && (
                      <th onClick={() => requestSort('id')} className={styles.sortableHeader}>
                        {t.id} {sortConfig.key === 'id' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'id')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('id');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.title && (
                      <th onClick={() => requestSort('title')} className={styles.sortableHeader}>
                        {t.title} {sortConfig.key === 'title' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'title')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('title');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.paymentMethod && (
                      <th onClick={() => requestSort('paymentMethod')} className={styles.sortableHeader}>
                        {t.paymentMethod} {sortConfig.key === 'paymentMethod' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'paymentMethod')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('paymentMethod');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.deliveryMethod && (
                      <th onClick={() => requestSort('deliveryMethod')} className={styles.sortableHeader}>
                        {t.deliveryMethod} {sortConfig.key === 'deliveryMethod' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'deliveryMethod')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('deliveryMethod');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.currencyType && (
                      <th onClick={() => requestSort('currencyType')} className={styles.sortableHeader}>
                        {t.currencyType} {sortConfig.key === 'currencyType' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'currencyType')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('currencyType');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.exportNumber && (
                      <th onClick={() => requestSort('exportNumber')} className={styles.sortableHeader}>
                        {t.exportNumber} {sortConfig.key === 'exportNumber' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'exportNumber')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('exportNumber');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.taxNumber && (
                      <th onClick={() => requestSort('taxNumber')} className={styles.sortableHeader}>
                        {t.taxNumber} {sortConfig.key === 'taxNumber' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'taxNumber')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('taxNumber');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.eoriNumber && (
                      <th onClick={() => requestSort('eoriNumber')} className={styles.sortableHeader}>
                        {t.eoriNumber} {sortConfig.key === 'eoriNumber' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'eoriNumber')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('eoriNumber');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.libalNumber && (
                      <th onClick={() => requestSort('libalNumber')} className={styles.sortableHeader}>
                        {t.libalNumber} {sortConfig.key === 'libalNumber' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'libalNumber')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('libalNumber');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.deliveryTime && (
                      <th className={styles.sortableHeader}>
                        {t.deliveryTime}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'deliveryTime')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('deliveryTime');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.shippingDay && (
                      <th className={styles.sortableHeader}>
                        {t.shippingDay}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'shippingDay')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('shippingDay');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.taxOffice && (
                      <th className={styles.sortableHeader}>
                        {t.taxOffice}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'taxOffice')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('taxOffice');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.isDomestic && (
                      <th className={styles.sortableHeader}>
                        {t.isDomestic}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'isDomestic')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('isDomestic');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.status && (
                      <th className={styles.sortableHeader}>
                        {t.status}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'status')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('status');
                          }} 
                        />
                      </th>
                    )}
                  </tr>
                  {/* Filter row - only show if at least one filter is visible */}
                  {Object.values(visibleFilters).some(isVisible => isVisible) && (
                    <tr className={styles.filterRow}>
                      <th></th>
                      {visibleColumns.id && (
                        <th>
                          {visibleFilters.id && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.idFilter}
                              value={columnFilters.id}
                              onChange={(e) => handleColumnFilterChange('id', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.title && (
                        <th>
                          {visibleFilters.title && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.titleFilter}
                              value={columnFilters.title}
                              onChange={(e) => handleColumnFilterChange('title', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.paymentMethod && (
                        <th>
                          {visibleFilters.paymentMethod && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.paymentMethodFilter}
                              value={columnFilters.paymentMethod}
                              onChange={(e) => handleColumnFilterChange('paymentMethod', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.deliveryMethod && (
                        <th>
                          {visibleFilters.deliveryMethod && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.deliveryMethodFilter}
                              value={columnFilters.deliveryMethod}
                              onChange={(e) => handleColumnFilterChange('deliveryMethod', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.currencyType && (
                        <th>
                          {visibleFilters.currencyType && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.currencyTypeFilter}
                              value={columnFilters.currencyType}
                              onChange={(e) => handleColumnFilterChange('currencyType', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.exportNumber && (
                        <th>
                          {visibleFilters.exportNumber && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.exportNumberFilter}
                              value={columnFilters.exportNumber}
                              onChange={(e) => handleColumnFilterChange('exportNumber', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.taxNumber && (
                        <th>
                          {visibleFilters.taxNumber && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.taxNumberFilter}
                              value={columnFilters.taxNumber}
                              onChange={(e) => handleColumnFilterChange('taxNumber', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.eoriNumber && (
                        <th>
                          {visibleFilters.eoriNumber && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.eoriNumberFilter}
                              value={columnFilters.eoriNumber}
                              onChange={(e) => handleColumnFilterChange('eoriNumber', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.libalNumber && (
                        <th>
                          {visibleFilters.libalNumber && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.libalNumberFilter}
                              value={columnFilters.libalNumber}
                              onChange={(e) => handleColumnFilterChange('libalNumber', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.deliveryTime && (
                        <th>
                          {visibleFilters.deliveryTime && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.deliveryTimeFilter}
                              value={columnFilters.deliveryTime}
                              onChange={(e) => handleColumnFilterChange('deliveryTime', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.shippingDay && (
                        <th>
                          {visibleFilters.shippingDay && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.shippingDayFilter}
                              value={columnFilters.shippingDay}
                              onChange={(e) => handleColumnFilterChange('shippingDay', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.taxOffice && (
                        <th>
                          {visibleFilters.taxOffice && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.taxOfficeFilter}
                              value={columnFilters.taxOffice}
                              onChange={(e) => handleColumnFilterChange('taxOffice', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.isDomestic && (
                        <th>
                          {visibleFilters.isDomestic && (
                            <select
                              className={styles.columnFilter}
                              value={columnFilters.isDomestic}
                              onChange={(e) => handleColumnFilterChange('isDomestic', e.target.value)}
                              autoFocus
                            >
                              <option value="">{t.allFilter}</option>
                              <option value="Evet">{t.yes}</option>
                              <option value="Hayır">{t.no}</option>
                            </select>
                          )}
                        </th>
                      )}
                      {visibleColumns.status && (
                        <th>
                          {visibleFilters.status && (
                            <select
                              className={styles.columnFilter}
                              value={columnFilters.status}
                              onChange={(e) => handleColumnFilterChange('status', e.target.value)}
                              autoFocus
                            >
                              <option value="">{t.allFilter}</option>
                              <option value="Aktif">{t.active}</option>
                              <option value="Pasif">{t.inactive}</option>
                              <option value="Beklemede">{t.pending}</option>
                            </select>
                          )}
                        </th>
                      )}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map(customer => (
                      <tr 
                        key={customer.id} 
                        className={`${styles.tableRow} ${selectedCustomerId === customer.id ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectCustomer(customer.id)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedCustomerId === customer.id}
                              onChange={() => {}}
                              name="selectedCustomer"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {visibleColumns.id && <td>{customer.id}</td>}
                        {visibleColumns.title && <td className={styles.nameCell}>{customer.title}</td>}
                        {visibleColumns.paymentMethod && <td>{getDisplayValue(customer.paymentMethod, paymentMethodMap, 'paymentMethods')}</td>}
                        {visibleColumns.deliveryMethod && <td>{getDisplayValue(customer.deliveryMethod, deliveryMethodMap, 'deliveryMethods')}</td>}
                        {visibleColumns.currencyType && <td>{getDisplayValue(customer.currencyType, currencyTypeMap, 'currencyTypesObj')}</td>}
                        {visibleColumns.exportNumber && <td>{customer.exportNumber || '-'}</td>}
                        {visibleColumns.taxNumber && <td>{customer.taxNumber || '-'}</td>}
                        {visibleColumns.eoriNumber && <td>{customer.eoriNumber || '-'}</td>}
                        {visibleColumns.libalNumber && <td>{customer.libalNumber || '-'}</td>}
                        {visibleColumns.deliveryTime && <td>{customer.deliveryTime || '-'}</td>}
                        {visibleColumns.shippingDay && <td>{getDisplayValue(customer.shippingDay, shippingDayMap, 'days')}</td>}
                        {visibleColumns.taxOffice && <td>{customer.taxOffice || '-'}</td>}
                        {visibleColumns.isDomestic && <td>{getDisplayValue(customer.isDomestic, isDomesticMap, 'isDomesticOptions')}</td>}
                        {visibleColumns.status && (
                          <td>
                            <span className={`${styles.statusBadge} ${getStatusColor(customer.status)}`}>
                              {getDisplayValue(customer.status, statusMap, 'statusOptionsObj')}
                            </span>
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="15" className={styles.noData}>
                        {t.noDataText}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className={styles.tablePagination}>
                <div className={styles.paginationInfo}>
                  {t.showingText} {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredCustomers.length)} {t.ofText} {filteredCustomers.length} {t.customersText}
                </div>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t.previousButton}
                  </button>
                  {[...Array(totalPages).keys()].map(number => (
                    <button
                      key={number + 1}
                      onClick={() => paginate(number + 1)}
                      className={`${styles.paginationNumber} ${currentPage === number + 1 ? styles.activePage : ''}`}
                    >
                      {number + 1}
                    </button>
                  ))}
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    {t.nextButton}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add the EditCustomerModal */}
      <EditCustomerModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        customer={selectedCustomer}
        onSave={handleSaveCustomer}
      />

      {/* Add the ChangeCustomerStatus modal */}
      <ChangeCustomerStatus
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        customer={selectedCustomer}
        onSave={handleSaveCustomer}
      />

      {/* Add the AddCustomerModal */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustomer}
      />

      {/* Add the CustomerAddressModal */}
      <CustomerAddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the AuthorizedPersonnelModal */}
      <AuthorizedPersonnelModal
        isOpen={isPersonnelModalOpen}
        onClose={() => setIsPersonnelModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the TransportersModal */}
      <TransportersModal
        isOpen={isTransportersModalOpen}
        onClose={() => setIsTransportersModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the InternalProcessPriceModal */}
      <InternalProcessPriceModal
        isOpen={isInternalPriceModalOpen}
        onClose={() => setIsInternalPriceModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the ExternalProcessPriceModal */}
      <ExternalProcessPriceModal
        isOpen={isExternalPriceModalOpen}
        onClose={() => setIsExternalPriceModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the RawMaterialPriceModal */}
      <RawMaterialPriceModal
        isOpen={isMaterialPriceModalOpen}
        onClose={() => setIsMaterialPriceModalOpen(false)}
        customer={selectedCustomer}
      />

      {/* Add the OrderTypeModal */}
      <OrderTypeModal
        isOpen={isOrderTypeModalOpen}
        onClose={() => setIsOrderTypeModalOpen(false)}
        customer={selectedCustomer}
      />
    </div>
  );
};

export default CustomerManagementPage; 