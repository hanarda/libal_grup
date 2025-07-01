import React, { useState, useEffect, useRef } from 'react';
import styles from './OrderMailManagement.module.css';
import { FiSearch, FiPlus, FiFilter, FiDownload, FiRefreshCw, FiUser, FiCalendar, FiX, FiChevronLeft } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import ReactDOM from 'react-dom';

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
    noDataText: "No work orders found",
    showingText: "Showing",
    ofText: "of",
    workOrdersText: "work orders",
    previousButton: "Previous",
    nextButton: "Next",
    // 21 Column headers
    quoteNo: "Quote No",
    quoteDate: "Quote Date",
    deliveryDate: "Delivery Date",
    documentNo: "Document No",
    projectNo: "Project No",
    customerProjectNo: "Customer Project No",
    firstDeliveryDate: "First Delivery Date",
    revisedDelivery: "Revised Delivery",
    companyName: "Company Name",
    productName: "Product Name",
    partCode: "Part Code",
    drawingNo: "Drawing No",
    libalCode: "Libal Code",
    quantity: "Quantity",
    batchQty: "Batch Qty",
    shortcut: "Shortcut",
    date: "Date",
    euroRate: "Euro Rate",
    dollarRate: "Dollar Rate",
    poundRate: "Pound Rate",
    status: "Status",
    // Filter placeholders
    quoteNoFilter: "Quote No...",
    quoteDateFilter: "Quote Date...",
    deliveryDateFilter: "Delivery Date...",
    documentNoFilter: "Document No...",
    projectNoFilter: "Project No...",
    customerProjectNoFilter: "Customer Project No...",
    firstDeliveryDateFilter: "First Delivery Date...",
    revisedDeliveryFilter: "Revised Delivery...",
    companyNameFilter: "Company Name...",
    productNameFilter: "Product Name...",
    partCodeFilter: "Part Code...",
    drawingNoFilter: "Drawing No...",
    libalCodeFilter: "Libal Code...",
    quantityFilter: "Quantity...",
    batchQtyFilter: "Batch Qty...",
    shortcutFilter: "Shortcut...",
    dateFilter: "Date...",
    euroRateFilter: "Euro Rate...",
    dollarRateFilter: "Dollar Rate...",
    poundRateFilter: "Pound Rate...",
    statusFilter: "Status...",
    // Column visibility
    showHideColumns: "Show/Hide Columns",
    clearColumnFilters: "Clear Column Filters",
    // Status mappings
    statusNotApproved: "Not Approved",
    statusApproved: "Approved", 
    statusCompleted: "Work Order Completed"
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
    noDataText: "İş emri bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    workOrdersText: "iş emri",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // 21 Column headers
    quoteNo: "Teklif No",
    quoteDate: "Teklif Geliş Tarihi",
    deliveryDate: "Teslim Tarihi",
    documentNo: "Evrak No",
    projectNo: "Proje No",
    customerProjectNo: "Müşteri Proje No",
    firstDeliveryDate: "İlk Teslim Tarihi",
    revisedDelivery: "Revize Teslim",
    companyName: "Firma Adı",
    productName: "Mamul Adı",
    partCode: "Parça Kodu",
    drawingNo: "Resim No",
    libalCode: "Libal Kodu",
    quantity: "Adet",
    batchQty: "Parti Miktarı",
    shortcut: "Kısa Yol",
    date: "Tarih",
    euroRate: "Euro Kuru",
    dollarRate: "Dolar Kuru",
    poundRate: "Pound Kuru",
    status: "Durum",
    // Filter placeholders
    quoteNoFilter: "Teklif No...",
    quoteDateFilter: "Teklif Geliş Tarihi...",
    deliveryDateFilter: "Teslim Tarihi...",
    documentNoFilter: "Evrak No...",
    projectNoFilter: "Proje No...",
    customerProjectNoFilter: "Müşteri Proje No...",
    firstDeliveryDateFilter: "İlk Teslim Tarihi...",
    revisedDeliveryFilter: "Revize Teslim...",
    companyNameFilter: "Firma Adı...",
    productNameFilter: "Mamul Adı...",
    partCodeFilter: "Parça Kodu...",
    drawingNoFilter: "Resim No...",
    libalCodeFilter: "Libal Kodu...",
    quantityFilter: "Adet...",
    batchQtyFilter: "Parti Miktarı...",
    shortcutFilter: "Kısa Yol...",
    dateFilter: "Tarih...",
    euroRateFilter: "Euro Kuru...",
    dollarRateFilter: "Dolar Kuru...",
    poundRateFilter: "Pound Kuru...",
    statusFilter: "Durum...",
    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    // Status mappings
    statusNotApproved: "Onaylanmamış",
    statusApproved: "Onaylanmış",
    statusCompleted: "İş Emri Tamamlanmış"
  }
};

