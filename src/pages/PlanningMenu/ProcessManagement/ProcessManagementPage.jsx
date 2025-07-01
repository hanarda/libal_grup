import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './ProcessManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import ProcessTreeViewModal from './ProcessTreeViewModal';
import AddProcessModal from './AddProcessModal';
import EditProcessModal from './EditProcessModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Process Management",
    pageDescription: "Manage and track your processes",
    addButton: "Add New Process",
    treeViewButton: "Tree View",
    selectedProcess: "Selected Process",
    searchPlaceholder: "Search processes...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading processes...",
    noDataText: "No processes found",
    showingText: "Showing",
    ofText: "of",
    processesText: "processes",
    previousButton: "Previous",
    nextButton: "Next",
    // Process action buttons
    viewDetails: "View Details",
    closeProcess: "Close Process",
    createRelatedProcess: "Create New Related Process",
    editButton: "Edit",
    changeStatusButton: "Change Status",
    // Column headers
    id: "ID",
    parentID: "Parent ID",
    processType: "Process Type",
    processName: "Process Name",
    info: "Info",
    active: "Active",
    // Filter placeholders
    idFilter: "ID...",
    parentIDFilter: "Parent ID...",
    processTypeFilter: "Process Type...",
    processNameFilter: "Process Name...",
    infoFilter: "Info...",
    activeFilter: "Active...",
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
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
    interiorProcess: "Interior",
    exteriorProcess: "Exterior",
    noParent: "No Parent"
  },
  tr: {
    pageTitle: "İşlem Yönetimi",
    pageDescription: "İşlemlerinizi yönetin ve takip edin",
    addButton: "Yeni İşlem Ekle",
    treeViewButton: "Ağaç Görünümü",
    selectedProcess: "Seçili İşlem",
    searchPlaceholder: "İşlem ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "İşlemler yükleniyor...",
    noDataText: "İşlem bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    processesText: "işlem",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Process action buttons
    viewDetails: "Detay Görüntüle",
    closeProcess: "İşlemi Kapat",
    createRelatedProcess: "Yeni Bağlı İşlem Oluştur",
    editButton: "Düzenle",
    changeStatusButton: "İşlem Durumunu Değiştir",
    // Column headers
    id: "ID",
    parentID: "Üst ID",
    processType: "İşlem Tipi",
    processName: "İşlem Adı",
    info: "Bilgi",
    active: "Aktif",
    // Filter placeholders
    idFilter: "ID...",
    parentIDFilter: "Üst ID...",
    processTypeFilter: "İşlem Tipi...",
    processNameFilter: "İşlem Adı...",
    infoFilter: "Bilgi...",
    activeFilter: "Aktif...",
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
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    interiorProcess: "İç",
    exteriorProcess: "Dış",
    noParent: "Üst Yok"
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

const ProcessManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for processes data
  const [processes, setProcesses] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProcessId, setSelectedProcessId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    parentID: '',
    processType: '',
    processName: '',
    info: '',
    Active: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    parentID: true,
    processType: true,
    processName: true,
    info: true,
    Active: true
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    parentID: false,
    processType: false,
    processName: false,
    info: false,
    Active: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 100,
    parentID: 100,
    processType: 120,
    processName: 200,
    info: 200,
    Active: 100
  });

  // Modal visibility states
  const [isTreeViewModalOpen, setIsTreeViewModalOpen] = useState(false);
  const [isAddProcessModalOpen, setIsAddProcessModalOpen] = useState(false);
  const [isEditProcessModalOpen, setIsEditProcessModalOpen] = useState(false);

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false); // Add ref to track if resize just happened

  // Action buttons configuration
  const actionButtons = [
    { id: 'edit', label: t.editButton || 'Edit', icon: FiEdit2, color: '#FFFFFF', bgColor: '#3B82F6' },
    { id: 'changeStatus', label: t.changeStatusButton || 'Change Status', icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#10B981' }
  ];

  // Fetch processes from API
  const fetchProcesses = useCallback(async () => {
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
      console.log("Fetching processes with query:", queryString);

      let url = `http://localhost:5000/processes?${queryString}`;
      let response = await fetch(url);

      if (!response.ok && response.status === 404) {
        console.log("Retrying with /api prefix...");
        url = `http://localhost:5000/api/processes?${queryString}`;
        response = await fetch(url);
      }

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      // Format data without date handling
      const formattedProcesses = data.processes.map(process => ({
        ...process,
        Active: typeof process.Active === 'boolean' ? (process.Active ? 1 : 0) : process.Active,
        processType: String(process.processType) // Ensure processType is a string
      }));

      setProcesses(formattedProcesses);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching processes:', error);
      setError("We cannot fetch the processes right now. Please check if the server is running.");
      setProcesses([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load processes on component mount and when dependencies change
  useEffect(() => {
    fetchProcesses();
  }, [fetchProcesses]); // fetchProcesses is now stable due to useCallback

  // Handle refresh
  const handleRefresh = () => {
    // Reset to page 1 on refresh? Optional, but common.
    // setCurrentPage(1);
    fetchProcesses();
  };

  // Find selected process
  const selectedProcess = React.useMemo(() => {
    return processes.find(process => process.ID === selectedProcessId) || null;
  }, [processes, selectedProcessId]);

  // Pagination logic - currentItems are directly from state now
  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  // Apply client-side filtering to ensure filters work even if server doesn't handle them properly
  const currentItems = React.useMemo(() => {
    let filteredItems = [...processes];
    
    // Apply Active filter client-side as a fallback
    if (columnFilters.Active) {
      filteredItems = filteredItems.filter(process => {
        const activeValue = Number(process.Active);
        return activeValue === Number(columnFilters.Active);
      });
    }
    
    return filteredItems;
  }, [processes, columnFilters.Active]);
  
  // totalPages is now calculated in fetchProcesses based on server response

  // Handle page change
  const paginate = (pageNumber) => {
     if (pageNumber >= 1 && pageNumber <= totalPages) {
       setCurrentPage(pageNumber);
     }
  };

  // Request sort - update state, fetchProcesses will be triggered by useEffect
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
  const handleSelectProcess = (processId) => {
    setSelectedProcessId(processId === selectedProcessId ? null : processId);
  };
  
  // Close process details
  const handleCloseDetails = () => {
    setSelectedProcessId(null);
  };

  // Handle action button click
  const handleActionClick = async (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for process ID: ${selectedProcessId}`);
    
    if (action === 'edit') {
      setIsEditProcessModalOpen(true);
    } else if (action === 'changeStatus') {
      try {
        // Get the current process
        const process = processes.find(p => p.ID === selectedProcessId);
        if (!process) return;

        // Toggle the Active status
        const newActiveStatus = process.Active === 1 ? 0 : 1;

        // Send the update request
        const response = await fetch(`http://localhost:5000/api/processes/${selectedProcessId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            Active: newActiveStatus
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        // Refresh the process list to show the updated status
        fetchProcesses();
      } catch (error) {
        console.error('Error changing process status:', error);
        // You might want to show an error message to the user here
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

  // Helper function to get process type display value
  const getProcessTypeDisplay = (value) => {
    if (value === null || value === undefined) return '-';
    // Convert to string and handle both string and number values
    const typeValue = String(value);
    if (typeValue === '1') return t.interiorProcess;
    if (typeValue === '2') return t.exteriorProcess;
    return typeValue;
  };

  // Helper function to get parent process display value
  const getParentProcessDisplay = (value) => {
    if (!value || value === '0') return t.noParent;
    const parentProcess = processes.find(p => p.ID === value);
    return parentProcess ? (parentProcess.processName || `Process ${value}`) : value;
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
      ID: '', parentID: '', processType: '', processName: '', info: '',
      Active: ''
    });
    setCurrentPage(1); // Reset page
  };

  // Handle clearing date range filters
  const handleClearDateFilters = () => {
    setDateRangeFilters({});
    setCurrentPage(1); // Reset page
  };

  // Handle CSV Export - Use the currently fetched 'processes' for export
  // We might need a separate endpoint or mechanism to export ALL filtered data later.
  // For now, it exports only the *current page* data.
  // A better approach would be to trigger a separate download request to the backend
  // that performs the full filtered query without pagination.
  const handleExport = () => {
    // Define the columns to export based on visibility state
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    // Generate headers based on visible columns and translations
    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    // Format data for CSV - USING 'processes' (current page data)
    const csvData = processes.map(process =>
        exportColumns.map(key => {
            let value = process[key];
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
    link.setAttribute('download', `processes-${new Date().toISOString().slice(0, 10)}.csv`);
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
            onClick={() => setIsAddProcessModalOpen(true)}
          >
            <FiPlus /> {t.addButton}
          </button>
          <button 
            className={styles.addButton}
            onClick={() => setIsTreeViewModalOpen(true)}
          >
            <FiList /> {t.treeViewButton}
          </button>
        </div>
      </div>

      {selectedProcess && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to process list" : "İşlem listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedProcess}: {selectedProcess.processName || selectedProcess.ID}</h2>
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
              {selectedProcess.processName ? String(selectedProcess.processName).charAt(0) : 'P'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedProcess.processName || '-'}</h3>
                {selectedProcess.Active !== undefined && (
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedProcess.Active)}`}>
                    {getDisplayValue(selectedProcess.Active, null, 'activeOptions')}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t.processType}: {selectedProcess.processType || '-'}</span>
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
                              !['createdDate'].includes(key) && (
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
                    currentItems.map(process => (
                      <tr 
                        key={process.ID} 
                        className={`${styles.tableRow} ${selectedProcessId === process.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectProcess(process.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedProcessId === process.ID}
                              onChange={() => {}}
                              name="selectedProcess"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${process.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(process[key])}`}>
                                  {getDisplayValue(process[key], null, 'activeOptions')}
                                </span>
                              ) : key === 'processType' ? (
                                getProcessTypeDisplay(process[key])
                              ) : key === 'parentID' ? (
                                getParentProcessDisplay(process[key])
                              ) : (
                                process[key] !== null && process[key] !== undefined ? String(process[key]) : '-'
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
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.processesText}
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

      {/* Tree View Modal */}
      <ProcessTreeViewModal 
        isOpen={isTreeViewModalOpen}
        onClose={() => setIsTreeViewModalOpen(false)}
      />
      
      {/* Add Process Modal */}
      <AddProcessModal 
        isOpen={isAddProcessModalOpen}
        onClose={() => setIsAddProcessModalOpen(false)}
        onProcessAdded={() => {
          // Refresh the process list when a new process is added
          fetchProcesses();
        }}
      />

      {/* Edit Process Modal */}
      <EditProcessModal
        isOpen={isEditProcessModalOpen}
        onClose={() => setIsEditProcessModalOpen(false)}
        process={selectedProcess}
        onProcessUpdated={() => {
          // Refresh the process list when a process is updated
          fetchProcesses();
        }}
      />
    </div>
  );
};

export default ProcessManagementPage;