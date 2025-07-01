import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './WorkOrdersManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp, FiCheck } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import WorkOrderSettingsModal from './WorkOrderSettingsModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Work Orders Management",
    pageDescription: "Manage and track your work orders",
    addButton: "Add New Work Order",
    selectedWorkOrder: "Selected Work Order",
    searchPlaceholder: "Search work orders...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading work orders...",
    noDataText: "No work orders found",
    showingText: "Showing",
    ofText: "of",
    workOrdersText: "work orders",
    previousButton: "Previous",
    nextButton: "Next",
    // Work order action buttons
    viewDetails: "View Details",
    closeWorkOrder: "Close Work Order",
    createRelatedWorkOrder: "Create New Related Work Order",
    approveButton: "Approve",
    // Column headers
    id: "ID",
    orderNumber: "Order Number",
    productCode: "Product Code",
    customerProductCode: "Customer Product Code",
    customerRevision: "Customer Revision",
    orderDate: "Order Date",
    deliveryDate: "Delivery Date",
    status: "Status",
    // Filter placeholders
    idFilter: "ID...",
    orderNumberFilter: "Order Number...",
    productCodeFilter: "Product Code...",
    customerProductCodeFilter: "Customer Product Code...",
    customerRevisionFilter: "Customer Revision...",
    orderDateFilter: "Order Date...",
    deliveryDateFilter: "Delivery Date...",
    statusFilter: "Status...",
    allFilter: "All",
    // Column visibility
    showHideColumns: "Show/Hide Columns",
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
    // Status mappings
    statusNotApproved: "Not Approved",
    statusApproved: "Approved", 
    statusCompleted: "Work Order Completed",
    // Approval modal
    approvalModalTitle: "Approve Work Orders",
    libalOrderNo: "Libal Order No",
    stockCode: "Stock Code",
    processName: "Process Name",
    quantity: "Quantity",
    machineName: "Machine Name",
    plannedSetupTime: "Planned Setup Time",
    plannedProductionTime: "Planned Production Time",
    closeButton: "Close",
    settingsButton: "Settings"
  },
  tr: {
    pageTitle: "İş Emri Yönetimi",
    pageDescription: "İş emirlerinizi yönetin ve takip edin",
    addButton: "Yeni İş Emri Ekle",
    selectedWorkOrder: "Seçili İş Emri",
    searchPlaceholder: "İş emri ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "İş emirleri yükleniyor...",
    noDataText: "İş emri bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    workOrdersText: "iş emri",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Work order action buttons
    viewDetails: "Detay Görüntüle",
    closeWorkOrder: "İş Emrini Kapat",
    createRelatedWorkOrder: "Yeni Bağlı İş Emri Oluştur",
    approveButton: "Onayla",
    // Column headers
    id: "ID",
    orderNumber: "Sipariş Numarası",
    productCode: "Ürün Kodu",
    customerProductCode: "Müşteri Ürün Kodu",
    customerRevision: "Müşteri Revizyonu",
    orderDate: "Sipariş Tarihi",
    deliveryDate: "Teslim Tarihi",
    status: "Durum",
    // Filter placeholders
    idFilter: "ID...",
    orderNumberFilter: "Sipariş Numarası...",
    productCodeFilter: "Ürün Kodu...",
    customerProductCodeFilter: "Müşteri Ürün Kodu...",
    customerRevisionFilter: "Müşteri Revizyonu...",
    orderDateFilter: "Sipariş Tarihi...",
    deliveryDateFilter: "Teslim Tarihi...",
    statusFilter: "Durum...",
    allFilter: "Tümü",
    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    // Status mappings
    statusNotApproved: "Onaylanmamış",
    statusApproved: "Onaylanmış",
    statusCompleted: "İş Emri Tamamlanmış",
    // Approval modal
    approvalModalTitle: "İş Emirlerini Onayla",
    libalOrderNo: "Libal Sipariş NO",
    stockCode: "Stok Kodu",
    processName: "Proses Adı",
    quantity: "Miktar",
    machineName: "Makina Adı",
    plannedSetupTime: "Planlanan Ayar Süresi",
    plannedProductionTime: "Planlanan Üretim Süresi",
    closeButton: "Kapat",
    settingsButton: "Ayarla"
  }
};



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

const WorkOrdersManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for work orders data
  const [workOrders, setWorkOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState(null);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [selectedWorkOrderForApproval, setSelectedWorkOrderForApproval] = useState(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    OrderNumber: '',
    ProductCode: '',
    CustomerProductCode: '',
    CustomerRevision: '',
    OrderDate: '',
    DeliveryDate: '',
    Status: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    OrderNumber: true,
    ProductCode: true,
    CustomerProductCode: true,
    CustomerRevision: true,
    OrderDate: true,
    DeliveryDate: true,
    Status: true
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    OrderNumber: false,
    ProductCode: false,
    CustomerProductCode: false,
    CustomerRevision: false,
    OrderDate: false,
    DeliveryDate: false,
    Status: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    OrderNumber: 120,
    ProductCode: 120,
    CustomerProductCode: 180,
    CustomerRevision: 150,
    OrderDate: 120,
    DeliveryDate: 120,
    Status: 120
  });

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false); // Add ref to track if resize just happened

  // Action buttons configuration
  const actionButtons = [
    { id: 'approve', label: t.approveButton || 'Onayla', icon: FiCheck, color: '#FFFFFF', bgColor: '#10B981' }
  ];

  // Fetch work orders from API
  const fetchWorkOrders = useCallback(async () => {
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

      // Append column filters
      Object.entries(columnFilters).forEach(([key, value]) => {
        if (value) {
          const paramKey = key === 'ID' ? 'idFilter' : `${key.charAt(0).toLowerCase() + key.slice(1)}Filter`;
          params.append(paramKey, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching work orders with query:", queryString);

      let url = `http://localhost:5000/work-orders?${queryString}`;
      let response = await fetch(url);

      if (!response.ok && response.status === 404) {
        console.log("Retrying with /api prefix...");
        url = `http://localhost:5000/api/work-orders?${queryString}`;
        response = await fetch(url);
      }

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      // Format data and handle dates
      const formattedWorkOrders = data.workOrders.map(workOrder => ({
        ...workOrder,
        OrderDate: workOrder.OrderDate ? new Date(workOrder.OrderDate).toLocaleDateString() : null,
        DeliveryDate: workOrder.DeliveryDate ? new Date(workOrder.DeliveryDate).toLocaleDateString() : null
      }));

      setWorkOrders(formattedWorkOrders);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching work orders:', error);
      setError("We cannot fetch the work orders right now. Please check if the server is running.");
      setWorkOrders([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load work orders on component mount and when dependencies change
  useEffect(() => {
    fetchWorkOrders();
  }, [fetchWorkOrders]); // fetchWorkOrders is now stable due to useCallback

  // Handle refresh
  const handleRefresh = () => {
    // Reset to page 1 on refresh? Optional, but common.
    // setCurrentPage(1);
    fetchWorkOrders();
  };

  // Find selected work order
  const selectedWorkOrder = React.useMemo(() => {
    return workOrders.find(workOrder => workOrder.ID === selectedWorkOrderId) || null;
  }, [workOrders, selectedWorkOrderId]);

  // Pagination logic - currentItems are directly from state now
  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  // Apply client-side filtering to ensure filters work even if server doesn't handle them properly
  const currentItems = React.useMemo(() => {
    let filteredItems = [...workOrders];
    
    // Apply Status filter client-side as a fallback
    if (columnFilters.Status) {
      filteredItems = filteredItems.filter(workOrder => {
        return workOrder.Status && workOrder.Status.toLowerCase().includes(columnFilters.Status.toLowerCase());
      });
    }
    
    return filteredItems;
  }, [workOrders, columnFilters.Status]);
  
  // totalPages is now calculated in fetchWorkOrders based on server response

  // Handle page change
  const paginate = (pageNumber) => {
     if (pageNumber >= 1 && pageNumber <= totalPages) {
       setCurrentPage(pageNumber);
     }
  };

  // Request sort - update state, fetchWorkOrders will be triggered by useEffect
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
  const handleSelectWorkOrder = (workOrderId) => {
    setSelectedWorkOrderId(workOrderId === selectedWorkOrderId ? null : workOrderId);
  };
  
  // Close work order details
  const handleCloseDetails = () => {
    setSelectedWorkOrderId(null);
  };

  // Handle action button click
  const handleActionClick = async (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for work order ID: ${selectedWorkOrderId}`);
    
    if (action === 'approve') {
      // Open approval modal
      setIsApprovalModalOpen(true);
      // Reset selected work order for approval
      setSelectedWorkOrderForApproval(null);
    }
  };

  // Handle approval modal close
  const handleCloseApprovalModal = () => {
    setIsApprovalModalOpen(false);
    setSelectedWorkOrderForApproval(null);
  };

  // Handle work order selection in approval modal
  const handleWorkOrderSelection = (workOrderId) => {
    setSelectedWorkOrderForApproval(workOrderId);
  };

  // Handle approve selected work order
  const handleApproveSelected = async () => {
    if (!selectedWorkOrderForApproval) {
      alert(language === 'tr' ? 'Lütfen onaylanacak bir iş emri seçin.' : 'Please select a work order to approve.');
      return;
    }

    try {
      // Here you would typically make an API call to approve the selected work order
      console.log('Approving work order:', selectedWorkOrderForApproval);
      
      // Show success message
      alert(language === 'tr' ? 
        'İş emri başarıyla onaylandı.' : 
        'Work order approved successfully.'
      );
      
      // Close modal and refresh data
      handleCloseApprovalModal();
      fetchWorkOrders();
    } catch (error) {
      console.error('Error approving work order:', error);
      alert(language === 'tr' ? 'İş emri onaylanırken hata oluştu.' : 'Error occurred while approving work order.');
    }
  };

  // Handle settings button click
  const handleSettingsClick = () => {
    console.log('Settings clicked for work order:', selectedWorkOrderForApproval);
    setIsSettingsModalOpen(true);
  };

  // Handle settings modal close
  const handleCloseSettingsModal = () => {
    setIsSettingsModalOpen(false);
  };

  // Handle settings modal approval
  const handleSettingsApprove = (formData) => {
    console.log('Settings approved with data:', formData);
    // Here you would typically make an API call to save the settings
    alert(language === 'tr' ? 
      'Ayarlar başarıyla kaydedildi.' : 
      'Settings saved successfully.'
    );
  };

  // Map status values to language-sensitive text
  const getStatusText = (status) => {
    if (status === "0") return t.statusNotApproved;
    if (status === "1") return t.statusApproved;
    if (status === "2") return t.statusCompleted;
    return status; // Return original value if no mapping found
  };

  // Get status color based on Status field
  const getStatusColor = (status) => {
    if (!status) return styles.statusDefault;
    // Handle numeric status values
    if (status === "0") return styles.statusPending;
    if (status === "1") return styles.statusActive;
    if (status === "2") return styles.statusCompleted;
    
    // Fallback to original logic for other values
    const statusLower = status.toLowerCase();
    if (statusLower.includes('active') || statusLower.includes('aktif')) {
      return styles.statusActive;
    } else if (statusLower.includes('completed') || statusLower.includes('tamamlandi')) {
      return styles.statusCompleted;
    } else if (statusLower.includes('pending') || statusLower.includes('beklemede')) {
      return styles.statusPending;
    } else {
      return styles.statusDefault;
    }
  };

  // Helper function to get display text for values
  const getDisplayValue = (value) => {
    if (value === null || value === undefined) return '-';
    return String(value);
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
      ID: '', OrderNumber: '', ProductCode: '', CustomerProductCode: '', 
      CustomerRevision: '', OrderDate: '', DeliveryDate: '', Status: ''
    });
    setCurrentPage(1); // Reset page
  };

  // Handle clearing date range filters
  const handleClearDateFilters = () => {
    setDateRangeFilters({});
    setCurrentPage(1); // Reset page
  };

  // Handle CSV Export - Use the currently fetched 'workOrders' for export
  // We might need a separate endpoint or mechanism to export ALL filtered data later.
  // For now, it exports only the *current page* data.
  // A better approach would be to trigger a separate download request to the backend
  // that performs the full filtered query without pagination.
  const handleExport = () => {
    // Define the columns to export based on visibility state
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    // Generate headers based on visible columns and translations
    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    // Format data for CSV - USING 'workOrders' (current page data)
    const csvData = workOrders.map(workOrder =>
        exportColumns.map(key => {
            let value = workOrder[key];
            return getDisplayValue(value);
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
    link.setAttribute('download', `work-orders-${new Date().toISOString().slice(0, 10)}.csv`);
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

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <div className={styles.headerButtons}>
          <button 
            className={styles.addButton}
            onClick={() => console.log('Add new work order')}
          >
            <FiPlus /> {t.addButton}
          </button>
        </div>
      </div>

      {selectedWorkOrder && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to work order list" : "İş emri listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedWorkOrder}: {selectedWorkOrder.CustomerProductCode || selectedWorkOrder.OrderNumber || selectedWorkOrder.ID}</h2>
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
            <div className={styles.customerAvatar}>
              {selectedWorkOrder.CustomerProductCode ? String(selectedWorkOrder.CustomerProductCode).charAt(0) : 'W'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedWorkOrder.CustomerProductCode || selectedWorkOrder.OrderNumber || '-'}</h3>
                {selectedWorkOrder.Status && (
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedWorkOrder.Status)}`}>
                    {getStatusText(selectedWorkOrder.Status)}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t.productCode}: {selectedWorkOrder.ProductCode || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiCalendar className={styles.contactIcon} />
                  <span>{t.orderDate}: {selectedWorkOrder.OrderDate || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiCalendar className={styles.contactIcon} />
                  <span>{t.deliveryDate}: {selectedWorkOrder.DeliveryDate || '-'}</span>
                </div>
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
                          <div className={styles.customCheckbox}>
                            <input
                              type="checkbox"
                              checked={visibleColumns[key]}
                              onChange={() => toggleColumnVisibility(key)}
                              className={styles.hiddenCheckbox}
                            />
                            <div className={`${styles.checkboxIndicator} ${visibleColumns[key] ? styles.checkboxChecked : ''}`}>
                              {visibleColumns[key] && <span className={styles.checkMark}>✓</span>}
                            </div>
                          </div>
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
                          {!['createdDate'].includes(key) && (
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
                          </button>
                        )}
                      </th>
                      {Object.keys(visibleColumns).map(key => 
                        visibleColumns[key] && (
                          <th key={`${key}-filter`}>
                            {visibleFilters[key] && (
                              // Only render text/select filters for non-date columns
                              !['OrderDate', 'DeliveryDate'].includes(key) && (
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
                    currentItems.map(workOrder => (
                      <tr 
                        key={workOrder.ID} 
                        className={`${styles.tableRow} ${selectedWorkOrderId === workOrder.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectWorkOrder(workOrder.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedWorkOrderId === workOrder.ID}
                              onChange={() => {}}
                              name="selectedWorkOrder"
                            />
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${workOrder.ID}-${key}`}>
                              {key === 'Status' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(workOrder[key])}`}>
                                  {getStatusText(workOrder[key])}
                                </span>
                              ) : (
                                getDisplayValue(workOrder[key])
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
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.workOrdersText}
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

      {/* Approval Modal */}
      {isApprovalModalOpen && (
        <div className={styles.modalOverlay} onClick={handleCloseApprovalModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{t.approvalModalTitle}</h2>
              <button
                className={styles.closeButton}
                onClick={handleCloseApprovalModal}
                title={t.closeButton}
              >
                <FiX />
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.approvalModalActions}>
                {selectedWorkOrderForApproval && (
                  <button
                    className={styles.settingsButton}
                    onClick={handleSettingsClick}
                  >
                    {t.settingsButton}
                  </button>
                )}
                <span className={styles.selectedCount}>
                  {language === 'tr' 
                    ? `${selectedWorkOrderForApproval ? '1 iş emri seçildi' : '0 iş emri seçildi'}`
                    : `${selectedWorkOrderForApproval ? '1 work order selected' : '0 work orders selected'}`
                  }
                </span>
              </div>
              
              <div className={styles.approvalTableContainer}>
                <table className={styles.approvalTable}>
                  <thead>
                    <tr>
                      <th className={styles.checkboxHeader}></th>
                      <th>{t.libalOrderNo}</th>
                      <th>{t.stockCode}</th>
                      <th>{t.processName}</th>
                      <th>{t.quantity}</th>
                      <th>{t.machineName}</th>
                      <th>{t.plannedSetupTime}</th>
                      <th>{t.plannedProductionTime}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workOrders.map(workOrder => (
                      <tr 
                        key={workOrder.ID}
                        className={`${styles.approvalTableRow} ${
                          selectedWorkOrderForApproval === workOrder.ID ? styles.selectedApprovalRow : ''
                        }`}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.customRadio}>
                            <input
                              type="radio"
                              name="approvalWorkOrder"
                              checked={selectedWorkOrderForApproval === workOrder.ID}
                              onChange={() => handleWorkOrderSelection(workOrder.ID)}
                              className={styles.hiddenRadio}
                            />
                            <div className={`${styles.radioIndicator} ${selectedWorkOrderForApproval === workOrder.ID ? styles.radioChecked : ''}`}>
                              {selectedWorkOrderForApproval === workOrder.ID && <div className={styles.radioDot}></div>}
                            </div>
                          </div>
                        </td>
                        <td>{workOrder.OrderNumber || '-'}</td>
                        <td>{workOrder.ProductCode || '-'}</td>
                        <td>{'2 EKSEN CNC TO...' || '-'}</td>
                        <td>{workOrder.Quantity || '11'}</td>
                        <td>{'CT-8' || '-'}</td>
                        <td>{'1' || '-'}</td>
                        <td>{'52' || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className={styles.approvalModalFooter}>
                <button
                  className={styles.cancelButton}
                  onClick={handleCloseApprovalModal}
                >
                  {t.closeButton}
                </button>
                <button
                  className={styles.approveButton}
                  onClick={handleApproveSelected}
                  disabled={!selectedWorkOrderForApproval}
                >
                  {t.approveButton}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Work Order Settings Modal */}
      <WorkOrderSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={handleCloseSettingsModal}
        workOrderData={selectedWorkOrder}
        onApprove={handleSettingsApprove}
      />
    </div>
  );
};

export default WorkOrdersManagementPage;