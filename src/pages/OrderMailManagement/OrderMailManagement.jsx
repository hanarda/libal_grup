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
    date: "Date",
    euroRate: "Euro Rate",
    dollarRate: "Dollar Rate",
    poundRate: "Pound Rate",
    status: "Status",
    // Filter placeholders
    quoteNoFilter: "Quote No...",
    quoteDateFilter: "Quote Date...",
    deadlineFilter: "Deadline...",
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
    statusCompleted: "Work Order Completed",
    // Table title
    workOrdersTableTitle: "Orders Table",
    editWorkOrder: "Edit Order",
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
    date: "Tarih",
    euroRate: "Euro Kuru",
    dollarRate: "Dolar Kuru",
    poundRate: "Pound Kuru",
    status: "Durum",
    // Filter placeholders
    quoteNoFilter: "Teklif No...",
    quoteDateFilter: "Teklif Geliş Tarihi...",
    deadlineFilter: "Teslim Tarihi...",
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
    statusCompleted: "İş Emri Tamamlanmış",
    // Table title
    workOrdersTableTitle: "Siparişler Tablosu",
    editWorkOrder: "Sipariş Düzenle",
  }
};

// Tablo ve formda kullanılacak kolonlar
const columns = [
  "quoteNo", "quoteDate", "deadline", "documentNo", "projectNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "productName", "euroRate", "dollarRate", "poundRate"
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
    { key: 'deadline', regex: /(?:Son Tarih|Deadline)\s*[:\-\u2013]?\s*([\d\-\.\/]+)/i },
    { key: 'projectNo', regex: /(?:Proje No|Project No)\s*[:\-–]?\s*([\w\-\/]+)/i },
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
    projectNo: 'project_no',
    customerProjectNo: 'customer_project_no',
    firstDeliveryDate: 'first_delivery_date',
    revisedDelivery: 'revised_delivery',
    companyName: 'company_name',
    productName: 'product_name',
    euroRate: 'euro_rate',
    dollarRate: 'dollar_rate',
    poundRate: 'pound_rate',
    status: 'status',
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
    Status: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    OrderNumber: 120,
    ProductCode: 120,
    CustomerProductCode: 180,
    CustomerRevision: 150,
    OrderDate: 120,
    Deadline: 120,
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

  // SQL'den gelen veriyi camelCase'e çeviren yardımcı fonksiyon
  const toCamel = (obj) => {
    const map = {
      quote_no: 'quoteNo',
      quote_date: 'quoteDate',
      deadline: 'deadline',
      document_no: 'documentNo',
      project_no: 'projectNo',
      customer_project_no: 'customerProjectNo',
      first_delivery_date: 'firstDeliveryDate',
      revised_delivery: 'revisedDelivery',
      company_name: 'companyName',
      product_name: 'productName',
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
      status: 'status',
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
    projectNo: '',
    customerProjectNo: '',
    firstDeliveryDate: '',
    revisedDelivery: '',
    companyName: '',
    productName: '',
    euroRate: '',
    dollarRate: '',
    poundRate: '',
    status: '0',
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
        projectNo: parsed.projectNo || '',
        customerProjectNo: subject || '',
        firstDeliveryDate: today,
        revisedDelivery: '',
        companyName,
        productName: '',
        euroRate: '',
        dollarRate: '',
        poundRate: '',
        status: '',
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
        status: null,
        revisedDelivery: null,
        euroRate: null,
        dollarRate: null,
        poundRate: null,
        productName: null,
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
        // Her item için çizimleri çek
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const drawingsRes = await axios.get(`/api/order-mail-management/item-drawings/${item.id}`);
          items[i].drawings = drawingsRes.data || [];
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
          libalCode: item.libal_code,
          quantity: item.yearly_quantity,
          batchQty: item.batch_qty,
          date: formatDate(item.date),
          drawings: item.drawings || [],
          operations: item.operations || [],
        })) : [
          { partCode: '', libalCode: '', quantity: '', batchQty: '', date: '', drawings: [], operations: [] }
        ]
      });
    } else {
      setEditFormData({
        items: [
          { partCode: '', libalCode: '', quantity: '', batchQty: '', date: '', drawings: [], operations: [] }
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
            libal_code: item.libalCode,
            yearly_quantity: item.quantity,
            batch_qty: item.batchQty,
            date: item.date,
          });
        } else {
          const res = await axios.post(`/api/order-mail-management/items`, {
            order_mail_id: editFormData.ID,
            part_code: item.partCode,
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
      }
      setDeletedDrawingIds([]);
      toast.success(language === 'tr' ? 'İş emri ve satırlar güncellendi' : 'Work order and items updated', {
        position: 'top-right',
        autoClose: 2000,
        theme: 'colored',
      });
      setIsEditMode(false);
      setEditFormData(null);
      setEditFormStep(1);
      await fetchWorkOrders();
      setWorkOrders(prev => prev.map(w => w.ID === editFormData.ID ? { ...w, ...editFormData, extraFields: { ...w.extraFields, ...extraFieldsDraft } } : w));
      if (selectedWorkOrder && selectedWorkOrder.ID === editFormData.ID) {
        selectedWorkOrder.extraFields = { ...selectedWorkOrder.extraFields, ...extraFieldsDraft };
      }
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
      projectNo: '',
      customerProjectNo: '',
      firstDeliveryDate: today,
      revisedDelivery: today,
      companyName: '',
      productName: '',
      euroRate: '',
      dollarRate: '',
      poundRate: '',
      status: '0',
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
  // Kartları iki sayfaya eşit böl
  const half = Math.ceil(extraFieldColumns.length / 2);
  const page1Fields = extraFieldColumns.slice(0, half);
  const page2Fields = extraFieldColumns.slice(half);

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
      projectNo: 'project_no',
      customerProjectNo: 'customer_project_no',
      firstDeliveryDate: 'first_delivery_date',
      revisedDelivery: 'revised_delivery',
      companyName: 'company_name',
      productName: 'product_name',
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
      status: 'status',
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
  const baseFields = extraFieldsPage === 1 ? page1Fields : page2Fields;
  let allExtraFields;
  if (extraFieldsPage === 1) {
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
    // 2. sayfada dinamik kartlar ve ekleme kartı hiç olmasın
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
    borderRadius: 8,
    border: '1.5px solid #dbeafe',
    padding: '10px 14px',
    fontSize: 15,
    background: '#f1f5f9',
    color: '#1e293b',
    outline: 'none',
    transition: 'border 0.2s',
    boxShadow: '0 1px 4px rgba(30,41,59,0.04)'
  };

  // 3. handleItemChange, handleAddItem, handleRemoveItem fonksiyonlarını ekle:
  const handleItemChange = (idx, field, value) => {
    setEditFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === idx ? { ...item, [field]: value } : item)
    }));
  };
  const handleAddItem = async () => {
    try {
      // Optionally, you can set a loading state here
      const res = await axios.post('/api/order-mail-management/items', {
        order_mail_id: editFormData.ID, // make sure this is set
        part_code: '',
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
    const item = editFormData.items[openOperationsModalItemIndex];
    if (!item?.id) {
      setOpenOperationsModalItemIndex(null);
      return;
    }
    const ops = item.operations || [];
    setOperationsLoading(true);
    try {
      // 1. Silinecekler
      for (const op of ops) {
        if (op._deleted && op.id) {
          await axios.delete(`/api/order-mail-management/item-operations/${op.id}`);
        }
      }
      // 2. Eklenecekler
      for (const op of ops) {
        if (!op.id && !op._deleted) {
          await axios.post('/api/order-mail-management/item-operations', {
            order_mail_item_id: item.id,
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
      // 3. Güncellenecekler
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
      toast.success('Operasyonlar kaydedildi!');
      setOpenOperationsModalItemIndex(null);
    } catch (err) {
      toast.error('Operasyonlar kaydedilemedi!');
    } finally {
      setOperationsLoading(false);
    }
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
              {/* Ekstra Malzeme Bilgileri butonu */}
              <button
                className={styles.saveButton}
                style={{ background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)', color: '#fff', fontWeight: 800, fontSize: 16, padding: '10px 28px', borderRadius: 10, marginLeft: 8 }}
                onClick={() => setShowExtraFieldsModal(true)}
              >
                {language === 'tr' ? 'Ekstra Malzeme Bilgileri' : 'Extra Material Info'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. Ek malzeme bilgileri grid'i artık modal olarak gösterilecek */}
      {showExtraFieldsModal && (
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
        }} onClick={() => setShowExtraFieldsModal(false)}>
          <div style={{
            background: '#fff',
            borderRadius: 22,
            boxShadow: '0 8px 40px rgba(37,99,235,0.18)',
            padding: 0,
            maxWidth: '100vw',
            width: '66vw',
            minWidth: 320,
            maxHeight: '90vh',
            overflowY: 'auto',
            border: '2px solid #dbeafe',
            position: 'relative',
          }} onClick={e => e.stopPropagation()}>
            {/* Header bar */}
            <div style={{
              background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)',
              padding: '22px 38px 18px 38px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              borderBottom: '1.5px solid #dbeafe',
            }}>
              <FiPlus style={{ color: '#fff', fontSize: 28 }} />
              <h3 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: 0.5 }}>
                {language === 'tr' ? 'Ek Malzeme Bilgileri' : 'Extra Material Info'}
              </h3>
              <button onClick={() => setShowExtraFieldsModal(false)} style={{marginLeft:'auto', background:'none', border:'none', color:'#fff', fontSize:28, cursor:'pointer'}}><FiX /></button>
            </div>
            {/* Responsive grid for current page */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 28,
                padding: '38px 38px 0 38px',
                minWidth: 320,
                maxWidth: '100%',
              }}
            >
              {/* Ekstra malzeme gridinin hemen başına MaterialType seçimi ekle */}
              {/* --- MaterialType seçimi ve yeni ekleme --- */}
              {extraFieldsPage === 1 && (
                <>
                  {/* Dört alanı tek bir card/kutu içinde, en üste ve geniş şekilde göster */}
                  <div style={{
                    background: '#f6faff',
                    borderRadius: 18,
                    padding: '38px 38px',
                    marginBottom: 24,
                    boxShadow: '0 2px 12px rgba(30,41,59,0.07)',
                    border: '2px solid #dbeafe',
                    width: '100%',
                    maxWidth: '100%',
                    gridColumn: '1 / -1',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 28,
                  }}>
                    {/* Orj. Malz. */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[0].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.orjMalz || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Orijinal malzeme türünü giriniz' : 'Enter original material type'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, orjMalz: e.target.value }))}
                        style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Siparişte istenen orijinal malzeme türünü giriniz.' : 'Enter the original material type requested in the order.'}</span>
                    </div>
                    {/* İlave Şartlar / Isıl İşlem */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[1].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.islem || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem' : 'Special conditions or heat treatment'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, islem: e.target.value }))}
                        style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem gereksinimlerini belirtiniz.' : 'Specify special conditions or heat treatment requirements for the material.'}</span>
                    </div>
                    {/* Alternatif Malzeme */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[2].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.alternatif || ''}
                        disabled={!extraFieldsEditMode}
                        placeholder={language === 'tr' ? 'Varsa önerilen alternatif malzeme' : 'Recommended alternative material (if any)'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, alternatif: e.target.value }))}
                        style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Varsa önerilen alternatif malzeme türünü giriniz.' : 'Enter the recommended alternative material type, if any.'}</span>
                    </div>
                    {/* Önerilen Malzemedeki Ek Şartlar */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[3].label[language]}</label>
                      <input
                        type="text"
                        value={extraFieldsDraft.oneri || ''}
                        disabled={!extraFieldsEditMode || !(extraFieldsDraft.alternatif && extraFieldsDraft.alternatif.trim())}
                        placeholder={language === 'tr' ? 'Alternatif malzeme için ek şartlar' : 'Additional conditions for alternative material'}
                        onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, oneri: e.target.value }))}
                        style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                      />
                      <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Alternatif malzeme için ek şartları belirtiniz.' : 'Specify additional conditions for the alternative material.'}</span>
                    </div>
                  </div>
                  {/* Hemen altına Kesit Tipi ve devamındaki alanlar gelsin */}
                  <div style={{ marginBottom: 24 }}>
                    <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                      {language === 'tr' ? 'Kesit Tipi' : 'Section Type'}
                    </label>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        value={selectedGridMaterialTypeId}
                        onChange={e => setSelectedGridMaterialTypeId(e.target.value)}
                        style={{ borderRadius: 10, border: '2px solid #2563eb', padding: '10px 16px', fontSize: 16, background: '#f3f4f6', color: '#1e293b', outline: 'none', fontWeight: 600 }}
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
      {showProcessForm && ReactDOM.createPortal(
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ minWidth: 600, maxWidth: 900, width: '98%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '90vh', minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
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
                      {stripHtmlAndFooter(removeCidImages(processingMail.body))}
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
                <div style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '24px',
                    background: '#fff',
                    boxShadow: '0 2px 8px rgba(30,41,59,0.05)'
                }}>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '24px', width:'100%'}}>
                    {[
                      "quoteNo", "quoteDate", "deadline", "customerProjectNo", "firstDeliveryDate", "companyName"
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

                <div key="projectNo" style={{display:'flex', flexDirection:'column', gap:6}}>
                  <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t['projectNo']}</label>
                  <input
                      name="projectNo"
                      value={formData['projectNo'] || ''}
                      onChange={handleFormChange}
                      placeholder={t['projectNo']}
                      type='text'
                      style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                  />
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
            </div>
          </div>
        </div>,
        document.body
      )}
      {deleteModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ minWidth: 340, maxWidth: 400, padding: 32, borderRadius: 18, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 40px rgba(30,41,59,0.18)' }}>
            <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 18 }}>{language === 'tr' ? 'İş Emrini Sil' : 'Delete Work Order'}</h3>
            <p style={{ color: '#475569', fontSize: 16, marginBottom: 24 }}>{language === 'tr' ? 'Bu iş emrini silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this work order?'}</p>
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center', width: '100%' }}>
              <button className={styles.saveButton} style={{ background: '#aaa', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} onClick={cancelDeleteWorkOrder}>{language === 'tr' ? 'Vazgeç' : 'Cancel'}</button>
              <button className={styles.saveButton} style={{ background: '#ef4444', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} onClick={confirmDeleteWorkOrder}>{language === 'tr' ? 'Sil' : 'Delete'}</button>
            </div>
          </div>
        </div>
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
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ minWidth: 600, maxWidth: 1100, width: '99%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '90vh', minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px 18px 32px', borderBottom: '1.5px solid #dbeafe', background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)', borderTopLeftRadius: 18, borderTopRightRadius: 18, minHeight: 56 }}>
              <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22, color: '#1e293b', letterSpacing: 0.5, textAlign: 'left' }}>{t.editWorkOrder}</h2>
              <button className={styles.closeButton} onClick={handleEditCancel} type="button" style={{ background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: '#64748b', zIndex: 2, marginLeft: 16 }} title="Kapat">
                <FiX />
              </button>
            </div>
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
                      {['quoteNo', 'quoteDate', 'deadline', 'documentNo', 'projectNo', 'customerProjectNo', 'firstDeliveryDate', 'revisedDelivery', 'companyName', 'productName', 'euroRate', 'dollarRate', 'poundRate'].map(col => (
                        <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                          <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{col === 'quantity' ? (language === 'tr' ? 'Yıllık Adet' : 'Yearly Quantity') : t[col]}</label>
                          {col === "quoteNo" ? (
                            <input
                              name="quoteNo"
                              value={editFormData.quoteNo}
                              readOnly
                              style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', opacity: 0.7, cursor: 'not-allowed' }}
                            />
                          ) : col === 'revisedDelivery' ? (
                            <input
                              name="revisedDelivery"
                              value={editFormData.revisedDelivery || ''}
                              onChange={handleEditFormChange}
                              placeholder={t.revisedDelivery}
                              type="date"
                              style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                            />
                          ) : (
                            <input
                              name={col}
                              value={editFormData[col] || ''}
                              onChange={handleEditFormChange}
                              placeholder={t[col]}
                              type={col.toLowerCase().includes('date') ? 'date' : 'text'}
                              style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={handleEditCancel}>
                        {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                      </button>
                      <button type="button" className={styles.saveButton} style={{ background:'#2563eb', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setEditFormStep(2)}>
                        {language === 'tr' ? 'İlerle' : 'Next'}
                      </button>
                    </div>
                  </>
                )}
                {editFormStep === 2 && (
                  <>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(8, 1fr)', // 7 columns + 1 for Sil
                        border: '1.5px solid #dbeafe',
                        borderRadius: 12,
                        background: '#f8fafc',
                        marginBottom: 18,
                        overflow: 'hidden',
                      }}
                    >
                      {/* Başlıklar */}
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Part Code</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Libal Code</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Yearly Quantity</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Batch Qty</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Date</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Çizimler</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Operasyonlar</div>
                      <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}></div>
                      {/* Satırları map ile render et */}
                      {editFormData.items.map((item, idx) => (
                        <React.Fragment key={idx}>
                          <input name="partCode" value={item.partCode} onChange={e => handleItemChange(idx, 'partCode', e.target.value)} style={inputStyle} />
                          <input name="libalCode" value={item.libalCode} onChange={e => handleItemChange(idx, 'libalCode', e.target.value)} style={inputStyle} />
                          <input name="quantity" type="number" value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', e.target.value)} style={inputStyle} />
                          <input name="batchQty" type="number" value={item.batchQty} onChange={e => handleItemChange(idx, 'batchQty', e.target.value)} style={inputStyle} />
                          <input name="date" type="date" value={item.date} onChange={e => handleItemChange(idx, 'date', e.target.value)} style={{...inputStyle, minWidth:0, width:'100%', fontSize:15, padding:'8px 4px'}} />
                          <div
                            style={{
                        borderRight: '1px solid #dbeafe',
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        minHeight: 40,
                              cursor: 'pointer',
                              background: '#f8fafc',
                              padding: '4px 0'
                            }}
                            onClick={() => setOpenDrawingsModalItemIndex(idx)}
                          >
                            {item.drawings && item.drawings.length > 0 ? (
                          <>
                            <img
                                  src={item.drawings[0].drawing_path ? `http://localhost:5000${item.drawings[0].drawing_path}` : ''}
                                  alt={item.drawings[0].drawing_no || 'Çizim'}
                                  style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, border: '1.5px solid #dbeafe', cursor: 'pointer' }}
                                />
                                {item.drawings.length > 1 && (
                                  <span style={{ marginLeft: 6, fontSize: 13, color: '#2563eb', background: '#e0e7ef', borderRadius: 8, padding: '2px 8px', fontWeight: 600 }}>
                                    +{item.drawings.length - 1}
                              </span>
                            )}
                          </>
                        ) : (
                              <span style={{ color: '#aaa', fontSize: 13 }}>Yok</span>
                        )}
                      </div>
                      <div
                        style={{
                          borderRight: '1px solid #dbeafe',
                          textAlign: 'center',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          minHeight: 40,
                          cursor: 'pointer',
                          background: '#f8fafc',
                          padding: '4px 0'
                        }}
                        onClick={() => setOpenOperationsModalItemIndex(idx)}
                      >
                        {item.operations && item.operations.length > 0 ? (
                          <>
                            <span style={{ color: '#2563eb', fontWeight: 600 }}>{item.operations.length} Operasyon</span>
                          </>
                        ) : (
                          <span style={{ color: '#aaa', fontSize: 13 }}>Yok</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          style={{
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 6,
                            padding: '4px 10px',
                            fontWeight: 700,
                            fontSize: 15,
                            cursor: 'pointer'
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </React.Fragment>
                  ))}
                    </div>
                    {/* Satır ekle butonu */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                      <button type="button" className={styles.saveButton} style={{ background: '#22c55e', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 24px', borderRadius: 10 }} onClick={handleAddItem}>
                        + Satır Ekle
                      </button>
                    </div>
                    <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                      <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setEditFormStep(1)}>
                        {language === 'tr' ? 'Geri' : 'Back'}
                      </button>
                      <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
      {openDrawingsModalId && (
        <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setOpenDrawingsModalId(null)}>
          <div style={{background:'#fff', padding:32, borderRadius:12, minWidth:320, minHeight:120, maxWidth:600, maxHeight:'80vh', overflowY:'auto', position:'relative'}} onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setOpenDrawingsModalId(null)} style={{position:'absolute', top:12, right:12, background:'none', border:'none', fontSize:22, cursor:'pointer'}}>×</button>
            <h3 style={{marginBottom:18}}>Çizimler</h3>
            {(() => {
              const workOrder = currentItems.find(w => w.ID === openDrawingsModalId);
              if (!workOrder || !workOrder.drawings || workOrder.drawings.length === 0) return <div>Çizim yok</div>;
              const d = workOrder.drawings[currentDrawingIndex];
              return (
                <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:18}}>
                  <img src={`http://localhost:5000${d.drawing_path}`} alt={d.drawing_no || `Çizim ${currentDrawingIndex+1}`} style={{width:260, height:260, objectFit:'contain', border:'1px solid #ddd', borderRadius:8}} />
                  <div style={{fontSize:13, color:'#64748b', marginTop:8}}>{d.drawing_no || `Çizim ${currentDrawingIndex+1}`}</div>
                  <div style={{fontSize:12, color:'#94a3b8'}}>Adet: {d.quantity}</div>
                  <div style={{display:'flex', alignItems:'center', gap:16, marginTop:16}}>
                    <button
                      disabled={currentDrawingIndex===0}
                      onClick={()=>setCurrentDrawingIndex(i=>i-1)}
                      style={{
                        fontSize: 22,
                        padding: '6px 18px',
                        borderRadius: 8,
                        border: `2px solid ${currentDrawingIndex===0 ? '#d1d5db' : '#2563eb'}`,
                        background: currentDrawingIndex===0 ? '#e5e7eb' : '#2563eb',
                        color: currentDrawingIndex===0 ? '#a1a1aa' : '#fff',
                        cursor: currentDrawingIndex===0 ? 'not-allowed' : 'pointer',
                        transition: 'background 0.2s, color 0.2s, border 0.2s',
                        outline: 'none',
                      }}
                      onMouseOver={e => { if(currentDrawingIndex!==0) e.currentTarget.style.background='#1d4ed8'; }}
                      onMouseOut={e => { if(currentDrawingIndex!==0) e.currentTarget.style.background='#2563eb'; }}
                    >
                      ←
                    </button>
                    <span style={{fontSize:14}}>{currentDrawingIndex+1} / {workOrder.drawings.length}</span>
                    <button
                      disabled={currentDrawingIndex===workOrder.drawings.length-1}
                      onClick={()=>setCurrentDrawingIndex(i=>i+1)}
                      style={{
                        fontSize: 22,
                        padding: '6px 18px',
                        borderRadius: 8,
                        border: `2px solid ${currentDrawingIndex===workOrder.drawings.length-1 ? '#d1d5db' : '#2563eb'}`,
                        background: currentDrawingIndex===workOrder.drawings.length-1 ? '#e5e7eb' : '#2563eb',
                        color: currentDrawingIndex===workOrder.drawings.length-1 ? '#a1a1aa' : '#fff',
                        cursor: currentDrawingIndex===workOrder.drawings.length-1 ? 'not-allowed' : 'pointer',
                        transition: 'background 0.2s, color 0.2s, border 0.2s',
                        outline: 'none',
                      }}
                      onMouseOver={e => { if(currentDrawingIndex!==workOrder.drawings.length-1) e.currentTarget.style.background='#1d4ed8'; }}
                      onMouseOut={e => { if(currentDrawingIndex!==workOrder.drawings.length-1) e.currentTarget.style.background='#2563eb'; }}
                    >
                      →
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
      {openDrawingsModalItemIndex !== null && (
        <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={()=>setOpenDrawingsModalItemIndex(null)}>
          <div style={{background:'#fff', padding:32, borderRadius:12, minWidth:320, minHeight:120, maxWidth:600, maxHeight:'80vh', overflowY:'auto', position:'relative'}} onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setOpenDrawingsModalItemIndex(null)} style={{position:'absolute', top:12, right:12, background:'none', border:'none', fontSize:22, cursor:'pointer'}}>×</button>
            <h3 style={{marginBottom:18}}>Çizimler</h3>
            <div>
              {editFormData.items[openDrawingsModalItemIndex].drawings && editFormData.items[openDrawingsModalItemIndex].drawings.length > 0 ? (
                editFormData.items[openDrawingsModalItemIndex].drawings.map((d, i) => (
                  <div key={i} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:8, marginBottom:18, position:'relative'}}>
                    <img src={d.drawing_path ? `http://localhost:5000${d.drawing_path}` : ''} alt={d.drawing_no || `Çizim ${i+1}`} style={{width:180, height:180, objectFit:'contain', border:'1px solid #ddd', borderRadius:8}} />
                    <div style={{fontSize:13, color:'#64748b', marginTop:8}}>{d.drawing_no || `Çizim ${i+1}`}</div>
                    <div style={{fontSize:12, color:'#94a3b8'}}>Adet: {d.quantity}</div>
                    <button onClick={() => {
                      setEditFormData(prev => {
                        const newItems = [...prev.items];
                        newItems[openDrawingsModalItemIndex].drawings = newItems[openDrawingsModalItemIndex].drawings.filter((_, idx) => idx !== i);
                        return { ...prev, items: newItems };
                      });
                    }} style={{marginTop:6, background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'4px 16px', cursor:'pointer', fontSize:14, alignSelf:'center'}}>Sil</button>
                  </div>
                ))
              ) : (
                <div>Çizim yok</div>
              )}
            </div>
            {/* Ekleme alanı */}
            <div style={{display:'flex', alignItems:'center', gap:12, marginTop:18}}>
              <input type="file" accept="image/*" onChange={async e => {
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
              }} />
            </div>
          </div>
        </div>
      )}
      {openOperationsModalItemIndex !== null && (
        <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={handleCloseOperationsModal}>
          <div style={{background:'#fff', padding:32, borderRadius:12, minWidth:320, minHeight:120, maxWidth:900, maxHeight:'80vh', overflowY:'auto', position:'relative'}} onClick={e=>e.stopPropagation()}>
            <button onClick={handleCloseOperationsModal} style={{position:'absolute', top:12, right:12, background:'none', border:'none', fontSize:22, cursor:'pointer'}}>×</button>
            <h3 style={{marginBottom:18}}>Operasyonlar</h3>
            {operationsLoading ? (
              <div style={{textAlign:'center', color:'#2563eb', fontWeight:600, fontSize:16, margin:'24px 0'}}>Yükleniyor...</div>
            ) : operationsError ? (
              <div style={{textAlign:'center', color:'#ef4444', fontWeight:600, fontSize:16, margin:'24px 0'}}>{operationsError}</div>
            ) : (
            <form className={styles.processMailForm} style={{width:'100%', background:'none', boxShadow:'none', border:'none', padding:0, margin:0, display:'block'}} onSubmit={e=>e.preventDefault()}>
              <table style={{width:'100%', borderCollapse:'collapse', marginBottom:18}}>
                <thead>
                  <tr>
                    {operationColumns.map(col => (
                      <th key={col.key} style={{background:'#347ab7', color:'#fff', fontWeight:700, fontSize:15, padding:'8px 6px', border:'1px solid #e0e7ef', textAlign:'center'}}>{col.label}</th>
                    ))}
                    <th style={{background:'#347ab7', color:'#fff', fontWeight:700, fontSize:15, padding:'8px 6px', border:'1px solid #e0e7ef', textAlign:'center'}}>Sil</th>
                  </tr>
                </thead>
                <tbody>
                  {editFormData.items[openOperationsModalItemIndex].operations && editFormData.items[openOperationsModalItemIndex].operations.filter(op => !op._deleted).length > 0 ? (
                    editFormData.items[openOperationsModalItemIndex].operations.map((op, i) => !op._deleted && (
                      <tr key={op.id || i}>
                        {operationColumns.map(col => (
                          <td key={col.key} style={{padding:'4px 4px', border:'1px solid #e0e7ef', background:'#f8fafc'}}>
                            <input
                              type="text"
                              value={op[col.key] || ''}
                              onChange={e => handleOperationInputChange(i, col.key, e.target.value)}
                              style={{ borderRadius: 6, border: '1.5px solid #dbeafe', padding: '7px 6px', fontSize: 14, minWidth: 80, width:'100%' }}
                            />
                          </td>
                        ))}
                        <td style={{textAlign:'center', border:'1px solid #e0e7ef', background:'#f8fafc'}}>
                          <button type="button" onClick={() => handleMarkDeleteOperation(op, i)} style={{ background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'4px 10px', fontWeight:700, fontSize:14, cursor:'pointer' }}>Sil</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan={operationColumns.length+1} style={{textAlign:'center', color:'#888', padding:'12px'}}>Operasyon yok</td></tr>
                  )}
                </tbody>
              </table>
              <div style={{display:'flex', alignItems:'center', gap:12, marginTop:8}}>
                <button type="button" onClick={handleAddOperation} style={{ background:'#2563eb', color:'#fff', border:'none', borderRadius:8, padding:'7px 18px', fontWeight:700, fontSize:15, cursor:'pointer' }}>+ Operasyon Ekle</button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default WorkOrdersManagementPage;