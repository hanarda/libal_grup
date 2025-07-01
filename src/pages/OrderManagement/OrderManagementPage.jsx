import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './OrderManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import AddOrderModal from './AddOrderModal';
import EditOrderModal from './EditOrderModal';
import ChangeQuantityModal from './ChangeQuantityModal';
import IncreaseOrderModal from './IncreaseOrderModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Order Management",
    pageDescription: "Manage and track your orders",
    addButton: "Add New Order",
    selectedOrder: "Selected Order",
    searchPlaceholder: "Search orders...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading orders...",
    noDataText: "No orders found",
    showingText: "Showing",
    ofText: "of",
    ordersText: "orders",
    previousButton: "Previous",
    nextButton: "Next",
    // Order action buttons
    viewDetails: "View Details",
    closeOrder: "Close Order",
    createRelatedOrder: "Create New Related Order",
    reduceOrder: "Reduce Order",
    increaseOrder: "Increase Order",
    // Column headers
    id: "ID",
    orderNo: "Order No",
    customerID: "Customer ID",
    customerTitle: "Customer Title",
    customerOrderNo: "Customer Order No",
    orderLineNo: "Line No",
    orderPrice: "Price",
    orderQuantity: "Quantity",
    orderTypeID: "Order Type",
    orderDate: "Order Date",
    customerProductRevision: "Product Revision",
    customerProductCode: "Product Code",
    deliveryAddressID: "Delivery Address ID",
    dueDate: "Due Date",
    active: "Active",
    createdDate: "Created Date",
    updateDate: "Update Date",
    // Filter placeholders
    idFilter: "ID...",
    orderNoFilter: "Order No...",
    customerIDFilter: "Customer ID...",
    customerTitleFilter: "Customer Title...",
    customerOrderNoFilter: "Customer Order No...",
    orderLineNoFilter: "Line No...",
    orderPriceFilter: "Price...",
    orderQuantityFilter: "Quantity...",
    orderTypeIDFilter: "Order Type...",
    orderDateFilter: "Order Date...",
    customerProductRevisionFilter: "Product Revision...",
    customerProductCodeFilter: "Product Code...",
    deliveryAddressIDFilter: "Delivery Address ID...",
    dueDateFilter: "Due Date...",
    activeFilter: "Active...",
    createdDateFilter: "Created Date...",
    updateDateFilter: "Update Date...",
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
    // Date Range Filters
    filterByDateRange: "Filter by Date Range",
    orderDateRange: "Order Date",
    dueDateRange: "Due Date",
    createdDateRange: "Created Date",
    updateDateRange: "Update Date",
    startDate: "Start",
    endDate: "End",
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
    clearDateFilters: "Clear Date Filters"
  },
  tr: {
    pageTitle: "Sipariş Yönetimi",
    pageDescription: "Siparişlerinizi yönetin ve takip edin",
    addButton: "Yeni Sipariş Ekle",
    selectedOrder: "Seçili Sipariş",
    searchPlaceholder: "Sipariş ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Siparişler yükleniyor...",
    noDataText: "Sipariş bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    ordersText: "sipariş",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Order action buttons
    viewDetails: "Detay Görüntüle",
    closeOrder: "Siparişi Kapat",
    createRelatedOrder: "Yeni Bağlı Sipariş Oluştur",
    reduceOrder: "Sipariş Azalt",
    increaseOrder: "Sipariş Artır",
    // Column headers
    id: "ID",
    orderNo: "Sipariş No",
    customerID: "Müşteri ID",
    customerTitle: "Müşteri Adı",
    customerOrderNo: "Müşteri Sipariş No",
    orderLineNo: "Satır No",
    orderPrice: "Fiyat",
    orderQuantity: "Miktar",
    orderTypeID: "Sipariş Tipi",
    orderDate: "Sipariş Tarihi",
    customerProductRevision: "Ürün Revizyonu",
    customerProductCode: "Ürün Kodu",
    deliveryAddressID: "Teslimat Adresi ID",
    dueDate: "Teslim Tarihi",
    active: "Aktif",
    createdDate: "Oluşturulma Tarihi",
    updateDate: "Güncelleme Tarihi",
    // Filter placeholders
    idFilter: "ID...",
    orderNoFilter: "Sipariş No...",
    customerIDFilter: "Müşteri ID...",
    customerTitleFilter: "Müşteri Adı...",
    customerOrderNoFilter: "Müşteri Sipariş No...",
    orderLineNoFilter: "Satır No...",
    orderPriceFilter: "Fiyat...",
    orderQuantityFilter: "Miktar...",
    orderTypeIDFilter: "Sipariş Tipi...",
    orderDateFilter: "Sipariş Tarihi...",
    customerProductRevisionFilter: "Ürün Revizyonu...",
    customerProductCodeFilter: "Ürün Kodu...",
    deliveryAddressIDFilter: "Teslimat Adresi ID...",
    dueDateFilter: "Teslim Tarihi...",
    activeFilter: "Aktif...",
    createdDateFilter: "Oluşturulma Tarihi...",
    updateDateFilter: "Güncelleme Tarihi...",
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
    // Date Range Filters
    filterByDateRange: "Tarih Aralığına Göre Filtrele",
    orderDateRange: "Sipariş Tarihi",
    dueDateRange: "Teslim Tarihi",
    createdDateRange: "Oluşturulma Tarihi",
    updateDateRange: "Güncelleme Tarihi",
    startDate: "Başlangıç",
    endDate: "Bitiş",
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    clearDateFilters: "Tarih Filtrelerini Temizle"
  }
};

