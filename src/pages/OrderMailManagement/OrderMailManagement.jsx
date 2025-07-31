import React, { useState, useEffect, useRef } from 'react';
import styles from './OrderMailManagement.module.css';
import { FiSearch, FiPlus, FiFilter, FiDownload, FiRefreshCw, FiUser, FiCalendar, FiX, FiChevronLeft, FiMail, FiMoreHorizontal, FiTrash2, FiPlus as FiPlusIcon, FiCheckCircle, FiXCircle, FiCornerUpLeft, FiEdit } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { useMsal } from "@azure/msal-react";
import { InteractionType, InteractionRequiredAuthError } from "@azure/msal-browser";
import axios from "axios";
import ReactDOM from 'react-dom';
import { toast } from 'react-toastify';
import Modal from './Modal';

// Translations object
const translations = {
  en: {
    pageTitle: "Order Mail Management",
    pageDescription: "Manage and track your work orders",
    addButton: "Add New Work Order",
    selectedWorkOrder: "Selected Order",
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
    deadline: "Deadline",
    documentNo: "Document No",
    customerProjectNo: "Customer Project No",
    firstDeliveryDate: "First Delivery Date",
    revisedDelivery: "Revised Delivery",
    companyName: "Company Name",
    partCode: "Part Code",
    oldPartCode: "Old Part Code",
    drawingNo: "Drawing No",
    libalCode: "Libal Code",
    quantity: "Quantity",
    batchQty: "Batch Qty",
    date: "Date",
    euroRate: "Euro Rate",
    dollarRate: "Dollar Rate",
    poundRate: "Pound Rate",
    // Filter placeholders
    quoteNoFilter: "Quote No...",
    quoteDateFilter: "Quote Date...",
    deadlineFilter: "Deadline...",
    documentNoFilter: "Document No...",
    customerProjectNoFilter: "Customer Project No...",
    firstDeliveryDateFilter: "First Delivery Date...",
    revisedDeliveryFilter: "Revised Delivery...",
    companyNameFilter: "Company Name...",
    partCodeFilter: "Part Code...",
    drawingNoFilter: "Drawing No...",
    libalCodeFilter: "Libal Code...",
    quantityFilter: "Quantity...",
    batchQtyFilter: "Batch Qty...",
    dateFilter: "Date...",
    euroRateFilter: "Euro Rate...",
    dollarRateFilter: "Dollar Rate...",
    poundRateFilter: "Pound Rate...",
    // Column visibility
    showHideColumns: "Show/Hide Columns",
    clearColumnFilters: "Clear Column Filters",
    // Table title
    workOrdersTableTitle: "Orders Table",
    editWorkOrder: "Edit Order",
    // Table column headers
    drawings: "Drawings",
    operations: "Operations", 
    materials: "Materials",
  },
  tr: {
    pageTitle: "Sipariş Mail Yönetimi",
    pageDescription: "İş emirlerinizi yönetin ve takip edin",
    addButton: "Yeni İş Emri Ekle",
    selectedWorkOrder: "Seçili Sipariş",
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
    deadline: "Teslim Tarihi",
    documentNo: "Evrak No",
    customerProjectNo: "Müşteri Proje No",
    firstDeliveryDate: "İlk Teslim Tarihi",
    revisedDelivery: "Revize Teslim",
    companyName: "Firma Adı",
    partCode: "Parça Kodu",
    oldPartCode: "Eski Parça Kodu",
    drawingNo: "Resim No",
    libalCode: "Libal Kodu",
    quantity: "Adet",
    batchQty: "Parti Miktarı",
    date: "Tarih",
    euroRate: "Euro Kuru",
    dollarRate: "Dolar Kuru",
    poundRate: "Pound Kuru",
    // Filter placeholders
    quoteNoFilter: "Teklif No...",
    quoteDateFilter: "Teklif Geliş Tarihi...",
    deadlineFilter: "Teslim Tarihi...",
    documentNoFilter: "Evrak No...",
    customerProjectNoFilter: "Müşteri Proje No...",
    firstDeliveryDateFilter: "İlk Teslim Tarihi...",
    revisedDeliveryFilter: "Revize Teslim...",
    companyNameFilter: "Firma Adı...",
    partCodeFilter: "Parça Kodu...",
    drawingNoFilter: "Resim No...",
    libalCodeFilter: "Libal Kodu...",
    quantityFilter: "Adet...",
    batchQtyFilter: "Parti Miktarı...",
    dateFilter: "Tarih...",
    euroRateFilter: "Euro Kuru...",
    dollarRateFilter: "Dolar Kuru...",
    poundRateFilter: "Pound Kuru...",
    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    // Table title
    workOrdersTableTitle: "Siparişler Tablosu",
    editWorkOrder: "Sipariş Düzenle",
    // Table column headers
    drawings: "Çizimler",
    operations: "Operasyonlar",
    materials: "Malzemeler",
  }
};

// Tablo ve formda kullanılacak kolonlar
const columns = [
  "quoteNo", "quoteDate", "deadline", "documentNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName"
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
    { key: 'quantity', regex: /(?:Miktar|Adet|Quantity)\s*[:\-–]?\s*(\d+)/i },
    { key: 'deadline', regex: /(?:Son Tarih|Deadline)\s*[:\-\u2013]?\s*([\d\-\.\/]+)/i },
    { key: 'customerProjectNo', regex: /(?:Müşteri Proje No|Customer Project No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'partCode', regex: /(?:Parça Kodu|Part Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'drawingNo', regex: /(?:Resim No|Drawing No)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'libalCode', regex: /(?:Libal Kodu|Libal Code)\s*[:\-–]?\s*([\w\-\/]+)/i },
    { key: 'batchQty', regex: /(?:Parti Miktarı|Batch Qty)\s*[:\-–]?\s*(\d+)/i },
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

// Yardımcı fonksiyon: HTML'den cid: ile başlayan img'leri temizle
function removeCidImages(html) {
  return html.replace(/<img[^>]+src=["']cid:[^"']+["'][^>]*>/gi, '');
}

// Yardımcı fonksiyon: DD.MM.YYYY -> YYYY-MM-DD
function fixDateString(val) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(val)) {
    const [d, m, y] = val.split('.');
    return `${y}-${m}-${d}`;
  }
  return val;
}

// Yardımcı fonksiyon: input type='date' için değeri yyyy-MM-dd formatına zorla
function formatDateInputValue(val) {
  if (!val) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(val)) {
    const [d, m, y] = val.split('.');
    return `${y}-${m}-${d}`;
  }
  // Diğer stringler için Date parse etmeye çalış
  const dt = new Date(val);
  if (!isNaN(dt)) return dt.toISOString().slice(0, 10);
  return '';
}

