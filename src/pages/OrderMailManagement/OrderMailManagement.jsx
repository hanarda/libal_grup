import React, { useState, useEffect, useRef } from 'react';
import styles from './OrderMailManagement.module.css';
import { FiSearch, FiPlus, FiFilter, FiDownload, FiRefreshCw, FiUser, FiCalendar, FiX, FiChevronLeft, FiMail, FiMoreHorizontal, FiTrash2, FiPlus as FiPlusIcon, FiCheckCircle, FiXCircle, FiCornerUpLeft, FiEdit } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { useMsal } from "@azure/msal-react";
import { InteractionType, InteractionRequiredAuthError } from "@azure/msal-browser";
import axios from "axios";
import ReactDOM from 'react-dom';
import { toast } from 'react-toastify';

// Translations object
const translations = {
  en: {
    pageTitle: "Order Mail Management",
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
    pageTitle: "Sipariş Mail Yönetimi",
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

// Tablo ve formda kullanılacak kolonlar
const columns = [
  "quoteNo", "documentNo", "projectNo", "customerProjectNo", "companyName", "drawingNo"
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

// Yardımcı fonksiyon: HTML'i düz metne çevir
function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

function stripHtmlAndFooter(html) {
  // 1. Yorum bloklarını ve style bloklarını temizle
  html = html.replace(/<!--([\s\S]*?)-->/g, '');
  html = html.replace(/<style([\s\S]*?)<\/style>/gi, '');

  // 2. HTML'den düz metin al
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  let text = tmp.textContent || tmp.innerText || '';

  // 3. Footer ve imza anahtar kelimelerinden sonrasını sil
  const cutKeywords = [
    '--',
    'Bu iletiyi',
    'unsubscribe',
    'adresine e-posta gönderin',
    'adresini ziyaret edin',
    'Google Grupları',
    'Resmi Duyurular e-posta grubu'
  ];
  for (const key of cutKeywords) {
    const idx = text.indexOf(key);
    if (idx !== -1) {
      text = text.substring(0, idx).trim();
      break;
    }
  }
  return text;
}

// Helper: Parse mail body for key fields
function parseMailBody(body) {
  if (!body) return {};
  // Remove HTML tags
  const text = body.replace(/<[^>]+>/g, ' ');
  // Patterns for Turkish and English
  const patterns = [
    { key: 'quoteNo', regex: /(?:Teklif No|Quote No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'companyName', regex: /(?:Firma|Company)\s*[:\-–]?\s*([\w\s\.\-\'\"]+)/i },
    { key: 'productName', regex: /(?:Ürün|Product)\s*[:\-–]?\s*([\w\s\.\-\'\"]+)/i },
    { key: 'quantity', regex: /(?:Miktar|Adet|Quantity)\s*[:\-–]?\s*(\d+)/i },
    { key: 'deliveryDate', regex: /(?:Teslim Tarihi|Delivery Date)\s*[:\-–]?\s*([\d\-\.\/]+)/i },
    { key: 'projectNo', regex: /(?:Proje No|Project No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'customerProjectNo', regex: /(?:Müşteri Proje No|Customer Project No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'partCode', regex: /(?:Parça Kodu|Part Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'drawingNo', regex: /(?:Resim No|Drawing No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'libalCode', regex: /(?:Libal Kodu|Libal Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'batchQty', regex: /(?:Parti Miktarı|Batch Qty)\s*[:\-–]?\s*(\d+)/i },
    { key: 'shortcut', regex: /(?:Kısa Yol|Shortcut)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'date', regex: /(?:Tarih|Date)\s*[:\-–]?\s*([\d\-\.\/]+)/i },
    { key: 'euroRate', regex: /(?:Euro Kuru|Euro Rate)\s*[:\-–]?\s*([\d\.,]+)/i },
    { key: 'dollarRate', regex: /(?:Dolar Kuru|Dollar Rate)\s*[:\-–]?\s*([\d\.,]+)/i },
    { key: 'poundRate', regex: /(?:Pound Kuru|Pound Rate)\s*[:\-–]?\s*([\d\.,]+)/i },
  ];
  const result = {};
  for (const { key, regex } of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      result[key] = match[1].trim();
    }
  }
  return result;
}

const WorkOrdersManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const { instance, accounts } = useMsal();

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
  const [emails, setEmails] = useState([]);
  const [showEmails, setShowEmails] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  // İşlenmemiş mailler state
  const [allMails, setAllMails] = useState(() => {
    const saved = localStorage.getItem('allMails');
    return saved ? JSON.parse(saved) : [];
  });
  // İşlenmekte olan mail ve form state'i (sonraki adımda kullanılacak)
  const [processingMail, setProcessingMail] = useState(null);
  const [showProcessForm, setShowProcessForm] = useState(false);

  // Yeni iş emri ekleme fonksiyonu
  const [workOrders, setWorkOrders] = useState([]);
  // Manuel ekleme için modalı açma state'i
  const [manualAddMode, setManualAddMode] = useState(false);

  // Gizlenen mailler state'i localStorage'dan yükle
  const [hiddenMails, setHiddenMails] = useState(() => {
    const saved = localStorage.getItem('hiddenMails');
    return saved ? JSON.parse(saved) : [];
  });

  // Sayfa ilk açıldığında localStorage'dan kayıtları yükle
  useEffect(() => {
    const savedWorkOrders = localStorage.getItem('workOrders');
    if (savedWorkOrders) {
      setWorkOrders(JSON.parse(savedWorkOrders));
    }
    // Mailleri de localStorage'dan yükle
    const savedMails = localStorage.getItem('orderMails');
    if (savedMails) {
      setAllMails(JSON.parse(savedMails));
      setMailsFetched(true);
    }
  }, []);

  // workOrders değiştikçe localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('workOrders', JSON.stringify(workOrders));
  }, [workOrders]);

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

  // Bildirim için state
  const [mailRefreshed, setMailRefreshed] = useState(false);
  const [mailsFetched, setMailsFetched] = useState(false);
  const [mailTab, setMailTab] = useState('unread'); // 'unread' or 'read' or 'hidden'

  // İşle modalı açıldığında formu mailden doldur
  useEffect(() => {
    if (processingMail) {
      const subject = processingMail.subject || '';
      const quoteNoMatch = subject.match(/Q-\d{4}-\d{3}/);
      // Parse body for fields
      const parsed = parseMailBody(processingMail.body);
      setFormData({
        ID: '',
        quoteNo: getNextQuoteNo(),
        quoteDate: processingMail.date || '',
        deliveryDate: parsed.deliveryDate || processingMail.date || '',
        documentNo: '',
        projectNo: parsed.projectNo || '',
        customerProjectNo: parsed.customerProjectNo || '',
        firstDeliveryDate: '',
        revisedDelivery: '',
        companyName: parsed.companyName || processingMail.sender || '',
        productName: parsed.productName || '',
        partCode: parsed.partCode || '',
        drawingNo: parsed.drawingNo || '',
        libalCode: parsed.libalCode || '',
        quantity: parsed.quantity || '',
        batchQty: parsed.batchQty || '',
        shortcut: parsed.shortcut || '',
        date: parsed.date || '',
        euroRate: parsed.euroRate || '',
        dollarRate: parsed.dollarRate || '',
        poundRate: parsed.poundRate || '',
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleFormSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let drawingNoValue = formData.drawingNo;
      if (drawingNoValue && typeof drawingNoValue === 'object' && drawingNoValue instanceof File) {
        drawingNoValue = URL.createObjectURL(drawingNoValue);
      }
      const newWorkOrder = {
        ...formData,
        drawingNo: drawingNoValue,
        ID: workOrders.length > 0 ? Math.max(...workOrders.map(w => Number(w.ID) || 0)) + 1 : 1,
      };
      setWorkOrders(prev => [...prev, newWorkOrder]);
      setSelectedWorkOrderId(newWorkOrder.ID);
      if (processingMail) {
        setAllMails(prev => {
          const updated = prev.filter(m => m.id !== processingMail.id);
          localStorage.setItem('orderMails', JSON.stringify(updated));
          return updated;
        });
      }
      setProcessingMail(null);
      setShowProcessForm(false);
      setFormStep(1);
      toast.success(language === 'tr' ? 'Kayıt başarıyla tamamlandı!' : 'Saved successfully!', {
        position: 'top-right',
        autoClose: 2500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'colored',
      });
    } catch (err) {
      toast.error(language === 'tr' ? 'Kayıt sırasında hata oluştu!' : 'Error while saving!', {
        position: 'top-right',
        autoClose: 3000,
        theme: 'colored',
      });
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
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

  // MSAL ile mail çekme
  const handleMailClick = async () => {
    if (accounts && accounts.length > 0) {
      toast.dismiss('mail-refresh-toast');
      toast.info(language === 'tr' ? 'Mailler yenileniyor...' : 'Refreshing mails...', {
        toastId: 'mail-refresh-toast',
        position: 'top-right',
        autoClose: 1500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: 'colored',
      });
      await fetchMails();
      setMailRefreshed(true);
      setTimeout(() => setMailRefreshed(false), 2000);
      toast.dismiss('mail-refresh-toast');
      toast.success(language === 'tr' ? 'Mailler yenilendi!' : 'Mails refreshed!', {
        toastId: 'mail-refresh-toast',
        position: 'top-right',
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: 'colored',
      });
      if (!mailsFetched) setMailsFetched(true);
    } else {
      setShowLoginModal(true);
    }
  };
  const handleLogin = () => {
    instance.loginPopup({
      scopes: ["Mail.Read"],
    }).then(() => {
      setShowLoginModal(false);
      setMailsFetched(false);
    });
  };
  const fetchMails = async () => {
    try {
      const response = await instance.acquireTokenSilent({
        scopes: ["Mail.ReadWrite"],
        account: accounts[0] || {},
      });
      const accessToken = response.accessToken;
      const unreadRes = await axios.get(
        "https://graph.microsoft.com/v1.0/me/mailFolders/Inbox/messages?$top=30&$select=subject,from,receivedDateTime,body,isRead",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const mails = unreadRes.data.value.map(mail => ({
        id: mail.id,
        subject: mail.subject,
        sender: mail.from?.emailAddress?.address || '',
        date: mail.receivedDateTime ? new Date(mail.receivedDateTime).toLocaleString() : '',
        body: mail.body?.content || '',
        isOutlook: true,
        isRead: mail.isRead,
      }));
      setAllMails(mails);
      localStorage.setItem('allMails', JSON.stringify(mails));
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        await instance.loginPopup({ scopes: ["Mail.ReadWrite"] });
      } else {
        alert("Mail çekilemedi. Lütfen tekrar giriş yapın.");
      }
    }
  };
  const handleCloseEmails = () => {
    setShowEmails(false);
  };
  // Mail silme fonksiyonu (frontend)
  const handleDeleteMail = (id) => {
    setEmails(prev => prev.filter(mail => mail.id !== id));
    setOpenMenuId(null);
  };

  // useEffect for permission check
  useEffect(() => {
    const checkPermissions = async () => {
      try {
        if (!accounts || accounts.length === 0) return;
        const response = await instance.acquireTokenSilent({
          scopes: ["Mail.ReadWrite"],
          account: accounts[0],
        });
        if (!response.scopes.includes("Mail.ReadWrite")) {
          await instance.loginPopup({ scopes: ["Mail.ReadWrite"] });
        }
      } catch (e) {
        if (e instanceof InteractionRequiredAuthError) {
          await instance.loginPopup({ scopes: ["Mail.ReadWrite"] });
        }
      }
    };
    checkPermissions();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  // Mark mail as read in Azure and update local state
  const markMailAsRead = async (mail) => {
    try {
      const response = await instance.acquireTokenSilent({
        scopes: ["Mail.ReadWrite"],
        account: accounts[0] || {},
      });
      const accessToken = response.accessToken;
      await axios.patch(
        `https://graph.microsoft.com/v1.0/me/messages/${mail.id}`,
        { isRead: true },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setAllMails(prev => {
        const updated = prev.map(m => m.id === mail.id ? { ...m, isRead: true } : m);
        localStorage.setItem('orderMails', JSON.stringify(updated));
        return updated;
      });
      toast.success(language === 'tr' ? 'Mesaj okundu' : 'Message marked as read', {
        position: 'top-right',
        autoClose: 2500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'colored',
      });
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        await instance.loginPopup({ scopes: ["Mail.ReadWrite"] });
      } else {
        alert("Mail okundu olarak işaretlenemedi.");
      }
    }
  };

  // Add markMailAsUnread function
  const markMailAsUnread = async (mail) => {
    try {
      const response = await instance.acquireTokenSilent({
        scopes: ["Mail.ReadWrite"],
        account: accounts[0] || {},
      });
      const accessToken = response.accessToken;
      await axios.patch(
        `https://graph.microsoft.com/v1.0/me/messages/${mail.id}`,
        { isRead: false },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setAllMails(prev => {
        const updated = prev.map(m => m.id === mail.id ? { ...m, isRead: false } : m);
        localStorage.setItem('orderMails', JSON.stringify(updated));
        return updated;
      });
      toast.success(language === 'tr' ? 'Mesaj okunmadı olarak işaretlendi' : 'Message marked as unread', {
        position: 'top-right',
        autoClose: 2500,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'colored',
      });
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        await instance.loginPopup({ scopes: ["Mail.ReadWrite"] });
      } else {
        alert("Mail okunmadı olarak işaretlenemedi.");
      }
    }
  };

  // allMails ve hiddenMails değişince localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('allMails', JSON.stringify(allMails));
  }, [allMails]);

  useEffect(() => {
    localStorage.setItem('hiddenMails', JSON.stringify(hiddenMails));
  }, [hiddenMails]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState(null);
  const [editFormStep, setEditFormStep] = useState(1);

  // Edit mode başlat
  const handleEditClick = () => {
    setEditFormData(selectedWorkOrder ? { ...selectedWorkOrder } : null);
    setEditFormStep(1);
    setIsEditMode(true);
  };
  // Edit input değişikliği
  const handleEditFormChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file' && name === 'drawingNoImage') {
      const file = files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          setEditFormData(prev => ({ ...prev, drawingNoImage: ev.target.result }));
        };
        reader.readAsDataURL(file);
      }
      return;
    }
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };
  // Edit kaydet
  const handleEditSave = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let drawingNoValue = editFormData.drawingNo;
      if (drawingNoValue && typeof drawingNoValue === 'object' && drawingNoValue instanceof File) {
        drawingNoValue = URL.createObjectURL(drawingNoValue);
      }
      setWorkOrders(prev => prev.map(w => w.ID === editFormData.ID ? { ...editFormData, drawingNo: drawingNoValue } : w));
      setIsEditMode(false);
      setEditFormData(null);
      setEditFormStep(1);
      toast.success(language === 'tr' ? 'İş emri güncellendi' : 'Work order updated', {
        position: 'top-right',
        autoClose: 2000,
        theme: 'colored',
      });
    } catch (err) {
      // Sadece konsola yaz, toast gösterme
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
  // Edit iptal
  const handleEditCancel = () => {
    setIsEditMode(false);
    setEditFormData(null);
    setEditFormStep(1);
  };

  // Add this handler inside the WorkOrdersManagementPage component
  const handleDeleteWorkOrder = (id) => {
    toast.dismiss('delete-workorder-toast');
    toast(
      ({ closeToast }) => (
        <div style={{display:'flex', flexDirection:'column', gap:8}}>
          <span style={{fontWeight:600}}>{language === 'tr' ? 'Bu iş emrini silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this work order?'}</span>
          <div style={{display:'flex', gap:10, marginTop:8}}>
            <button
              style={{background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'6px 18px', fontWeight:600, cursor:'pointer'}}
              onClick={() => {
                setWorkOrders(prev => prev.filter(w => w.ID !== id));
                setSelectedWorkOrderId(null);
                toast.dismiss('delete-workorder-toast');
                toast.success(language === 'tr' ? 'İş emri silindi!' : 'Work order deleted!', {
                  position: 'top-right',
                  autoClose: 2000,
                  theme: 'colored',
                });
              }}
            >
              {language === 'tr' ? 'Evet, Sil' : 'Yes, Delete'}
            </button>
            <button
              style={{background:'#e5e7eb', color:'#222', border:'none', borderRadius:6, padding:'6px 18px', fontWeight:600, cursor:'pointer'}}
              onClick={() => toast.dismiss('delete-workorder-toast')}
            >
              {language === 'tr' ? 'Vazgeç' : 'Cancel'}
            </button>
          </div>
        </div>
      ),
      {
        toastId: 'delete-workorder-toast',
        position: 'top-center',
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
        style: { minWidth: 320, minHeight: 80 },
      }
    );
  };
  const cancelDeleteWorkOrder = () => {
    setShowDeleteModal(false);
    setPendingDeleteId(null);
  };

  // State for image modal
  const [imageModalUrl, setImageModalUrl] = useState(null);

  // quoteNo için otomatik artan değer bulucu
  const getNextQuoteNo = () => {
    // Sadece sayısal quoteNo'ları bul
    const nums = workOrders.map(w => Number(w.quoteNo)).filter(n => !isNaN(n));
    return nums.length > 0 ? Math.max(...nums) + 1 : 1;
  };

  // Form açılırken quoteNo otomatik setlensin
  const openFormWithAutoQuoteNo = () => {
    setManualAddMode(true);
    setProcessingMail(null);
    setShowProcessForm(true);
    setFormStep(1);
    setFormData({
      ID: '',
      quoteNo: getNextQuoteNo(),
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
  };

  // Tablo filtre butonları için state
  const [selectedTable, setSelectedTable] = useState('mavi'); // 'mavi' veya 'yesil'

  return (
    <div className={styles.customerManagement}>
      <div className={styles.unprocessedMailsSection}>
        <div className={styles.mailSectionHeader}>
          <h2 style={{margin: 0, fontSize: '1.1rem'}}>{language === 'tr' ? 'Mailler' : 'Mails'}</h2>
          <button
            className={styles.fetchMailButton}
            onClick={handleMailClick}
            style={{marginLeft: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 600, padding: '10px 20px', borderRadius: 8, background: '#2563eb', color: '#fff', border: 'none', boxShadow: '0 2px 8px rgba(30,41,59,0.07)', cursor: 'pointer', transition: 'background 0.18s'}}>
            <FiMail style={{ fontSize: 22 }} />
            {mailsFetched ? (language === 'tr' ? 'Mail Yenile' : 'Refresh Mail') : (language === 'tr' ? 'Mail Çek' : 'Fetch Mail')}
          </button>
        </div>
        <div className={styles.mailTabBar}>
          <button
            className={`${styles.tabButton} ${mailTab === 'unread' ? styles.tabButtonActive : ''}`}
            onClick={() => setMailTab('unread')}
            disabled={mailTab === 'unread'}
          >
            {language === 'tr' ? 'Okunmamışlar' : 'Unread'}
          </button>
          <button
            className={`${styles.tabButton} ${mailTab === 'read' ? styles.tabButtonActive : ''}`}
            onClick={() => setMailTab('read')}
            disabled={mailTab === 'read'}
          >
            {language === 'tr' ? 'Okunmuşlar' : 'Read'}
          </button>
          <button
            className={`${styles.tabButton} ${mailTab === 'hidden' ? styles.tabButtonActive : ''}`}
            onClick={() => setMailTab('hidden')}
            disabled={mailTab === 'hidden'}
          >
            {language === 'tr' ? 'Gizlenenler' : 'Hidden'}
          </button>
        </div>
        <div className={styles.mailListScroll}>
          <ul className={styles.unprocessedMailList}>
            {(mailTab === 'unread'
              ? allMails.filter(mail => !mail.isRead && !hiddenMails.includes(mail.id))
              : mailTab === 'read'
                ? allMails.filter(mail => mail.isRead && !hiddenMails.includes(mail.id))
                : allMails.filter(mail => hiddenMails.includes(mail.id))
            ).map(mail => {
              const isHidden = hiddenMails.includes(mail.id);
              return (
                <li
                  key={mail.id}
                  className={mailTab === 'read' ? `${styles.unprocessedMailItem} ${styles.readMailItem}` : styles.unprocessedMailItem}
                  onClick={() => { if (!mail.isRead && !isHidden && mailTab === 'unread') { setProcessingMail(mail); setShowProcessForm(true); } }}
                  style={!mail.isRead && !isHidden ? {} : { opacity: 0.7 }}
                >
                  <div className={styles.unprocessedMailHeader}>
                    <div className={styles.unprocessedMailAvatar}>
                      {mail.sender && mail.sender[0] ? mail.sender[0].toUpperCase() : 'M'}
                    </div>
                    <div className={styles.unprocessedMailSubject}>
                      {mail.subject ? mail.subject.charAt(0).toUpperCase() + mail.subject.slice(1).toLowerCase() : '-'}
                    </div>
                  </div>
                  <div className={styles.unprocessedMailSender}>
                    <FiUser style={{color: '#1976d2', marginRight: 4}} />
                    {mail.sender}
                  </div>
                  <div className={styles.unprocessedMailDate}>
                    <FiCalendar style={{color: '#00c292', marginRight: 4}} />
                    {mail.date}
                  </div>
                  {/* Only show in unread tab: Hide button */}
                  {mailTab === 'unread' && !isHidden && (
                    <button
                      className={styles.hideMailBtn}
                      title={language === 'tr' ? 'Mesajı Gizle' : 'Hide Message'}
                      style={{ position: 'absolute', bottom: 12, right: 14, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      onClick={e => {
                        e.stopPropagation();
                        setHiddenMails(prev => {
                          toast.info(language === 'tr' ? 'Mesaj gizlendi!' : 'Message hidden!', {
                            position: 'top-right',
                            autoClose: 2500,
                            hideProgressBar: false,
                            closeOnClick: true,
                            pauseOnHover: true,
                            draggable: true,
                            theme: 'colored',
                          });
                          return [...prev, mail.id];
                        });
                      }}
                    >
                      <FiX style={{ color: '#ef4444', fontSize: 22 }} />
                    </button>
                  )}
                  {/* In read or hidden tab: mark as unread button */}
                  {(mailTab === 'read' || mailTab === 'hidden') && !isHidden && (
                    <button
                      className={styles.markAsUnreadBtn}
                      title={language === 'tr' ? 'Okunmadı olarak işaretle' : 'Mark as unread'}
                      style={{ position: 'absolute', bottom: 12, right: 14, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      onClick={e => {
                        e.stopPropagation();
                        markMailAsUnread(mail);
                        toast.info(language === 'tr' ? 'Mesaj okunmadı olarak işaretlendi!' : 'Message marked as unread!', {
                          position: 'top-right',
                          autoClose: 2500,
                          hideProgressBar: false,
                          closeOnClick: true,
                          pauseOnHover: true,
                          draggable: true,
                          theme: 'colored',
                        });
                      }}
                    >
                      <FiCornerUpLeft style={{ color: '#1976d2', fontSize: 22 }} />
                    </button>
                  )}
                  {/* In hidden tab: mark as read button */}
                  {mailTab === 'hidden' && (
                    <>
                      <button
                        className={styles.markAsUnreadBtn}
                        title={language === 'tr' ? 'Okundu olarak işaretle' : 'Mark as read'}
                        style={{ position: 'absolute', bottom: 12, right: 14, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        onClick={e => {
                          e.stopPropagation();
                          markMailAsRead(mail);
                          setHiddenMails(prev => {
                            toast.info(language === 'tr' ? 'Mesaj okundu ve gizlilerden çıkarıldı!' : 'Message marked as read and removed from hidden!', {
                              position: 'top-right',
                              autoClose: 2500,
                              hideProgressBar: false,
                              closeOnClick: true,
                              pauseOnHover: true,
                              draggable: true,
                              theme: 'colored',
                            });
                            return prev.filter(id => id !== mail.id);
                          });
                        }}
                      >
                        <FiCheckCircle style={{ color: '#22c55e', fontSize: 22 }} />
                      </button>
                      <button
                        className={styles.markAsUnreadBtn}
                        title={language === 'tr' ? 'Tekrar Unread\'e Taşı' : 'Return to Unread'}
                        style={{ position: 'absolute', bottom: 12, right: 48, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        onClick={e => {
                          e.stopPropagation();
                          setHiddenMails(prev => {
                            toast.info(language === 'tr' ? 'Mesaj okunmamışlara taşındı!' : 'Message returned to unread!', {
                              position: 'top-right',
                              autoClose: 2500,
                              hideProgressBar: false,
                              closeOnClick: true,
                              pauseOnHover: true,
                              draggable: true,
                              theme: 'colored',
                            });
                            return prev.filter(id => id !== mail.id);
                          });
                          markMailAsUnread(mail);
                        }}
                      >
                        <FiCornerUpLeft style={{ color: '#ef4444', fontSize: 22 }} />
                      </button>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {/* Login modal if not logged in */}
      {showLoginModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.35)',
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 16,
            minWidth: 380,
            maxWidth: 420,
            width: '96%',
            padding: '32px 28px 28px 28px',
            boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            position: 'relative',
            textAlign: 'center',
          }}>
            <button
              onClick={() => setShowLoginModal(false)}
              style={{
                position: 'absolute',
                top: 14,
                right: 18,
                background: 'transparent',
                border: 'none',
                fontSize: 26,
                cursor: 'pointer',
                color: '#888',
                padding: 0,
                zIndex: 2,
              }}
              title="Kapat"
            >
              <FiX />
            </button>
            <h2 style={{ margin: '18px 0 18px 0', fontSize: 22, fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>Mail Görebilmek İçin Giriş Yap</h2>
            <p style={{ color: '#444', marginBottom: 18, textAlign: 'center', fontSize: 15 }}>
              Microsoft hesabınızla giriş yaparak gelen mailleri görüntüleyebilirsiniz.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              <button
                className={styles.addButton}
                style={{ background: '#0078d4', width: 'auto', minWidth: 120, fontSize: 16, padding: '8px 22px', marginTop: 4 }}
                onClick={handleLogin}
              >
                <FiMail style={{ marginRight: 8, fontSize: 18, verticalAlign: 'middle' }} /> Giriş Yap
              </button>
            </div>
          </div>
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
            onClick={openFormWithAutoQuoteNo}
            style={{ marginRight: 8 }}
          >
            <FiPlus /> {t.addButton}
          </button>
        </div>
      </div>

      {/* Mail yenilendi bildirimi */}
      {mailRefreshed && (
        <div className={styles.mailRefreshedNotification}>
          {language === 'tr' ? 'Mailler yenilendi' : 'Mails refreshed'}
        </div>
      )}

      {selectedWorkOrder && (
        <>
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
            {/* Filtreleme butonları avatar hizasında, avatar yok */}
            <div style={{ display: 'flex', gap: 12, margin: '18px 0 0 0', alignItems: 'center' }}>
              <button
                style={{ background: selectedTable === 'yesil' ? '#22c55e' : '#e5e7eb', color: selectedTable === 'yesil' ? '#fff' : '#222', fontWeight: 600, fontSize: 15, padding: '7px 18px', borderRadius: 8, border: 'none', cursor: 'pointer' }}
                onClick={() => setSelectedTable('yesil')}
              >
                Yeşil Tablo
              </button>
              <button
                style={{ background: selectedTable === 'mavi' ? '#2563eb' : '#e5e7eb', color: selectedTable === 'mavi' ? '#fff' : '#222', fontWeight: 600, fontSize: 15, padding: '7px 18px', borderRadius: 8, border: 'none', cursor: 'pointer' }}
                onClick={() => setSelectedTable('mavi')}
              >
                Mavi Tablo
              </button>
            </div>
            <div className={styles.detailsInlineContent}>
              {/* <div className={styles.customerAvatar}> ... </div> avatar kaldırıldı */}
              <div className={styles.customerOverview}>
                {!isEditMode ? (
                  <div className={styles.customerOverviewDetails}>
                    <div className={styles.customerName}>
                      <h3>{selectedWorkOrder.customerProjectNo || selectedWorkOrder.quoteNo || '-'}</h3>
                      {selectedWorkOrder.status && (
                        <span className={`${styles.statusBadge} ${getStatusColor(selectedWorkOrder.status)}`}>
                          {getStatusText(selectedWorkOrder.status)}
                        </span>
                      )}
                    </div>
                    {/* Tüm alanları göster */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', marginTop: 18 }}>
                      {Object.keys(selectedWorkOrder).map(key => (
                        columns.includes(key) ? null : (
                          <div key={key} style={{ fontSize: 15, color: '#334155' }}>
                            <strong>{t[key] || key}:</strong> {key === 'drawingNo' && selectedWorkOrder[key] && typeof selectedWorkOrder[key] === 'string' && (selectedWorkOrder[key].startsWith('blob:') || selectedWorkOrder[key].startsWith('data:') || selectedWorkOrder[key].startsWith('/uploads/')) ? (
                              <img
                                src={selectedWorkOrder[key]}
                                alt="drawing"
                                style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, border: '1.5px solid #dbeafe', marginLeft: 8, verticalAlign: 'middle', cursor: 'pointer' }}
                                onClick={() => setImageModalUrl(selectedWorkOrder[key])}
                              />
                            ) : (
                              selectedWorkOrder[key] || '-'
                            )}
                          </div>
                        )
                      ))}
                      {columns.map(key => (
                        <div key={key} style={{ fontSize: 15, color: '#334155' }}>
                          <strong>{t[key] || key}:</strong> {key === 'drawingNo' && selectedWorkOrder[key] && typeof selectedWorkOrder[key] === 'string' && (selectedWorkOrder[key].startsWith('blob:') || selectedWorkOrder[key].startsWith('data:') || selectedWorkOrder[key].startsWith('/uploads/')) ? (
                            <img
                              src={selectedWorkOrder[key]}
                              alt="drawing"
                              style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, border: '1.5px solid #dbeafe', marginLeft: 8, verticalAlign: 'middle', cursor: 'pointer' }}
                              onClick={() => setImageModalUrl(selectedWorkOrder[key])}
                            />
                          ) : (
                            selectedWorkOrder[key] || '-'
                          )}
                        </div>
                      ))}
                    </div>
                    {/* Butonlar sol alt köşede yan yana */}
                    <div style={{ display: 'flex', gap: 12, marginTop: 24, alignItems: 'center' }}>
                      {!isEditMode && (
                        <>
                          <button
                            className={styles.addButton}
                            style={{ background: '#f59e42', color: '#fff', fontWeight: 600, fontSize: 15, padding: '8px 22px', borderRadius: 8 }}
                            onClick={handleEditClick}
                          >
                            {language === 'tr' ? 'Düzenle' : 'Edit'}
                          </button>
                          <button
                            className={styles.addButton}
                            style={{ background: '#ef4444', color: '#fff', fontWeight: 600, fontSize: 15, padding: '8px 22px', borderRadius: 8 }}
                            onClick={() => handleDeleteWorkOrder(selectedWorkOrder.ID)}
                          >
                            <FiTrash2 style={{ marginRight: 6, fontSize: 18, verticalAlign: 'middle' }} />
                            {language === 'tr' ? 'Sil' : 'Delete'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            {/* Edit/Delete buttons moved to bottom left */}
            {!isEditMode && (
              <div className={styles.detailsInlineBottomActions}>
                <button
                  className={styles.editButton}
                  style={{ marginRight: 8 }}
                  onClick={handleEditClick}
                >
                  <FiEdit style={{ marginRight: 6, fontSize: 18, verticalAlign: 'middle' }} />
                  {language === 'tr' ? 'Düzenle' : 'Edit'}
                </button>
                <button
                  className={styles.deleteButton}
                  style={{ marginRight: 8 }}
                  onClick={() => handleDeleteWorkOrder(selectedWorkOrder.ID)}
                >
                  <FiTrash2 style={{ marginRight: 6, fontSize: 18, verticalAlign: 'middle' }} />
                  {language === 'tr' ? 'Sil' : 'Delete'}
                </button>
              </div>
            )}
          </div>
          {/* Edit Modal */}
          {isEditMode && ReactDOM.createPortal(
            <div className={styles.modalOverlay}>
              <div className={styles.modalContent} style={{ minWidth: 420, maxWidth: 650, width: '98%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
                <button className={styles.closeButton} onClick={handleEditCancel} type="button" style={{ position: 'absolute', top: 18, right: 24, background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: '#64748b', zIndex: 2 }} title="Kapat">
                  <FiX />
                </button>
                <div style={{ padding: '28px 32px 18px 32px', borderBottom: '1.5px solid #dbeafe', background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)', borderTopLeftRadius: 18, borderTopRightRadius: 18 }}>
                  <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22, color: '#1e293b', letterSpacing: 0.5 }}>{language === 'tr' ? 'İş Emri Düzenle' : 'Edit Work Order'}</h2>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
                  <style>{`::-webkit-scrollbar{width:7px;}::-webkit-scrollbar-thumb{background:#3b82f6;border-radius:6px;}::-webkit-scrollbar-track{background:#e0e7ef;}`}</style>
                  <form onSubmit={handleEditSave} className={styles.editWorkOrderForm} style={{ width: '100%', marginTop: 8 }}>
                    {editFormStep === 1 && (
                      <>
                        {["quoteNo", "quoteDate", "deliveryDate", "documentNo", "projectNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "productName"].map(col => (
                          <div key={col} className={styles.formGroup} style={{ marginBottom: 10 }}>
                            <label style={{ fontWeight: 500 }}>{t[col]}</label>
                            <input
                              name={col}
                              value={editFormData[col] || ''}
                              onChange={handleEditFormChange}
                              placeholder={t[col]}
                              type={col.toLowerCase().includes('date') ? 'date' : 'text'}
                              style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15 }}
                              readOnly={col === 'quoteNo'}
                            />
                          </div>
                        ))}
                        <div className={styles.formButtonRow}>
                          <button type="button" className={styles.saveButton} onClick={handleEditCancel}>
                            {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                          </button>
                          <button type="button" className={styles.saveButton} onClick={() => setEditFormStep(2)}>
                            {language === 'tr' ? 'İlerle' : 'Next'}
                          </button>
                        </div>
                      </>
                    )}
                    {editFormStep === 2 && (
                      <>
                        {["partCode", "drawingNo", "libalCode", "quantity", "batchQty", "shortcut", "date", "euroRate", "dollarRate", "poundRate"].map(col => (
                          <div key={col} className={styles.formGroup} style={{ marginBottom: 10 }}>
                            <label style={{ fontWeight: 500 }}>{t[col]}</label>
                            {col === "drawingNo" ? (
                              <>
                                <input
                                  name="drawingNo"
                                  type="file"
                                  accept="image/png, image/jpeg, image/jpg"
                                  onChange={e => {
                                    const file = e.target.files[0];
                                    setEditFormData(prev => ({ ...prev, drawingNo: file }));
                                  }}
                                  style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15 }}
                                />
                                {/* Önce yeni seçilen dosya varsa onu göster, yoksa eski resmi göster */}
                                {editFormData.drawingNo && typeof editFormData.drawingNo === 'object' ? (
                                  <img
                                    src={URL.createObjectURL(editFormData.drawingNo)}
                                    alt="preview"
                                    style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, marginTop: 8, border: '1.5px solid #dbeafe' }}
                                  />
                                ) : (editFormData.drawingNo && typeof editFormData.drawingNo === 'string' && (editFormData.drawingNo.startsWith('blob:') || editFormData.drawingNo.startsWith('data:') || editFormData.drawingNo.startsWith('/uploads/')) && (
                                  <img
                                    src={editFormData.drawingNo}
                                    alt="preview"
                                    style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, marginTop: 8, border: '1.5px solid #dbeafe' }}
                                  />
                                ))}
                              </>
                            ) : (
                              <input
                                name={col}
                                value={editFormData[col] || ''}
                                onChange={handleEditFormChange}
                                placeholder={t[col]}
                                type={col.toLowerCase().includes('date') ? 'date' : (col.toLowerCase().includes('rate') || col === 'quantity' || col === 'batchQty' ? 'number' : 'text')}
                                style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15 }}
                              />
                            )}
                          </div>
                        ))}
                        <div className={styles.formGroup + ' ' + styles.statusGroup}>
                          <label>{t.status}</label>
                          <select name="status" value={editFormData.status || ''} onChange={handleEditFormChange} style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15 }}>
                            <option value="0">{t.statusNotApproved}</option>
                            <option value="1">{t.statusApproved}</option>
                            <option value="2">{t.statusCompleted}</option>
                          </select>
                        </div>
                        <div className={styles.formButtonRow}>
                          <button type="button" className={styles.saveButton} onClick={() => setEditFormStep(1)}>
                            {language === 'tr' ? 'Geri' : 'Back'}
                          </button>
                          <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                        </div>
                      </>
                    )}
                  </form>
                </div>
              </div>
            </div>,
            document.body
          )}
        </>
      )}

      <div className={styles.workOrderCard}>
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
                      onClick={() => setSelectedWorkOrderId(workOrder.ID)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className={styles.radioCell} onClick={() => setSelectedWorkOrderId(workOrder.ID)} style={{cursor:'pointer'}}>
                        <div className={styles.radioControl} onClick={e => { e.stopPropagation(); setSelectedWorkOrderId(workOrder.ID); }} style={{cursor:'pointer'}}>
                          <input 
                            type="radio"
                            checked={selectedWorkOrderId === workOrder.ID}
                            onClick={e => e.stopPropagation()}
                            onChange={() => setSelectedWorkOrderId(workOrder.ID)}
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
                            ) : key === 'drawingNo' && workOrder[key] && typeof workOrder[key] === 'string' && (workOrder[key].startsWith('blob:') || workOrder[key].startsWith('data:') || workOrder[key].startsWith('/uploads/')) ? (
                              <img
                                src={workOrder[key]}
                                alt="drawing"
                                style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, cursor: 'pointer', border: '1.5px solid #dbeafe' }}
                                onClick={e => { e.stopPropagation(); setImageModalUrl(workOrder[key]); }}
                              />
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
          </div>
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
      {showProcessForm && ReactDOM.createPortal(
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ minWidth: 420, maxWidth: 650, width: '98%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '90vh', minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px 18px 32px', borderBottom: '1.5px solid #dbeafe', background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)', borderTopLeftRadius: 18, borderTopRightRadius: 18, minHeight: 56 }}>
              <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22, color: '#1e293b', letterSpacing: 0.5, textAlign: 'left' }}>{processingMail ? 'Mail Detayı' : t.addButton}</h2>
              <button className={styles.closeButton} onClick={handleCloseForm} type="button" style={{ background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: '#64748b', zIndex: 2, marginLeft: 16 }} title="Kapat">
                <FiX />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
              <style>{`::-webkit-scrollbar{width:7px;}::-webkit-scrollbar-thumb{background:#3b82f6;border-radius:6px;}::-webkit-scrollbar-track{background:#e0e7ef;}`}</style>
              {processingMail ? (
                <>
                  <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 6 }}>{processingMail.subject}</div>
                  <div style={{ fontSize: 15, color: '#475569', marginBottom: 2 }}><strong>Kimden:</strong> {processingMail.sender}</div>
                  <div style={{ color: '#64748b', fontSize: 14, marginBottom: 8 }}><strong>Tarih:</strong> {processingMail.date}</div>
                  {processingMail.body && (
                    <div style={{
                      color: '#334155',
                      fontSize: 16,
                      marginTop: 8,
                      background: '#e0e7ef',
                      borderRadius: 10,
                      padding: 16,
                      fontStyle: 'italic',
                      maxHeight: '50vh',
                      overflowY: 'auto',
                      overflowX: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'pre-line',
                      scrollbarWidth: 'thin',
                      scrollbarColor: '#3b82f6 #e0e7ef'
                    }}>
                      {stripHtmlAndFooter(processingMail.body)}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 12, textAlign: 'center' }}>{t.addButton}</div>
              )}
              <form onSubmit={handleFormSubmit} className={styles.processMailForm} 
                style={{ 
                  marginTop: 28, 
                  background: 'linear-gradient(120deg,#f8fafc 60%,#e0e7ef 100%)', 
                  borderRadius: 18, 
                  padding: '32px 32px 28px 32px', 
                  width: '100%', 
                  boxShadow: '0 4px 32px rgba(30,41,59,0.10)',
                  border: '1.5px solid #e0e7ef',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                  alignItems: 'stretch',
                  minWidth: 0
                }}
              >
                {formStep === 1 && (
                  <>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '18px 24px', width:'100%'}}>
                      {["quoteNo", "quoteDate", "deliveryDate", "documentNo", "projectNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "productName"].map(col => (
                        <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                          <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t[col]}</label>
                          <input
                            name={col}
                            value={formData[col] || ''}
                            onChange={handleFormChange}
                            placeholder={t[col]}
                            type={col.toLowerCase().includes('date') ? 'date' : 'text'}
                            style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                            readOnly={col === 'quoteNo'}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => { setShowProcessForm(false); setProcessingMail(null); }}>
                        {language === 'tr' ? 'Geri' : 'Back'}
                      </button>
                      <button type="button" className={styles.saveButton} style={{ background:'#2563eb', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setFormStep(2)}>
                        {language === 'tr' ? 'İlerle' : 'Next'}
                      </button>
                    </div>
                  </>
                )}
                {formStep === 2 && (
                  <>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '18px 24px', width:'100%'}}>
                      {["partCode", "drawingNo", "libalCode", "quantity", "batchQty", "shortcut", "date", "euroRate", "dollarRate", "poundRate"].map(col => {
                        const isNumeric = ["quantity","batchQty","euroRate","dollarRate","poundRate"].includes(col);
                        return (
                          <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                            <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t[col]}</label>
                            {col === "drawingNo" ? (
                              <>
                                <input
                                  name="drawingNo"
                                  type="file"
                                  accept="image/png, image/jpeg, image/jpg"
                                  onChange={e => {
                                    const file = e.target.files[0];
                                    setFormData(prev => ({ ...prev, drawingNo: file }));
                                  }}
                                  style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                                />
                                {formData.drawingNo && typeof formData.drawingNo === 'object' && (
                                  <img
                                    src={URL.createObjectURL(formData.drawingNo)}
                                    alt="preview"
                                    style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, marginTop: 8, border: '1.5px solid #dbeafe' }}
                                  />
                                )}
                              </>
                            ) : (
                              <input
                                name={col}
                                value={formData[col] || ''}
                                onChange={handleFormChange}
                                placeholder={t[col]}
                                type={isNumeric ? 'number' : (col.toLowerCase().includes('date') ? 'date' : 'text')}
                                {...(isNumeric ? { min: 0, step: 'any', onInput: e => { e.target.value = e.target.value.replace(/[^\d.]/g, ''); } } : {})}
                                style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                              />
                            )}
                          </div>
                        );
                      })}
                      <div style={{display:'flex', flexDirection:'column', gap:6, gridColumn:'1 / -1'}}>
                        <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t.status}</label>
                        <select name="status" value={formData.status || ''} onChange={handleFormChange} style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}>
                          <option value="0">{t.statusNotApproved}</option>
                          <option value="1">{t.statusApproved}</option>
                          <option value="2">{t.statusCompleted}</option>
                        </select>
                      </div>
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setFormStep(1)}>
                        {language === 'tr' ? 'Geri' : 'Back'}
                      </button>
                      <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>,
        document.body
      )}
      <div style={{display:'flex', justifyContent:'center', marginTop:32, marginBottom:24}}>
        <button
          onClick={() => {
            localStorage.removeItem('workOrders');
            localStorage.removeItem('orderMails');
            localStorage.removeItem('allMails');
            localStorage.removeItem('hiddenMails');
            toast.success(language === 'tr' ? 'Tüm local kayıtlar silindi!' : 'All local records deleted!', {
              position: 'top-right',
              autoClose: 2000,
              theme: 'colored',
            });
            setTimeout(() => window.location.reload(), 1200);
          }}
          style={{background:'#ef4444', color:'#fff', fontWeight:700, fontSize:16, padding:'12px 32px', borderRadius:12, border:'none', boxShadow:'0 2px 12px rgba(239,68,68,0.08)', cursor:'pointer'}}
        >
          {language === 'tr' ? 'Tüm Local Kayıtları Temizle' : 'Clear All Local Records'}
        </button>
      </div>
      {/* Image Modal */}
      {imageModalUrl && ReactDOM.createPortal(
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.55)',
          zIndex: 3000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }} onClick={() => setImageModalUrl(null)}>
          <div style={{
            background: '#fff',
            borderRadius: 12,
            padding: 0,
            boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            maxWidth: '45vw',
            maxHeight: '45vh',
          }} onClick={e => e.stopPropagation()}>
            <button onClick={() => setImageModalUrl(null)} style={{ position: 'absolute', top: 4, right: 6, background: 'transparent', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b', zIndex: 2, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }} title="Kapat">
              <FiX />
            </button>
            <img src={imageModalUrl} alt="drawing" style={{ maxWidth: '40vw', maxHeight: '40vh', borderRadius: 8, boxShadow: '0 2px 16px rgba(30,41,59,0.12)', display: 'block' }} />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default WorkOrdersManagementPage;