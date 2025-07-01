import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './MachineManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp, FiCheck } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import EditMachineModal from './EditMachineModal';
import AddStandardMachineModal from './AddStandardMachineModal';
import AddBasicMachineModal from './AddBasicMachineModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Machine Management",
    pageDescription: "Manage and track your machines",
    addButton: "Add Standard Machine",
    simpleAddButton: "Add Basic Machine",
    selectedMachine: "Selected Machine",
    searchPlaceholder: "Search...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading...",
    noDataText: "No data found",
    showingText: "Showing",
    ofText: "of",
    machinesText: "items",
    previousButton: "Previous",
    nextButton: "Next",
    // Action buttons
    editButton: "Edit",
    statusButton: "Status",
    // Column headers
    id: "ID",
    machineCode: "Code",
    machineName: "Name",
    machineIP: "IP",
    libalMachineCode: "Libal Code",
    processList: "Process List",
    active: "Status",
    createdDate: "Created Date",
    // Filter placeholders
    idFilter: "ID...",
    machineCodeFilter: "Code...",
    machineNameFilter: "Name...",
    machineIPFilter: "IP...",
    libalMachineCodeFilter: "Libal Code...",
    processListFilter: "Process List...",
    activeFilter: "Status...",
    createdDateFilter: "Created Date...",
    allFilter: "All",
    // Column visibility
    showHideColumns: "Show/Hide Columns",
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
    // Status mappings
    statusActive: "Active",
    statusInactive: "Inactive",
    closeButton: "Close"
  },
  tr: {
    pageTitle: "Makina Yönetimi",
    pageDescription: "Makinalarınızı yönetin ve takip edin",
    addButton: "Standart Makina Ekle",
    simpleAddButton: "Basit Makina Ekle",
    selectedMachine: "Seçili Makina",
    searchPlaceholder: "Ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Yükleniyor...",
    noDataText: "Veri bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    machinesText: "kayıt",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Action buttons
    editButton: "Düzenle",
    statusButton: "Durum",
    // Column headers
    id: "ID",
    machineCode: "Kod",
    machineName: "Ad",
    machineIP: "IP",
    libalMachineCode: "Libal Kod",
    processList: "Proses Listesi",
    active: "Durum",
    createdDate: "Oluşturulma Tarihi",
    // Filter placeholders
    idFilter: "ID...",
    machineCodeFilter: "Kod...",
    machineNameFilter: "Ad...",
    machineIPFilter: "IP...",
    libalMachineCodeFilter: "Libal Kod...",
    processListFilter: "Proses Listesi...",
    activeFilter: "Durum...",
    createdDateFilter: "Oluşturulma Tarihi...",
    allFilter: "Tümü",
    // Column visibility
    showHideColumns: "Sütunları Göster/Gizle",
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    // Status mappings
    statusActive: "Aktif",
    statusInactive: "Pasif",
    closeButton: "Kapat"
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

const MachineManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for machines data
  const [machines, setMachines] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMachineId, setSelectedMachineId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'descending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    machineCode: '',
    machineName: '',
    machineIP: '',
    libalMachineCode: '',
    processList: '',
    Active: '',
    createdDate: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    machineCode: true,
    machineName: true,
    machineIP: true,
    libalMachineCode: true,
    processList: true,
    Active: true,
    createdDate: true
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    machineCode: false,
    machineName: false,
    machineIP: false,
    libalMachineCode: false,
    processList: false,
    Active: false,
    createdDate: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    machineCode: 120,
    machineName: 150,
    machineIP: 120,
    libalMachineCode: 150,
    processList: 150,
    Active: 100,
    createdDate: 150
  });

  // Edit modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [machineToEdit, setMachineToEdit] = useState(null);

  // Add modal state
  const [isAddStandardModalOpen, setIsAddStandardModalOpen] = useState(false);
  const [isAddBasicModalOpen, setIsAddBasicModalOpen] = useState(false);

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

  // Action buttons configuration
  const actionButtons = [
    { id: 'edit', label: t.editButton, icon: FiEdit2, color: '#FFFFFF', bgColor: '#3B82F6' },
    { id: 'status', label: t.statusButton, icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#F59E0B' }
  ];

  // Fetch machines from API
  const fetchMachines = useCallback(async () => {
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
          const paramKey = key === 'ID' ? 'idFilter' : `${key}Filter`;
          params.append(paramKey, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching machines with query:", queryString);

      let url = `http://localhost:5000/api/machines?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      // Format data and handle dates
      const formattedMachines = data.machines.map(machine => ({
        ...machine,
        createdDate: machine.createdDate ? new Date(machine.createdDate).toLocaleDateString() : null
      }));

      setMachines(formattedMachines);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching machines:', error);
      setError("We cannot fetch the machines right now. Please check if the server is running.");
      setMachines([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load machines on component mount and when dependencies change
  useEffect(() => {
    fetchMachines();
  }, [fetchMachines]);

  // Handle refresh
  const handleRefresh = () => {
    fetchMachines();
  };

  // Find selected machine
  const selectedMachine = React.useMemo(() => {
    return machines.find(machine => machine.ID === selectedMachineId) || null;
  }, [machines, selectedMachineId]);

  // Apply client-side filtering to ensure filters work even if server doesn't handle them properly
  const currentItems = React.useMemo(() => {
    let filteredItems = [...machines];
    
    // Apply Active filter client-side as a fallback
    if (columnFilters.Active) {
      filteredItems = filteredItems.filter(machine => {
        return machine.Active !== null && machine.Active.toString().includes(columnFilters.Active);
      });
    }
    
    return filteredItems;
  }, [machines, columnFilters.Active]);

  // Handle page change
  const paginate = (pageNumber) => {
     if (pageNumber >= 1 && pageNumber <= totalPages) {
       setCurrentPage(pageNumber);
     }
  };

  // Request sort - update state, fetchMachines will be triggered by useEffect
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
  const handleSelectMachine = (machineId) => {
    setSelectedMachineId(machineId === selectedMachineId ? null : machineId);
  };
  
  // Close machine details
  const handleCloseDetails = () => {
    setSelectedMachineId(null);
  };

  // Map status values to language-sensitive text
  const getStatusText = (status) => {
    if (status === 1) return t.statusActive;
    if (status === 0) return t.statusInactive;
    return status ? t.statusActive : t.statusInactive;
  };

  // Get status color based on Active field
  const getStatusColor = (status) => {
    if (status === 1) return styles.statusActive;
    if (status === 0) return styles.statusInactive;
    return status ? styles.statusActive : styles.statusInactive;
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
      ID: '', machineCode: '', machineName: '', machineIP: '', 
      libalMachineCode: '', processList: '', Active: '', createdDate: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);
    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = machines.map(machine =>
        exportColumns.map(key => {
            let value = machine[key];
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
    link.setAttribute('download', `machines-${new Date().toISOString().slice(0, 10)}.csv`);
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

  // Handle simple add machine button click
  const handleSimpleAddMachine = () => {
    setIsAddBasicModalOpen(true);
  }

  // Handle status toggle
  const handleToggleStatus = async (machineId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/machines/${machineId}/toggle-status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Status toggle response:', data);

      // Show success message
      const selectedMachine = machines.find(m => m.ID === machineId);
      const statusText = data.newStatus === 1 ? 
        (language === 'tr' ? 'Aktif' : 'Active') : 
        (language === 'tr' ? 'Pasif' : 'Inactive');
      
      alert(language === 'tr' ? 
        `${selectedMachine?.machineCode || selectedMachine?.machineName} durumu "${statusText}" olarak güncellendi.` : 
        `${selectedMachine?.machineCode || selectedMachine?.machineName} status updated to "${statusText}".`
      );

      // Refresh the machines list to show the updated status
      fetchMachines();

    } catch (error) {
      console.error('Error toggling machine status:', error);
      alert(language === 'tr' ? 
        'Makina durumu güncellenirken bir hata oluştu.' : 
        'An error occurred while updating the machine status.'
      );
    }
  };

  // Handle action button click
  const handleActionClick = async (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for machine ID: ${selectedMachineId}`);
    
    if (!selectedMachineId) {
      alert(language === 'tr' ? 
        'Lütfen bir makina seçin.' : 
        'Please select a machine.'
      );
      return;
    }

    const selectedMachine = machines.find(m => m.ID === selectedMachineId);
    
    switch (action) {
      case 'edit':
        // Handle edit action - open edit modal
        console.log('Edit machine:', selectedMachine);
        setMachineToEdit(selectedMachine);
        setIsEditModalOpen(true);
        break;
        
      case 'status':
        // Handle status change action
        console.log('Toggle status for machine:', selectedMachine);
        
        // Show confirmation dialog
        const confirmMessage = language === 'tr' ? 
          `${selectedMachine?.machineCode || selectedMachine?.machineName} makinesinin durumunu değiştirmek istediğinizden emin misiniz?` : 
          `Are you sure you want to change the status of ${selectedMachine?.machineCode || selectedMachine?.machineName}?`;
        
        if (window.confirm(confirmMessage)) {
          await handleToggleStatus(selectedMachineId);
        }
        break;
        
      default:
        console.log('Unknown action:', action);
    }
  };

  // Handle edit modal close
  const handleEditModalClose = () => {
    setIsEditModalOpen(false);
    setMachineToEdit(null);
  };

  // Handle edit modal save
  const handleEditModalSave = () => {
    // Refresh the machines list after successful edit
    fetchMachines();
  };

  // Handle add standard machine modal
  const handleAddStandardMachine = () => {
    setIsAddStandardModalOpen(true);
  };

  // Handle add standard modal close
  const handleAddModalClose = () => {
    setIsAddStandardModalOpen(false);
  };

  // Handle add standard modal save
  const handleAddModalSave = () => {
    // Refresh the machines list after successful add
    fetchMachines();
  };

  // Handle add basic modal close
  const handleAddBasicModalClose = () => {
    setIsAddBasicModalOpen(false);
  };

  // Handle add basic modal save
  const handleAddBasicModalSave = () => {
    // Refresh the machines list after successful add
    fetchMachines();
  };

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
            onClick={handleAddStandardMachine}
          >
            <FiPlus /> {t.addButton}
          </button>
          <button 
            className={styles.addButton}
            onClick={handleSimpleAddMachine}
          >
            <FiPlus /> {t.simpleAddButton}
          </button>
        </div>
      </div>

      {selectedMachine && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to machine list" : "Makina listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedMachine}: {selectedMachine.machineCode || selectedMachine.machineName || selectedMachine.ID}</h2>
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
              {selectedMachine.machineName ? String(selectedMachine.machineName).charAt(0) : 'M'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedMachine.machineCode || selectedMachine.machineName || '-'}</h3>
                {selectedMachine.Active && (
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedMachine.Active)}`}>
                    {getStatusText(selectedMachine.Active)}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                <div className={styles.contactItem}>
                  <FiTag className={styles.contactIcon} />
                  <span>{t.machineCode}: {selectedMachine.machineCode || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t.machineIP}: {selectedMachine.machineIP || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <FiMapPin className={styles.contactIcon} />
                  <span>{t.machineName}: {selectedMachine.machineName || '-'}</span>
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
                          {!['createdDate'].includes(key) && (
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
                              !['createdDate'].includes(key) && (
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
                    currentItems.map(machine => (
                      <tr 
                        key={machine.ID} 
                        className={`${styles.tableRow} ${selectedMachineId === machine.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectMachine(machine.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedMachineId === machine.ID}
                              onChange={() => {}}
                              name="selectedMachine"
                            />
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${machine.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(machine[key])}`}>
                                  {getStatusText(machine[key])}
                                </span>
                              ) : (
                                getDisplayValue(machine[key])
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
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.machinesText}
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

      {/* Edit Machine Modal */}
      <EditMachineModal
        isOpen={isEditModalOpen}
        onClose={handleEditModalClose}
        machine={machineToEdit}
        onSave={handleEditModalSave}
      />

      {/* Add Standard Machine Modal */}
      <AddStandardMachineModal
        isOpen={isAddStandardModalOpen}
        onClose={handleAddModalClose}
        onSave={handleAddModalSave}
      />

      {/* Add Basic Machine Modal */}
      <AddBasicMachineModal
        isOpen={isAddBasicModalOpen}
        onClose={handleAddBasicModalClose}
        onSave={handleAddBasicModalSave}
      />
    </div>
  );
};

export default MachineManagementPage;