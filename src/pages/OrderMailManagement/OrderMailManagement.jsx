import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './OrderMailManagement.module.css';
import { FiSearch, FiFilter, FiDownload, FiRefreshCw, FiUser, FiCalendar, FiX, FiChevronLeft, FiMail, FiMoreHorizontal, FiTrash2, FiPlus as FiPlusIcon, FiCheckCircle, FiXCircle, FiCornerUpLeft, FiEdit, FiSave, FiList } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { useMsal } from "@azure/msal-react";
import { InteractionType, InteractionRequiredAuthError } from "@azure/msal-browser";
import { stripHtml, stripHtmlAndFooter, parseMailBody } from './utils/mailParsing';
import { formatDateInputValue } from './utils/date';
import axios from "axios";
import ReactDOM from 'react-dom';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import 'jszip/dist/jszip';
import Modal from './Modal';
import OperationsManagementModal from './modals/OperationsManagementModal';
import DrawingsModal from './modals/DrawingsModal';
import ExtraMaterialInfoModal from './modals/ExtraMaterialInfoModal';
import MailDetailModal from './modals/MailDetailModal';
import EditOrderModal from './modals/EditOrderModal';
import PartModal from './modals/PartModal';

// Translations object
import { calcPieceUnitWeight, calcWasteWeightWith1Percent, calcTotalQty, calcTalasAgirlik, calcParcaAdetFromHamBoyu, calcIslenmisAgirlik, calcGrossAmount, normalizeVolumeToMm3, normalizeSpecificWeight } from './utils/extraMaterialCalculations';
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

    // Column visibility
    showHideColumns: "Show/Hide Columns",
    clearColumnFilters: "Clear Column Filters",
    // Table title
    workOrdersTableTitle: "Orders Table",
    editWorkOrder: "Edit Order",
    // Table column headers
    completionPercentage: "Completion %",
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

    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    // Table title
    workOrdersTableTitle: "Siparişler Tablosu",
    editWorkOrder: "Sipariş Düzenle",
    // Table column headers
    completionPercentage: "Tamamlama %",
    drawings: "Çizimler",
    operations: "Operasyonlar",
    materials: "Malzemeler",
  }
};