// Active status mapping
const activeMap = { 1: "Aktif", 0: "Pasif" };

// Helper function to generate pagination items
const getPaginationItems = (currentPage, totalPages, pageNeighbours = 1) => {
  const totalNumbers = (pageNeighbours * 2) + 3; // Number of page buttons including first, last, current, and neighbours
  const totalBlocks = totalNumbers + 2; // Total elements including ellipses

  if (totalPages <= totalBlocks) {
    // No need for ellipses if total pages is small enough
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const startPage = Math.max(2, currentPage - pageNeighbours);
  const endPage = Math.min(totalPages - 1, currentPage + pageNeighbours);
  let pages = Array.from({ length: (endPage - startPage) + 1 }, (_, i) => startPage + i);

  // Determine if left/right ellipses are needed
  const hasLeftSpill = startPage > 2;
  const hasRightSpill = (totalPages - endPage) > 1;
  const spillOffset = totalNumbers - (pages.length + 1); // How many extra pages to show due to missing ellipses

  let finalPages = [];

  switch (true) {
    // Handle: (1) ... {pages} ... (totalPages)
    case (hasLeftSpill && !hasRightSpill):
      const extraPagesLeft = Array.from({ length: spillOffset + 1 }, (_, i) => startPage - 1 - i).reverse();
      finalPages = [1, '...', ...extraPagesLeft, ...pages, totalPages];
      break;

    // Handle: (1) {pages} ... (totalPages)
    case (!hasLeftSpill && hasRightSpill):
      const extraPagesRight = Array.from({ length: spillOffset + 1 }, (_, i) => endPage + 1 + i);
      finalPages = [1, ...pages, ...extraPagesRight, '...', totalPages];
      break;

    // Handle: (1) ... {pages} ... (totalPages)
    default:
      finalPages = [1, '...', ...pages, '...', totalPages];
      break;
  }

  return finalPages;
};

const OrderManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for orders data
  const [orders, setOrders] = useState([]); // Holds only the current page's orders
  const [totalCount, setTotalCount] = useState(0); // Total number of orders matching filters
  const [totalPages, setTotalPages] = useState(0); // Total number of pages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Keep this, might be user-configurable later
  // New state for advanced table features
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    orderNo: '',
    customerTitle: '',
    customerOrderNo: '',
    orderLineNo: '',
    orderPrice: '',
    orderQuantity: '',
    orderTypeID: '',
    orderDate: '',
    customerProductRevision: '',
    customerProductCode: '',
    deliveryAddressID: '',
    dueDate: '',
    Active: '',
    createdDate: '',
    updateDate: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    orderNo: true,
    customerTitle: true,
    customerOrderNo: true,
    orderLineNo: true,
    orderPrice: true,
    orderQuantity: true,
    orderTypeID: false, // Hide less important columns by default
    orderDate: true,
    customerProductRevision: false,
    customerProductCode: true,
    deliveryAddressID: false,
    dueDate: true,
    Active: true,
    createdDate: false,
    updateDate: false
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    orderNo: false,
    customerTitle: false,
    customerOrderNo: false,
    orderLineNo: false,
    orderPrice: false,
    orderQuantity: false,
    orderTypeID: false,
    orderDate: false,
    customerProductRevision: false,
    customerProductCode: false,
    deliveryAddressID: false,
    dueDate: false,
    Active: false,
    createdDate: false,
    updateDate: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 100,
    orderNo: 150,
    customerTitle: 200,
    customerOrderNo: 180,
    orderLineNo: 100,
    orderPrice: 100,
    orderQuantity: 100,
    orderTypeID: 120,
    orderDate: 120,
    customerProductRevision: 150,
    customerProductCode: 150,
    deliveryAddressID: 180,
    dueDate: 120,
    Active: 100,
    createdDate: 150,
    updateDate: 150
  });

  // Add state for date range filters
  const [dateRangeFilters, setDateRangeFilters] = useState({
    orderDate: { start: '', end: '' },
    dueDate: { start: '', end: '' },
    createdDate: { start: '', end: '' },
    updateDate: { start: '', end: '' },
  });

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false); // Add ref to track if resize just happened

  // Action buttons configuration
  const actionButtons = [
    { id: 'viewDetails', label: t.viewDetails, icon: FiExternalLink, color: '#FFFFFF', bgColor: '#3B82F6' },
    { id: 'closeOrder', label: t.closeOrder, icon: FiX, color: '#FFFFFF', bgColor: '#EF4444' },
    { id: 'changeQuantity', label: 'Miktarı Değiştir', icon: FiEdit2, color: '#FFFFFF', bgColor: '#22C55E' }
  ];

  // New state for Add Order Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);

  // Add new state for IncreaseOrderModal
  const [isIncreaseModalOpen, setIsIncreaseModalOpen] = useState(false);

  // Fetch orders from API - using useCallback for dependency arrays
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // --- Build Query Params ---
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);
      params.append('sortBy', sortConfig.key);
      params.append('sortDir', sortConfig.direction === 'ascending' ? 'asc' : 'desc');

      if (searchTerm) {
        params.append('searchTerm', searchTerm);
      }

      // Append column filters
      Object.entries(columnFilters).forEach(([key, value]) => {
        if (value) {
          // Use lowercase 'id' for the ID filter parameter if needed by backend
          const paramKey = key === 'ID' ? 'idFilter' : `${key.charAt(0).toLowerCase() + key.slice(1)}Filter`;
          params.append(paramKey, value);
        }
      });

      // Append date range filters
       Object.entries(dateRangeFilters).forEach(([key, range]) => {
         if (range.start) {
           params.append(`${key}Start`, range.start);
         }
         if (range.end) {
           params.append(`${key}End`, range.end);
         }
       });

      // --- Make API Call ---
      const queryString = params.toString();
      console.log("Fetching orders with query:", queryString); // Debugging log

      let url = `http://localhost:5000/orders?${queryString}`;
      let response = await fetch(url);

      if (!response.ok && response.status === 404) {
        console.log("Retrying with /api prefix..."); // Debug log
        url = `http://localhost:5000/api/orders?${queryString}`;
        response = await fetch(url);
      }

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data); // Debugging log

      // Format dates and ensure Active is a number if needed
      const formattedOrders = data.orders.map(order => ({
        ...order,
        orderDate: order.orderDate ? new Date(order.orderDate).toLocaleDateString() : null,
        dueDate: order.dueDate ? new Date(order.dueDate).toLocaleDateString() : null,
        createdDate: order.createdDate ? new Date(order.createdDate).toLocaleDateString() : null,
        updateDate: order.updateDate ? new Date(order.updateDate).toLocaleDateString() : null,
        Active: typeof order.Active === 'boolean' ? (order.Active ? 1 : 0) : order.Active
      }));

      setOrders(formattedOrders);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching orders:', error);
      setError("We cannot fetch the orders right now. Please check if the server is running.");
      setOrders([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters, dateRangeFilters]); // Dependencies for useCallback

  // Load orders on component mount and when dependencies change
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]); // fetchOrders is now stable due to useCallback

  // Handle refresh
  const handleRefresh = () => {
    // Reset to page 1 on refresh? Optional, but common.
    // setCurrentPage(1);
    fetchOrders();
  };

  // Find selected order (operates on the current page's orders)
  const selectedOrder = React.useMemo(() => {
     return orders.find(order => order.ID === selectedOrderId) || null;
   }, [orders, selectedOrderId]);

  // Pagination logic - currentItems are directly from state now
  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = orders; // Use the orders state directly (holds current page data)
  // totalPages is now calculated in fetchOrders based on server response

  // Handle page change
  const paginate = (pageNumber) => {
     if (pageNumber >= 1 && pageNumber <= totalPages) {
       setCurrentPage(pageNumber);
     }
  };

  // Request sort - update state, fetchOrders will be triggered by useEffect
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    // Reset to page 1 when sorting changes
    setCurrentPage(1);
    setSortConfig({ key, direction });
  };

  // Handle row selection
  const handleSelectOrder = (orderId) => {
    setSelectedOrderId(orderId === selectedOrderId ? null : orderId);
  };
  
  // Close order details
  const handleCloseDetails = () => {
    setSelectedOrderId(null);
  };

  // Handle action button click
  const handleActionClick = (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for order ID: ${selectedOrderId}`);
    
    if (action === 'viewDetails') {
      if (selectedOrder) {
        setIsEditModalOpen(true);
      } else {
        console.warn('View Details clicked but no order is selected.');
      }
    } else if (action === 'changeQuantity') {
      if (selectedOrder) {
        setIsQuantityModalOpen(true);
      } else {
        console.warn('Change Quantity clicked but no order is selected.');
      }
    }
  };

  // Get status color based on Active field
  const getStatusColor = (statusId) => {
    if (statusId === 1) { // Active
      return styles.statusActive;
    } else if (statusId === 0) { // Inactive
      return styles.statusInactive;
    } else {
      return styles.statusDefault; // Add a default style if needed
    }
  };

  // Helper function to get display text for boolean/mapped values
  const getDisplayValue = (value, map = null, optionsKey = null) => {
    if (value === null || value === undefined) return '-';
    if (map && map[value] !== undefined) {
      // If specific map is provided (like activeMap)
      return map[value];
    }
    if (optionsKey && t[optionsKey] && t[optionsKey][value] !== undefined) {
      // If using translation options (like activeOptions)
      return t[optionsKey][value];
    }
    // Fallback for boolean (assuming 1=true, 0=false)
    if (typeof value === 'number' && (value === 1 || value === 0)) {
      return value === 1 ? t.yes : t.no;
    }
    return String(value); // Return string representation otherwise
  };

   // Column resizing handlers
   const handleResizeStart = (e, columnId) => {
     e.preventDefault();
     e.stopPropagation(); // Keep this to prevent immediate triggering on mousedown
     didResizeRef.current = false; // Reset resize flag on new mousedown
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
     if (resizingColumnRef.current) { // Only set flag if a resize was actually in progress
        didResizeRef.current = true; // Set flag indicating resize finished
     }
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
       // Ensure the resizing class is removed if the component unmounts during resize
       document.body.classList.remove('resizing'); 
     };
   }, []); // Empty dependency array ensures this runs only on mount and unmount
 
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
       // Added a check for filterDropdownContainer class
       if (isFilterDropdownOpen && !event.target.closest(`.${styles.filterDropdownContainer}, .${styles.actionButton}`)) {
         // Check if the click target has the filterDropdownContainer class or is the filter button itself
         const filterButton = document.getElementById('filter-button'); // Assign an ID to the filter button
         if (filterButton && !filterButton.contains(event.target)) {
              setIsFilterDropdownOpen(false);
         }
       }
     };
 
     document.addEventListener('mousedown', handleClickOutside);
     return () => {
       document.removeEventListener('mousedown', handleClickOutside);
     };
   }, [isFilterDropdownOpen]); // Depend on isFilterDropdownOpen

  // Handle date range filter change
  const handleDateRangeChange = (column, type, value) => {
    setDateRangeFilters(prev => ({
      ...prev,
      [column]: {
        ...prev[column],
        [type]: value // type is 'start' or 'end'
      }
    }));
    // Reset to first page when filtering
    setCurrentPage(1);
  };

  // Handle icon click to open date picker
  const handleIconClick = (key, type) => {
    const inputElement = document.getElementById(`date-input-${key}-${type}`);
    if (inputElement && typeof inputElement.showPicker === 'function') {
      inputElement.showPicker();
    }
  };

  // Check if any column filters are active
  const areColumnFiltersActive = () => {
    return Object.values(columnFilters).some(filter => filter !== '');
  };

  // Check if any date range filters are active
  const areDateFiltersActive = () => {
    return Object.values(dateRangeFilters).some(range => range.start !== '' || range.end !== '');
  };

  // Handle clearing column filters
  const handleClearColumnFilters = () => {
    setColumnFilters({
      // Reset to initial empty state
      ID: '', orderNo: '', customerTitle: '', customerOrderNo: '', orderLineNo: '',
      orderPrice: '', orderQuantity: '', orderTypeID: '', orderDate: '',
      customerProductRevision: '', customerProductCode: '', deliveryAddressID: '',
      dueDate: '', Active: '', createdDate: '', updateDate: ''
    });
    setCurrentPage(1); // Reset page
  };

  // Handle clearing date range filters
  const handleClearDateFilters = () => {
    setDateRangeFilters({
      orderDate: { start: '', end: '' },
      dueDate: { start: '', end: '' },
      createdDate: { start: '', end: '' },
      updateDate: { start: '', end: '' },
    });
    setCurrentPage(1); // Reset page
  };

  // Handle CSV Export - Use the currently fetched 'orders' for export
  // We might need a separate endpoint or mechanism to export ALL filtered data later.
  // For now, it exports only the *current page* data.
  // A better approach would be to trigger a separate download request to the backend
  // that performs the full filtered query without pagination.
  const handleExport = () => {
    // Define the columns to export based on visibility state
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    // Generate headers based on visible columns and translations
    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    // Format data for CSV - USING 'orders' (current page data)
    const csvData = orders.map(order =>
        exportColumns.map(key => {
            let value = order[key];
            if (key === 'Active') {
              return getDisplayValue(value, null, 'activeOptions');
            }
            return value !== null && value !== undefined ? value : '-';
        })
    );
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
    link.setAttribute('download', `orders-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle search term change - reset to page 1
  const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
  }

  // Modal handlers
  const handleOpenAddModal = () => setIsAddModalOpen(true);
  const handleCloseAddModal = () => setIsAddModalOpen(false);

  // Edit Modal handlers
  const handleCloseEditModal = (success) => {
    setIsEditModalOpen(false);
    
    // If edit was successful, refresh the orders data
    if (success) {
      fetchOrders();
    }
  };

  // Handle quantity option selection - update to handle increase option
  const handleQuantityOptionSelect = (option) => {
    console.log(`Selected quantity option: ${option} for order ID: ${selectedOrderId}`);
    
    if (option === 'increase') {
      // Open the increase order modal
      setIsQuantityModalOpen(false);
      setIsIncreaseModalOpen(true);
    } else {
      // Handle other quantity options
      setIsQuantityModalOpen(false);
      // Implement other quantity change options as needed
    }
  };

  // Add handler for close of increase modal
  const handleCloseIncreaseModal = () => {
    setIsIncreaseModalOpen(false);
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <button className={styles.addButton} onClick={handleOpenAddModal}>
          <FiPlus /> {t.addButton}
        </button>
      </div>

      {selectedOrder && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to order list" : "Sipariş listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedOrder}: {selectedOrder.orderNo || selectedOrder.ID}</h2>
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
                {selectedOrder.orderNo ? String(selectedOrder.orderNo).charAt(0) : 'O'}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedOrder.customerOrderNo || '-'}</h3>
                  {selectedOrder.Active !== undefined && (
                    <span className={`${styles.statusBadge} ${getStatusColor(selectedOrder.Active)}`}>
                      {getDisplayValue(selectedOrder.Active, null, 'activeOptions')}
                    </span>
                  )}
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <FiTag className={styles.contactIcon} />
                    <span>{selectedOrder.customerProductCode || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <FiUser className={styles.contactIcon} />
                    <span>{t.customerID}: {selectedOrder.customerID || '-'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedOrder.orderQuantity || '-'}</div>
                <div className={styles.statLabel}>{t.orderQuantity}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedOrder.orderPrice || '-'}</div>
                <div className={styles.statLabel}>{t.orderPrice}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedOrder.dueDate || '-'}</div>
                <div className={styles.statLabel}>{t.dueDate}</div>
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
              onChange={handleSearchChange} // Use dedicated handler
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
                    {/* Date Range Filters Section */}
                    <div className={styles.dateFilterSection}>
                      <h5 className={styles.dateFilterHeader}>{t.filterByDateRange}</h5>
                      {Object.keys(dateRangeFilters).map(key => (
                        // Only show date range picker if the column itself *could* be visible
                        // (We don't need to check visibleColumns[key] here, as user might want to filter even if column is hidden)
                        <div key={key} className={styles.dateRangePicker}>
                           <span className={styles.dateRangeLabel}>{t[key.charAt(0).toLowerCase() + key.slice(1) + 'Range'] || key}:</span>
                           <div className={styles.dateInputGroup}>
                             <label className={styles.dateInputLabel}>{t.startDate}:</label>
                             <div className={styles.dateInputWrapper}>
                               <input 
                                id={`date-input-${key}-start`}
                                type="date"
                                className={styles.dateInput}
                                value={dateRangeFilters[key].start}
                                onChange={(e) => handleDateRangeChange(key, 'start', e.target.value)}
                               />
                               <FiCalendarIcon 
                                 className={styles.dateInputIcon} 
                                 onClick={() => handleIconClick(key, 'start')}
                               />
                             </div>
                           </div>
                           <div className={styles.dateInputGroup}>
                              <label className={styles.dateInputLabel}>{t.endDate}:</label>
                              <div className={styles.dateInputWrapper}>
                                <input 
                                 id={`date-input-${key}-end`}
                                  type="date"
                                  className={styles.dateInput}
                                  value={dateRangeFilters[key].end}
                                  onChange={(e) => handleDateRangeChange(key, 'end', e.target.value)}
                                />
                                <FiCalendarIcon 
                                  className={styles.dateInputIcon} 
                                  onClick={() => handleIconClick(key, 'end')}
                                />
                              </div>
                            </div>
                        </div>
                      ))}
                      {/* Clear Date Filters Button */}
                      {areDateFiltersActive() && (
                        <button 
                          className={`${styles.clearButton} ${styles.clearDateFilterButton}`}
                          onClick={handleClearDateFilters}
                        >
                          {t.clearDateFilters}
                        </button>
                      )}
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
                              // Check if a resize operation just finished
                              if (didResizeRef.current) {
                                didResizeRef.current = false; // Reset the flag
                                return; // Prevent sorting
                              }
                              requestSort(key); // Proceed with sorting otherwise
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
                          {/* Only show search icon for non-date columns */}
                          {!['orderDate', 'dueDate', 'createdDate', 'updateDate'].includes(key) && (
                            <FiSearch 
                              className={styles.columnSearchIcon} 
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent sorting when clicking icon
                                toggleFilterVisibility(key);
                              }} 
                            />
                          )}
                        </th>
                      )
                    )}
                  </tr>
                   {Object.values(visibleFilters).some(isVisible => isVisible) && (
                    <tr className={styles.filterRow}>
                      {/* Cell for radio button column - potentially add Clear button here */}
                      <th>
                        {areColumnFiltersActive() && (
                          <button 
                            className={`${styles.clearButton} ${styles.clearColumnFilterButton}`}
                            onClick={handleClearColumnFilters}
                            title={t.clearColumnFilters}
                          >
                            <FiX size={14} /> {/* Use an icon or text */}
                            {/* {t.clearColumnFilters} */}
                          </button>
                        )}
                      </th>
                      {Object.keys(visibleColumns).map(key => 
                        visibleColumns[key] && (
                          <th key={`${key}-filter`}>
                            {visibleFilters[key] && (
                              // Only render text/select filters for non-date columns
                              !['orderDate', 'dueDate', 'createdDate', 'updateDate'].includes(key) && (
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
                    currentItems.map(order => (
                      <tr 
                        key={order.ID} 
                        className={`${styles.tableRow} ${selectedOrderId === order.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectOrder(order.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedOrderId === order.ID}
                              onChange={() => {}}
                              name="selectedOrder"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${order.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(order[key])}`}>
                                  {getDisplayValue(order[key], null, 'activeOptions')}
                                </span>
                              ) : (
                                order[key] !== null && order[key] !== undefined ? String(order[key]) : '-'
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
                  {/* Update pagination info using totalCount */}
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.ordersText}
                </div>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t.previousButton}
                  </button>

                  {/* Render page numbers using the helper function */} 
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

      {/* Render the Add Order Modal */}
      <AddOrderModal 
        isOpen={isAddModalOpen} 
        onClose={handleCloseAddModal} 
      />

      {/* Render the Edit Order Modal */}
      <EditOrderModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        orderData={selectedOrder} // Pass the full selected order object
      />

      {/* Render the Change Quantity Modal */}
      <ChangeQuantityModal
        isOpen={isQuantityModalOpen}
        onClose={() => setIsQuantityModalOpen(false)}
        onSelectOption={handleQuantityOptionSelect}
      />

      {/* Add IncreaseOrderModal */}
      <IncreaseOrderModal
        isOpen={isIncreaseModalOpen}
        onClose={handleCloseIncreaseModal}
        orderData={selectedOrder}
      />
    </div>
  );
};

export default OrderManagementPage; 