// WorkOrdersManagementPage fonksiyonunun başına ekle:
const toSnake = (obj, selectedMaterialTypeId) => {
  const map = {
    quoteNo: 'quote_no',
    quoteDate: 'quote_date',
    deadline: 'deadline',
    documentNo: 'document_no',
    customerProjectNo: 'customer_project_no',
    firstDeliveryDate: 'first_delivery_date',
    revisedDelivery: 'revised_delivery',
    companyName: 'company_name',
    partCode: 'part_code',
    drawingNo: 'drawing_no',
    libalCode: 'libal_code',
    quantity: 'quantity',
    batchQty: 'batch_qty',
    date: 'date',
    euroRate: 'euro_rate',
    dollarRate: 'dollar_rate',
    poundRate: 'pound_rate',
    materialTypeId: 'MaterialTypeId',
  };
  const dateFields = [
    'quoteDate', 'deadline', 'firstDeliveryDate', 'revisedDelivery'
  ];
  const out = {};
  Object.keys(map).forEach(k => {
    let v = obj[k];
    if (dateFields.includes(k)) {
      if (!v || v === '' || v === undefined) {
        v = null;
      } else if (typeof v === 'string') {
        v = fixDateString(v);
        if (v.length > 10) v = v.slice(0, 10);
      } else if (v instanceof Date) {
        v = v.toISOString().slice(0, 10);
      }
    }
    out[map[k]] = v || null;
  });
  out['MaterialTypeId'] = selectedMaterialTypeId || null;
  return out;
};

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
    Deadline: false,
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    OrderNumber: 120,
    ProductCode: 120,
    CustomerProductCode: 180,
    CustomerRevision: 150,
    OrderDate: 120,
    Deadline: 120,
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

  // SQL'den gelen veriyi camelCase'e çeviren yardımcı fonksiyon
  const toCamel = (obj) => {
    const map = {
      quote_no: 'quoteNo',
      quote_date: 'quoteDate',
      deadline: 'deadline',
      document_no: 'documentNo',
      customer_project_no: 'customerProjectNo',
      first_delivery_date: 'firstDeliveryDate',
      revised_delivery: 'revisedDelivery',
      company_name: 'companyName',
      part_code: 'partCode',
      drawing_no: 'drawingNo',
      libal_code: 'libalCode',
      quantity: 'quantity',
      batch_qty: 'batchQty',
      shortcut: 'shortcut',
      date: 'date',
      euro_rate: 'euroRate',
      dollar_rate: 'dollarRate',
      pound_rate: 'poundRate',
      id: 'ID',
      // --- EKSTRA MALZEME ALANLARI ---
      OrigMat: 'orjMalz',
      Process: 'islem',
      Alternative: 'alternatif',
      Suggestion: 'oneri',
      Section: 'kesit',
      DrawType: 'cekmeTipi',
      WallThick: 'etKal',
      Weight: 'agirlik',
      PieceQty: 'parcaAdet',
      TotalQty: 'toplamMiktar',
      PriceEuro: 'fiyatEuro',
      PriceTRY: 'fiyatTL',
      PurchasePrice: 'alisFiyat',
      QuoteLink: 'teklifLink',
      Volume: 'hacim',
      ProcWeight: 'islenmisAgirlik',
      ChipWeight: 'talasAgirlik',
      GrossAmount: 'hamTutar',
      NetAmount: 'netTutar',
      MaterialTypeId: 'MaterialTypeId',
    };
    const out = {};
    Object.keys(obj).forEach(k => {
      out[map[k] || k] = obj[k];
    });
    return out;
  };

  // SQL'den iş emirlerini çeken fonksiyonu dışarı al
  const fetchWorkOrders = async () => {
    try {
      const res = await axios.get('/api/order-mail-management/list');
      // camelCase'e çevir
      setWorkOrders((res.data || []).map(toCamel));
    } catch (err) {
      toast.error(language === 'tr' ? 'İş emirleri yüklenemedi!' : 'Failed to load work orders!', {
        position: 'top-right',
        autoClose: 3000,
        theme: 'colored',
      });
    }
  };

  // 1. Sayfa ilk açıldığında SQL'den iş emirlerini çek
  useEffect(() => {
    fetchWorkOrders();
  }, [language]);

  // Form state
  const [formData, setFormData] = useState({
    ID: '',
    quoteNo: '',
    quoteDate: '',
    deadline: '',
    documentNo: '',
    customerProjectNo: '',
    firstDeliveryDate: '',
    revisedDelivery: '',
    companyName: '',
    partCode: '',
    euroRate: '',
    dollarRate: '',
    poundRate: '',
  });

  // Form adımı için state
  const [formStep, setFormStep] = useState(1);

  // Düzenlenebilir alanlar state'i (her form açıldığında sıfırlanacak)
  useEffect(() => {
    if (showProcessForm) {
      setEditableFields({});
    }
  }, [showProcessForm]);

  // Bildirim için state
  const [mailRefreshed, setMailRefreshed] = useState(false);
  const [mailsFetched, setMailsFetched] = useState(false);
  const [mailTab, setMailTab] = useState('unread'); // 'unread' or 'read' or 'hidden'

  // İşle modalı açıldığında formu mailden doldur
  useEffect(() => {
    if (processingMail) {
      const subject = processingMail.subject || '';
      // Parse body for fields
      const parsed = parseMailBody(processingMail.body);
      const today = new Date().toISOString().slice(0, 10);
      let companyName = parsed.companyName || processingMail.sender || '';
      if (companyName.includes('@')) {
        companyName = companyName.split('@')[1] || '';
      }
      companyName = companyName.replace(/^@/, '');
      setFormData({
        ID: '',
        quoteNo: getNextQuoteNo(),
        quoteDate: processingMail.date ? processingMail.date.slice(0, 10) : today,
        deadline: parsed.deadline || (processingMail.date ? processingMail.date.slice(0, 10) : today),
        documentNo: '',
        customerProjectNo: subject || '',
        firstDeliveryDate: today,
        revisedDelivery: '',
        companyName,
        partCode: '',
        euroRate: '',
        dollarRate: '',
        poundRate: '',
      });
      setDrawings([{ file: null, quantity: 1 }]);
    }
  }, [processingMail]);

  // Form input değişikliği
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Formu kaydet
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // 2. Form verisini backend'e gönder
      const payload = toSnake({
        ...formData,
        revisedDelivery: null,
        euroRate: null,
        dollarRate: null,
        poundRate: null,
      }, selectedMaterialTypeId);
      // Backend'e gönder
      await axios.post('/api/order-mail-management/add', payload);
      await fetchWorkOrders();
      if (processingMail && !processingMail.isRead) {
        await markMailAsRead(processingMail);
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
      toast.error(language === 'tr' ? 'Kayıt başarısız oldu!' : 'Save failed!', {
        position: 'top-right',
        autoClose: 2500,
        theme: 'colored',
      });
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
  const [editFormData, setEditFormData] = useState({
    // ... diğer alanlar ...
    items: [
      {
        partCode: '',
        libalCode: '',
        quantity: '',
        batchQty: '',
        date: '',
        drawings: [],
      },
    ],
  });
  const [editFormStep, setEditFormStep] = useState(1);
  
  // Form validation state'leri
  const [editFormErrors, setEditFormErrors] = useState({});
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  // Form validation fonksiyonu
  const validateEditForm = () => {
    const errors = {};
    
    // Step 1 için gerekli alanlar
    if (editFormStep === 1) {
      const requiredFields = [
        'quoteDate', 'deadline', 'documentNo', 'customerProjectNo', 
        'firstDeliveryDate', 'companyName', 'euroRate', 'dollarRate', 'poundRate'
      ];
      
      requiredFields.forEach(field => {
        if (!editFormData[field] || editFormData[field].toString().trim() === '') {
          errors[field] = language === 'tr' ? 'Bu alan zorunludur' : 'This field is required';
        }
      });
      
      // Tarih alanları için özel kontrol
      const dateFields = ['quoteDate', 'deadline', 'firstDeliveryDate'];
      dateFields.forEach(field => {
        if (!editFormData[field] || editFormData[field].toString().trim() === '') {
          errors[field] = language === 'tr' ? 'Tarih seçiniz' : 'Please select a date';
        }
      });
      
      // Sayısal alanlar için kontrol
      const numericFields = ['euroRate', 'dollarRate', 'poundRate'];
      numericFields.forEach(field => {
        if (!editFormData[field] || isNaN(parseFloat(editFormData[field]))) {
          errors[field] = language === 'tr' ? 'Geçerli bir sayı giriniz' : 'Please enter a valid number';
        }
      });
    }
    
    // Step 2 için gerekli alanlar (items)
    if (editFormStep === 2) {
      if (!editFormData.items || editFormData.items.length === 0) {
        errors.items = language === 'tr' ? 'En az bir ürün eklemelisiniz' : 'You must add at least one item';
      } else {
        editFormData.items.forEach((item, index) => {
          if (!item.partCode || item.partCode.trim() === '') {
            errors[`item_${index}_partCode`] = language === 'tr' ? 'Parça kodu zorunludur' : 'Part code is required';
          }
          // Eski parça kodu zorunlu değil - atlanıyor
          if (!item.libalCode || item.libalCode.trim() === '') {
            errors[`item_${index}_libalCode`] = language === 'tr' ? 'Libal kodu zorunludur' : 'Libal code is required';
          }
          if (!item.quantity || isNaN(parseInt(item.quantity))) {
            errors[`item_${index}_quantity`] = language === 'tr' ? 'Miktar zorunludur' : 'Quantity is required';
          }
          if (!item.batchQty || isNaN(parseInt(item.batchQty))) {
            errors[`item_${index}_batchQty`] = language === 'tr' ? 'Parti miktarı zorunludur' : 'Batch quantity is required';
          }
          if (!item.date || item.date.trim() === '') {
            errors[`item_${index}_date`] = language === 'tr' ? 'Tarih zorunludur' : 'Date is required';
          }
          // Çizimler kontrolü
          if (!item.drawings || item.drawings.length === 0) {
            errors[`item_${index}_drawings`] = language === 'tr' ? 'En az bir çizim eklemelisiniz' : 'You must add at least one drawing';
          }
          // Operasyonlar kontrolü
          if (!item.operations || item.operations.length === 0) {
            errors[`item_${index}_operations`] = language === 'tr' ? 'En az bir operasyon eklemelisiniz' : 'You must add at least one operation';
          }
        });
      }
    }
    
    return errors;
  };

  // TCMB'den döviz kurlarını çeken fonksiyon (backend proxy üzerinden)
  async function fetchTCMBRates() {
    try {
      const response = await fetch('/api/tcmb/rates');
      if (!response.ok) throw new Error('Failed to fetch');
      return await response.json();
    } catch (e) {
      return { EUR: "", USD: "", GBP: "" };
    }
  }

  // Euro Rate state'i (Extra Material Info için)
  const [currentEuroRate, setCurrentEuroRate] = useState('');

  // Yardımcı fonksiyon: Eski tek satırdan items dizisine dönüştür
  const convertToItemsArray = (data) => {
    if (Array.isArray(data?.items)) return data;
    return {
      ...data,
      items: [
        {
          partCode: data?.partCode || '',
          libalCode: data?.libalCode || '',
          quantity: data?.quantity || '',
          batchQty: data?.batchQty || '',
          date: data?.date || '',
          drawings: data?.drawings || [],
        }
      ]
    };
  };

  // Edit mode başlat
  const handleEditClick = async () => {
    if (selectedWorkOrder) {
      const formatDate = (val) => {
        if (!val) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
        if (val instanceof Date) return val.toISOString().slice(0, 10);
        if (typeof val === 'string' && val.length >= 10) return val.slice(0, 10);
        return val;
      };
      // Döviz kurlarını çek
      const rates = await fetchTCMBRates();
      setCurrentEuroRate(rates.EUR);
      // 1. OrderMailItems'ı çek
      let items = [];
      try {
        const itemsRes = await axios.get(`/api/order-mail-management/items/${selectedWorkOrder.ID}`);
        items = itemsRes.data || [];
        // Her item için çizimleri ve operasyonları çek
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          // Drawings
          const drawingsRes = await axios.get(`/api/order-mail-management/item-drawings/${item.id}`);
          items[i].drawings = drawingsRes.data || [];
          // Operations
          const operationsRes = await axios.get(`/api/order-mail-management/item-operations/${item.id}`);
          items[i].operations = (operationsRes.data || []).map(mapOperationFromBackend);
        }
      } catch (err) {
        items = [];
      }
      setEditFormData({
        ...selectedWorkOrder,
        quoteDate: formatDate(selectedWorkOrder.quoteDate),
        deadline: formatDate(selectedWorkOrder.deadline),
        firstDeliveryDate: formatDate(selectedWorkOrder.firstDeliveryDate),
        date: formatDate(selectedWorkOrder.date),
        revisedDelivery: formatDate(selectedWorkOrder.revisedDelivery),
        euroRate: rates.EUR,
        dollarRate: rates.USD,
        poundRate: rates.GBP,
        items: items.length > 0 ? items.map(item => ({
          id: item.id,
          partCode: item.part_code,
          oldPartCode: item.old_part_code || '',
          libalCode: item.libal_code,
          quantity: item.yearly_quantity,
          batchQty: item.batch_qty,
          date: formatDate(item.date),
          drawings: item.drawings || [],
          operations: item.operations || [],
        })) : [
          { partCode: '', oldPartCode: '', libalCode: '', quantity: '', batchQty: '', date: '', drawings: [], operations: [] }
        ]
      });
    } else {
      setEditFormData({
        items: [
          { partCode: '', oldPartCode: '', libalCode: '', quantity: '', batchQty: '', date: '', drawings: [], operations: [] }
        ]
      });
      setCurrentEuroRate('');
    }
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
    
    // Validasyon hatasını temizle
    if (editFormErrors[name]) {
      setEditFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };
  // Edit kaydet
  const handleEditSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // 1. Ana OrderMail güncelle
      const oldExtraFields = selectedWorkOrder || {};
      const draftSnake = extraFieldsDraftToSnake(extraFieldsDraft);
      const mergedExtraFields = {};
      Object.keys(draftSnake).forEach(key => {
        // Eğer yeni değer boşsa, eski değeri kullan
        mergedExtraFields[key] = draftSnake[key] !== "" ? draftSnake[key] : oldExtraFields[key];
      });
      const mainPayload = {
        ...toSnake({ ...editFormData }, selectedGridMaterialTypeId),
        ...mergedExtraFields
      };
      await axios.put(`/api/order-mail-management/update/${editFormData.ID}`, mainPayload);
      // 2. Her item için uygun endpointi çağır
      for (const item of editFormData.items) {
        let itemId = item.id;
        if (itemId) {
          await axios.put(`/api/order-mail-management/items/${itemId}`, {
            part_code: item.partCode,
            old_part_code: item.oldPartCode,
            libal_code: item.libalCode,
            yearly_quantity: item.quantity,
            batch_qty: item.batchQty,
            date: item.date,
          });
        } else {
          const res = await axios.post(`/api/order-mail-management/items`, {
            order_mail_id: editFormData.ID,
            part_code: item.partCode,
            old_part_code: item.oldPartCode,
            libal_code: item.libalCode,
            yearly_quantity: item.quantity,
            batch_qty: item.batchQty,
            date: item.date,
          });
          itemId = res.data.id;
        }
        // 3. Çizimler için
        if (Array.isArray(item.drawings)) {
          for (const d of item.drawings) {
            if (!d.id && d.drawing_path) {
              await axios.post(`/api/order-mail-management/item-drawings`, {
                order_mail_item_id: itemId,
                drawing_path: d.drawing_path,
                drawing_no: d.drawing_no,
                quantity: d.quantity || 1,
              });
            }
          }
        }
        // 4. Operasyonlar için
        if (Array.isArray(item.operations)) {
          const ops = item.operations || [];
          // Silinecekler
          for (const op of ops) {
            if (op._deleted && op.id) {
              await axios.delete(`/api/order-mail-management/item-operations/${op.id}`);
            }
          }
          // Eklenecekler
          for (const op of ops) {
            if (!op.id && !op._deleted) {
              await axios.post('/api/order-mail-management/item-operations', {
                order_mail_item_id: itemId,
                operation_name: op.operationName,
                adet_var: op.adetVar,
                kayipli_surec: op.kayipliSurec,
                isleme_suresi: op.islemeSuresi,
                verim: op.verim,
                ayar_suresi: op.ayarSuresi,
                birim_fiyat: op.birimFiyat,
                tutar: op.tutar
              });
            }
          }
          // Güncellenecekler
          for (const op of ops) {
            if (op.id && !op._deleted && op._dirty) {
              await axios.put(`/api/order-mail-management/item-operations/${op.id}`, {
                operation_name: op.operationName,
                adet_var: op.adetVar,
                kayipli_surec: op.kayipliSurec,
                isleme_suresi: op.islemeSuresi,
                verim: op.verim,
                ayar_suresi: op.ayarSuresi,
                birim_fiyat: op.birimFiyat,
                tutar: op.tutar
              });
            }
          }
        }
      }
      setDeletedDrawingIds([]);
      toast.success(language === 'tr' ? 'İş emri, satırlar ve operasyonlar güncellendi' : 'Work order, items and operations updated', {
        position: 'top-right',
        autoClose: 2000,
        theme: 'colored',
      });
      await fetchWorkOrders();
      setWorkOrders(prev => prev.map(w => w.ID === editFormData.ID ? { ...w, ...editFormData, extraFields: { ...w.extraFields, ...extraFieldsDraft } } : w));
      if (selectedWorkOrder && selectedWorkOrder.ID === editFormData.ID) {
        selectedWorkOrder.extraFields = { ...selectedWorkOrder.extraFields, ...extraFieldsDraft };
      }
      // Kaydetme işlemi başarılı olduğunda formu kapat
      setIsEditMode(false);
      setEditFormData(null);
      setEditFormStep(1);
    } catch (err) {
      toast.error(language === 'tr' ? 'Güncelleme sırasında hata oluştu!' : 'Error while updating!', {
        position: 'top-right',
        autoClose: 3000,
        theme: 'colored',
      });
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
    setEditFormErrors({});
    setShowValidationErrors(false);
  };

  // Add this handler inside the WorkOrdersManagementPage component
  const handleDeleteWorkOrder = (id) => {
    setPendingDeleteId(id);
    setDeleteModalOpen(true);
  };
  const confirmDeleteWorkOrder = async () => {
    if (!pendingDeleteId) return;
    try {
      await axios.delete(`/api/order-mail-management/delete/${pendingDeleteId}`);
    toast.success(language === 'tr' ? 'İş emri silindi!' : 'Work order deleted!', {
      position: 'top-right',
      autoClose: 2000,
      theme: 'colored',
    });
      setSelectedWorkOrderId(null);
    setDeleteModalOpen(false);
    setPendingDeleteId(null);
      await fetchWorkOrders();
    } catch (err) {
      toast.error(language === 'tr' ? 'Silme sırasında hata oluştu!' : 'Error while deleting!', {
        position: 'top-right',
        autoClose: 3000,
        theme: 'colored',
      });
      console.error(err);
    }
  };
  const cancelDeleteWorkOrder = () => {
    setDeleteModalOpen(false);
    setPendingDeleteId(null);
  };

  // State for image modal
  const [imageModalUrl, setImageModalUrl] = useState(null);

  // quoteNo için otomatik artan değer bulucu
  const getNextQuoteNo = () => {
    // Sadece sayısal ve pozitif quoteNo'ları bul
    const nums = workOrders
      .map(w => {
        // Hem sayı hem string olarak kontrol et
        if (typeof w.quoteNo === 'number') return w.quoteNo;
        if (typeof w.quoteNo === 'string' && /^\d+$/.test(w.quoteNo.trim())) return Number(w.quoteNo.trim());
        return NaN;
      })
      .filter(n => !isNaN(n) && n > 0);
    return nums.length > 0 ? Math.max(...nums) + 1 : 1;
  };

  // Form açılırken quoteNo otomatik setlensin
  const openFormWithAutoQuoteNo = () => {
    setManualAddMode(true);
    setProcessingMail(null);
    setShowProcessForm(true);
    setFormStep(1);
    const today = new Date().toISOString().slice(0, 10);
    setFormData({
      ID: '',
      quoteNo: getNextQuoteNo(),
      quoteDate: today,
      deadline: today,
      documentNo: '',
      customerProjectNo: '',
      firstDeliveryDate: today,
      revisedDelivery: today,
      companyName: '',
      euroRate: '',
      dollarRate: '',
      poundRate: '',
    });
  };

  // Add state for delete confirmation modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  // Add state for overlay image preview
  const [overlayImageUrl, setOverlayImageUrl] = useState(null);

  // 1. Add at the top (after imports):
  const extraFieldColumns = [
    { key: 'orjMalz', label: { tr: 'Orj. Malz.', en: 'Orig. Mat.' }, type: 'text' },
    { key: 'islem', label: { tr: 'İlave Şartlar / Isıl İşlem', en: 'Additional Conditions / Heat Treatment' }, type: 'text' },
    { key: 'alternatif', label: { tr: 'Alternatif Malzeme', en: 'Alternative Material' }, type: 'text' },
    { key: 'oneri', label: { tr: 'Önerilen Malzemedeki Ek Şartlar', en: 'Additional Conditions in Recommended Material' }, type: 'text' },
    { key: 'cekmeTipi', label: { tr: 'Çekme Tipi', en: 'Draw Type' }, type: 'text' },
    { key: 'agirlik', label: { tr: 'Özgül Ağırlık', en: 'Specific Weight' }, type: 'number' },
    { key: 'parcaAdet', label: { tr: 'Parça Adet', en: 'Piece Qty' }, type: 'number' },
    { key: 'toplamMiktar', label: { tr: 'Top. Miktar', en: 'Total Qty' }, type: 'number' },
    { key: 'fiyatTL', label: { tr: 'Fiyat ₺', en: 'Price ₺' }, type: 'number' },
    { key: 'fiyatEuro', label: { tr: 'Fiyat €', en: 'Price €' }, type: 'number' },
    { key: 'alisFiyat', label: { tr: 'Alış Fiyatı', en: 'Purchase Price' }, type: 'number' },
    { key: 'teklifLink', label: { tr: 'Teklif Link', en: 'Quote Link' }, type: 'text' },
    { key: 'hacim', label: { tr: 'Hacim', en: 'Volume' }, type: 'number' },
    { key: 'islenmisAgirlik', label: { tr: 'İşl. Ağırlık', en: 'Proc. Weight' }, type: 'number' },
    { key: 'talasAgirlik', label: { tr: 'Talaş Ağırlık', en: 'Chip Weight' }, type: 'number' },
    { key: 'hamTutar', label: { tr: 'Ham Tutar', en: 'Gross Amount' }, type: 'number' },
    { key: 'netTutar', label: { tr: 'Net Tutar', en: 'Net Amount' }, type: 'number' },
  ];

  // 2. Add state for extra fields edit mode:
  const [extraFieldsEditMode, setExtraFieldsEditMode] = useState(false);
  const [extraFieldsDraft, setExtraFieldsDraft] = useState({});

  // --- Başlangıç: Yuvarlak, Kare, Lama, Boru exclusive gösterim ---
  const sectionKeys = ['yuvarlak', 'kare', 'lama', 'boru'];
  // Hangi inputa değer girildiğini bul
  const filledSectionKey = sectionKeys.find(key => extraFieldsDraft[key] && String(extraFieldsDraft[key]).trim() !== '' && !isNaN(Number(extraFieldsDraft[key])) && Number(extraFieldsDraft[key]) !== 0);
  // --- Bitiş: Yuvarlak, Kare, Lama, Boru exclusive gösterim ---

  // 3. When a work order is selected, ensure extraFields exists:
  useEffect(() => {
    if (selectedWorkOrder) {
      // Eğer extraFields yoksa, OrderMails'den gelen alanları otomatik doldur
      const allKeys = [
        'orjMalz','islem','alternatif','oneri','kesit','cekmeTipi','agirlik','parcaAdet','toplamMiktar','fiyatEuro','fiyatTL','alisFiyat','teklifLink','hacim','islenmisAgirlik','talasAgirlik','hamTutar','netTutar'
      ];
      const initialDraft = {};
      allKeys.forEach(key => {
        initialDraft[key] = (selectedWorkOrder.extraFields && selectedWorkOrder.extraFields[key] !== undefined)
          ? selectedWorkOrder.extraFields[key]
          : (selectedWorkOrder[key] ?? '');
      });
      setExtraFieldsDraft(initialDraft);
      setExtraFieldsEditMode(false);
    }
  }, [selectedWorkOrder]);

  // Add state for page navigation
  const [extraFieldsPage, setExtraFieldsPage] = useState(1);
  // Kartları 3 sayfaya böl
  const page1Fields = extraFieldColumns.slice(0, 4); // İlk 4 input
  const page2Fields = extraFieldColumns.slice(4, 8); // 4-8 arası (property özellikleri)
  const page3Fields = extraFieldColumns.slice(8); // 8'den sonrası

  // Ek malzeme alanlarını SQL'e kaydet (sadece ek malzeme alanları)
  const handleExtraFieldsSave = async () => {
    if (!selectedWorkOrder) return;
    const id = selectedWorkOrder.ID;
    // Backend'in beklediği isimlerle eşleştir
    const extraMap = {
      orjMalz: 'OrigMat',
      islem: 'Process',
      alternatif: 'Alternative',
      oneri: 'Suggestion',
      kesit: 'Section',
      cekmeTipi: 'DrawType',
      yuvarlak: 'Round',
      kare: 'Square',
      lama: 'FlatBar',
      boru: 'Pipe',
      etKal: 'WallThick',
      agirlik: 'Weight',
      parcaAdet: 'PieceQty',
      toplamMiktar: 'TotalQty',
      fiyatEuro: 'PriceEuro',
      fiyatTL: 'PriceTRY',
      alisFiyat: 'PurchasePrice',
      teklifLink: 'QuoteLink',
      hacim: 'Volume',
      islenmisAgirlik: 'ProcWeight',
      talasAgirlik: 'ChipWeight',
      hamTutar: 'GrossAmount',
      netTutar: 'NetAmount',
    };
    // Mailden gelen alanlar için eşleme
    const mailMap = {
      quoteNo: 'quote_no',
      quoteDate: 'quote_date',
      deadline: 'deadline',
      documentNo: 'document_no',
      customerProjectNo: 'customer_project_no',
      firstDeliveryDate: 'first_delivery_date',
      revisedDelivery: 'revised_delivery',
      companyName: 'company_name',
      partCode: 'part_code',
      drawingNo: 'drawing_no',
      libalCode: 'libal_code',
      quantity: 'quantity',
      batchQty: 'batch_qty',
      shortcut: 'shortcut',
      date: 'date',
      euroRate: 'euro_rate',
      dollarRate: 'dollar_rate',
      poundRate: 'pound_rate',
    };
    const payload = { ID: id };
    // Mail alanlarını ekle
    Object.keys(mailMap).forEach(k => {
      let v = selectedWorkOrder[k];
      if (v === '' || v === undefined) v = null;
      payload[mailMap[k]] = v;
    });
    // Ek malzeme alanlarını ekle
    Object.keys(extraMap).forEach(k => {
      let v = extraFieldsDraft[k];
      if (v === '' || v === undefined) v = null;
      payload[extraMap[k]] = v;
    });
    // MaterialTypeId'yi ekle
    payload.MaterialTypeId = selectedGridMaterialTypeId || (selectedWorkOrder && selectedWorkOrder.MaterialTypeId);
    // --- RESİMLERİ KORU ---
    payload.drawings = selectedWorkOrder.drawings || [];
    try {
      await axios.put(`/api/order-mail-management/update/${id}`, payload);
      // --- DİNAMİK PROPERTY DEĞERLERİNİ KAYDET ---
if (selectedGridMaterialTypeId && Array.isArray(dynamicProperties)) {
  for (const prop of dynamicProperties) {
    if (prop.value !== undefined && prop.value !== null && prop.value !== '') {
      await axios.post('/api/material-property-values', {
        quoteId: id, // quoteId olarak gönder!
        materialTypeId: selectedGridMaterialTypeId,
        propertyId: prop.id || prop.Id,
        value: prop.value
      });
    }
  }
}
      toast.success(language === 'tr' ? 'Ek malzeme bilgileri kaydedildi!' : 'Extra material info saved!', {
        position: 'top-right',
        autoClose: 2000,
        theme: 'colored',
      });
      setWorkOrders(prev => prev.map(w => w.ID === id ? { ...w, extraFields: { ...extraFieldsDraft } } : w));
      setExtraFieldsEditMode(false);
      await fetchWorkOrders();
    } catch (err) {
      toast.error(language === 'tr' ? 'Ek malzeme bilgileri kaydedilemedi!' : 'Failed to save extra material info!', {
        position: 'top-right',
        autoClose: 3000,
        theme: 'colored',
      });
      console.error(err);
    }
  };

  // --- MaterialTypes state ---
  const [materialTypes, setMaterialTypes] = useState([]);
  const [selectedMaterialTypeId, setSelectedMaterialTypeId] = useState('');

  // MaterialTypes'ı backend'den çek
  useEffect(() => {
    const fetchMaterialTypes = async () => {
      try {
        const res = await axios.get('/api/material-types');
        setMaterialTypes(res.data || []);
      } catch (err) {
        // Hata yönetimi
      }
    };
    fetchMaterialTypes();
  }, []);

  // Ekstra malzeme gridinin hemen başına MaterialType seçimi ekle
  // --- MaterialType seçimi ve yeni ekleme ---
  const [showAddMaterialType, setShowAddMaterialType] = useState(false);
  const [newMaterialTypeName, setNewMaterialTypeName] = useState('');

  // Seçili tipin inputunu göstermek için
  const [selectedGridMaterialTypeId, setSelectedGridMaterialTypeId] = useState('');

  const handleAddMaterialType = async () => {
    if (!newMaterialTypeName.trim()) return;
    try {
      await axios.post('/api/material-types', { name: newMaterialTypeName });
      const res = await axios.get('/api/material-types');
      setMaterialTypes(res.data || []);
      // Yeni eklenen tipi otomatik seç
      const added = res.data.find(mt => mt.Name.toLowerCase() === newMaterialTypeName.trim().toLowerCase());
      if (added) setSelectedGridMaterialTypeId(added.Id);
      setShowAddMaterialType(false);
      setNewMaterialTypeName('');
    } catch (err) {
      // Hata yönetimi
    }
  };

  // Seçili iş emri değiştiğinde MaterialTypeId'yi select'e yansıt
  useEffect(() => {
    if (selectedWorkOrder && selectedWorkOrder.MaterialTypeId !== undefined && selectedWorkOrder.MaterialTypeId !== null) {
      setSelectedGridMaterialTypeId(String(selectedWorkOrder.MaterialTypeId));
    } else {
      setSelectedGridMaterialTypeId('');
    }
  }, [selectedWorkOrder]);

  // Ekstra malzeme gridinin hemen başına dinamik property alanı için state ve fonksiyonlar
  const [dynamicProperties, setDynamicProperties] = useState([]); // [{name: 'Çap', value: ''}, ...]
  const [newPropertyName, setNewPropertyName] = useState('');

  // Malzeme tipi değiştiğinde property'leri backend'den çek
  useEffect(() => {
    if (selectedGridMaterialTypeId) {
      axios.get(`/api/material-properties/${selectedGridMaterialTypeId}`)
        .then(res => setDynamicProperties(res.data || []));
    } else {
      setDynamicProperties([]);
    }
  }, [selectedGridMaterialTypeId]);

  // Grid'de gösterilecek kartları sıralamak için:
  let baseFields;
  if (extraFieldsPage === 1) {
    baseFields = page1Fields;
  } else if (extraFieldsPage === 2) {
    baseFields = page2Fields;
  } else {
    baseFields = page3Fields;
  }
  
  let allExtraFields;
  if (extraFieldsPage === 1) {
    // Sayfa 1: Sadece ilk 4 input
    allExtraFields = [...baseFields];
  } else if (extraFieldsPage === 2) {
    // Sayfa 2: Property özellikleri + dinamik kartlar
    const kesitIdx = baseFields.findIndex(f => f.key === 'kesit');
    allExtraFields = [
      ...baseFields.slice(0, kesitIdx + 1),
      // Dinamik property kartları Section'dan (kesit) hemen sonra
      ...dynamicProperties.map((prop, idx) => ({
        key: `dynamic_${idx}`,
        label: { tr: prop.measureName, en: prop.measureName },
        type: 'text',
        isDynamic: true,
        value: prop.value,
        idx,
      })),
      ...baseFields.slice(kesitIdx + 1),
      // Add property kartı her zaman en sonda
      { key: 'add_dynamic', isAddDynamic: true }
    ];
  } else {
    // Sayfa 3: Kalan kartlar
    allExtraFields = [...baseFields];
  }

  // Düzenle butonuna tıklandığında:
  const handleExtraFieldsEdit = () => {
    const allKeys = extraFieldColumns.map(f => f.key);
    // Eğer draft'ta zaten değer varsa onları koru, yoksa selectedWorkOrder'dan doldur
    setExtraFieldsDraft(prev => {
      const initialDraft = { ...prev };
      allKeys.forEach(key => {
        if (initialDraft[key] === undefined || initialDraft[key] === null) {
          initialDraft[key] = (selectedWorkOrder?.extraFields && selectedWorkOrder.extraFields[key] !== undefined)
            ? selectedWorkOrder.extraFields[key]
            : (selectedWorkOrder?.[key] ?? '');
        }
      });
      return initialDraft;
    });
    setExtraFieldsEditMode(true);
  };

  useEffect(() => {
    if (selectedWorkOrder && selectedGridMaterialTypeId) {
      axios.get(`/api/material-property-values?quoteId=${selectedWorkOrder.ID}&materialTypeId=${selectedGridMaterialTypeId}`)
        .then(res => {      
          setDynamicProperties(props =>
            props.map(p => {
              const found = res.data.find(v => String(v.propertyId) === String(p.id || p.Id));
              return found ? { ...p, value: found.value } : p;
            })
          );        
        });
    }
  }, [selectedWorkOrder, selectedGridMaterialTypeId]);

  // Yardımcı fonksiyon: Tam URL döndür
  const getDrawingUrl = (drawingNo) => {
    if (!drawingNo) return '';
    if (drawingNo.startsWith('/uploads/')) {
      return `http://localhost:5000${drawingNo}`;
    }
    return drawingNo;
  };

  // Yardımcı fonksiyon: Sadece resim dosyalarını göster
  const isImageFile = (filename) => {
    if (!filename || typeof filename !== 'string') return false;
    return /\.(png|jpe?g|gif|bmp|webp)$/i.test(filename);
  };

  // Form state'e ekle:
  const [drawings, setDrawings] = useState([{ file: null, quantity: 1 }]);

  // Formda resim ve adet ekleme/çıkarma fonksiyonları:
  const handleDrawingChange = (index, field, value) => {
    setDrawings(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d));
  };
  const handleAddDrawing = () => {
    setDrawings(prev => [...prev, { file: null, quantity: 1 }]);
  };
  const handleRemoveDrawing = (index) => {
    setDrawings(prev => prev.filter((_, i) => i !== index));
  };

  // 1. State ekle:
  const [openDrawingsModalId, setOpenDrawingsModalId] = useState(null);
  const [currentDrawingIndex, setCurrentDrawingIndex] = useState(0);

  // Modal açılırken index'i sıfırla:
  const handleOpenDrawingsModal = (id) => {
    setOpenDrawingsModalId(id);
    setCurrentDrawingIndex(0);
  };

  // 1. State ekle:
  const [deletedDrawingIds, setDeletedDrawingIds] = useState([]);

  // Ekstra malzeme modalı için state ekle
  const [showExtraFieldsModal, setShowExtraFieldsModal] = useState(false);

  // Ekstra malzeme alanlarını snake_case'e çeviren yardımcı fonksiyon
  function extraFieldsDraftToSnake(draft) {
    const map = {
      orjMalz: 'OrigMat',
      islem: 'Process',
      alternatif: 'Alternative',
      oneri: 'Suggestion',
      kesit: 'Section',
      cekmeTipi: 'DrawType',
      yeniMadde: 'NewMaterial',
      agirlik: 'Weight',
      parcaAdet: 'PieceQty',
      toplamMiktar: 'TotalQty',
      fiyatEuro: 'PriceEuro',
      fiyatTL: 'PriceTRY',
      alisFiyat: 'PurchasePrice',
      teklifLink: 'QuoteLink',
      hacim: 'Volume',
      islenmisAgirlik: 'ProcWeight',
      talasAgirlik: 'ChipWeight',
      hamTutar: 'GrossAmount',
      netTutar: 'NetAmount',
    };
    const out = {};
    Object.keys(draft || {}).forEach(k => {
      if (map[k]) out[map[k]] = draft[k];
    });
    return out;
  }

  const [editableFields, setEditableFields] = useState({});

  // 1. Grid input style değişkeni ekle (bileşenin başına, return'dan önce):
  const inputStyle = {
    borderRadius: 6,
    border: '1px solid #dbeafe',
    padding: '8px 10px',
    fontSize: 14,
    background: '#f1f5f9',
    color: '#1e293b',
    outline: 'none',
    transition: 'border 0.2s',
    boxShadow: '0 1px 2px rgba(30,41,59,0.04)',
    width: '100%',
    minWidth: 0
  };

  // Hata durumunda input style'ı
  const getInputStyle = (hasError) => ({
    ...inputStyle,
    border: hasError ? '2px solid #ef4444' : '1px solid #dbeafe',
    background: hasError ? '#fef2f2' : '#f1f5f9',
    boxShadow: hasError ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 2px rgba(30,41,59,0.04)'
  });

  // 3. handleItemChange, handleAddItem, handleRemoveItem fonksiyonlarını ekle:
  const handleItemChange = (idx, field, value) => {
    setEditFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === idx ? { ...item, [field]: value } : item)
    }));
    
    // Validasyon hatasını temizle
    const errorKey = `item_${idx}_${field}`;
    if (editFormErrors[errorKey]) {
      setEditFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };
  const handleAddItem = async () => {
    try {
      // Optionally, you can set a loading state here
      const res = await axios.post('/api/order-mail-management/items', {
        order_mail_id: editFormData.ID, // make sure this is set
        part_code: '',
        old_part_code: '',
        libal_code: '',
        yearly_quantity: '',
        batch_qty: '',
        date: ''
      });
      setEditFormData(prev => ({
        ...prev,
        items: [
          ...prev.items,
          {
            id: res.data.id,
            partCode: '',
            oldPartCode: '',
            libalCode: '',
            quantity: '',
            batchQty: '',
            date: '',
            drawings: [],
            operations: []
          }
        ]
      }));
    } catch (err) {
      toast.error('Satır eklenemedi!');
    }
  };
  const handleRemoveItem = async (idx) => {
    const item = editFormData.items[idx];
    // Eğer item'ın id'si varsa backend'den de sil
    if (item.id) {
      try {
        await axios.delete(`/api/order-mail-management/items/${item.id}`);
        toast.success('Satır veritabanından silindi!', { position: 'top-right', autoClose: 1500, theme: 'colored' });
      } catch (err) {
        toast.error('Satır silinirken hata oluştu!', { position: 'top-right', autoClose: 2000, theme: 'colored' });
        return;
      }
    }
    // Frontend'den kaldır
    setEditFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }));
  };

  // State ekle:
  const [openDrawingsModalItemIndex, setOpenDrawingsModalItemIndex] = useState(null);

  // 1. Add state for operations modal
  const [openOperationsModalItemIndex, setOpenOperationsModalItemIndex] = useState(null);

  // Define the columns for operations as per user request
  const operationColumns = [
    { key: 'operationName', label: 'OPERASYON TANIMI 1' },
    { key: 'adetVar', label: 'OP1 ADET/VAR' },
    { key: 'kayipliSurec', label: '1 NCI OP. KAYIPLI ISLEME SURECI' },
    { key: 'islemeSuresi', label: '1 NCI OP. ISLEM SURESI' },
    { key: 'verim', label: '1 NCI OP. VERIM %' },
    { key: 'ayarSuresi', label: '1 NCI OP. AYAR SURESI SAAT' },
    { key: 'birimFiyat', label: '1 NCI OP. BIRIM FIYAT' },
    { key: 'tutar', label: '1 NCI OP. TUTAR' },
  ];
  const emptyOperation = {
    operationName: '',
    adetVar: '',
    kayipliSurec: '',
    islemeSuresi: '',
    verim: '',
    ayarSuresi: '',
    birimFiyat: '',
    tutar: '',
  };

  // --- Operations Modal Backend Integration ---
  const [operationsLoading, setOperationsLoading] = useState(false);
  const [operationsError, setOperationsError] = useState(null);

  // Mapping function for backend -> frontend operation fields
  const mapOperationFromBackend = (op) => ({
    id: op.id,
    operationName: op.operation_name,
    adetVar: op.adet_var,
    kayipliSurec: op.kayipli_surec,
    islemeSuresi: op.isleme_suresi,
    verim: op.verim,
    ayarSuresi: op.ayar_suresi,
    birimFiyat: op.birim_fiyat,
    tutar: op.tutar,
  });

  // Fetch operations when modal opens
  useEffect(() => {
    if (openOperationsModalItemIndex !== null && editFormData.items[openOperationsModalItemIndex]?.id) {
      setOperationsLoading(true);
      setOperationsError(null);
      axios.get(`/api/order-mail-management/item-operations/${editFormData.items[openOperationsModalItemIndex].id}`)
        .then(res => {
          setEditFormData(prev => {
            const newItems = [...prev.items];
            newItems[openOperationsModalItemIndex].operations = (res.data || []).map(mapOperationFromBackend);
            return { ...prev, items: newItems };
          });
        })
        .catch(err => {
          setOperationsError('Operasyonlar yüklenemedi');
          toast.error('Operasyonlar yüklenemedi');
        })
        .finally(() => setOperationsLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openOperationsModalItemIndex]);

  // Add operation
  const handleAddOperation = () => {
    setEditFormData(prev => {
      const newItems = [...prev.items];
      newItems[openOperationsModalItemIndex].operations = [
        ...(newItems[openOperationsModalItemIndex].operations || []),
        { ...emptyOperation } // id yok!
      ];
      return { ...prev, items: newItems };
    });
  };

  // Update operation
  const handleUpdateOperation = async (opId, field, value) => {
    try {
      await axios.put(`/api/order-mail-management/item-operations/${opId}`, {
        [field]: value
      });
    } catch (err) {
      toast.error('Operasyon güncellenemedi');
    }
  };

  // Delete operation
  const handleDeleteOperation = async (opId) => {
    try {
      await axios.delete(`/api/order-mail-management/item-operations/${opId}`);
      setEditFormData(prev => {
        const newItems = [...prev.items];
        newItems[openOperationsModalItemIndex].operations = newItems[openOperationsModalItemIndex].operations.filter(op => op.id !== opId);
        return { ...prev, items: newItems };
      });
    } catch (err) {
      toast.error('Operasyon silinemedi');
    }
  };

  // 2. Sil butonu: id'si olanlarda _deleted:true işaretle, id'sizlerde state'ten çıkar
  const handleMarkDeleteOperation = (op, i) => {
    if (op.id) {
      setEditFormData(prev => {
        const newItems = [...prev.items];
        const newOps = [...newItems[openOperationsModalItemIndex].operations];
        newOps[i] = { ...newOps[i], _deleted: true };
        newItems[openOperationsModalItemIndex].operations = newOps;
        return { ...prev, items: newItems };
      });
    } else {
      setEditFormData(prev => {
        const newItems = [...prev.items];
        newItems[openOperationsModalItemIndex].operations = newItems[openOperationsModalItemIndex].operations.filter((_, idx) => idx !== i);
        return { ...prev, items: newItems };
      });
    }
  };

  // 4. Modal kapatılırken toplu kaydetme
  const handleCloseOperationsModal = async () => {
    setOpenOperationsModalItemIndex(null);
  };

  // Çizimler modal'ını kapatırken hata mesajını temizle
  const handleCloseDrawingsModal = () => {
    const currentIndex = openDrawingsModalItemIndex;
    setOpenDrawingsModalItemIndex(null);
    // Çizimler hatası varsa temizle
    if (currentIndex !== null && editFormErrors[`item_${currentIndex}_drawings`]) {
      setEditFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`item_${currentIndex}_drawings`];
        return newErrors;
      });
    }
  };

  // Operasyonlar modal'ını kapatırken hata mesajını temizle
  const handleCloseOperationsModalWithErrorClear = () => {
    const currentIndex = openOperationsModalItemIndex;
    setOpenOperationsModalItemIndex(null);
    // Operasyonlar hatası varsa temizle
    if (currentIndex !== null && editFormErrors[`item_${currentIndex}_operations`]) {
      setEditFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`item_${currentIndex}_operations`];
        return newErrors;
      });
    }
  };

  // Çizimler ve operasyonlar değiştiğinde hata mesajlarını temizle
  useEffect(() => {
    if (editFormData && editFormData.items) {
      editFormData.items.forEach((item, index) => {
        // Çizimler eklendiğinde hata mesajını temizle
        if (item.drawings && item.drawings.length > 0 && editFormErrors[`item_${index}_drawings`]) {
          setEditFormErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[`item_${index}_drawings`];
            return newErrors;
          });
        }
        // Operasyonlar eklendiğinde hata mesajını temizle
        if (item.operations && item.operations.length > 0 && editFormErrors[`item_${index}_operations`]) {
          setEditFormErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[`item_${index}_operations`];
            return newErrors;
          });
        }
      });
    }
  }, [editFormData?.items]);

  const handleSaveOperations = async () => {
    // Artık sadece modalı kapat, SQL kaydetme işlemi yapma
    // Operasyonlar ana form kaydetme işleminde kaydedilecek
      setOpenOperationsModalItemIndex(null);
  };

  // 5. input değişikliğinde _dirty işaretle
  const handleOperationInputChange = (i, col, value) => {
    setEditFormData(prev => {
      const newItems = [...prev.items];
      const newOps = [...newItems[openOperationsModalItemIndex].operations];
      newOps[i] = { ...newOps[i], [col]: value, _dirty: true };
      newItems[openOperationsModalItemIndex].operations = newOps;
      return { ...prev, items: newItems };
    });
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.unprocessedMailsSection}>
        <div className={styles.mailSectionHeader}>
          <h2 style={{margin: 0, fontSize: '1.1rem'}}>{language === 'tr' ? 'Mailler' : 'Mails'}</h2>
          <button
            className={styles.fetchMailButton}
            onClick={handleMailClick}
            style={{marginLeft: 16}}
          >
            <FiMail style={{ marginRight: 4 }} />
            {mailsFetched ? (language === 'tr' ? 'Mail Yenile' : 'Refresh Mail') : (language === 'tr' ? 'Mail Çek' : 'Fetch Mail')}
          </button>
        </div>
        {accounts && accounts.length > 0 && (
          <>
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
                          onClick={async e => {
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
                            // Outlook'ta da okundu olarak işaretle
                            await markMailAsRead(mail);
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
          </>
        )}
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

      {/* 1. Seçili iş emri detay kutusu */}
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
                <h2>{t.selectedWorkOrder}: {selectedWorkOrder.quoteNo || '-'}</h2>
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
                {!isEditMode ? (
                  <div className={styles.customerOverviewDetails}>
                    <div className={styles.customerName}>
                      <h3>{selectedWorkOrder.customerProjectNo || selectedWorkOrder.quoteNo || '-'}</h3>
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
                        <span>{t.deadline}: {selectedWorkOrder.deadline || '-'}</span>
                      </div>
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
      )}

      {/* 2. Ek malzeme bilgileri grid'i artık modal olarak gösterilecek */}
      {showExtraFieldsModal && (
        <Modal open={showExtraFieldsModal} onClose={()=>setShowExtraFieldsModal(false)} title={language === 'tr' ? 'Ek Malzeme Bilgileri' : 'Extra Material Info'} width={900} zIndex={6000}>
          <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '12px 24px 0 24px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
            <div 
              style={{ 
                marginTop: 6, 
                background: 'linear-gradient(120deg,#f8fafc 60%,#e0e7ef 100%)', 
                borderRadius: 16, 
                padding: '24px 24px 20px 24px', 
                width: '100%', 
                boxShadow: '0 4px 24px rgba(30,41,59,0.08)',
                border: '1.5px solid #e0e7ef',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                alignItems: 'stretch',
                minWidth: 0
              }}
            >
              {/* Responsive grid for current page */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 20,
                  minWidth: 320,
                  maxWidth: '100%',
                }}
              >
              {/* Sayfa 1: İlk 4 input */}
              {extraFieldsPage === 1 && (
                <>
                  {/* Dört alanı tek bir card/kutu içinde, en üste ve geniş şekilde göster */}
                  <div style={{
                    background: '#f6faff',
                    borderRadius: 16,
                    padding: '24px 24px',
                    marginBottom: 18,
                    boxShadow: '0 2px 10px rgba(30,41,59,0.06)',
                    border: '2px solid #dbeafe',
                    width: '100%',
                    maxWidth: '100%',
                    gridColumn: '1 / -1',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 20,
                  }}>
                    {/* Orj. Malz. */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 14 }}>{extraFieldColumns[0].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.orjMalz || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Orijinal malzeme türünü giriniz' : 'Enter original material type'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, orjMalz: e.target.value }))}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 14, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 12 }}>{language === 'tr' ? 'Siparişte istenen orijinal malzeme türünü giriniz.' : 'Enter the original material type requested in the order.'}</span>
                    </div>
                    {/* İlave Şartlar / Isıl İşlem */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 14 }}>{extraFieldColumns[1].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.islem || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem' : 'Special conditions or heat treatment'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, islem: e.target.value }))}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 14, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 12 }}>{language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem gereksinimlerini belirtiniz.' : 'Specify special conditions or heat treatment requirements for the material.'}</span>
                    </div>
                    {/* Alternatif Malzeme */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 14 }}>{extraFieldColumns[2].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.alternatif || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Varsa önerilen alternatif malzeme' : 'Recommended alternative material (if any)'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, alternatif: e.target.value }))}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 14, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 12 }}>{language === 'tr' ? 'Varsa önerilen alternatif malzeme türünü giriniz.' : 'Enter the recommended alternative material type, if any.'}</span>
                    </div>
                    {/* Önerilen Malzemedeki Ek Şartlar */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 14 }}>{extraFieldColumns[3].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.oneri || ''}
                        disabled={!extraFieldsEditMode || !(extraFieldsDraft.alternatif && extraFieldsDraft.alternatif.trim())}
                        placeholder={language === 'tr' ? 'Alternatif malzeme için ek şartlar' : 'Additional conditions for alternative material'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, oneri: e.target.value }))}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 14, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 12 }}>{language === 'tr' ? 'Alternatif malzeme için ek şartları belirtiniz.' : 'Specify additional conditions for the alternative material.'}</span>
                    </div>
                  </div>
                </>
              )}
              
              {/* Sayfa 2: Property özellikleri ve Kesit Tipi */}
              {extraFieldsPage === 2 && (
                <>
                  {/* Kesit Tipi */}
                  <div style={{ marginBottom: 24, gridColumn: '1 / -1' }}>
                    <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                      {language === 'tr' ? 'Kesit Tipi' : 'Section Type'}
                    </label>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        value={selectedGridMaterialTypeId}
                        onChange={e => setSelectedGridMaterialTypeId(e.target.value)}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                      >
                        <option value="">{language === 'tr' ? 'Seçiniz' : 'Select'}</option>
                        {materialTypes.map(mt => (
                          <option key={mt.Id} value={mt.Id}>{mt.Name}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => setShowAddMaterialType(v => !v)} disabled={!extraFieldsEditMode} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 16, cursor: extraFieldsEditMode ? 'pointer' : 'not-allowed' }}>
                        +
                      </button>
                      {showAddMaterialType && (
                        <>
                          <input
                            type="text"
                            value={newMaterialTypeName}
                            onChange={e => setNewMaterialTypeName(e.target.value)}
                            placeholder={language === 'tr' ? 'Yeni madde cinsi...' : 'New material type...'}
                            style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', minWidth: 180, flex: 1, marginTop: 8 }}
                          />
                          <button type="button" onClick={handleAddMaterialType} style={{ background: '#22c55e', color: '#fff', minWidth: 80, padding: '8px 18px', fontWeight: 700, fontSize: 15, marginLeft: 4, marginTop: 8 }}>
                            {language === 'tr' ? 'Ekle' : 'Add'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
              {/* --- Bitiş: MaterialType seçimi ve yeni ekleme --- */}
              {allExtraFields.map(col => {
                if (col.isDynamic) {
                  // Dinamik property kartı
                  return (
                    <div
                      key={col.key}
                      style={{
                        background: '#fff',
                        borderRadius: 16,
                        boxShadow: extraFieldsEditMode ? '0 4px 24px rgba(37,99,235,0.13)' : '0 2px 10px rgba(30,41,59,0.07)',
                        padding: '22px 18px 18px 18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        border: extraFieldsEditMode ? '2px solid #2563eb' : '2px solid #e0e7ef',
                        transition: 'border 0.2s, box-shadow 0.2s, transform 0.2s',
                        transform: extraFieldsEditMode ? 'scale(1.03)' : 'scale(1)',
                        minWidth: 0,
                      }}
                    >
                      <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                        {col.label[language]}
                      </label>
                      <input
                        type={col.type === 'number' ? 'number' : 'text'}
                        value={dynamicProperties[col.idx]?.value || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={col.label[language]}
                        onChange={e => {
                          if (!extraFieldsEditMode) return;
                          setExtraFieldsDraft(prev => ({ ...prev, [col.key]: e.target.value }));
                          setDynamicProperties(props => props.map((p, i) => i === col.idx ? { ...p, value: e.target.value } : p));
                        }}
                        style={{
                          borderRadius: 10,
                          border: extraFieldsEditMode ? '2px solid #2563eb' : '1.5px solid #d1d5db',
                          padding: '14px 16px',
                          fontSize: 16,
                          background: extraFieldsEditMode ? '#e0e7ef' : '#f3f4f6',
                          color: '#1e293b',
                          outline: 'none',
                          fontWeight: 600,
                        }}
                      />
                    </div>
                  );
                }
                if (col.isAddDynamic) {
                  // Son eklenen dinamik property'sinin adı (varsa)
                  const lastDynamicName = dynamicProperties.length > 0 ? dynamicProperties[dynamicProperties.length - 1].name || dynamicProperties[dynamicProperties.length - 1].measureName : '';
                  return (
                    <div
                      key={col.key}
                      style={{
                        background: '#f1f5f9',
                        borderRadius: 16,
                        boxShadow: '0 2px 10px rgba(30,41,59,0.07)',
                        padding: '22px 18px 18px 18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        border: '2px dashed #2563eb',
                        minWidth: 0,
                        alignItems: 'stretch',
                      }}
                    >
                      <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                        {language === 'tr' ? 'Özellik adı' : 'Property name'}
                      </label>
                      <input
                        type="text"
                        value={newPropertyName}
                        onChange={e => setNewPropertyName(e.target.value)}
                        placeholder={language === 'tr' ? 'Özellik adı...' : 'Property name...'}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#fff', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                        onKeyDown={async e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                              await axios.post('/api/material-properties', {
                                materialTypeId: selectedGridMaterialTypeId,
                                measureName: newPropertyName.trim()
                              });
                              const res = await axios.get(`/api/material-properties/${selectedGridMaterialTypeId}`);
                              setDynamicProperties(res.data || []);
                              setNewPropertyName('');
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                            await axios.post('/api/material-properties', {
                              materialTypeId: selectedGridMaterialTypeId,
                              measureName: newPropertyName.trim()
                            });
                            const res = await axios.get(`/api/material-properties/${selectedGridMaterialTypeId}`);
                            setDynamicProperties(res.data || []);
                            setNewPropertyName('');
                          }
                        }}
                        style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 6 }}
                      >
                        {language === 'tr' ? 'Ekle' : 'Add'}
                      </button>
                    </div>
                  );
                }
                // Sabit kartlar: Orj. Malz., İlave Şartlar / Isıl İşlem, Alternatif Malzeme, Önerilen Malzemedeki Ek Şartlar kartlarını render etme
                if (["orjMalz","islem","alternatif","oneri"].includes(col.key)) {
                  return null;
                }
                // Diğer sabit kartlar (ör: kesit, çekme tipi, vs.)
                  // --- MaterialType özel kontrolü ---
                const selectedMaterialType = materialTypes.find(mt => String(mt.Id) === String(selectedGridMaterialTypeId));
                const specialTypes = ['yuvarlak', 'kare', 'lama', 'boru'];
                if (
                  selectedMaterialType &&
                  specialTypes.some(type => selectedMaterialType.Name?.toLowerCase() === type)
                ) {
                  const selectedTypeKey = specialTypes.find(type => selectedMaterialType.Name?.toLowerCase() === type);
                  if (specialTypes.includes(col.key) && col.key !== selectedTypeKey) return null;
                  if (col.key === 'yeniMadde') return null;
                } else if (
                  selectedMaterialType &&
                  !specialTypes.some(type => selectedMaterialType.Name?.toLowerCase() === type)
                ) {
                  if (specialTypes.includes(col.key)) return null;
                } else {
                  if (col.key === 'yeniMadde') return null;
                }
                // --- Son: MaterialType özel kontrolü ---

                  // Sabit kart render
                return (
                  <div
                    key={col.key}
                    style={{
                      background: '#fff',
                      borderRadius: 16,
                      boxShadow: extraFieldsEditMode ? '0 4px 24px rgba(37,99,235,0.13)' : '0 2px 10px rgba(30,41,59,0.07)',
                      padding: '22px 18px 18px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      border: extraFieldsEditMode ? '2px solid #2563eb' : '2px solid #e0e7ef',
                      transition: 'border 0.2s, box-shadow 0.2s, transform 0.2s',
                      transform: extraFieldsEditMode ? 'scale(1.03)' : 'scale(1)',
                      minWidth: 0,
                      position: 'relative',
                      cursor: extraFieldsEditMode ? 'move' : 'default',
                    }}
                    draggable={extraFieldsEditMode}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', col.key);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedKey = e.dataTransfer.getData('text/plain');
                      if (draggedKey !== col.key) {
                        // Kartları yeniden sırala
                        const currentIndex = allExtraFields.findIndex(field => field.key === col.key);
                        const draggedIndex = allExtraFields.findIndex(field => field.key === draggedKey);
                        
                        if (currentIndex !== -1 && draggedIndex !== -1) {
                          const newFields = [...allExtraFields];
                          const [draggedItem] = newFields.splice(draggedIndex, 1);
                          newFields.splice(currentIndex, 0, draggedItem);
                          
                          // allExtraFields'i güncelle (bu sadece görsel sıralama için)
                          // Gerçek veri sıralaması için backend'e kaydetme gerekebilir
                        }
                      }
                    }}
                  >
                    <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                      {col.label[language]}
                    </label>
                    <input
                      type={col.type === 'number' ? 'number' : 'text'}
                      value={extraFieldsDraft[col.key] || ''}
                      disabled={!extraFieldsEditMode}
                      placeholder={col.label[language]}
                      onChange={e => {
                        if (!extraFieldsEditMode) return;
                        if (col.key === 'fiyatTL') {
                          // Price ₺ değiştiğinde Price € otomatik hesapla
                          const priceTL = parseFloat(e.target.value.replace(',', '.'));
                          const euroRate = parseFloat(currentEuroRate || '');
                          let fiyatEuro = '';
                          if (!isNaN(priceTL) && !isNaN(euroRate) && euroRate > 0) {
                            fiyatEuro = (priceTL / euroRate).toFixed(2);
                          }
                          setExtraFieldsDraft(prev => ({ ...prev, fiyatTL: e.target.value, fiyatEuro }));
                        } else {
                          setExtraFieldsDraft(prev => ({ ...prev, [col.key]: e.target.value }));
                        }
                      }}
                      style={{
                        borderRadius: 10,
                        border: extraFieldsEditMode ? '2px solid #2563eb' : '1.5px solid #d1d5db',
                        padding: '14px 16px',
                        fontSize: 16,
                        background: extraFieldsEditMode ? '#e0e7ef' : '#f3f4f6',
                        color: '#1e293b',
                        outline: 'none',
                        fontWeight: 600,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            {/* Stepper navigation */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 32 }}>
              <button
                onClick={() => setExtraFieldsPage(1)}
                disabled={extraFieldsPage === 1}
                style={{
                  background: extraFieldsPage === 1 ? '#dbeafe' : '#2563eb',
                  color: extraFieldsPage === 1 ? '#64748b' : '#fff',
                  fontWeight: 700,
                  fontSize: 16,
                  padding: '10px 32px',
                  borderRadius: 10,
                  border: 'none',
                  cursor: extraFieldsPage === 1 ? 'default' : 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                {language === 'tr' ? 'Sayfa 1' : 'Page 1'}
              </button>
              <button
                onClick={() => setExtraFieldsPage(2)}
                disabled={extraFieldsPage === 2}
                style={{
                  background: extraFieldsPage === 2 ? '#dbeafe' : '#2563eb',
                  color: extraFieldsPage === 2 ? '#64748b' : '#fff',
                  fontWeight: 700,
                  fontSize: 16,
                  padding: '10px 32px',
                  borderRadius: 10,
                  border: 'none',
                  cursor: extraFieldsPage === 2 ? 'default' : 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                {language === 'tr' ? 'Sayfa 2' : 'Page 2'}
              </button>
              <button
                onClick={() => setExtraFieldsPage(3)}
                disabled={extraFieldsPage === 3}
                style={{
                  background: extraFieldsPage === 3 ? '#dbeafe' : '#2563eb',
                  color: extraFieldsPage === 3 ? '#64748b' : '#fff',
                  fontWeight: 700,
                  fontSize: 16,
                  padding: '10px 32px',
                  borderRadius: 10,
                  border: 'none',
                  cursor: extraFieldsPage === 3 ? 'default' : 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                {language === 'tr' ? 'Sayfa 3' : 'Page 3'}
              </button>
            </div>
            {/* Button group (edit/save/cancel) remains at the bottom as before */}
            <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end', marginTop: 32, padding: '0 38px', }}>
              {!extraFieldsEditMode ? (
                <button
                  className={styles.saveButton}
                  style={{ background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)', color: '#fff', fontWeight: 800, fontSize: 18, padding: '13px 48px', borderRadius: 12, boxShadow: '0 2px 12px rgba(37,99,235,0.10)', border: 'none', letterSpacing: 0.3, display: 'flex', alignItems: 'center', gap: 10, }}
                  onClick={handleExtraFieldsEdit}
                >
                  <FiEdit style={{ fontSize: 20 }} /> {language === 'tr' ? 'Düzenle' : 'Edit'}
                </button>
              ) : (
                <>
                  <button
                    className={styles.saveButton}
                    style={{ background: 'linear-gradient(90deg, #64748b 0%, #94a3b8 100%)', color: '#fff', fontWeight: 700, fontSize: 17, padding: '13px 36px', borderRadius: 12, border: 'none', display: 'flex', alignItems: 'center', gap: 8, }}
                    onClick={() => {
                      setExtraFieldsDraft(selectedWorkOrder.extraFields || {});
                      setExtraFieldsEditMode(false);
                    }}
                  >
                    <FiXCircle style={{ fontSize: 19 }} /> {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                  </button>
                  <button
                    className={styles.saveButton}
                    style={{ background: 'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)', color: '#fff', fontWeight: 800, fontSize: 18, padding: '13px 48px', borderRadius: 12, boxShadow: '0 2px 12px rgba(34,197,94,0.10)', border: 'none', display: 'flex', alignItems: 'center', gap: 10, }}
                    onClick={handleExtraFieldsSave}
                  >
                    <FiCheckCircle style={{ fontSize: 20 }} /> {language === 'tr' ? 'Kaydet' : 'Save'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
        </Modal>
      )}

      {/* 3. Ana tablo */}
      <>
        {/* Table Title */}
        <h2 style={{
          fontSize: 24,
          fontWeight: 800,
          color: '#2563eb',
          margin: '0 0 2px 0',
          letterSpacing: 0.5,
          textAlign: 'left',
        }}>{t.workOrdersTableTitle}</h2>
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
                  <col style={{ width: '40px' }} />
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
                      <th>
                        {visibleFilters.drawings && (
                          <input
                            type="checkbox"
                            checked={visibleFilters.drawings}
                            onChange={() => toggleFilterVisibility('drawings')}
                            className={styles.hiddenCheckbox}
                          />
                        )}
                      </th>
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
                              {key === 'drawingNo' && workOrder[key] && typeof workOrder[key] === 'string' && isImageFile(workOrder[key]) ? (
                                <img
                                  src={getDrawingUrl(workOrder[key])}
                                  alt="drawing"
                                  style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, cursor: 'pointer', border: '1.5px solid #dbeafe' }}
                                  onClick={e => { e.stopPropagation(); setOverlayImageUrl(getDrawingUrl(workOrder[key])); }}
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
                    <tr><td colSpan={columns.length+2}>Kayıt bulunamadı</td></tr>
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
      </>

      {/* İşle Modalı */}
      {showProcessForm && (
        <Modal open={showProcessForm} onClose={handleCloseForm} title={processingMail ? 'Mail Detayı' : t.addButton} width={700}>
          {/* Modal içeriği: eski form ve mail detayları */}
          <div style={{marginBottom: 18}}>
            {processingMail && (
                <>
                  <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 6 }}>{processingMail.subject}</div>
                  <div style={{ fontSize: 15, color: '#475569', marginBottom: 2 }}><strong>Kimden:</strong> {processingMail.sender}</div>
                  <div style={{ color: '#64748b', fontSize: 14, marginBottom: 8 }}><strong>Tarih:</strong> {processingMail.date}</div>
                  {processingMail.body && (
                  <div style={{ color: '#334155', fontSize: 16, marginTop: 8, background: '#e0e7ef', borderRadius: 10, padding: 16, fontStyle: 'italic', maxHeight: '30vh', overflowY: 'auto', whiteSpace: 'pre-line' }}>
                      {stripHtmlAndFooter(removeCidImages(processingMail.body))}
                    </div>
                  )}
                </>
            )}
          </div>
          <form onSubmit={handleFormSubmit} className={styles.processMailForm} style={{ marginTop: 8, background: 'linear-gradient(120deg,#f8fafc 60%,#e0e7ef 100%)', borderRadius: 18, padding: '32px 32px 28px 32px', width: '100%', boxShadow: '0 4px 32px rgba(30,41,59,0.10)', border: '1.5px solid #e0e7ef', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'stretch', minWidth: 0 }}>
                <div style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '24px',
                    background: '#fff',
                    boxShadow: '0 2px 8px rgba(30,41,59,0.05)'
                }}>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '24px', width:'100%'}}>
                    {[
                      "quoteNo", "quoteDate",  "customerProjectNo", "firstDeliveryDate", "companyName"
                    ].map(col => {
                      return (
                        <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <label style={{fontWeight: 600, color: '#334155', fontSize: '14px'}}>{t[col]}</label>
                          <span style={{color: '#475569', fontSize: '14px'}}>
                            {col.toLowerCase().includes('date') ? formatDateInputValue(formData[col]) : (formData[col] || '-')}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={{display:'flex', flexDirection:'column', gap:6, marginTop:12}}>
  <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t.deadline}</label>
  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
  <input
    name="deadline"
    value={formData.deadline || ''}
    onChange={handleFormChange}
    placeholder={t.deadline}
    type="date"
      style={{ 
        borderRadius: 8, 
        border: '1.5px solid #dbeafe', 
        padding: '10px 14px 10px 40px', 
        fontSize: 15, 
        background:'#f1f5f9', 
        color:'#1e293b', 
        outline:'none', 
        transition:'border 0.2s', 
        boxShadow:'0 1px 4px rgba(30,41,59,0.04)',
        width: '100%'
      }}
    />
    <FiCalendar 
      style={{ 
        position: 'absolute', 
        left: '12px', 
        color: '#64748b', 
        fontSize: '16px',
        cursor: 'pointer',
        transition: 'color 0.2s'
      }} 
      onClick={() => {
        const dateInput = document.querySelector('input[name="deadline"]');
        if (dateInput) {
          dateInput.showPicker();
        }
      }}
      onMouseEnter={(e) => e.target.style.color = '#2563eb'}
      onMouseLeave={(e) => e.target.style.color = '#64748b'}
    />
  </div>
</div>
                {/* Çoklu resim ve adet alanı GİZLENDİ */}
                {/*
                <div style={{gridColumn:'1 / -1', marginTop: 12}}>
                  <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t.drawingNo} + {t.quantity}</label>
                  {drawings.map((d, idx) => (
                    <div key={idx} style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        onChange={e => {
                          const file = e.target.files[0];
                          handleDrawingChange(idx, 'file', file);
                        }}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '7px 10px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', minWidth: 180 }}
                      />
                      <input
                        type="number"
                        min={1}
                        value={d.quantity}
                        onChange={e => handleDrawingChange(idx, 'quantity', e.target.value)}
                        placeholder={t.quantity}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '7px 10px', fontSize: 15, width: 80, background:'#f1f5f9', color:'#1e293b', outline:'none' }}
                      />
                      {drawings.length > 1 && (
                        <button type="button" onClick={() => handleRemoveDrawing(idx)} style={{ background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'6px 10px', fontWeight:700, fontSize:15, cursor:'pointer' }}>Sil</button>
                      )}
                      {d.file && typeof d.file === 'object' && (
                        <img src={URL.createObjectURL(d.file)} alt="Preview" style={{ maxWidth: 40, maxHeight: 40, borderRadius: 6, border: '1.5px solid #dbeafe', objectFit: 'cover', marginLeft: 8 }} />
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={handleAddDrawing} style={{ background:'#2563eb', color:'#fff', border:'none', borderRadius:8, padding:'7px 18px', fontWeight:700, fontSize:15, cursor:'pointer', marginTop:4 }}>{language === 'tr' ? 'Yeni Resim Ekle' : 'Add Drawing'}</button>
                </div>
                */}
                <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                  <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => { setShowProcessForm(false); setProcessingMail(null); }}>
                    {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                  </button>
                  <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                </div>
              </form>
        </Modal>
      )}
      {deleteModalOpen && (
        <Modal open={deleteModalOpen} onClose={cancelDeleteWorkOrder} title={language === 'tr' ? 'İş Emrini Sil' : 'Delete Work Order'} width={400}>
            <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 18 }}>{language === 'tr' ? 'İş Emrini Sil' : 'Delete Work Order'}</h3>
            <p style={{ color: '#475569', fontSize: 16, marginBottom: 24 }}>{language === 'tr' ? 'Bu iş emrini silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this work order?'}</p>
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center', width: '100%' }}>
              <button className={styles.saveButton} style={{ background: '#aaa', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} onClick={cancelDeleteWorkOrder}>{language === 'tr' ? 'Vazgeç' : 'Cancel'}</button>
              <button className={styles.saveButton} style={{ background: '#ef4444', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} onClick={confirmDeleteWorkOrder}>{language === 'tr' ? 'Sil' : 'Delete'}</button>
            </div>
        </Modal>
      )}
      {overlayImageUrl && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(30,41,59,0.75)',
          zIndex: 4000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }} onClick={() => setOverlayImageUrl(null)}>
          <div style={{
            background: '#fff',
            borderRadius: 24,
            boxShadow: '0 16px 64px rgba(30,41,59,0.28)',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            minWidth: 340,
            minHeight: 220,
            maxWidth: '62vw',
            maxHeight: '62vh',
          }} onClick={e => e.stopPropagation()}>
            <img
              src={overlayImageUrl}
              alt="Preview"
              style={{
                minWidth: 320,
                minHeight: 180,
                maxWidth: '60vw',
                maxHeight: '60vh',
                borderRadius: 16,
                display: 'block',
                objectFit: 'contain',
                margin: 0,
              }}
            />
          </div>
        </div>
      )}
      {/* Edit Modal */}
      {isEditMode && (
        <Modal open={isEditMode} onClose={handleEditCancel} title={t.editWorkOrder} width={900}>
          {/* Edit form içeriği buraya */}
          {/* ...eski edit modal içeriği... */}
            <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
              <form onSubmit={handleEditSave} className={styles.processMailForm} 
                style={{ 
                  marginTop: 8, 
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
                {editFormStep === 1 && (
                  <>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: '18px 24px', width:'100%'}}>
                      {['quoteNo', 'quoteDate', 'deadline', 'documentNo', 'customerProjectNo', 'firstDeliveryDate', 'revisedDelivery', 'companyName','euroRate', 'dollarRate', 'poundRate'].map(col => (
                        <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                          <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>
                            {col === 'quantity' ? (language === 'tr' ? 'Yıllık Adet' : 'Yearly Quantity') : t[col]}
                            <span style={{color: '#ef4444', marginLeft: 4}}>*</span>
                          </label>
                          {col === "quoteNo" ? (
                            <input
                              name="quoteNo"
                              value={editFormData.quoteNo}
                              readOnly
                              style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', opacity: 0.7, cursor: 'not-allowed' }}
                            />
                          ) : col === 'revisedDelivery' ? (
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                              name="revisedDelivery"
                              value={editFormData.revisedDelivery || ''}
                              onChange={handleEditFormChange}
                              placeholder={t.revisedDelivery}
                              type="date"
                                style={{ 
                                  borderRadius: 8, 
                                  border: showValidationErrors && editFormErrors.revisedDelivery ? '2px solid #ef4444' : '1.5px solid #dbeafe', 
                                  padding: '10px 14px 10px 40px', 
                                  fontSize: 15, 
                                  background: showValidationErrors && editFormErrors.revisedDelivery ? '#fef2f2' : '#f1f5f9', 
                                  color:'#1e293b', 
                                  outline:'none', 
                                  transition:'border 0.2s', 
                                  boxShadow: showValidationErrors && editFormErrors.revisedDelivery ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 4px rgba(30,41,59,0.04)',
                                  width: '100%'
                                }}
                              />
                              <FiCalendar 
                                style={{ 
                                  position: 'absolute', 
                                  left: '12px', 
                                  color: '#64748b', 
                                  fontSize: '16px',
                                  cursor: 'pointer',
                                  transition: 'color 0.2s'
                                }} 
                                onClick={() => {
                                  const dateInput = document.querySelector('input[name="revisedDelivery"]');
                                  if (dateInput) {
                                    dateInput.showPicker();
                                  }
                                }}
                                onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                                onMouseLeave={(e) => e.target.style.color = '#64748b'}
                              />
                            </div>
                          ) : (
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                              name={col}
                              value={editFormData[col] || ''}
                              onChange={handleEditFormChange}
                              placeholder={t[col]}
                                type={col.toLowerCase().includes('date') || col === 'deadline' ? 'date' : 'text'}
                                style={{ 
                                  borderRadius: 8, 
                                  border: showValidationErrors && editFormErrors[col] ? '2px solid #ef4444' : '1.5px solid #dbeafe', 
                                  padding: (col.toLowerCase().includes('date') || col === 'deadline') ? '10px 14px 10px 40px' : '10px 14px', 
                                  fontSize: 15, 
                                  background: showValidationErrors && editFormErrors[col] ? '#fef2f2' : '#f1f5f9', 
                                  color:'#1e293b', 
                                  outline:'none', 
                                  transition:'border 0.2s', 
                                  boxShadow: showValidationErrors && editFormErrors[col] ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 4px rgba(30,41,59,0.04)',
                                  width: '100%'
                                }}
                              />
                              {(col.toLowerCase().includes('date') || col === 'deadline') && (
                                <FiCalendar 
                                  style={{ 
                                    position: 'absolute', 
                                    left: '12px', 
                                    color: '#64748b', 
                                    fontSize: '16px',
                                    cursor: 'pointer',
                                    transition: 'color 0.2s'
                                  }} 
                                  onClick={() => {
                                    const dateInput = document.querySelector(`input[name="${col}"]`);
                                    if (dateInput) {
                                      dateInput.showPicker();
                                    }
                                  }}
                                  onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                                  onMouseLeave={(e) => e.target.style.color = '#64748b'}
                                />
                              )}
                            </div>
                          )}
                          {showValidationErrors && editFormErrors[col] && (
                            <div style={{color: '#ef4444', fontSize: 12, marginTop: 4, fontWeight: 600}}>{editFormErrors[col]}</div>
                          )}
                        </div>
                      ))}
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={handleEditCancel}>
                        {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                      </button>
                      <button type="button" className={styles.saveButton} style={{ background:'#2563eb', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => {
                        const errors = validateEditForm();
                        if (Object.keys(errors).length > 0) {
                          setEditFormErrors(errors);
                          setShowValidationErrors(true);
                          toast.error(language === 'tr' ? 'Lütfen tüm zorunlu alanları doldurunuz!' : 'Please fill all required fields!', {
                            position: 'top-right',
                            autoClose: 3000,
                            theme: 'colored',
                          });
                        } else {
                          setEditFormErrors({});
                          setShowValidationErrors(false);
                          setEditFormStep(2);
                        }
                      }}>
                        {language === 'tr' ? 'İlerle' : 'Next'}
                      </button>
                    </div>
                  </>
                )}
                {editFormStep === 2 && (
                  <>
                    <div
                      style={{
                        overflowX: 'auto',
                        borderRadius: 18,
                        background: '#f8fafc',
                        marginBottom: 18,
                        boxShadow: '0 1px 6px rgba(30,41,59,0.06)',
                        padding: 0,
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#3b82f6 #e0e7ef',
                      }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '140px 140px 140px 90px 90px 140px 90px 90px 90px 70px', // Biraz daha geniş
                          border: '1.5px solid #dbeafe',
                          borderRadius: 12,
                          background: '#f8fafc',
                          minWidth: '1040px', // Minimum genişlik
                        }}
                      >
                        {/* Başlıklar */}
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.partCode} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.oldPartCode}</div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.libalCode} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.quantity} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.batchQty} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.date} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.drawings} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.operations} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
                        <div style={{ fontWeight: 600, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}>{t.materials}</div>
                        <div style={{ fontWeight: 300, color: '#334155', fontSize: 13, textAlign: 'center', borderBottom: '1px solid #dbeafe', padding: '10px 6px', background: '#f1f5f9' }}></div>
                        {/* Satırları map ile render et */}
                        {editFormData.items.map((item, idx) => (
                          <React.Fragment key={idx}>
                            <div style={{ position: 'relative' }}>
                              <input 
                                name="partCode" 
                                value={item.partCode} 
                                onChange={e => handleItemChange(idx, 'partCode', e.target.value)} 
                                style={getInputStyle(showValidationErrors && editFormErrors[`item_${idx}_partCode`])} 
                              />
                              {showValidationErrors && editFormErrors[`item_${idx}_partCode`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{editFormErrors[`item_${idx}_partCode`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <input 
                                name="oldPartCode" 
                                value={item.oldPartCode || ''} 
                                onChange={e => handleItemChange(idx, 'oldPartCode', e.target.value)} 
                                style={inputStyle} 
                              />
                            </div>
                            <div style={{ position: 'relative' }}>
                              <input 
                                name="libalCode" 
                                value={item.libalCode} 
                                onChange={e => handleItemChange(idx, 'libalCode', e.target.value)} 
                                style={getInputStyle(showValidationErrors && editFormErrors[`item_${idx}_libalCode`])} 
                              />
                              {showValidationErrors && editFormErrors[`item_${idx}_libalCode`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{editFormErrors[`item_${idx}_libalCode`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <input 
                                name="quantity" 
                                type="number" 
                                value={item.quantity} 
                                onChange={e => handleItemChange(idx, 'quantity', e.target.value)} 
                                style={getInputStyle(showValidationErrors && editFormErrors[`item_${idx}_quantity`])} 
                              />
                              {showValidationErrors && editFormErrors[`item_${idx}_quantity`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{editFormErrors[`item_${idx}_quantity`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <input 
                                name="batchQty" 
                                type="number" 
                                value={item.batchQty} 
                                onChange={e => handleItemChange(idx, 'batchQty', e.target.value)} 
                                style={getInputStyle(showValidationErrors && editFormErrors[`item_${idx}_batchQty`])} 
                              />
                              {showValidationErrors && editFormErrors[`item_${idx}_batchQty`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{editFormErrors[`item_${idx}_batchQty`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                              <input 
                                name={`date_${idx}`} 
                                type="date" 
                                value={item.date} 
                                onChange={e => handleItemChange(idx, 'date', e.target.value)} 
                                style={{
                                  ...getInputStyle(showValidationErrors && editFormErrors[`item_${idx}_date`]), 
                                  fontSize: 13, 
                                  padding: '6px 4px 6px 24px'
                                }} 
                              />
                              <FiCalendar 
                                style={{ 
                                  position: 'absolute', 
                                  left: '4px', 
                                  color: '#64748b', 
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                  transition: 'color 0.2s'
                                }} 
                                onClick={() => {
                                  const dateInput = document.querySelector(`input[name="date_${idx}"]`);
                                  if (dateInput) {
                                    dateInput.showPicker();
                                  }
                                }}
                                onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                                onMouseLeave={(e) => e.target.style.color = '#64748b'}
                              />
                              {showValidationErrors && editFormErrors[`item_${idx}_date`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{editFormErrors[`item_${idx}_date`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <div
                                style={{
                                  borderRight: '1px solid #dbeafe',
                                  textAlign: 'center',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 4,
                                  minHeight: 32,
                                  cursor: 'pointer',
                                  background: showValidationErrors && editFormErrors[`item_${idx}_drawings`] ? '#fef2f2' : '#f8fafc',
                                  padding: '2px 4px',
                                  border: showValidationErrors && editFormErrors[`item_${idx}_drawings`] ? '2px solid #ef4444' : 'none',
                                  borderRadius: showValidationErrors && editFormErrors[`item_${idx}_drawings`] ? '4px' : '0'
                                }}
                                onClick={() => setOpenDrawingsModalItemIndex(idx)}
                              >
                                {item.drawings && item.drawings.length > 0 ? (
                                  <>
                                    <img
                                      src={item.drawings[0].drawing_path ? `http://localhost:5000${item.drawings[0].drawing_path}` : ''}
                                      alt={item.drawings[0].drawing_no || 'Çizim'}
                                      style={{ width: 24, height: 24, objectFit: 'cover', borderRadius: 3, border: '1px solid #dbeafe', cursor: 'pointer' }}
                                    />
                                    {item.drawings.length > 1 && (
                                      <span style={{ marginLeft: 4, fontSize: 10, color: '#2563eb', background: '#e0e7ef', borderRadius: 6, padding: '1px 4px', fontWeight: 600 }}>
                                        +{item.drawings.length - 1}
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <span style={{ color: showValidationErrors && editFormErrors[`item_${idx}_drawings`] ? '#ef4444' : '#aaa', fontSize: 11, fontWeight: showValidationErrors && editFormErrors[`item_${idx}_drawings`] ? 600 : 400 }}>Yok</span>
                                )}
                              </div>
                              {showValidationErrors && editFormErrors[`item_${idx}_drawings`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600, textAlign: 'center'}}>{editFormErrors[`item_${idx}_drawings`]}</div>
                              )}
                            </div>
                            <div style={{ position: 'relative' }}>
                              <div
                                style={{
                                  borderRight: '1px solid #dbeafe',
                                  textAlign: 'center',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 4,
                                  minHeight: 32,
                                  cursor: 'pointer',
                                  background: showValidationErrors && editFormErrors[`item_${idx}_operations`] ? '#fef2f2' : '#f8fafc',
                                  padding: '2px 4px',
                                  border: showValidationErrors && editFormErrors[`item_${idx}_operations`] ? '2px solid #ef4444' : 'none',
                                  borderRadius: showValidationErrors && editFormErrors[`item_${idx}_operations`] ? '4px' : '0'
                                }}
                                onClick={() => setOpenOperationsModalItemIndex(idx)}
                              >
                                {item.operations && item.operations.length > 0 ? (
                                  <>
                                    <span style={{ color: '#2563eb', fontWeight: 600, fontSize: 11 }}>{item.operations.length} Op</span>
                                  </>
                                ) : (
                                  <span style={{ color: showValidationErrors && editFormErrors[`item_${idx}_operations`] ? '#ef4444' : '#aaa', fontSize: 11, fontWeight: showValidationErrors && editFormErrors[`item_${idx}_operations`] ? 600 : 400 }}>Yok</span>
                                )}
                              </div>
                              {showValidationErrors && editFormErrors[`item_${idx}_operations`] && (
                                <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600, textAlign: 'center'}}>{editFormErrors[`item_${idx}_operations`]}</div>
                              )}
                            </div>
                            <div
                              style={{
                                borderRight: '1px solid #dbeafe',
                                textAlign: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 4,
                                minHeight: 32,
                                cursor: 'pointer',
                                background: '#f8fafc',
                                padding: '2px 4px'
                              }}
                              onClick={() => setShowExtraFieldsModal(true)}
                              title="Malzeme Bilgileri"
                            >
                              <span style={{ color: '#22c55e', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2, fontSize: 11 }}>
                                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" /></svg>
                                {t.materials}
                              </span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 60, width: 70 }}>
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                style={{
                                  background: '#ef4444',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: 4,
                                  padding: '2px 6px',
                                  fontWeight: 600,
                                  fontSize: 11,
                                  cursor: 'pointer'
                                }}
                              >
                                Sil
                              </button>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                    {/* Satır ekle butonu */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                      <button type="button" className={styles.saveButton} style={{ background: '#22c55e', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 24px', borderRadius: 10 }} onClick={handleAddItem}>
                        + Parça Ekle
                      </button>
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setEditFormStep(1)}>
                        {language === 'tr' ? 'Geri' : 'Back'}
                      </button>
                      <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting} onClick={(e) => {
                        const errors = validateEditForm();
                        if (Object.keys(errors).length > 0) {
                          e.preventDefault();
                          setEditFormErrors(errors);
                          setShowValidationErrors(true);
                          toast.error(language === 'tr' ? 'Lütfen tüm zorunlu alanları doldurunuz!' : 'Please fill all required fields!', {
                            position: 'top-right',
                            autoClose: 3000,
                            theme: 'colored',
                          });
                        } else {
                          setEditFormErrors({});
                          setShowValidationErrors(false);
                        }
                      }}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                    </div>
                  </>
                )}
              </form>
            </div>
      </Modal>
      )}
            {openDrawingsModalId && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }} 
          onClick={() => setOpenDrawingsModalId(null)}
        >
          <div 
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
              minWidth: 400,
              maxWidth: 700,
              maxHeight: '80vh',
              overflowY: 'auto',
              position: 'relative'
            }} 
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setOpenDrawingsModalId(null)} 
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: 'none',
                border: 'none',
                fontSize: 20,
                cursor: 'pointer',
                color: '#666',
                padding: 4
              }}
            >
              ×
            </button>
            
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <h3 style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 600,
                color: '#333'
              }}>
                Çizimler
              </h3>
            </div>
            
            {/* Content */}
            <div style={{ padding: '24px' }}>
              {(() => {
                const workOrder = currentItems.find(w => w.ID === openDrawingsModalId);
                if (!workOrder || !workOrder.drawings || workOrder.drawings.length === 0) {
                  return (
                    <div style={{
                      textAlign: 'center',
                      padding: '40px 20px',
                      color: '#6b7280',
                      fontSize: '14px'
                    }}>
                      Çizim bulunamadı
                    </div>
                  );
                }
                
                const d = workOrder.drawings[currentDrawingIndex];
                return (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 20
                  }}>
                    {/* Image Container */}
                    <div style={{
                      background: '#f9fafb',
                      borderRadius: 8,
                      padding: 16,
                      border: '1px solid #e2e8f0'
                    }}>
                      <img 
                        src={`http://localhost:5000${d.drawing_path}`} 
                        alt={d.drawing_no || `Çizim ${currentDrawingIndex+1}`} 
                        style={{
                          width: 280,
                          height: 280,
                          objectFit: 'contain',
                          borderRadius: 6,
                          display: 'block'
                        }} 
                      />
                    </div>
                    
                    {/* File Info */}
                    <div style={{
                      textAlign: 'center',
                      background: '#f9fafb',
                      borderRadius: 6,
                      padding: '12px 20px',
                      border: '1px solid #e2e8f0',
                      minWidth: 180
                    }}>
                      <div style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: '#2563eb',
                        marginBottom: 4
                      }}>
                        {d.drawing_no || `Çizim ${currentDrawingIndex+1}`}
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: '#6b7280'
                      }}>
                        Adet: {d.quantity}
                      </div>
                    </div>
                    
                    {/* Navigation */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      marginTop: 8
                    }}>
                      <button
                        disabled={currentDrawingIndex === 0}
                        onClick={() => setCurrentDrawingIndex(i => i - 1)}
                        style={{
                          fontSize: 16,
                          padding: '8px 16px',
                          borderRadius: 6,
                          border: '1px solid #d1d5db',
                          background: currentDrawingIndex === 0 ? '#f3f4f6' : '#2563eb',
                          color: currentDrawingIndex === 0 ? '#9ca3af' : '#fff',
                          cursor: currentDrawingIndex === 0 ? 'not-allowed' : 'pointer',
                          outline: 'none',
                          fontWeight: 600
                        }}
                      >
                        ←
                      </button>
                      
                      <div style={{
                        background: '#f9fafb',
                        padding: '6px 12px',
                        borderRadius: 4,
                        border: '1px solid #e2e8f0',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#374151',
                        minWidth: 50,
                        textAlign: 'center'
                      }}>
                        {currentDrawingIndex + 1} / {workOrder.drawings.length}
                      </div>
                      
                      <button
                        disabled={currentDrawingIndex === workOrder.drawings.length - 1}
                        onClick={() => setCurrentDrawingIndex(i => i + 1)}
                        style={{
                          fontSize: 16,
                          padding: '8px 16px',
                          borderRadius: 6,
                          border: '1px solid #d1d5db',
                          background: currentDrawingIndex === workOrder.drawings.length - 1 ? '#f3f4f6' : '#2563eb',
                          color: currentDrawingIndex === workOrder.drawings.length - 1 ? '#9ca3af' : '#fff',
                          cursor: currentDrawingIndex === workOrder.drawings.length - 1 ? 'not-allowed' : 'pointer',
                          outline: 'none',
                          fontWeight: 600
                        }}
                      >
                        →
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
            {openDrawingsModalItemIndex !== null && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }} 
          onClick={handleCloseDrawingsModal}
        >
          <div 
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
              minWidth: 500,
              maxWidth: 800,
              maxHeight: '80vh',
              overflowY: 'auto',
              position: 'relative'
            }} 
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={handleCloseDrawingsModal} 
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: 'none',
                border: 'none',
                fontSize: 20,
                cursor: 'pointer',
                color: '#666',
                padding: 4
              }}
            >
              ×
            </button>
            
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <h3 style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 600,
                color: '#333'
              }}>
                Çizimler
              </h3>
            </div>
            
            {/* Content */}
            <div style={{ padding: '24px' }}>
              <div>
                {editFormData.items[openDrawingsModalItemIndex].drawings && editFormData.items[openDrawingsModalItemIndex].drawings.length > 0 ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 16,
                    marginBottom: 20
                  }}>
                    {editFormData.items[openDrawingsModalItemIndex].drawings.map((d, i) => (
                      <div key={i} style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        position: 'relative',
                        background: '#f9fafb',
                        borderRadius: 8,
                        padding: 16,
                        border: '1px solid #e2e8f0'
                      }}>
                        <img 
                          src={d.drawing_path ? `http://localhost:5000${d.drawing_path}` : ''} 
                          alt={d.drawing_no || `Çizim ${i+1}`} 
                          style={{
                            width: 140,
                            height: 140,
                            objectFit: 'contain',
                            borderRadius: 6,
                            border: '1px solid #e2e8f0'
                          }} 
                        />
                        <div style={{
                          textAlign: 'center',
                          width: '100%'
                        }}>
                          <div style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: '#2563eb',
                            marginBottom: 4
                          }}>
                            {d.drawing_no || `Çizim ${i+1}`}
                          </div>
                          <div style={{
                            fontSize: 11,
                            color: '#6b7280'
                          }}>
                            Adet: {d.quantity}
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setEditFormData(prev => {
                              const newItems = [...prev.items];
                              newItems[openDrawingsModalItemIndex].drawings = newItems[openDrawingsModalItemIndex].drawings.filter((_, idx) => idx !== i);
                              return { ...prev, items: newItems };
                            });
                          }} 
                          style={{
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 6,
                            padding: '6px 12px',
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px 20px',
                    color: '#6b7280',
                    fontSize: '14px',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    border: '1px dashed #e2e8f0'
                  }}>
                    Çizim bulunamadı
                  </div>
                )}
              </div>
              
              {/* File Upload Area */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginTop: 20,
                padding: '16px',
                background: '#f9fafb',
                borderRadius: 8,
                border: '1px dashed #e2e8f0'
              }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={async e => {
                    const file = e.target.files[0];
                    if (!file) return;
                    // Upload
                    const uploadData = new FormData();
                    uploadData.append('drawing', file);
                    const uploadRes = await axios.post('/api/order-mail-management/upload-drawing', uploadData, { headers: { 'Content-Type': 'multipart/form-data' } });
                    if (uploadRes.data && uploadRes.data.filePath) {
                      setEditFormData(prev => {
                        const newItems = [...prev.items];
                        newItems[openDrawingsModalItemIndex].drawings = [
                          ...newItems[openDrawingsModalItemIndex].drawings,
                          {
                            drawing_no: file.name,
                            drawing_path: uploadRes.data.filePath,
                            quantity: 1
                          }
                        ];
                        return { ...prev, items: newItems };
                      });
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 6,
                    border: '1px solid #e2e8f0',
                    background: '#fff',
                    fontSize: 13,
                    color: '#374151',
                    cursor: 'pointer'
                  }}
                />
                <div style={{
                  fontSize: 13,
                  color: '#6b7280'
                }}>
                  Dosya seçilmedi
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
            {openOperationsModalItemIndex !== null && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }} 
          onClick={handleCloseOperationsModalWithErrorClear}
        >
          <div 
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
              minWidth: 600,
              maxWidth: 1200,
              maxHeight: '80vh',
              overflowY: 'auto',
              position: 'relative'
            }} 
            onClick={e => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={handleCloseOperationsModalWithErrorClear} 
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                background: 'none',
                border: 'none',
                fontSize: 20,
                cursor: 'pointer',
                color: '#666',
                padding: 4
              }}
            >
              ×
            </button>
            
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <h3 style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 600,
                color: '#333'
              }}>
                Operasyonlar
              </h3>
            </div>
            
            {/* Content */}
            <div style={{ padding: '24px' }}>
              {operationsLoading ? (
                <div style={{
                  textAlign: 'center',
                  color: '#2563eb',
                  fontWeight: 600,
                  fontSize: 14,
                  margin: '20px 0'
                }}>
                  Yükleniyor...
                </div>
              ) : operationsError ? (
                <div style={{
                  textAlign: 'center',
                  color: '#ef4444',
                  fontWeight: 600,
                  fontSize: 14,
                  margin: '20px 0'
                }}>
                  {operationsError}
                </div>
              ) : (
                <form className={styles.processMailForm} style={{width:'100%', background:'none', boxShadow:'none', border:'none', padding:0, margin:0, display:'block'}} onSubmit={e=>e.preventDefault()}>
                  {/* Table */}
                  <div style={{
                    background: '#fff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    marginBottom: 20
                  }}>
                    <table style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      background: '#fff'
                    }}>
                      <thead>
                        <tr>
                          {operationColumns.map(col => (
                            <th key={col.key} style={{
                              background: '#2563eb',
                              color: '#fff',
                              fontWeight: 600,
                              fontSize: 13,
                              padding: '12px 8px',
                              border: 'none',
                              textAlign: 'center'
                            }}>
                              {col.label}
                            </th>
                          ))}
                          <th style={{
                            background: '#2563eb',
                            color: '#fff',
                            fontWeight: 600,
                            fontSize: 13,
                            padding: '12px 8px',
                            border: 'none',
                            textAlign: 'center',
                            minWidth: 80
                          }}>
                            İşlem
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {editFormData.items[openOperationsModalItemIndex].operations && editFormData.items[openOperationsModalItemIndex].operations.filter(op => !op._deleted).length > 0 ? (
                          editFormData.items[openOperationsModalItemIndex].operations.map((op, i) => !op._deleted && (
                            <tr key={op.id || i}>
                              {operationColumns.map(col => (
                                <td key={col.key} style={{
                                  padding: '8px',
                                  border: '1px solid #e2e8f0',
                                  background: '#fff'
                                }}>
                                  <input
                                    type="text"
                                    value={op[col.key] || ''}
                                    onChange={e => handleOperationInputChange(i, col.key, e.target.value)}
                                    style={{
                                      borderRadius: 6,
                                      border: '1px solid #d1d5db',
                                      padding: '8px 10px',
                                      fontSize: 13,
                                      minWidth: 80,
                                      width: '100%',
                                      background: '#f9fafb',
                                      color: '#374151',
                                      outline: 'none'
                                    }}
                                    onFocus={(e) => {
                                      e.target.style.border = '1px solid #2563eb';
                                    }}
                                    onBlur={(e) => {
                                      e.target.style.border = '1px solid #d1d5db';
                                    }}
                                  />
                                </td>
                              ))}
                              <td style={{
                                textAlign: 'center',
                                border: '1px solid #e2e8f0',
                                background: '#fff',
                                padding: '8px'
                              }}>
                                <button 
                                  type="button" 
                                  onClick={() => handleMarkDeleteOperation(op, i)} 
                                  style={{
                                    background: '#ef4444',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '6px 12px',
                                    fontWeight: 600,
                                    fontSize: 13,
                                    cursor: 'pointer'
                                  }}
                                >
                                  Sil
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={operationColumns.length+1} style={{
                              textAlign: 'center',
                              color: '#6b7280',
                              padding: '20px',
                              background: '#f9fafb',
                              fontSize: 14
                            }}>
                              Operasyon bulunamadı
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Action Buttons */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginTop: 20,
                    justifyContent: 'space-between'
                  }}>
                    <button 
                      type="button" 
                      onClick={handleAddOperation} 
                      style={{
                        background: '#2563eb',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '10px 20px',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer'
                      }}
                    >
                      + Operasyon Ekle
                    </button>
                    <div style={{
                      display: 'flex',
                      gap: 10
                    }}>
                      <button 
                        type="button" 
                        onClick={handleCloseOperationsModal} 
                        style={{
                          background: '#6b7280',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 8,
                          padding: '10px 20px',
                          fontWeight: 600,
                          fontSize: 14,
                          cursor: 'pointer'
                        }}
                      >
                        Vazgeç
                      </button>
                      <button 
                        type="button" 
                        onClick={handleSaveOperations} 
                        disabled={operationsLoading} 
                        style={{
                          background: operationsLoading ? '#9ca3af' : '#22c55e',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 8,
                          padding: '10px 20px',
                          fontWeight: 600,
                          fontSize: 14,
                          cursor: operationsLoading ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {operationsLoading ? 'Kaydediliyor...' : 'Kaydet'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default WorkOrdersManagementPage;