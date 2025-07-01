import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './PendingOrderManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp, FiAlertCircle, FiCheck } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import EditPendingOrderModal from './EditPendingOrderModal';
import ConfirmPendingOrderModal from './ConfirmPendingOrderModal';
import RejectOrderModal from './RejectOrderModal';
import axios from 'axios';

// Translations object
const translations = {
  en: {
    pageTitle: "Pending Order Management",
    pageDescription: "Manage and track your pending orders",
    addButton: "Add New Pending Order",
    selectedOrder: "Selected Pending Order",
    searchPlaceholder: "Search pending orders...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading pending orders...",
    noDataText: "No pending orders found",
    showingText: "Showing",
    ofText: "of",
    ordersText: "pending orders",
    previousButton: "Previous",
    nextButton: "Next",
    // Order action buttons
    viewDetails: "Process Order",
    closeOrder: "Reject",
    changeQuantity: "Change Quantity",
    confirmOrder: "Confirm Order",
    inform: "Mail History",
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
    clearDateFilters: "Clear Date Filters",
    // Requirement Tooltips
    requiredPriceTooltip: "Required Price",
    requiredQuantityTooltip: "Required Quantity",
  },
  tr: {
    pageTitle: "Bekleyen Sipariş Yönetimi",
    pageDescription: "Bekleyen siparişlerinizi yönetin ve takip edin",
    addButton: "Yeni Bekleyen Sipariş Ekle",
    selectedOrder: "Seçili Bekleyen Sipariş",
    searchPlaceholder: "Bekleyen sipariş ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Bekleyen siparişler yükleniyor...",
    noDataText: "Bekleyen sipariş bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    ordersText: "bekleyen sipariş",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Order action buttons
    viewDetails: "Siparişi İşleme Al",
    closeOrder: "Reddet",
    changeQuantity: "Miktarı Değiştir",
    confirmOrder: "Sipariş Onayla",
    inform: "Mail Geçmişi",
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
    clearDateFilters: "Tarih Filtrelerini Temizle",
    // Requirement Tooltips
    requiredPriceTooltip: "Gerekli Fiyat",
    requiredQuantityTooltip: "Gerekli Miktar",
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

const PendingOrderManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for pending orders data
  const [pendingOrders, setPendingOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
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
    orderTypeID: false,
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
    orderPrice: 120,
    orderQuantity: 120,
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
  const didResizeRef = useRef(false);

  // State for modal visibility
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [orderToEdit, setOrderToEdit] = useState(null);

  // Add state for ConfirmPendingOrderModal visibility
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [orderToConfirm, setOrderToConfirm] = useState(null);

  // Add state for primary contact
  const [primaryContact, setPrimaryContact] = useState(null);

  // Add state for RejectOrderModal visibility
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [orderToReject, setOrderToReject] = useState(null);

  // Action buttons configuration
  const actionButtons = [
    { id: 'viewDetails', label: t.viewDetails, icon: FiEdit2, color: '#FFFFFF', bgColor: '#10B981' },
    { id: 'closeOrder', label: t.closeOrder, icon: FiTrash2, color: '#FFFFFF', bgColor: '#EF4444' },
  ];

  // Fetch pending orders from API - using useCallback for dependency arrays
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
      console.log("Fetching pending orders with query:", queryString);

      let url = `http://localhost:5000/api/pending-orders?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      // Format dates and ensure Active is a number if needed
      const formattedOrders = data.pendingOrders.map(order => ({
        ...order,
        isPriceSatisfied: order.isPriceSatisfied === 1,
        isQuantitySatisfied: order.isQuantitySatisfied === 1,
        orderDate: order.orderDate ? new Date(order.orderDate).toLocaleDateString() : null,
        dueDate: order.dueDate ? new Date(order.dueDate).toLocaleDateString() : null,
        createdDate: order.createdDate ? new Date(order.createdDate).toLocaleDateString() : null,
        updateDate: order.updateDate ? new Date(order.updateDate).toLocaleDateString() : null,
        Active: typeof order.Active === 'boolean' ? (order.Active ? 1 : 0) : order.Active
      }));

      setPendingOrders(formattedOrders);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching pending orders:', error);
      setError("We cannot fetch the pending orders right now. Please check if the server is running and the API endpoint is correct (/api/pending-orders).");
      setPendingOrders([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters, dateRangeFilters]);

  // Load orders on component mount and when dependencies change
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Handler for data refresh from Edit Modal
  const handleDataRefresh = async (updatedOrderId) => {
    console.log(`Refresh triggered for Order ID: ${updatedOrderId} after update`);
    
    try {
      // Do a full fetch to ensure all data is consistent
      setLoading(true);
      await fetchOrders();
      
      // If we have a specific updated order and it was selected
      if (updatedOrderId && selectedOrderId === updatedOrderId) {
        // To ensure the details view updates correctly, briefly deselect and reselect
        setSelectedOrderId(null); 
        setTimeout(() => setSelectedOrderId(updatedOrderId), 50); 
      }
      
      console.log("Data refreshed successfully after update");
    } catch (error) {
      console.error(`Failed to refresh data after update (Order ID: ${updatedOrderId}):`, error);
      setError("Failed to refresh order details after update."); // Show feedback
    } finally {
      setLoading(false);
    }
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchOrders();
  };

  // Find selected order (operates on the current page's pending orders)
  const selectedOrder = React.useMemo(() => {
     return pendingOrders.find(order => order.ID === selectedOrderId) || null;
   }, [pendingOrders, selectedOrderId]);

  // Pagination logic - currentItems are directly from state now
  const currentItems = pendingOrders;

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
     if (didResizeRef.current) {
        didResizeRef.current = false;
        return;
     }
     setSelectedOrderId(orderId === selectedOrderId ? null : orderId);
  };

  // Close order details
  const handleCloseDetails = () => {
    setSelectedOrderId(null);
  };

  // Placeholder for generating email content
  const placeholderGenerateConfirmationEmailContent = () => {
    // In a real scenario, this would generate HTML email content
    // based on orderToConfirm and potentially customer data.
    console.log("placeholderGenerateConfirmationEmailContent called for order:", orderToConfirm);
    return "<p>Your order has been confirmed!</p>";
  };

  // Function to fetch primary contact for a customer
  const fetchPrimaryContact = async (customerID) => {
    if (!customerID) {
      console.warn("No customerID provided to fetchPrimaryContact");
      setPrimaryContact(null);
      return;
    }
    try {
      console.log(`Fetching primary contact for customer ID: ${customerID}`);
      const response = await axios.get(`http://localhost:5000/api/pending-orders/customer/${customerID}/primary-email`);
      console.log("Primary contact fetched:", response.data);
      setPrimaryContact(response.data);
    } catch (error) {
      console.error("Error fetching primary contact:", error);
      setPrimaryContact(null); // Reset on error
    }
  };

  // Generate email content for confirmation
  const generateConfirmationEmailContent = () => {
    if (!orderToConfirm) return "<p>Your order has been confirmed!</p>";

    // Generate a more detailed email content based on order data
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="cid:liballogo" alt="Libal Logo" style="max-width: 200px;">
        </div>
        <h2 style="color: #333;">Order Confirmation</h2>
        <p>Dear Valued Customer,</p>
        <p>We are pleased to confirm that your order has been successfully processed.</p>
        
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <h3 style="color: #444; margin-top: 0;">Order Details:</h3>
          <p><strong>Order Number:</strong> ${orderToConfirm.orderNo}</p>
          <p><strong>Customer Order Number:</strong> ${orderToConfirm.customerOrderNo}</p>
          <p><strong>Product Code:</strong> ${orderToConfirm.customerProductCode}</p>
          <p><strong>Quantity:</strong> ${orderToConfirm.orderQuantity}</p>
          <p><strong>Price:</strong> ${orderToConfirm.orderPrice}</p>
          <p><strong>Due Date:</strong> ${orderToConfirm.dueDate}</p>
        </div>

        <p>Thank you for choosing Libal. If you have any questions, please do not hesitate to contact us.</p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 0.9em;">This is an automated message, please do not reply directly to this email.</p>
        </div>
      </div>
    `;
  };

  // Handle action button click
  const handleActionClick = async (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for pending order ID: ${selectedOrderId}`);

    if (!selectedOrderId) {
        console.warn(`Action ${action} clicked but no pending order is selected.`);
        return;
    }

    const currentOrder = pendingOrders.find(order => order.ID === selectedOrderId);
    if (!currentOrder) {
      console.warn(`Could not find selected order with ID: ${selectedOrderId}`);
      return;
    }

    if (action === 'viewDetails') {
      // Check if price and quantity are satisfied
      if (currentOrder.isPriceSatisfied && currentOrder.isQuantitySatisfied) {
        console.log("Conditions met, fetching contact and opening ConfirmPendingOrderModal for:", currentOrder);
        await fetchPrimaryContact(currentOrder.customerID); // Fetch contact first
        setOrderToConfirm(currentOrder);
        setIsConfirmModalOpen(true);
      } else {
        console.log("Conditions not met or flags missing, opening EditPendingOrderModal for:", currentOrder);
        setOrderToEdit(currentOrder);
        setIsEditModalOpen(true);
      }
    } else if (action === 'closeOrder') {
      setOrderToReject(currentOrder);
      setIsRejectModalOpen(true);
    }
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

  // Handle date range filter change
  const handleDateRangeChange = (column, type, value) => {
    setDateRangeFilters(prev => ({
      ...prev,
      [column]: {
        ...prev[column],
        [type]: value
      }
    }));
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
      ID: '', orderNo: '', customerTitle: '', customerOrderNo: '', orderLineNo: '',
      orderPrice: '', orderQuantity: '', orderTypeID: '', orderDate: '',
      customerProductRevision: '', customerProductCode: '', deliveryAddressID: '',
      dueDate: '', Active: '', createdDate: '', updateDate: ''
    });
    setCurrentPage(1);
  };

  // Handle clearing date range filters
  const handleClearDateFilters = () => {
    setDateRangeFilters({
      orderDate: { start: '', end: '' },
      dueDate: { start: '', end: '' },
      createdDate: { start: '', end: '' },
      updateDate: { start: '', end: '' },
    });
    setCurrentPage(1);
  };

  // Handle CSV Export - Use the currently fetched 'pendingOrders' for export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = pendingOrders.map(order =>
        exportColumns.map(key => {
            let value = order[key];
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
    link.setAttribute('download', `pending-orders-${new Date().toISOString().slice(0, 10)}.csv`);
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

  // This might need adjustment based on how quantity changes are handled for pending orders
  const handleQuantityOptionSelect = (option) => {
    console.log(`Selected quantity option: ${option} for pending order ID: ${selectedOrderId}`);

    if (option === 'increase') {
      console.log("Increase quantity option selected for:", selectedOrderId);
    } else {
      console.log("Other quantity option selected:", option, "for:", selectedOrderId);
    }
  };

  // Handler for closing the ConfirmPendingOrderModal
  const handleCloseConfirmModal = (confirmed) => {
    setIsConfirmModalOpen(false);
    setOrderToConfirm(null);
    setPrimaryContact(null); // Reset primary contact when modal closes
    if (confirmed) {
      console.log("Order confirmed, refreshing data and deselecting.");
      setSelectedOrderId(null); // Deselect to close inline details view
      fetchOrders(); // Refresh the table
    }
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
      </div>

      {selectedOrder && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to pending order list" : "Bekleyen sipariş listesine dön"}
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
                {selectedOrder.customerTitle ? String(selectedOrder.customerTitle).charAt(0) : 'C'}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedOrder.orderNo || '-'}</h3>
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
                  {selectedOrder.customerTitle && (
                     <div className={styles.contactItem}>
                        <FiUsers className={styles.contactIcon} />
                        <span>{selectedOrder.customerTitle}</span>
                     </div>
                   )}
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={`${styles.statItem} ${!selectedOrder.isQuantitySatisfied ? styles.statItemUnsatisfied : ''}`}>
                <div className={styles.statValue}>
                    {selectedOrder.orderQuantity || '-'}
                    {!selectedOrder.isQuantitySatisfied && <FiAlertCircle className={styles.unsatisfiedIconInline} title={`${t.requiredQuantityTooltip}: ${selectedOrder.requiredQuantity ?? 'N/A'}`} />}
                </div>
                <div className={styles.statLabel}>{t.orderQuantity}</div>
                {!selectedOrder.isQuantitySatisfied && selectedOrder.requiredQuantity !== null && (
                  <div className={styles.requiredValueStat}>{t.requiredQuantityTooltip}: {selectedOrder.requiredQuantity}</div>
                )}
              </div>
              <div className={`${styles.statItem} ${!selectedOrder.isPriceSatisfied ? styles.statItemUnsatisfied : ''}`}>
                <div className={styles.statValue}>
                    {selectedOrder.orderPrice || '-'}
                    {!selectedOrder.isPriceSatisfied && <FiAlertCircle className={styles.unsatisfiedIconInline} title={`${t.requiredPriceTooltip}: ${selectedOrder.requiredPrice ?? 'N/A'}`} />}
                </div>
                <div className={styles.statLabel}>{t.orderPrice}</div>
                 {!selectedOrder.isPriceSatisfied && selectedOrder.requiredPrice !== null && (
                  <div className={styles.requiredValueStat}>{t.requiredPriceTooltip}: {selectedOrder.requiredPrice}</div>
                )}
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
                    <div className={styles.dateFilterSection}>
                      <h5 className={styles.dateFilterHeader}>{t.filterByDateRange}</h5>
                      {Object.keys(dateRangeFilters).map(key => (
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
                          {!['orderDate', 'dueDate', 'createdDate', 'updateDate'].includes(key) && (
                            <FiSearch 
                              className={styles.columnSearchIcon} 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFilterVisibility(key);
                              }} 
                            />
                          )}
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
                            <td
                               key={`${order.ID}-${key}`}
                               className={`
                                 ${key === 'orderPrice' && !order.isPriceSatisfied ? styles.unsatisfiedCell : ''}
                                 ${key === 'orderQuantity' && !order.isQuantitySatisfied ? styles.unsatisfiedCell : ''}
                               `}
                               title={
                                 (key === 'orderPrice' && !order.isPriceSatisfied && order.requiredPrice !== null)
                                   ? `${t.requiredPriceTooltip}: ${order.requiredPrice}`
                                   : (key === 'orderQuantity' && !order.isQuantitySatisfied && order.requiredQuantity !== null)
                                     ? `${t.requiredQuantityTooltip}: ${order.requiredQuantity}`
                                     : undefined
                               }
                             >
                               {key === 'Active' ? (
                                 <span className={`${styles.statusBadge} ${getStatusColor(order[key])}`}>
                                   {getDisplayValue(order[key], null, 'activeOptions')}
                                 </span>
                               ) : (key === 'orderPrice' && !order.isPriceSatisfied) ? (
                                 <span className={styles.unsatisfiedValue}>
                                   <FiAlertCircle className={styles.unsatisfiedIcon} />
                                   {order[key] !== null && order[key] !== undefined ? String(order[key]) : '-'}
                                 </span>
                               ) : (key === 'orderQuantity' && !order.isQuantitySatisfied) ? (
                                 <span className={styles.unsatisfiedValue}>
                                   <FiAlertCircle className={styles.unsatisfiedIcon} />
                                   {order[key] !== null && order[key] !== undefined ? String(order[key]) : '-'}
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

      {/* Render the Edit Modal */}
      <EditPendingOrderModal
        isOpen={isEditModalOpen}
        onClose={(updated) => {
            setIsEditModalOpen(false);
            setOrderToEdit(null);
            if (updated) {
                // Full refresh to ensure both pending orders and regular orders tables are in sync
                handleDataRefresh(orderToEdit?.ID);
            }
        }}
        orderData={orderToEdit}
        onDataRefresh={handleDataRefresh}
      />

      {/* Render the Confirm Pending Order Modal */}
      <ConfirmPendingOrderModal
        isOpen={isConfirmModalOpen}
        onClose={handleCloseConfirmModal}
        orderData={orderToConfirm}
        primaryContact={primaryContact}
        generateConfirmationEmailContent={generateConfirmationEmailContent}
      />

      {/* Render the Reject Order Modal */}
      <RejectOrderModal
        isOpen={isRejectModalOpen}
        onClose={(rejected) => {
          setIsRejectModalOpen(false);
          setOrderToReject(null);
          if (rejected) {
            // Clear all related states
            setSelectedOrderId(null);
            setOrderToEdit(null);
            setOrderToConfirm(null);
            setPrimaryContact(null);
            // Refresh the orders list
            fetchOrders();
          }
        }}
        orderData={orderToReject}
      />
    </div>
  );
};

export default PendingOrderManagementPage; 