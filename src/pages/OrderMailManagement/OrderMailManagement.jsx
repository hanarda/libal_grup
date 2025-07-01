import React, { useState, useEffect, useRef } from 'react';
import styles from './OrderMailManagement.module.css';
import { FiSearch, FiPlus, FiFilter, FiDownload, FiRefreshCw, FiUser, FiCalendar, FiX, FiChevronLeft, FiMail, FiMoreHorizontal, FiTrash2, FiPlus as FiPlusIcon } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import { useMsal } from "@azure/msal-react";
import { InteractionType } from "@azure/msal-browser";
import axios from "axios";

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
    OrderNumber: "WO-2024-001",
    ProductCode: "PROD-001",
    CustomerProductCode: "CUST-PROD-001",
    CustomerRevision: "Rev-A",
    OrderDate: "2024-01-15",
    DeliveryDate: "2024-02-15",
    Status: "1"
  },
  {
    ID: 2,
    OrderNumber: "WO-2024-002",
    ProductCode: "PROD-002",
    CustomerProductCode: "CUST-PROD-002",
    CustomerRevision: "Rev-B",
    OrderDate: "2024-01-16",
    DeliveryDate: "2024-02-16",
    Status: "0"
  },
  {
    ID: 3,
    OrderNumber: "WO-2024-003",
    ProductCode: "PROD-003",
    CustomerProductCode: "CUST-PROD-003",
    CustomerRevision: "Rev-C",
    OrderDate: "2024-01-17",
    DeliveryDate: "2024-02-17",
    Status: "2"
  },
  {
    ID: 4,
    OrderNumber: "WO-2024-004",
    ProductCode: "PROD-004",
    CustomerProductCode: "CUST-PROD-004",
    CustomerRevision: "Rev-A",
    OrderDate: "2024-01-18",
    DeliveryDate: "2024-02-18",
    Status: "1"
  },
  {
    ID: 5,
    OrderNumber: "WO-2024-005",
    ProductCode: "PROD-005",
    CustomerProductCode: "CUST-PROD-005",
    CustomerRevision: "Rev-D",
    OrderDate: "2024-01-19",
    DeliveryDate: "2024-02-19",
    Status: "0"
  }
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
  const [emails, setEmails] = useState([]);
  const [showEmails, setShowEmails] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

  const { instance, accounts } = useMsal();

  // Debug: log accounts state
  useEffect(() => {
    console.log('MSAL accounts:', accounts);
  }, [accounts]);

  // If login is attempted but accounts is still empty, show a warning
  const [loginTried, setLoginTried] = useState(false);

  // Find selected work order
  const selectedWorkOrder = React.useMemo(() => {
    return mockWorkOrders.find(workOrder => workOrder.ID === selectedWorkOrderId) || null;
  }, [selectedWorkOrderId]);

  // Filter and sort data
  const filteredAndSortedData = React.useMemo(() => {
    let filteredData = [...mockWorkOrders];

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
  }, [searchTerm, columnFilters, sortConfig]);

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
    setColumnFilters({
      ID: '', OrderNumber: '', ProductCode: '', CustomerProductCode: '', 
      CustomerRevision: '', OrderDate: '', DeliveryDate: '', Status: ''
    });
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
    setColumnFilters({
      ID: '', OrderNumber: '', ProductCode: '', CustomerProductCode: '', 
      CustomerRevision: '', OrderDate: '', DeliveryDate: '', Status: ''
    });
    setCurrentPage(1);
    setSortConfig({ key: 'ID', direction: 'ascending' });
  };

  const handleMailClick = () => {
    if (accounts && accounts.length > 0) {
      fetchMails();
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLogin = () => {
    instance.loginPopup({
      scopes: ["Mail.Read"],
    }).then(() => {
      setShowLoginModal(false);
      window.location.reload();
    });
  };

  const fetchMails = async () => {
    try {
      const response = await instance.acquireTokenSilent({
        scopes: ["Mail.Read"],
        account: accounts[0] || {},
      });
      const accessToken = response.accessToken;
      // Only fetch mails from Inbox
      const mailRes = await axios.get(
        "https://graph.microsoft.com/v1.0/me/mailFolders/Inbox/messages?$top=10",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      setEmails(mailRes.data.value);
      setShowEmails(true);
    } catch (err) {
      alert("Mail çekilemedi. Lütfen tekrar giriş yapın.");
      handleMailClick();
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

  return (
    <div className={styles.customerManagement}>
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
            minWidth: 350,
            maxWidth: 400,
            width: '90%',
            padding: 32,
            boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            position: 'relative',
            textAlign: 'center',
          }}>
            <button
              onClick={() => setShowLoginModal(false)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'transparent',
                border: 'none',
                fontSize: 26,
                cursor: 'pointer',
                color: '#888',
              }}
              title="Kapat"
            >
              <FiX />
            </button>
            <h2 style={{ marginBottom: 18 }}>Mail Görebilmek İçin Giriş Yap</h2>
            <p style={{ color: '#444', marginBottom: 18 }}>
              Microsoft hesabınızla giriş yaparak gelen mailleri görüntüleyebilirsiniz.
            </p>
            <button
              className={styles.addButton}
              style={{ background: '#0078d4', width: '100%', fontSize: 18 }}
              onClick={handleLogin}
            >
              <FiMail style={{ marginRight: 6 }} /> Giriş Yap
            </button>
          </div>
        </div>
      )}
      {/* Modal for emails */}
      {showEmails && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.35)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 18,
            minWidth: 350,
            maxWidth: 650,
            width: '98%',
            maxHeight: '88vh',
            overflow: 'hidden',
            boxShadow: '0 12px 48px rgba(30,41,59,0.18)',
            position: 'relative',
            padding: '32px 0 0 0',
            border: '1.5px solid #e0e7ef',
            display: 'flex',
            flexDirection: 'column',
          }}>
            <button
              onClick={handleCloseEmails}
              style={{
                position: 'absolute',
                top: 18,
                right: 24,
                background: 'transparent',
                border: 'none',
                fontSize: 28,
                cursor: 'pointer',
                color: '#64748b',
                zIndex: 2,
              }}
              title="Kapat"
            >
              <FiX />
            </button>
            <div style={{
              padding: '0 36px 18px 36px',
              borderBottom: '1.5px solid #dbeafe',
              marginBottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)',
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
            }}>
              <h2 style={{ margin: 0, fontWeight: 700, fontSize: 24, color: '#1e293b', letterSpacing: 0.5 }}>Gelen Mailler</h2>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '18px 24px 24px 24px', position: 'relative', background: '#f6faff' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {emails.length === 0 && (
                  <li style={{ textAlign: 'center', color: '#888', fontSize: 16 }}>Hiç mail bulunamadı.</li>
                )}
                {emails.map(email => (
                  <li key={email.id} style={{
                    background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)',
                    borderRadius: 16,
                    marginBottom: 22,
                    boxShadow: '0 4px 16px rgba(59,130,246,0.08)',
                    borderLeft: '6px solid #3b82f6',
                    padding: '22px 24px 18px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    transition: 'box-shadow 0.2s, background 0.2s',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  onMouseOver={e => e.currentTarget.style.background = 'linear-gradient(90deg,#dbeafe 0%,#f0f9ff 100%)'}
                  onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)'}
                  >
                    {/* Icon sağ üstte ve menü */}
                    <span style={{ position: 'absolute', top: 16, right: 18, color: '#64748b', fontSize: 24, cursor: 'pointer', zIndex: 2 }}
                      onClick={e => { e.stopPropagation(); setOpenMenuId(openMenuId === email.id ? null : email.id); }}
                    >
                      <FiMoreHorizontal />
                    </span>
                    {openMenuId === email.id && (
                      <div style={{
                        position: 'absolute',
                        top: 44,
                        right: 18,
                        background: '#fff',
                        border: '1.5px solid #dbeafe',
                        borderRadius: 12,
                        boxShadow: '0 8px 32px rgba(59,130,246,0.13)',
                        zIndex: 10,
                        minWidth: 120,
                        padding: '8px 0',
                        display: 'flex',
                        flexDirection: 'column',
                      }}>
                        <button style={{
                          background: 'none',
                          border: 'none',
                          color: '#2563eb',
                          fontSize: 16,
                          padding: '10px 22px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          borderRadius: 8,
                          transition: 'background 0.15s',
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#e0e7ff'}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                        onClick={e => { e.stopPropagation(); setOpenMenuId(null); }}
                        >
                          <FiPlusIcon /> Ekle
                        </button>
                        <button style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc2626',
                          fontSize: 16,
                          padding: '10px 22px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          borderRadius: 8,
                          transition: 'background 0.15s',
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#fee2e2'}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                        onClick={e => { e.stopPropagation(); handleDeleteMail(email.id); }}
                        >
                          <FiTrash2 /> Sil
                        </button>
                      </div>
                    )}
                    <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 3 }}>{email.subject}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 15, color: '#475569', marginBottom: 2 }}>
                      <span><strong>Kimden:</strong> {email.from && email.from.emailAddress ? email.from.emailAddress.address : ''}</span>
                      <span style={{ color: '#64748b' }}><strong>Tarih:</strong> {email.receivedDateTime ? new Date(email.receivedDateTime).toLocaleString() : ''}</span>
                    </div>
                    {email.bodyPreview && (
                      <div style={{ color: '#334155', fontSize: 15, marginTop: 6, background: '#e0e7ef', borderRadius: 10, padding: 12, fontStyle: 'italic', maxHeight: 80, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {email.bodyPreview.length > 200 ? email.bodyPreview.slice(0, 200) + '...' : email.bodyPreview}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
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
            onClick={() => console.log('Add new work order')}
            style={{ marginRight: 8 }}
          >
            <FiPlus /> {t.addButton}
          </button>
          <button
            className={styles.addButton}
            style={{ background: '#0078d4' }}
            onClick={handleMailClick}
          >
            <FiMail style={{ marginRight: 4 }} /> Mail Çek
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
                  {Object.keys(visibleColumns).map(key => 
                    visibleColumns[key] && (
                      <th key={`${key}-filter`}>
                        {visibleFilters[key] && (
                          <input
                            type="text"
                            className={styles.columnFilter}
                            placeholder={t[`${key.charAt(0).toLowerCase() + key.slice(1)}Filter`] || `${key}...`}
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
    </div>
  );
};

export default WorkOrdersManagementPage;