// Tablo ve formda kullanılacak kolonlar
const columns = [
  "quoteNo", "quoteDate", "deadline", "documentNo", "customerProjectNo", "firstDeliveryDate", "revisedDelivery", "companyName", "completionPercentage"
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

 

// Tamamlanma yüzdesi hesaplama fonksiyonu
const calculateCompletionPercentage = async (workOrder) => {
  let percentage = 20; // Sipariş kaydedildi: %20
  
  try {
    // Parçalar kontrol et
    const itemsRes = await axios.get(`/api/order-mail-management/items/${workOrder.ID}`);
    const items = itemsRes.data || [];
    if (items.length > 0) {
      percentage += 25; // Parçalar eklendi: +%25
      
      // Her item için çizimler, operasyonlar ve malzemeleri kontrol et
      let hasDrawings = false;
      let hasOperations = false;
      let hasMaterials = false;
      
      for (const item of items) {
        // Çizimler kontrol et
        if (!hasDrawings) {
          const drawingsRes = await axios.get(`/api/order-mail-management/item-drawings/${item.id}`);
          if (drawingsRes.data && drawingsRes.data.length > 0) {
            hasDrawings = true;
          }
        }
        
        // Operasyonlar kontrol et
        if (!hasOperations) {
          const operationsRes = await axios.get(`/api/order-mail-management/item-operations/${item.id}`);
          if (operationsRes.data && operationsRes.data.length > 0) {
            hasOperations = true;
          }
        }
        
        // Malzemeler kontrol et
        if (!hasMaterials) {
          const materialsRes = await axios.get(`/api/order-mail-management/item-materials/${item.id}`);
          if (materialsRes.data && materialsRes.data.length > 0) {
            hasMaterials = true;
          }
        }
      }
      
      if (hasDrawings) percentage += 25; // Çizimler eklendi: +%25
      if (hasOperations) percentage += 15; // Operasyonlar eklendi: +%15
      if (hasMaterials) percentage += 15; // Malzemeler eklendi: +%15
    }
  } catch (error) {
    console.error('Error calculating completion percentage:', error);
  }
  
  return Math.min(percentage, 100); // Maximum %100
};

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
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [operations, setOperations] = useState([]);
  const [processes, setProcesses] = useState([]);

  // Fetch processes when component mounts
  useEffect(() => {
    const fetchProcesses = async () => {
      try {
        const response = await axios.get('/api/order-mail-management/processes');
        setProcesses(response.data);
      } catch (error) {
        console.error('Error fetching processes:', error);
      }
    };
    fetchProcesses();
  }, []);

  // Fetch operations when selectedItemId changes
  useEffect(() => {
    const fetchOperations = async () => {
      if (selectedItemId) {
        try {
          const response = await axios.get(`/api/order-mail-management/item-operations/${selectedItemId}`);
          setOperations(response.data);
        } catch (error) {
          console.error('Error fetching operations:', error);
        }
      }
    };
    fetchOperations();
  }, [selectedItemId]);

  // Operations fetching is already defined at the top of the component
  useEffect(() => {
    const fetchOperations = async () => {
      if (selectedItemId) {
        try {
          const response = await axios.get(`/api/order-mail-management/item-operations/${selectedItemId}`);
          setOperations(response.data);
        } catch (error) {
          console.error('Error fetching operations:', error);
        }
      }
    };
    fetchOperations();
  }, [selectedItemId]);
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
    operations: 140,
    materials: 140,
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

  // Handle file upload for quote link
  const handleQuoteLinkUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('quoteLink', file);

      const response = await fetch('/api/order-mail-management/upload-quote-link', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload failed:', errorText);
        throw new Error(`File upload failed: ${errorText}`);
      }

      const result = await response.json();
      console.log('Upload successful:', result);
      
      if (!result.filePath) {
        throw new Error('Server did not return a file path');
      }
      
      return result.filePath;
    } catch (error) {
      console.error('Error in handleQuoteLinkUpload:', error);
      throw error;
    }
  };
  
  
  // Tamamlanma yüzdelerini saklamak için state
  const [completionPercentages, setCompletionPercentages] = useState(() => {
    const saved = localStorage.getItem('completionPercentages');
    return saved ? JSON.parse(saved) : {};
  });

  // Gizlenen mailler state'i localStorage'dan yükle
  const [hiddenMails, setHiddenMails] = useState(() => {
    const saved = localStorage.getItem('hiddenMails');
    return saved ? JSON.parse(saved) : [];
  });

  // Tamamlanma yüzdelerini localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('completionPercentages', JSON.stringify(completionPercentages));
  }, [completionPercentages]);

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
      
      id: 'ID',
      // --- EKSTRA MALZEME ALANLARI ---
      OrigMat: 'orjMalz',
      Process: 'islem',
      Alternative: 'alternatif',
      Suggestion: 'oneri',

      DrawType: 'cekmeTipi',
      WallThick: 'etKal',
      Weight: 'agirlik',
      PieceQty: 'parcaAdet',
      TotalQty: 'toplamMiktar',
      // Fiyat alanları tekil hale getirildi (kurTuru+fiyat). Eski anahtarlar kaldırıldı.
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
      const workOrdersData = (res.data || []).map(toCamel);
      setWorkOrders(workOrdersData);
      
      // Tamamlanma yüzdelerini hesapla
      const newCompletionPercentages = {};
      for (const workOrder of workOrdersData) {
        const percentage = await calculateCompletionPercentage(workOrder);
        newCompletionPercentages[workOrder.ID] = percentage;
      }
      
      setCompletionPercentages(newCompletionPercentages);
      localStorage.setItem('completionPercentages', JSON.stringify(newCompletionPercentages));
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
        deadline: '', // Do not auto-fill, let user enter
        documentNo: '',
        customerProjectNo: subject || '',
        firstDeliveryDate: today,
        revisedDelivery: '',
        companyName,
        partCode: '',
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
    // Teslim tarihi zorunlu kontrolü
    if (!formData.deadline || formData.deadline.trim() === '') {
      toast.error(language === 'tr' ? 'Teslim tarihi zorunludur, lütfen doldurun!' : 'Delivery date is required, please fill it in!', {
        position: 'top-right',
        autoClose: 2500,
        theme: 'colored',
      });
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(true);
    try {
      // 2. Form verisini backend'e gönder
      const payload = toSnake({
        ...formData,
        revisedDelivery: null,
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
      // Malzeme state'lerini temizle
      setSelectedItemId(null);
      setSelectedGridMaterialTypeId('');
      setExtraFieldsDraft({});
      setDynamicProperties([]);
      setTempMaterialData(null);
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
    // Malzeme state'lerini temizle
    setSelectedItemId(null);
    setSelectedGridMaterialTypeId('');
    setExtraFieldsDraft({});
    setDynamicProperties([]);
    setTempMaterialData(null);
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

  // Handle Export - Save each order as a separate CSV file
  const handleExport = async () => {
    try {
      const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);
      const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);
      
      // Process each work order and download as separate file
      for (const workOrder of filteredAndSortedData) {
        // Skip if no quote number is available
        if (!workOrder.quoteNo) continue;
        
        // Create CSV content for this order
        const orderData = exportColumns.map(key => {
          let value = workOrder[key];
          return `"${String(getDisplayValue(value)).replace(/"/g, '""')}"`;
        });
        
        const csvContent = [
          headers.join(','),
          orderData.join(',')
        ].join('\n');
        
        // Add BOM for Excel compatibility
        const BOM = '\uFEFF';
        const csvContentWithBOM = BOM + csvContent;
        
        // Create a safe filename from the quote number
        const safeQuoteNo = String(workOrder.quoteNo || '').replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const fileName = `siparis_${safeQuoteNo || 'no_quote'}.csv`;
        
        // Create blob and download link for this file
        const blob = new Blob([csvContentWithBOM], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 100);
      }
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }, 0);
      
      // Show success message
      toast.success(language === 'tr' 
        ? 'Siparişler başarıyla dışa aktarıldı.' 
        : 'Orders exported successfully.');
      
    } catch (error) {
      console.error('Export failed:', error);
      toast.error(language === 'tr'
        ? 'Dışa aktarma sırasında bir hata oluştu.'
        : 'An error occurred during export.');
    }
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
        'firstDeliveryDate', 'revisedDelivery', 'companyName'
      ];
      
      requiredFields.forEach(field => {
        if (!editFormData[field] || editFormData[field].toString().trim() === '') {
          errors[field] = language === 'tr' ? 'Bu alan zorunludur' : 'This field is required';
        }
      });
      
      // Tarih alanları için özel kontrol
      const dateFields = ['quoteDate', 'deadline', 'firstDeliveryDate', 'revisedDelivery'];
      dateFields.forEach(field => {
        if (!editFormData[field] || editFormData[field].toString().trim() === '') {
          errors[field] = language === 'tr' ? 'Tarih seçiniz' : 'Please select a date';
        }
      });
      
      // Sayısal alanlar için kontrol
      const numericFields = [];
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
          // Operasyonlar kontrolü - artık zorunlu değil
          // if (!item.operations || item.operations.length === 0) {
          //   errors[`item_${index}_operations`] = language === 'tr' ? 'En az bir operasyon eklemelisiniz' : 'You must add at least one operation';
          // }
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
        documentNo: selectedWorkOrder.quoteNo ? `G-${selectedWorkOrder.quoteNo}` : selectedWorkOrder.documentNo,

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
          { partCode: '', oldPartCode: '', libalCode: '', quantity: '', batchQty: '', date: new Date().toISOString().split('T')[0], drawings: [], operations: [] }
        ]
      });
    } else {
      setEditFormData({
        items: [
          { partCode: '', oldPartCode: '', libalCode: '', quantity: '', batchQty: '', date: new Date().toISOString().split('T')[0], drawings: [], operations: [] }
        ]
      });
      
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
    
    // Evrak No alanını skip et - read-only
    if (name === 'documentNo') {
      return;
    }
    
    setEditFormData(prev => {
      const updated = { ...prev, [name]: value };
      
      // Teklif No değiştiğinde Evrak No'yu otomatik güncelle
      if (name === 'quoteNo') {
        updated.documentNo = value ? `G-${value}` : '';
      }
      
      return updated;
    });
    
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
    if (e) e.preventDefault(); // Form submit olarak çağrıldıysa prevent default yap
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
              // Operasyon tamamen boşsa skip et
              const hasAnyData = op.adetVar || op.kayipliSurec || op.islemeSuresi || 
                               op.verim || op.ayarSuresi || op.birimFiyat || op.tutar;
              
              if (!hasAnyData && (!op.processId || op.processId === 'undefined' || op.processId.toString().trim() === '')) {
                // Tamamen boş operasyon - skip et
                console.log('Skipping empty operation:', op);
                continue;
              }
              
              // Eğer veri varsa ama process_id yoksa hata ver
              if (hasAnyData && (!op.processId || op.processId === 'undefined' || op.processId.toString().trim() === '')) {
                console.error('Invalid process_id for operation with data:', op);
                toast.error(language === 'tr' ? 'Operasyon için geçerli bir süreç seçiniz!' : 'Please select a valid process for the operation!', {
                  position: 'top-right',
                  autoClose: 3000,
                  theme: 'colored',
                });
                continue; // Skip this operation
              }

              await axios.post('/api/order-mail-management/item-operations', {
                order_mail_item_id: itemId,
                process_id: op.processId.toString(), // nvarchar olarak gönder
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
              const updatePayload = {
                operation_name: op.operationName,
                adet_var: op.adetVar,
                kayipli_surec: op.kayipliSurec,
                isleme_suresi: op.islemeSuresi,
                verim: op.verim,
                ayar_suresi: op.ayarSuresi,
                birim_fiyat: op.birimFiyat,
                tutar: op.tutar
              };

              // Add process_id only if it's valid (nvarchar type)
              if (op.processId && op.processId !== 'undefined' && op.processId.toString().trim() !== '') {
                updatePayload.process_id = op.processId.toString();
              }

              await axios.put(`/api/order-mail-management/item-operations/${op.id}`, updatePayload);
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
      
      // Tamamlanma yüzdesini yeniden hesapla
      const updatedPercentage = await calculateCompletionPercentage(selectedWorkOrder);
      setCompletionPercentages(prev => ({
        ...prev,
        [selectedWorkOrder.ID]: updatedPercentage
      }));
      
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

  // (Manual add flow removed)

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
    { key: 'kurTuru', label: { tr: 'Kur Türü', en: 'Currency' }, type: 'text' },
    { key: 'fiyat', label: { tr: 'Fiyat', en: 'Price' }, type: 'number' },
    { key: 'teklifLink', label: { tr: 'Teklif Link', en: 'Quote Link' }, type: 'text' },
    { key: 'hacim', label: { tr: 'Hacim (mm³)', en: 'Volume (mm³)' }, type: 'number' },
    { key: 'islenmisAgirlik', label: { tr: 'İşl. Ağırlık', en: 'Proc. Weight' }, type: 'number' },
    { key: 'talasAgirlik', label: { tr: 'Talaş Ağırlık', en: 'Chip Weight' }, type: 'number' },
    { key: 'hamTutar', label: { tr: 'Ham Tutar', en: 'Gross Amount' }, type: 'number' },
    { key: 'netTutar', label: { tr: 'Net Tutar', en: 'Net Amount' }, type: 'number' },
  ];

  // 2. Add state for extra fields edit mode:
  const [extraFieldsEditMode, setExtraFieldsEditMode] = useState(false);
  const [extraFieldsDraft, setExtraFieldsDraft] = useState({});

  // Calculate İşlenmiş Ağırlık when hacim or özgül ağırlık changes
  // Talaş Ağırlığı when parcaAdet or islenmisAgirlik changes
  // Parça Adedi artık otomatik hesaplanmaz; kullanıcı girer
  useEffect(() => {
    const hacim = parseFloat(extraFieldsDraft.hacim) || 0;
    // Özgül ağırlığı standarda çek (g/mm³)
    const ozgulAgirlik = normalizeSpecificWeight(extraFieldsDraft.agirlik, 'g_per_mm3') || 0;
    const hamBoyu = parseFloat(extraFieldsDraft.hamBoyu) || 0;
    const islenmisAgirlik = parseFloat(extraFieldsDraft.islenmisAgirlik) || 0;
    
    // Calculate Parça Adedi via shared util
    const calculatedParcaAdet = calcParcaAdetFromHamBoyu(hamBoyu);
    
    // Calculate İşlenmiş Ağırlık via shared util
    // Hacim UI'da mm³ olarak giriliyor; ekstra dönüşüm gerekmiyor
    const hacimMm3 = normalizeVolumeToMm3(hacim, 'mm3');
    const calculatedIslenmisAgirlik = calcIslenmisAgirlik(hacimMm3, ozgulAgirlik);
    
    // Calculate Talaş Ağırlığı via shared util: pieceUnitWeight - processedWeight
    const talasAgirlikVal = calcTalasAgirlik(extraFieldsDraft?.pieceUnitWeight, calculatedIslenmisAgirlik);
    
    // Only update if the calculated values are valid numbers
    const updates = {};
    
    // Do not auto-update parcaAdet; user will input manually
    
    if (Number.isFinite(calculatedIslenmisAgirlik) && calculatedIslenmisAgirlik > 0) {
      updates.islenmisAgirlik = Number(calculatedIslenmisAgirlik).toFixed(4);
    }
    
    if (Number.isFinite(talasAgirlikVal)) {
      updates.talasAgirlik = Number(talasAgirlikVal).toFixed(2);
    }
    
    if (Object.keys(updates).length > 0) {
      setExtraFieldsDraft(prev => ({
        ...prev,
        ...updates
      }));
    }
  }, [extraFieldsDraft.hacim, extraFieldsDraft.agirlik, extraFieldsDraft.hamBoyu, extraFieldsDraft.islenmisAgirlik, extraFieldsDraft.pieceUnitWeight]);

  // --- Başlangıç: Yuvarlak, Kare, Lama, Boru exclusive gösterim ---
  const sectionKeys = ['yuvarlak', 'kare', 'lama', 'boru'];
  // Hangi inputa değer girildiğini bul
  const filledSectionKey = sectionKeys.find(key => extraFieldsDraft[key] && String(extraFieldsDraft[key]).trim() !== '' && !isNaN(Number(extraFieldsDraft[key])) && Number(extraFieldsDraft[key]) !== 0);
  // --- Bitiş: Yuvarlak, Kare, Lama, Boru exclusive gösterim ---

  // 3. When a work order is selected, load material data from new table:
  useEffect(() => {
    if (selectedWorkOrder && selectedItemId) {
      const loadMaterialData = async () => {
        try {
          const response = await axios.get(`/api/order-mail-management/item-materials/${selectedItemId}`);
          if (response.data && response.data.length > 0) {
            const materialData = response.data[0];
            // Normalize to Turkish UI keys used throughout the modal/UI
            const initialDraft = {
              orjMalz: materialData.originalMaterial || materialData.rawMaterialName || '',
              islem: materialData.process || '',
              alternatif: materialData.alternative || '',
              oneri: materialData.suggestion || '',

              cekmeTipi: materialData.drawType || '',
              hamBoyu: materialData.grossLength ?? '',
              agirlik: materialData.weight ?? '',
              parcaAdet: materialData.pieceQty ?? '',
              toplamMiktar: materialData.totalQty ?? '',
              // New fields
              originalSection: materialData.originalSection ?? materialData.OriginalSection ?? materialData.original_section ?? '',
              sectionUnitWeight: (materialData.sectionUnitWeight ?? materialData.SectionUnitWeight ?? materialData.section_unit_weight ?? ''),
              pieceUnitWeight: (materialData.pieceUnitWeight ?? materialData.PieceUnitWeight ?? materialData.piece_unit_weight ?? ''),
              wasteWeightWith1Percent: (materialData.wasteWeightWith1Percent ?? materialData.WasteWeightWith1Percent ?? materialData.waste_weight_with_1_percent ?? ''),
              quantityAt3000mm: materialData.quantityAt3000mm ?? '',
              chipSalePrice: materialData.chipSalePrice ?? '',
              // Raw material selection
              rawMaterialId: materialData.rawMaterialId ?? null,
              // Kur ve Fiyat tek alan mantığı   
              ...(() => {
                const priceTRY = materialData.priceTRY;
                const priceEuro = materialData.priceEuro;
                const priceDolar = materialData.priceDolar;
                const pricePaund = materialData.pricePaund;
                let kurTuru = 'TRY';
                let fiyat = '';
                if (priceTRY !== undefined && priceTRY !== null && String(priceTRY) !== '') {
                  kurTuru = 'TRY'; fiyat = priceTRY;
                } else if (priceEuro !== undefined && priceEuro !== null && String(priceEuro) !== '') {
                  kurTuru = 'EUR'; fiyat = priceEuro;
                } else if (priceDolar !== undefined && priceDolar !== null && String(priceDolar) !== '') {
                  kurTuru = 'USD'; fiyat = priceDolar;
                } else if (pricePaund !== undefined && pricePaund !== null && String(pricePaund) !== '') {
                  kurTuru = 'GBP'; fiyat = pricePaund;
                }
                return { kurTuru, fiyat };
              })(),
              teklifLink: materialData.quoteLink
                ? {
                  filePath: materialData.quoteLink,
                    fileName: materialData.quoteLink.split('/').pop() || 'Dosya',
                    isLoading: false,
                  }
                : '',
              hacim: materialData.volume ?? '',
              islenmisAgirlik: materialData.processedWeight ?? '',
              talasAgirlik: materialData.chipWeight ?? '',
              hamTutar: materialData.grossAmount ?? '',
              netTutar: materialData.netAmount ?? '',
            };
            setExtraFieldsDraft(initialDraft);
            setSelectedGridMaterialTypeId(materialData.materialTypeId);
          } else {
            // Yeni parça için boş form
            const initialDraft = {
              orjMalz: '',
              islem: '',
              alternatif: '',
              oneri: '',
              kesit: '',
              cekmeTipi: '',
              hamBoyu: '',
              agirlik: '',
              parcaAdet: '',
              toplamMiktar: '',
              originalSection: '',
              sectionUnitWeight: '',
              pieceUnitWeight: '',
              wasteWeightWith1Percent: '',
              quantityAt3000mm: '',
              chipSalePrice: '',
              fiyatEuro: '',
              fiyatTL: '',
              teklifLink: '',
              hacim: '',
              islenmisAgirlik: '',
              talasAgirlik: '',
              hamTutar: '',
              netTutar: '',
              kurTuru: 'TRY',
              fiyat: '',
              rawMaterialId: null,
            };
            setExtraFieldsDraft(initialDraft);
            setSelectedGridMaterialTypeId('');
          }
          setExtraFieldsEditMode(false);
        } catch (error) {
          console.error('Error loading material data:', error);
          // Yeni parça için boş form
          const initialDraft = {
            orjMalz: '',
            islem: '',
            alternatif: '',
            oneri: '',
            kesit: '',
            cekmeTipi: '',
            hamBoyu: '',
            agirlik: '',
            parcaAdet: '',
            toplamMiktar: '',
            fiyatEuro: '',
            fiyatTL: '',
            teklifLink: '',
            hacim: '',
            islenmisAgirlik: '',
            talasAgirlik: '',
            hamTutar: '',
            netTutar: '',
            kurTuru: 'TRY',
            fiyat: ''
          };
          setExtraFieldsDraft(initialDraft);
          setExtraFieldsEditMode(false);
        }
      };
      
      loadMaterialData();
    }
  }, [selectedWorkOrder, selectedItemId]);

  // Ek malzeme alanlarını yeni tabloya kaydet
  const handleExtraFieldsSave = async () => {
    if (!selectedWorkOrder) return;
    
    // Parça validasyonu yap (hem kaydedilmemiş hem de kaydedilmiş parçalar için)
    let currentItemId = selectedItemId;
    const items = editFormData.items || [];
    if (items.length === 0) {
      // ... (rest of the code remains the same)
    }
    try {
      // Önce mevcut malzeme kayıtlarını kontrol et
      const existingMaterials = await axios.get(`/api/order-mail-management/item-materials/${currentItemId}`);
      
      // Yeni malzeme verisi hazırla
      // Ensure computed fields are up-to-date (avoid race with UI effects) using shared utils
      const _suw = parseFloat(extraFieldsDraft?.sectionUnitWeight);
      const _hb = parseFloat(extraFieldsDraft?.hamBoyu);
      const _adet = parseFloat(extraFieldsDraft?.parcaAdet);
      const computedPieceUnitWeight = calcPieceUnitWeight(_suw, _hb) ?? (extraFieldsDraft?.pieceUnitWeight ?? null);
      const computedWasteWith1Percent = calcWasteWeightWith1Percent(_suw, _adet) ?? (extraFieldsDraft?.wasteWeightWith1Percent ?? null);
      // Recompute totalQty (kg)
      const selQty = (editFormData?.items || []).find(i => i.id === selectedItemId)?.quantity;
      const _qty = parseFloat(selQty);
      const puwForTotal = Number.isFinite(computedPieceUnitWeight) ? computedPieceUnitWeight : parseFloat(extraFieldsDraft?.pieceUnitWeight);
      const computedTotalQty = calcTotalQty(_qty, puwForTotal) ?? (extraFieldsDraft?.toplamMiktar ?? null);

      // Recompute grossAmount (hamTutar) using Section Unit Weight per Excel formula
      const _fiyat = parseFloat(extraFieldsDraft?.fiyat);
      const suwForGross = Number.isFinite(_suw) ? _suw : parseFloat(extraFieldsDraft?.sectionUnitWeight);
      const computedGrossAmount = calcGrossAmount(_fiyat, suwForGross, _adet) ?? (extraFieldsDraft?.hamTutar ?? null);

      // helpers to normalize values
      const numOrNull = (v) => {
        const n = typeof v === 'number' ? v : parseFloat(v);
        return Number.isFinite(n) ? n : null;
      };
      const intOrNull = (v) => {
        const n = typeof v === 'number' ? v : parseInt(v, 10);
        return Number.isFinite(n) ? n : null;
      };
      const strOrEmpty = (v) => (v == null ? '' : String(v));

      const materialData = {
        orderMailItemId: currentItemId,
        materialTypeId: intOrNull(selectedGridMaterialTypeId || (selectedWorkOrder && selectedWorkOrder.MaterialTypeId)),
        originalMaterial: strOrEmpty(extraFieldsDraft.orjMalz),
        originalSection: strOrEmpty(extraFieldsDraft.originalSection),
        sectionUnitWeight: numOrNull(extraFieldsDraft.sectionUnitWeight),
        pieceUnitWeight: numOrNull(computedPieceUnitWeight),
        wasteWeightWith1Percent: numOrNull(computedWasteWith1Percent),
        quantityAt3000mm: numOrNull(extraFieldsDraft.quantityAt3000mm),
        chipSalePrice: numOrNull(extraFieldsDraft.chipSalePrice),
        rawMaterialId: intOrNull(extraFieldsDraft.rawMaterialId),
        process: strOrEmpty(extraFieldsDraft.islem),
        alternative: strOrEmpty(extraFieldsDraft.alternatif),
        suggestion: strOrEmpty(extraFieldsDraft.oneri),

        drawType: strOrEmpty(extraFieldsDraft.cekmeTipi),
        grossLength: numOrNull(extraFieldsDraft.hamBoyu),
        weight: numOrNull(extraFieldsDraft.agirlik),
        pieceQty: numOrNull(extraFieldsDraft.parcaAdet),
        totalQty: numOrNull(computedTotalQty),
        netAmount: numOrNull(extraFieldsDraft?.netTutar),
        priceEuro: (extraFieldsDraft.kurTuru === 'EUR') ? numOrNull(extraFieldsDraft.fiyat) : null,
        priceTRY: (extraFieldsDraft.kurTuru === 'TRY') ? numOrNull(extraFieldsDraft.fiyat) : null,
        priceDolar: (extraFieldsDraft.kurTuru === 'USD') ? numOrNull(extraFieldsDraft.fiyat) : null,
        pricePaund: (extraFieldsDraft.kurTuru === 'GBP') ? numOrNull(extraFieldsDraft.fiyat) : null,
        quoteLink: typeof extraFieldsDraft.teklifLink === 'object' ? extraFieldsDraft.teklifLink.filePath : strOrEmpty(extraFieldsDraft.teklifLink),
        volume: numOrNull(extraFieldsDraft.hacim),
        processedWeight: numOrNull(extraFieldsDraft.islenmisAgirlik),
        chipWeight: numOrNull(extraFieldsDraft.talasAgirlik),
        grossAmount: numOrNull(computedGrossAmount),
        
      };

      if (existingMaterials.data && existingMaterials.data.length > 0) {
        // Mevcut kayıt varsa güncelle
        await axios.put(`/api/order-mail-management/item-materials/${existingMaterials.data[0].id}`, materialData);
      } else {
        // Yeni kayıt oluştur
        await axios.post('/api/order-mail-management/item-materials', materialData);
      }

      // --- DİNAMİK PROPERTY DEĞERLERİNİ KAYDET ---
if (selectedGridMaterialTypeId && Array.isArray(dynamicProperties)) {
  for (const prop of dynamicProperties) {
    if (prop.value !== undefined && prop.value !== null && prop.value !== '') {
      await axios.post('/api/material-property-values', {
              orderMailItemId: currentItemId,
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
      
      setWorkOrders(prev => prev.map(w => w.ID === selectedWorkOrder.ID ? { ...w, extraFields: { ...extraFieldsDraft } } : w));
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
  
  // Geçici malzeme verilerini saklamak için
  const [tempMaterialData, setTempMaterialData] = useState(null);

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
    if (selectedWorkOrder && selectedItemId && selectedGridMaterialTypeId) {
      axios.get(`/api/material-property-values?orderMailItemId=${selectedItemId}&materialTypeId=${selectedGridMaterialTypeId}`)
        .then(res => {      
          // 1) State: dynamicProperties'i doldur
          setDynamicProperties(props =>
            props.map(p => {
              const found = res.data.find(v => String(v.propertyId) === String(p.id || p.Id));
              return found ? { ...p, value: found.value } : p;
            })
          );

          // 2) extraFieldsDraft içine dynamic_<id> anahtarlarını da yansıt (boş olmayan gelen değerleri ekle)
          if (Array.isArray(res.data) && res.data.length > 0) {
            const updates = {};
            res.data.forEach(v => {
              const dynKey = `dynamic_${v.propertyId}`;
              if (v.value !== undefined && v.value !== null && String(v.value).trim() !== '') {
                updates[dynKey] = v.value;
              }
            });
            if (Object.keys(updates).length > 0) {
              setExtraFieldsDraft(prev => ({ ...prev, ...updates }));
            }
          }
        });
    }
  }, [selectedWorkOrder, selectedItemId, selectedGridMaterialTypeId]);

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

  // Modal açıkken arka sayfanın scroll olmasını engelle
  useEffect(() => {
    const isAnyModalOpen = showExtraFieldsModal || openDrawingsModalId || showProcessForm || editFormData;
    
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    // Cleanup function - component unmount olduğunda overflow'u geri al
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [showExtraFieldsModal, openDrawingsModalId, showProcessForm, editFormData]);

  // Ekstra malzeme alanlarını snake_case'e çeviren yardımcı fonksiyon
  function extraFieldsDraftToSnake(draft) {
    // Turkish and English variants mapping. We read from either the Turkish UI keys
    // or any English camelCase keys that might exist in draft for backward compatibility.
    const fieldMap = [
      { tr: 'orjMalz', en: 'originalMaterial', out: 'OrigMat' },
      { tr: 'islem', en: 'process', out: 'Process' },
      { tr: 'alternatif', en: 'alternative', out: 'Alternative' },
      { tr: 'oneri', en: 'suggestion', out: 'Suggestion' },
      { tr: 'cekmeTipi', en: 'drawType', out: 'DrawType' },
      { tr: 'hamBoyu', en: 'grossLength', out: 'GrossLength' },
      { tr: 'agirlik', en: 'weight', out: 'Weight' },
      { tr: 'parcaAdet', en: 'pieceQty', out: 'PieceQty' },
      { tr: 'toplamMiktar', en: 'totalQty', out: 'TotalQty' },
      { tr: 'teklifLink', en: 'quoteLink', out: 'QuoteLink' },
      { tr: 'hacim', en: 'volume', out: 'Volume' },
      { tr: 'islenmisAgirlik', en: 'processedWeight', out: 'ProcWeight' },
      { tr: 'talasAgirlik', en: 'chipWeight', out: 'ChipWeight' },
      { tr: 'hamTutar', en: 'grossAmount', out: 'GrossAmount' },
      { tr: 'netTutar', en: 'netAmount', out: 'NetAmount' },
      // Extra material details stored on item-materials but also merged to main payload for consistency
      { tr: 'originalSection', en: 'originalSection', out: 'OriginalSection' },
      { tr: 'sectionUnitWeight', en: 'sectionUnitWeight', out: 'SectionUnitWeight' },
      { tr: 'pieceUnitWeight', en: 'pieceUnitWeight', out: 'PieceUnitWeight' },
      { tr: 'wasteWeightWith1Percent', en: 'wasteWeightWith1Percent', out: 'WasteWeightWith1Percent' },
      { tr: 'quantityAt3000mm', en: 'quantityAt3000mm', out: 'QuantityAt3000mm' },
      { tr: 'chipSalePrice', en: 'chipSalePrice', out: 'ChipSalePrice' },
    ];
    const out = {};
    const d = draft || {};
    fieldMap.forEach(({ tr, en, out: outKey }) => {
      let val = d[tr];
      if (val === undefined || val === null || val === '') {
        val = d[en];
      }
      if (val !== undefined && val !== null && val !== '') {
        // Special handling for file/link objects
        if ((tr === 'teklifLink' || en === 'quoteLink') && typeof val === 'object') {
          out[outKey] = val.filePath || val.url || '';
        } else {
          out[outKey] = val;
        }
      }
    });

    // Append dynamic properties
    dynamicProperties.forEach((prop, idx) => {
      const key = `dynamic_${prop.id || idx}`;
      if (d[key] !== undefined && d[key] !== null && d[key] !== '') {
        out[`Dynamic_${prop.measureName}`] = d[key];
      }
    });

    return out;
  }

  const [editableFields, setEditableFields] = useState({});

  // 1. Grid input style değişkeni ekle (bileşenin başına, return'dan önce):
  const inputStyle = {
    borderRadius: 6,
    border: '1px solid #dbeafe',
    padding: '14px 16px',
    fontSize: 16,
    background: '#f1f5f9',
    color: '#1e293b',
    outline: 'none',
    transition: 'border 0.2s',
    boxShadow: '0 1px 2px rgba(30,41,59,0.04)',
    width: '100%',
    minWidth: 0
  };

  // Hata durumunda input style'ı
  const getInputStyle = (hasError, isDateInput = false) => {
    const baseStyle = {
      ...inputStyle,
      border: hasError ? '2px solid #ef4444' : '1px solid #dbeafe',
      background: hasError ? '#fef2f2' : '#f1f5f9',
      boxShadow: hasError ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 2px rgba(30,41,59,0.04)',
      fontSize: 16,
      padding: isDateInput ? '14px 4px 14px 32px' : '14px 16px',
      position: isDateInput ? 'relative' : 'static'
    };
    
    return baseStyle;
  };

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
      // Bugünün tarihi (YYYY-MM-DD formatında)
      const today = new Date().toISOString().split('T')[0];
      
      // Optionally, you can set a loading state here
      const res = await axios.post('/api/order-mail-management/items', {
        order_mail_id: editFormData.ID, // make sure this is set
        part_code: '',
        old_part_code: '',
        libal_code: '',
        yearly_quantity: '',
        batch_qty: '',
        date: today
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
            date: today,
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

  // Fetch processes is already defined at the top of the component
  useEffect(() => {
    const fetchProcesses = async () => {
      try {
        const response = await axios.get('/api/order-mail-management/processes');
        setProcesses(response.data);
      } catch (error) {
        console.error('Error fetching processes:', error);
        toast.error(language === 'tr' ? 'Operasyon listesi yüklenemedi!' : 'Failed to load operations list!');
      }
    };
    fetchProcesses();
  }, []);

  // Define the columns for operations as per user request
  const operationColumns = [
    { 
      key: 'processId', // Frontend'de processId kullanıyoruz
      label: 'OPERASYON TANIMI',
      type: 'select',
      options: processes.map(p => ({ value: p.ID.toString(), label: p.processName })) // String olarak value
    },
    { key: 'islemeSuresi', label: 'İŞLEM SÜRESİ', type: 'number' },
    { key: 'verim', label: 'VERİM %', type: 'number' },
    { key: 'ayarSuresi', label: 'AYAR SÜRESİ SAAT', type: 'number' },
    { key: 'birimFiyat', label: 'BİRİM FİYAT', type: 'number' },
    { key: 'adetVar', label: 'ADET/VAR', type: 'number' },
    { key: 'kayipliSurec', label: 'KAYIPLI İŞLEME SÜRECİ', type: 'number' },
    { key: 'tutar', label: 'TUTAR', type: 'number' },
  ];
  const emptyOperation = {
    processId: '', // process_id alanını ekle (nvarchar)
    processName: '',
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
    processId: op.process_id, // process_id alanını ekle
    processName: op.processName, // processName alanını ekle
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
    // Yeni operasyon hem editFormData hem de operations state'ine eklenir
    const newOperation = { ...emptyOperation };
    
    setEditFormData(prev => {
      const newItems = [...prev.items];
      newItems[openOperationsModalItemIndex].operations = [
        ...(newItems[openOperationsModalItemIndex].operations || []),
        newOperation
      ];
      return { ...prev, items: newItems };
    });

    // operations state'ini de güncelle (ana UI için)
    setOperations(prev => [
      ...prev,
      newOperation
    ]);
  };

  // Process ID'sini process ismine çeviren fonksiyon
  const getProcessNameById = (processId) => {
    if (!processId) return '';
    const process = processes.find(p => p.ID.toString() === processId.toString());
    return process ? process.processName : processId;
  };

  // Update operation
  const handleUpdateOperation = async (operationId, field, value) => {
    try {
      // Operation ID validation
      if (!operationId || operationId === 'undefined' || operationId === undefined) {
        console.error('Invalid operation ID:', operationId);
        toast.error(language === 'tr' ? 'Operasyon ID geçersiz!' : 'Invalid operation ID!');
        return;
      }

      // Eğer değer undefined veya null ise güncellemeyi iptal et
      if (value === undefined || value === null) {
        console.warn(`Skipping update for field ${field} because value is ${value}`);
        return;
      }

      let updateData = {};
      
      // processId için özel işlem (frontend field name)
      if (field === 'processId') {
        if (!value && value !== 0) {
          console.error('Invalid processId value:', value);
          return;
        }
        updateData.process_id = value.toString(); // Backend'e sadece process_id olarak gönder
      } else {
        updateData[field] = value; // Diğer alanlar için normal field name kullan
      }

      // Tutar hesapla
      if (field === 'adetVar' || field === 'birimFiyat') {
        const numValue = Number(value);
        if (!isNaN(numValue)) {
          updateData.tutar = numValue * Number(field === 'adetVar' ? 
            operations.find(op => op.id === opId)?.birimFiyat : 
            operations.find(op => op.id === opId)?.adetVar
          );
        }
      }

      await axios.put(`/api/order-mail-management/item-operations/${opId}`, updateData);
      
      // Eğer processId güncellendiyse, operations state'ini güncelle ve processName'i Processes tablosundan al
      if (field === 'processId') {
        const selectedProcess = processes.find(p => p.ID.toString() === value.toString());
        setOperations(prev => prev.map(op => {
          if (op.id === opId) {
            return { 
              ...op, 
              processId: value.toString(), // Frontend'de processId olarak sakla
              processName: selectedProcess ? selectedProcess.processName : '' 
            };
          }
          return op;
        }));
      } else {
        setOperations(prev => prev.map(op => {
          if (op.id === opId) {
            return { ...op, [field]: value };
          }
          return op;
        }));
      }

    } catch (err) {
      console.error('Error updating operation:', err);
      toast.error(language === 'tr' ? 'Operasyon güncellenemedi!' : 'Failed to update operation');
    }
  };

  // Delete operation
  const handleDeleteOperation = async (opId) => {
    if (!opId) return;
    
    try {
      // Show confirmation dialog
      const confirmDelete = window.confirm('Bu operasyonu silmek istediğinizden emin misiniz?');
      if (!confirmDelete) return;
      
      // Delete from database
      await axios.delete(`/api/order-mail-management/item-operations/${opId}`);
      
      // Update local state
      setEditFormData(prev => {
        const newItems = [...prev.items];
        if (newItems[openOperationsModalItemIndex]?.operations) {
          newItems[openOperationsModalItemIndex].operations = newItems[openOperationsModalItemIndex].operations.filter(op => op.id !== opId);
        }
        return { ...prev, items: newItems };
      });
      
      // Show success message
      toast.success('Operasyon başarıyla silindi.');
      
    } catch (error) {
      console.error('Error deleting operation:', error);
      toast.error('Operasyon silinirken bir hata oluştu.');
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
    if (openOperationsModalItemIndex === null) return;
    
    try {
      const currentItem = editFormData.items[openOperationsModalItemIndex];
      if (!currentItem?.id) return;
      
      // Get the current operations for this item
      const operations = currentItem.operations || [];
      
      // Save each operation
      for (const op of operations) {
        // Skip empty operations
        if (!op.processId) continue;
        
        // Prepare the operation data for the API
        const operationData = {
          order_mail_item_id: currentItem.id,
          process_id: op.processId,
          operation_name: op.operationName || '',
          adet_var: op.adetVar ? parseFloat(op.adetVar) : null,
          kayipli_surec: op.kayipliSurec ? parseFloat(op.kayipliSurec) : null,
          isleme_suresi: op.islemeSuresi ? parseFloat(op.islemeSuresi) : null,
          verim: op.verim ? parseFloat(op.verim) : null,
          ayar_suresi: op.ayarSuresi ? parseFloat(op.ayarSuresi) : null,
          birim_fiyat: op.birimFiyat ? parseFloat(op.birimFiyat) : null,
          tutar: op.tutar ? parseFloat(op.tutar) : null
        };
        
        // Remove undefined values
        Object.keys(operationData).forEach(key => {
          if (operationData[key] === undefined) {
            delete operationData[key];
          }
        });
        
        if (op.id) {
          // Update existing operation
          await axios.put(`/api/order-mail-management/item-operations/${op.id}`, operationData);
        } else {
          // Create new operation
          await axios.post('/api/order-mail-management/item-operations', operationData);
        }
      }
      
      // Show success message
      toast.success('Operasyonlar başarıyla kaydedildi.');
      
      // Close the modal
      setOpenOperationsModalItemIndex(null);
      
      // Refresh the operations data
      if (editFormData.items[openOperationsModalItemIndex]?.id) {
        const response = await axios.get(
          `/api/order-mail-management/item-operations/${editFormData.items[openOperationsModalItemIndex].id}`
        );
        
        setEditFormData(prev => {
          const newItems = [...prev.items];
          newItems[openOperationsModalItemIndex].operations = response.data;
          return { ...prev, items: newItems };
        });
      }
      
    } catch (error) {
      console.error('Error saving operations:', error);
      toast.error('Operasyonlar kaydedilirken bir hata oluştu.');
    }
  };

  // 5. input değişikliğinde sadece local state'i güncelle (yeni operasyonlar için)
  const handleOperationInputChange = (i, col, value) => {
    setEditFormData(prev => {
      const newItems = [...prev.items];
      const newOps = [...newItems[openOperationsModalItemIndex].operations];
      
      // Update the changed field
      newOps[i] = { ...newOps[i], [col]: value, _dirty: true };
      
      // If islemeSuresi or verim is updated, automatically calculate kayipliSurec
      if (col === 'islemeSuresi' || col === 'verim' || col === 'birimFiyat' || col === 'ayarSuresi') {
        const islemeSuresi = parseFloat(newOps[i].islemeSuresi || 0);
        const verim = parseFloat(newOps[i].verim || 100);
        const birimFiyat = parseFloat(newOps[i].birimFiyat || 0);
        const ayarSuresi = parseFloat(newOps[i].ayarSuresi || 0);
        const partiMiktari = parseFloat(editFormData.items[openOperationsModalItemIndex]?.batchQty || 0);
        
        // Calculate kayipliSurec = islemeSuresi / (verim / 100)
        // Only calculate if both values are valid numbers
        if (!isNaN(islemeSuresi) && !isNaN(verim) && verim > 0) {
          const kayipliSurec = (islemeSuresi / (verim / 100)).toFixed(2);
          newOps[i].kayipliSurec = kayipliSurec;
          
          // Calculate adetVar = 9 * 3600 / kayipliSurec when kayipliSurec is valid
          if (!isNaN(parseFloat(kayipliSurec)) && parseFloat(kayipliSurec) > 0) {
            const adetVar = Math.floor((9 * 3600) / parseFloat(kayipliSurec));
            newOps[i].adetVar = adetVar.toString();
          } else {
            newOps[i].adetVar = '';
          }
          
          // Calculate tutar = (birimFiyat * kayipliSurec / 60) + (birimFiyat * 60 * ayarSuresi / partiMiktari)
          if (!isNaN(birimFiyat) && !isNaN(ayarSuresi) && !isNaN(partiMiktari) && partiMiktari > 0) {
            const tutar = (birimFiyat * parseFloat(kayipliSurec) / 60) + (birimFiyat * 60 * ayarSuresi / partiMiktari);
            newOps[i].tutar = tutar.toFixed(2);
          } else if (!isNaN(birimFiyat) && !isNaN(parseFloat(kayipliSurec))) {
            // If we can't calculate the full formula, at least calculate the first part
            const tutar = (birimFiyat * parseFloat(kayipliSurec) / 60);
            newOps[i].tutar = tutar.toFixed(2);
          } else {
            newOps[i].tutar = '';
          }
        } else if (verim === 0) {
          // Handle division by zero case
          newOps[i].kayipliSurec = '0.00';
          newOps[i].adetVar = '';
          newOps[i].tutar = '';
        } else if (isNaN(islemeSuresi) || isNaN(verim)) {
          // If either value is not a valid number, clear all calculated fields
          newOps[i].kayipliSurec = '';
          newOps[i].adetVar = '';
          newOps[i].tutar = '';
        }
      }
      
      newItems[openOperationsModalItemIndex].operations = newOps;
      return { ...prev, items: newItems };
    });
  };

  // State'ler
  const [allExtraFields, setAllExtraFields] = useState([]);
  
  // allExtraFields'i güncelle - Artık tek sayfa kullanıyoruz
  useEffect(() => {
    const newFields = [
      // Temel alanlar
      { key: 'orjMalz', label: { tr: 'Orj. Malz.', en: 'Orig. Mat.' }, type: 'text' },
      { key: 'islem', label: { tr: 'İlave Şartlar / Isıl İşlem', en: 'Additional Conditions / Heat Treatment' }, type: 'text' },
      { key: 'alternatif', label: { tr: 'Alternatif Malzeme', en: 'Alternative Material' }, type: 'text' },
      { key: 'oneri', label: { tr: 'Önerilen Malzemedeki Ek Şartlar', en: 'Additional Conditions in Recommended Material' }, type: 'text' },
      // Çekme Tipi alanı - Dropdown olarak güncellendi
      { 
        key: 'cekmeTipi', 
        label: { tr: 'Çekme Tipi', en: 'Draw Type' }, 
        type: 'select',
        options: [
          { value: 'Sıcak', label: { tr: 'Sıcak', en: 'Hot' } },
          { value: 'Soğuk', label: { tr: 'Soğuk', en: 'Cold' } }
        ]
      },
      // Dinamik özellikler
      ...dynamicProperties.map((prop, idx) => ({
        key: `dynamic_${prop.id || idx}`,
        label: { tr: prop.measureName, en: prop.measureName },
        type: 'text',
        isDynamic: true,
        value: prop.value,
        idx,
        id: prop.id
      }))
    ];
    setAllExtraFields(newFields);
  }, [dynamicProperties]);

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
        {/* Removed manual add button */}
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
                className={styles.editButton}
                style={{ marginRight: 8 }}
                onClick={async () => {
                  // Önce edit form datasını hazırla
                  const formatDate = (val) => {
                    if (!val) return '';
                    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
                    if (val instanceof Date) return val.toISOString().slice(0, 10);
                    if (typeof val === 'string' && val.length >= 10) return val.slice(0, 10);
                    return val;
                  };

                  if (selectedWorkOrder) {
                    // OrderMailItems'ı çek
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
                        items[i].operations = operationsRes.data || [];
                      }
                    } catch (err) {
                      console.error('Error fetching items:', err);
                      items = [];
                    }

                    setEditFormData({
                      ...selectedWorkOrder,
                      quoteDate: formatDate(selectedWorkOrder.quoteDate),
                      deadline: formatDate(selectedWorkOrder.deadline),
                      firstDeliveryDate: formatDate(selectedWorkOrder.firstDeliveryDate),
                      date: formatDate(selectedWorkOrder.date),
                      revisedDelivery: formatDate(selectedWorkOrder.revisedDelivery),
                      items: items.length > 0 ? items.map(item => ({
                        id: item.id,
                        partCode: item.part_code,
                        oldPartCode: item.old_part_code || '',
                        libalCode: item.libal_code,
                        quantity: item.yearly_quantity,
                        batchQty: item.batch_qty,
                        date: formatDate(item.date),
                        drawings: item.drawings || [],
                        operations: item.operations || []
                      })) : [
                        { partCode: '', oldPartCode: '', libalCode: '', quantity: '', batchQty: '', date: '', drawings: [], operations: [] }
                      ]
                    });
                  }

                  // Sonra edit modu ve adımı ayarla
                  setIsEditMode(true);
                  setEditFormStep(2); // Direkt olarak parça tablosuna git
                }}
              >
                <FiList style={{ marginRight: 6, fontSize: 18, verticalAlign: 'middle' }} />
                {language === 'tr' ? 'Parçalar' : 'Parts'}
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
          <ExtraMaterialInfoModal
            isOpen={showExtraFieldsModal}
            onClose={() => setShowExtraFieldsModal(false)}
            language={language}
            extraFieldColumns={allExtraFields}
            selectedGridMaterialTypeId={selectedGridMaterialTypeId}
            setSelectedGridMaterialTypeId={setSelectedGridMaterialTypeId}
            dynamicProperties={dynamicProperties}
            setDynamicProperties={setDynamicProperties}
            allExtraFields={allExtraFields}
            setAllExtraFields={setAllExtraFields}
            materialTypes={materialTypes}
            showAddMaterialType={showAddMaterialType}
            setShowAddMaterialType={setShowAddMaterialType}
            newMaterialTypeName={newMaterialTypeName}
            setNewMaterialTypeName={setNewMaterialTypeName}
            handleAddMaterialType={handleAddMaterialType}
            newPropertyName={newPropertyName}
            setNewPropertyName={setNewPropertyName}
            extraFieldsEditMode={extraFieldsEditMode}
            setExtraFieldsEditMode={setExtraFieldsEditMode}
            extraFieldsDraft={extraFieldsDraft}
            setExtraFieldsDraft={setExtraFieldsDraft}
            handleQuoteLinkUpload={handleQuoteLinkUpload}
            handleExtraFieldsEdit={handleExtraFieldsEdit}
            handleExtraFieldsSave={handleExtraFieldsSave}
            selectedItemQuantity={(editFormData?.items || []).find(i => i.id === selectedItemId)?.quantity}
          />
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
                          data-column={key}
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
                              {key === 'completionPercentage' ? (
                                <div style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px'
                                }}>
                                  <div style={{
                                    width: '60px',
                                    height: '8px',
                                    background: '#e5e7eb',
                                    borderRadius: '4px',
                                    overflow: 'hidden'
                                  }}>
                                    <div style={{
                                      width: `${completionPercentages[workOrder.ID] || 20}%`,
                                      height: '100%',
                                      background: `linear-gradient(90deg, 
                                        ${(completionPercentages[workOrder.ID] || 20) < 30 ? '#ef4444' : 
                                          (completionPercentages[workOrder.ID] || 20) < 60 ? '#f59e0b' : 
                                          (completionPercentages[workOrder.ID] || 20) < 90 ? '#3b82f6' : '#10b981'} 0%, 
                                        ${(completionPercentages[workOrder.ID] || 20) < 30 ? '#dc2626' : 
                                          (completionPercentages[workOrder.ID] || 20) < 60 ? '#d97706' : 
                                          (completionPercentages[workOrder.ID] || 20) < 90 ? '#1d4ed8' : '#059669'} 100%)`,
                                      borderRadius: '4px',
                                      transition: 'width 0.3s ease'
                                    }}></div>
                                  </div>
                                  <span style={{
                                    fontSize: '12px',
                                    fontWeight: '600',
                                    color: (completionPercentages[workOrder.ID] || 20) < 30 ? '#ef4444' : 
                                           (completionPercentages[workOrder.ID] || 20) < 60 ? '#f59e0b' : 
                                           (completionPercentages[workOrder.ID] || 20) < 90 ? '#3b82f6' : '#10b981'
                                  }}>
                                    {completionPercentages[workOrder.ID] || 20}%
                                  </span>
                                </div>
                              ) : key === 'drawingNo' && workOrder[key] && typeof workOrder[key] === 'string' && isImageFile(workOrder[key]) ? (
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
        <MailDetailModal
          isOpen={showProcessForm}
          mail={processingMail}
          onClose={() => { setShowProcessForm(false); setProcessingMail(null); }}
          onSubmit={() => handleFormSubmit({ preventDefault: () => {} })}
          formData={formData}
          onFormChange={(newData) => setFormData(newData)}
          isSubmitting={isSubmitting}
        />
      )}
      {deleteModalOpen && (
        <Modal open={deleteModalOpen} onClose={cancelDeleteWorkOrder} title={language === 'tr' ? 'İş Emrini Sil' : 'Delete Work Order'} width={400}>
            <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 18 }}>{language === 'tr' ? 'İş Emrini Sil' : 'Delete Work Order'}</h3>
            <p style={{ color: '#475569', fontSize: 16, marginBottom: 24 }}>{language === 'tr' ? 'Bu iş emrini silmek istediğinize emin misiniz?' : 'Are you sure you want to delete this work order?'}</p>
            <div style={{ display: 'flex', gap: 18, justifyContent: 'center', width: '100%' }}>
              <button className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={cancelDeleteWorkOrder}>{language === 'tr' ? 'Vazgeç' : 'Cancel'}</button>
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
      {isEditMode && editFormStep === 1 && (
        <EditOrderModal
          isOpen={isEditMode}
          onClose={handleEditCancel}
          onSave={handleEditSave}
          language={language}
          t={t}
          formData={editFormData}
          onChange={handleEditFormChange}
          errors={editFormErrors}
          showValidationErrors={showValidationErrors}
          setShowValidationErrors={setShowValidationErrors}
          validateForm={validateEditForm}
          isSubmitting={isSubmitting}
          formatDateInputValue={formatDateInputValue}
        />
      )}
      {isEditMode && editFormStep === 2 && (
        <PartModal
          isOpen={isEditMode}
          onClose={handleEditCancel}
          language={language}
          t={t}
          items={editFormData.items}
          onItemChange={handleItemChange}
          errors={editFormErrors}
          showValidationErrors={showValidationErrors}
          getInputStyle={getInputStyle}
          inputStyle={inputStyle}
          formatDateInputValue={formatDateInputValue}
          onOpenDrawings={(idx) => setOpenDrawingsModalItemIndex(idx)}
          onOpenOperations={(idx) => setOpenOperationsModalItemIndex(idx)}
          onOpenMaterials={(item) => { setSelectedItemId(item.id); setShowExtraFieldsModal(true); }}
          onRemoveItem={handleRemoveItem}
          onAddItem={handleAddItem}
          onValidateAndSave={() => {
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
              if (typeof handleEditSave === 'function') {
                handleEditSave();
              }
            }
          }}
          isSubmitting={isSubmitting}
        />
      )}
            <DrawingsModal
              isOpen={openDrawingsModalItemIndex !== null}
              onClose={handleCloseDrawingsModal}
              editFormData={editFormData}
              openDrawingsModalItemIndex={openDrawingsModalItemIndex}
              setEditFormData={setEditFormData}
              language={language}
            />
      {openOperationsModalItemIndex !== null && (
        <OperationsManagementModal
          isOpen={openOperationsModalItemIndex !== null}
          onClose={handleCloseOperationsModal}
          language={language}
          operationsLoading={operationsLoading}
          operationsError={operationsError}
          operationColumns={operationColumns}
          editFormData={editFormData}
          openOperationsModalItemIndex={openOperationsModalItemIndex}
          processes={processes}
          handleOperationInputChange={handleOperationInputChange}
          handleMarkDeleteOperation={handleMarkDeleteOperation}
          handleAddOperation={handleAddOperation}
          handleSaveOperations={handleSaveOperations}
          handleCloseOperationsModalWithErrorClear={handleCloseOperationsModalWithErrorClear}
        />
      )}
    </div>
  );
};

export default WorkOrdersManagementPage;