// Static mock data
const mockWorkOrders = [
  {
    ID: 1,
    quoteNo: "Q-2024-001",
    quoteDate: "2024-01-10",
    deliveryDate: "2024-02-10",
    documentNo: "DOC-001",
    projectNo: "PRJ-001",
    customerProjectNo: "CUST-PRJ-001",
    firstDeliveryDate: "2024-02-05",
    revisedDelivery: "2024-02-12",
    companyName: "Libal",
    productName: "Ürün A",
    partCode: "PC-001",
    drawingNo: "DRW-001",
    libalCode: "LB-001",
    quantity: 100,
    batchQty: 10,
    shortcut: "KISA-1",
    date: "2024-01-10",
    euroRate: 34.5,
    dollarRate: 31.2,
    poundRate: 40.1,
    status: "1"
  },
  {
    ID: 2,
    quoteNo: "Q-2024-002",
    quoteDate: "2024-01-12",
    deliveryDate: "2024-02-12",
    documentNo: "DOC-002",
    projectNo: "PRJ-002",
    customerProjectNo: "CUST-PRJ-002",
    firstDeliveryDate: "2024-02-07",
    revisedDelivery: "2024-02-15",
    companyName: "Libal",
    productName: "Ürün B",
    partCode: "PC-002",
    drawingNo: "DRW-002",
    libalCode: "LB-002",
    quantity: 200,
    batchQty: 20,
    shortcut: "KISA-2",
    date: "2024-01-12",
    euroRate: 34.7,
    dollarRate: 31.5,
    poundRate: 40.3,
    status: "0"
  }
];

// İşlenmemiş mailler için mock data
const mockUnprocessedMails = [
  {
    id: 101,
    subject: 'Sipariş Talebi - WO-2024-006',
    sender: 'musteri1@firma.com',
    date: '2024-02-20',
    body: 'Sipariş detayları ektedir...'
  },
  {
    id: 102,
    subject: 'Sipariş Talebi - WO-2024-007',
    sender: 'musteri2@firma.com',
    date: '2024-02-21',
    body: 'Yeni sipariş talebimiz...'
  }
];

// Tablo ve formda kullanılacak kolonlar
const columns = [
  "quoteNo", "quoteDate", "deliveryDate", "documentNo", "projectNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "productName", "partCode", "drawingNo", "libalCode", "quantity", "batchQty", "shortcut", "date", "euroRate", "dollarRate", "poundRate", "status"
];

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

// Yardımcı: Tablo başlık hücresinde metin ve ikon hizalaması
const TableHeaderWithIcon = ({ label, onIconClick }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
    <span>{label}</span>
    <FiSearch style={{ minWidth: 16, minHeight: 16, cursor: 'pointer' }} onClick={onIconClick} />
  </div>
);

const WorkOrdersManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for UI
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState(
    Object.fromEntries(columns.map(col => [col, true]))
  );
  const [columnFilters, setColumnFilters] = useState(
    Object.fromEntries(columns.map(col => [col, '']))
  );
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
  const didResizeRef = useRef(false);

  // İşlenmemiş mailler state
  const [unprocessedMails, setUnprocessedMails] = useState(mockUnprocessedMails);
  // İşlenmekte olan mail ve form state'i (sonraki adımda kullanılacak)
  const [processingMail, setProcessingMail] = useState(null);
  const [showProcessForm, setShowProcessForm] = useState(false);

  // Yeni iş emri ekleme fonksiyonu
  const [workOrders, setWorkOrders] = useState(mockWorkOrders);

  // Form state
  const [formData, setFormData] = useState({
    ID: '',
    quoteNo: '',
    quoteDate: '',
    deliveryDate: '',
    documentNo: '',
    projectNo: '',
    customerProjectNo: '',
    firstDeliveryDate: '',
    revisedDelivery: '',
    companyName: '',
    productName: '',
    partCode: '',
    drawingNo: '',
    libalCode: '',
    quantity: '',
    batchQty: '',
    shortcut: '',
    date: '',
    euroRate: '',
    dollarRate: '',
    poundRate: '',
    status: '0',
  });

  // Form adımı için state
  const [formStep, setFormStep] = useState(1);

  // İşle modalı açıldığında formu mailden doldur
  useEffect(() => {
    if (processingMail) {
      setFormData({
        ID: '',
        quoteNo: processingMail.subject.match(/Q-\d{4}-\d{3}/)?.[0] || '',
        quoteDate: processingMail.date || '',
        deliveryDate: '',
        documentNo: '',
        projectNo: '',
        customerProjectNo: '',
        firstDeliveryDate: '',
        revisedDelivery: '',
        companyName: '',
        productName: '',
        partCode: '',
        drawingNo: '',
        libalCode: '',
        quantity: '',
        batchQty: '',
        shortcut: '',
        date: '',
        euroRate: '',
        dollarRate: '',
        poundRate: '',
        status: '0',
      });
    }
  }, [processingMail]);

  // Form input değişikliği
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Formu kaydet
  const handleFormSubmit = (e) => {
    e.preventDefault();
    // Yeni iş emri oluştur
    const newWorkOrder = {
      ID: workOrders.length > 0 ? Math.max(...workOrders.map(w => w.ID)) + 1 : 1,
      ...formData
    };
    setWorkOrders(prev => [...prev, newWorkOrder]);
    setSelectedWorkOrderId(newWorkOrder.ID); // Otomatik seçili yap
    // Maili işlenmiş olarak kaldır
    setUnprocessedMails(prev => prev.filter(m => m.id !== processingMail.id));
    setProcessingMail(null);
    setShowProcessForm(false);
    setFormStep(1);
  };

  // Modalı kapat
  const handleCloseForm = () => {
    setProcessingMail(null);
    setShowProcessForm(false);
  };

  // Find selected work order (workOrders üzerinden)
  const selectedWorkOrder = React.useMemo(() => {
    return workOrders.find(workOrder => workOrder.ID === selectedWorkOrderId) || null;
  }, [selectedWorkOrderId, workOrders]);

  // Filter and sort data (artık workOrders üzerinden)
  const filteredAndSortedData = React.useMemo(() => {
    let filteredData = [...workOrders];

    // Apply search filter
    if (searchTerm) {
      filteredData = filteredData.filter(workOrder =>
        Object.values(workOrder).some(value =>
          String(value).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    // Apply column filters
    Object.entries(columnFilters).forEach(([key, value]) => {
      if (value) {
        filteredData = filteredData.filter(workOrder =>
          String(workOrder[key]).toLowerCase().includes(value.toLowerCase())
        );
      }
    });

    // Apply sorting
    filteredData.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });

    return filteredData;
  }, [searchTerm, columnFilters, sortConfig, workOrders]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage);
  const currentItems = filteredAndSortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
  const handleSelectWorkOrder = (workOrderId) => {
    setSelectedWorkOrderId(workOrderId === selectedWorkOrderId ? null : workOrderId);
  };
  
  // Close work order details
  const handleCloseDetails = () => {
    setSelectedWorkOrderId(null);
  };

  // Map status values to language-sensitive text
  const getStatusText = (status) => {
    if (status === "0") return t.statusNotApproved;
    if (status === "1") return t.statusApproved;
    if (status === "2") return t.statusCompleted;
    return status;
  };

  // Get status color based on Status field
  const getStatusColor = (status) => {
    if (!status) return styles.statusDefault;
    if (status === "0") return styles.statusPending;
    if (status === "1") return styles.statusActive;
    if (status === "2") return styles.statusCompleted;
    return styles.statusDefault;
  };

  // Helper function to get display text for values
  const getDisplayValue = (value) => {
    if (value === null || value === undefined) return '-';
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
      didResizeRef.current = true;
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
    setColumnFilters(
      Object.fromEntries(columns.map(col => [col, '']))
    );
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);
    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = filteredAndSortedData.map(workOrder =>
      exportColumns.map(key => {
        let value = workOrder[key];
        return getDisplayValue(value);
      })
    );

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const csvContentWithBOM = BOM + csvContent;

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

  // Handle search term change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle refresh (just reset everything)
  const handleRefresh = () => {
    setSearchTerm('');
    setColumnFilters(
      Object.fromEntries(columns.map(col => [col, '']))
    );
    setCurrentPage(1);
    setSortConfig({ key: 'ID', direction: 'ascending' });
  };

  // Alan zorunlu mu göstermek için yardımcı fonksiyon
  const requiredStar = <span className={styles.required}>*</span>;

  return (
    <div className={styles.customerManagement}>
      {/* İşlenmemiş Mailler En Üstte */}
      {unprocessedMails.length > 0 && (
        <div className={styles.unprocessedMailsSection} style={{marginBottom: 16}}>
          <h2 style={{margin: '0 0 8px 0', fontSize: '1.1rem'}}>{language === 'tr' ? 'İşlenmemiş Mailler' : 'Unprocessed Mails'}</h2>
          <ul className={styles.unprocessedMailList} style={{padding: 0, margin: 0, listStyle: 'none'}}>
            {unprocessedMails.map(mail => (
              <li key={mail.id} className={styles.unprocessedMailItem} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', border: '1px solid #eee', borderRadius: 6, marginBottom: 6, background: '#fafbfc'}}>
                <div>
                  <strong>{mail.subject}</strong> <span style={{color:'#888', fontSize:12}}>({mail.sender}, {mail.date})</span>
                </div>
                <button
                  className={styles.processMailButton}
                  onClick={() => {
                    setProcessingMail(mail);
                    setShowProcessForm(true);
                  }}
                >
                  {language === 'tr' ? 'İşle' : 'Process'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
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
              <h2>{t.selectedWorkOrder}: {selectedWorkOrder.customerProjectNo || selectedWorkOrder.quoteNo || selectedWorkOrder.ID}</h2>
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
              {selectedWorkOrder.customerProjectNo ? String(selectedWorkOrder.customerProjectNo).charAt(0) : 'W'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedWorkOrder.customerProjectNo || selectedWorkOrder.quoteNo || '-'}</h3>
                {selectedWorkOrder.status && (
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedWorkOrder.status)}`}>
                    {getStatusText(selectedWorkOrder.status)}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t.partCode}: {selectedWorkOrder.partCode || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiCalendar className={styles.contactIcon} />
                  <span>{t.date}: {selectedWorkOrder.date || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiCalendar className={styles.contactIcon} />
                  <span>{t.deliveryDate}: {selectedWorkOrder.deliveryDate || '-'}</span>
                </div>
              </div>
            </div>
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
                      {columns.map(key => (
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
                          <span>{t[key] || key}</span>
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
          <table className={`${styles.table} ${styles.resizableTable}`}>
            <colgroup>
              <col style={{ width: '40px' }} />
              {columns.map(key => 
                visibleColumns[key] && <col key={key} style={{ width: `${columnWidths[key] || 120}px` }} />
              )}
            </colgroup>
            <thead>
              <tr>
                <th className={styles.radioCell}></th>
                {columns.map(key => 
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
                      style={{ width: `${columnWidths[key] || 120}px` }}
                    >
                      <TableHeaderWithIcon
                        label={t[key] || key}
                        onIconClick={e => {
                          e.stopPropagation();
                          toggleFilterVisibility(key);
                        }}
                      />
                      {sortConfig.key === key && (
                        <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                      )}
                      <div 
                        className={styles.resizer} 
                        onMouseDown={(e) => handleResizeStart(e, key)}
                      ></div>
                    </th>
                  )
                )}
              </tr>
              {Object.values(visibleFilters).some(isVisible => isVisible) && (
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
                  {columns.map(key => 
                    visibleColumns[key] && (
                      <th key={`${key}-filter`}>
                        {visibleFilters[key] && (
                          <input
                            type="text"
                            className={styles.columnFilter}
                            placeholder={t[`${key}Filter`] || `${key}...`}
                            value={columnFilters[key]}
                            onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                          />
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
                    {columns.map(key => 
                      visibleColumns[key] && (
                        <td key={`${workOrder.ID}-${key}`}>
                          {key === 'status' ? (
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
                  <td colSpan={columns.length + 1} className={styles.noData}>
                    {t.noDataText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className={styles.tablePagination}>
            <div className={styles.paginationInfo}>
              {t.showingText} {filteredAndSortedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, filteredAndSortedData.length)} {t.ofText} {filteredAndSortedData.length} {t.workOrdersText}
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
        </div>
      </div>

      {/* İşle Modalı */}
      {showProcessForm && processingMail && ReactDOM.createPortal(
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{language === 'tr' ? 'Mailden İş Emri Oluştur' : 'Create Work Order from Mail'}</h3>
              <button className={styles.closeButton} onClick={handleCloseForm} type="button"><FiX /></button>
            </div>
            <form onSubmit={handleFormSubmit} className={styles.processMailForm}>
        
              {formStep === 1 && (
                <>
                  {["quoteNo", "quoteDate", "deliveryDate", "documentNo", "projectNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "productName"].map(col => (
                    <div key={col} className={styles.formGroup}>
                      <label>{t[col]}</label>
                      <input
                        name={col}
                        value={formData[col] || ''}
                        onChange={handleFormChange}
                        placeholder={t[col]}
                        type={col.toLowerCase().includes('date') ? 'date' : 'text'}
                      />
                    </div>
                  ))}
                  <button type="button" className={styles.saveButton} onClick={() => setFormStep(2)}>{language === 'tr' ? 'İlerle' : 'Next'}</button>
                </>
              )}
              {/* 2. Adım: Detaylar */}
              {formStep === 2 && (
                <>
                  {["partCode", "drawingNo", "libalCode", "quantity", "batchQty", "shortcut", "date", "euroRate", "dollarRate", "poundRate"].map(col => (
                    <div key={col} className={styles.formGroup}>
                      <label>{t[col]}</label>
                      <input
                        name={col}
                        value={formData[col] || ''}
                        onChange={handleFormChange}
                        placeholder={t[col]}
                        type={col.toLowerCase().includes('date') ? 'date' : (col.toLowerCase().includes('rate') || col === 'quantity' || col === 'batchQty' ? 'number' : 'text')}
                      />
                    </div>
                  ))}
                  <div className={styles.formGroup + ' ' + styles.statusGroup}>
                    <label>{t.status}</label>
                    <select name="status" value={formData.status || ''} onChange={handleFormChange}>
                      <option value="0">{t.statusNotApproved}</option>
                      <option value="1">{t.statusApproved}</option>
                      <option value="2">{t.statusCompleted}</option>
                    </select>
                  </div>
                  <div style={{display:'flex', gap:8, marginTop:8}}>
                    <button type="button" className={styles.saveButton} style={{flex:1, background:'#aaa'}} onClick={() => setFormStep(1)}>{language === 'tr' ? 'Geri' : 'Back'}</button>
                    <button type="submit" className={styles.saveButton} style={{flex:2}}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default WorkOrdersManagementPage;