import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './RawMaterialManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiX, FiChevronLeft, FiAlertCircle, FiToggleLeft } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import AllDefinitionsModal from './AllDefinitionsModal';
import AddRMModal from './AddRMModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Raw Material Management",
    pageDescription: "Manage and track your raw materials",
    addButton: "Add New Raw Material",
    selectedMaterial: "Selected Raw Material",
    searchPlaceholder: "Search raw materials...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading raw materials...",
    noDataText: "No raw materials found",
    showingText: "Showing",
    ofText: "of",
    materialsText: "raw materials",
    previousButton: "Previous",
    nextButton: "Next",
    allDefinitions: "All Definitions",
    addNewRawMaterial: "Add New Raw Material",
    // Column headers
    id: "ID",
    rawMaterialGroupID: "Group ID",
    rawMaterialGroupName: "Group Name",
    rawMaterialStandardID: "Standard ID",
    rawMaterialName: "Material Name",
    rawMaterialStandardNO: "Standard No",
    specificWeight: "Specific Weight",
    info: "Info",
    active: "Active",
    devCode: "Dev Code",
    createdDate: "Created Date",
    createdBy: "Created By",
    rawMaterialStandardName: "Standard Name",
    // Filter placeholders
    idFilter: "ID...",
    rawMaterialGroupIDFilter: "Group ID...",
    rawMaterialStandardIDFilter: "Standard ID...",
    rawMaterialNameFilter: "Material Name...",
    rawMaterialStandardNOFilter: "Standard No...",
    specificWeightFilter: "Specific Weight...",
    infoFilter: "Info...",
    activeFilter: "Active...",
    devCodeFilter: "Dev Code...",
    createdDateFilter: "Created Date...",
    createdByFilter: "Created By...",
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
    edit: "Edit",
    statusBtn: "Status",
  },
  tr: {
    pageTitle: "Hammadde Yönetimi",
    pageDescription: "Hammaddelerinizi yönetin ve takip edin",
    addButton: "Yeni Hammadde Ekle",
    selectedMaterial: "Seçili Hammadde",
    searchPlaceholder: "Hammadde ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Hammaddeler yükleniyor...",
    noDataText: "Hammadde bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    materialsText: "hammadde",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    allDefinitions: "Tüm Tanımlamalar",
    addNewRawMaterial: "Yeni Ham Malzeme Ekle",
    // Column headers
    id: "ID",
    rawMaterialGroupID: "Grup ID",
    rawMaterialGroupName: "Grup Adı",
    rawMaterialStandardID: "Standart ID",
    rawMaterialName: "Hammadde Adı",
    rawMaterialStandardNO: "Standart No",
    specificWeight: "Özgül Ağırlık",
    info: "Bilgi",
    active: "Aktif",
    devCode: "Dev Kodu",
    createdDate: "Oluşturulma Tarihi",
    createdBy: "Oluşturan",
    rawMaterialStandardName: "Standart Adı",
    // Filter placeholders
    idFilter: "ID...",
    rawMaterialGroupIDFilter: "Grup ID...",
    rawMaterialStandardIDFilter: "Standart ID...",
    rawMaterialNameFilter: "Hammadde Adı...",
    rawMaterialStandardNOFilter: "Standart No...",
    specificWeightFilter: "Özgül Ağırlık...",
    infoFilter: "Bilgi...",
    activeFilter: "Aktif...",
    devCodeFilter: "Dev Kodu...",
    createdDateFilter: "Oluşturulma Tarihi...",
    createdByFilter: "Oluşturan...",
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
    edit: "Düzenle",
    statusBtn: "Durum",
  }
};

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

const RawMaterialManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for raw materials data
  const [rawMaterials, setRawMaterials] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMaterialId, setSelectedMaterialId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    rawMaterialGroupID: '',
    rawMaterialStandardID: '',
    rawMaterialName: '',
    rawMaterialStandardNO: '',
    specificWeight: '',
    info: '',
    Active: '',
    devCode: '',
    createdDate: '',
    createdBy: ''
  });
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    rawMaterialGroupID: false,
    rawMaterialGroupName: true,
    rawMaterialStandardID: false,
    rawMaterialStandardName: true,
    rawMaterialName: true,
    rawMaterialStandardNO: true,
    specificWeight: true,
    info: true,
    Active: true,
    devCode: false,
    createdDate: false,
    createdBy: false
  });
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    rawMaterialGroupID: false,
    rawMaterialStandardID: false,
    rawMaterialName: false,
    rawMaterialStandardNO: false,
    specificWeight: false,
    info: false,
    Active: false,
    devCode: false,
    createdDate: false,
    createdBy: false
  });
  const [columnWidths, setColumnWidths] = useState({
    ID: 100,
    rawMaterialGroupID: 120,
    rawMaterialStandardID: 120,
    rawMaterialName: 200,
    rawMaterialStandardNO: 150,
    specificWeight: 120,
    info: 200,
    Active: 100,
    devCode: 120,
    createdDate: 150,
    createdBy: 120,
    rawMaterialGroupName: 150,
    rawMaterialStandardName: 150
  });
  const [isAllDefinitionsModalOpen, setIsAllDefinitionsModalOpen] = useState(false);
  const [isAddRMModalOpen, setIsAddRMModalOpen] = useState(false);

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

  // Add action buttons configuration
  const actionButtons = [
    { id: 'edit', label: t.edit, icon: FiEdit2, color: '#6B7280', bgColor: '#F3F4F6' },
    { id: 'status', label: t.statusBtn, icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#EF4444' }
  ];

  // Fetch raw materials from API
  const fetchMaterials = useCallback(async () => {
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

      Object.entries(columnFilters).forEach(([key, value]) => {
        if (value) {
          const paramKey = key === 'ID' ? 'idFilter' : `${key.charAt(0).toLowerCase() + key.slice(1)}Filter`;
          params.append(paramKey, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching raw materials with query:", queryString);

      let url = `http://localhost:5000/api/raw-materials?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      const formattedMaterials = data.rawMaterials.map(material => ({
        ...material,
        createdDate: material.createdDate ? new Date(material.createdDate).toLocaleDateString() : null,
        Active: typeof material.Active === 'boolean' ? (material.Active ? 1 : 0) : material.Active
      }));

      setRawMaterials(formattedMaterials);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching raw materials:', error);
      setError("We cannot fetch the raw materials right now. Please check if the server is running and the API endpoint is correct (/api/raw-materials).");
      setRawMaterials([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load materials on component mount and when dependencies change
  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  // Handle refresh
  const handleRefresh = () => {
    fetchMaterials();
  };

  // Find selected material
  const selectedMaterial = React.useMemo(() => {
    return rawMaterials.find(material => material.ID === selectedMaterialId) || null;
  }, [rawMaterials, selectedMaterialId]);

  // Pagination logic
  const currentItems = rawMaterials;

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
  const handleSelectMaterial = (materialId) => {
    if (didResizeRef.current) {
      didResizeRef.current = false;
      return;
    }
    setSelectedMaterialId(materialId === selectedMaterialId ? null : materialId);
  };

  // Close material details
  const handleCloseDetails = () => {
    setSelectedMaterialId(null);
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

  // Check if any column filters are active
  const areColumnFiltersActive = () => {
    return Object.values(columnFilters).some(filter => filter !== '');
  };

  // Handle clearing column filters
  const handleClearColumnFilters = () => {
    setColumnFilters({
      ID: '',
      rawMaterialGroupID: '',
      rawMaterialStandardID: '',
      rawMaterialName: '',
      rawMaterialStandardNO: '',
      specificWeight: '',
      info: '',
      Active: '',
      devCode: '',
      createdDate: '',
      createdBy: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    const headers = exportColumns.map(key => t[key.charAt(0).toLowerCase() + key.slice(1)] || key);

    const csvData = rawMaterials.map(material =>
      exportColumns.map(key => {
        let value = material[key];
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
    link.setAttribute('download', `raw-materials-${new Date().toISOString().slice(0, 10)}.csv`);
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

  // Open Add Raw Material Modal
  const handleAddNewRawMaterial = () => {
    setIsAddRMModalOpen(true);
  };

  // Handle raw material added
  const handleRawMaterialAdded = () => {
    fetchMaterials();
    // Reset any filters or search terms if needed
    // setSearchTerm('');
    // setColumnFilters({ ... reset filters ... });
  };

  // Add handleActionClick function
  const handleActionClick = (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for material ID: ${selectedMaterialId}`);
    
    if (selectedMaterialId) {
      if (selectedMaterial) {
        console.log('Selected material for action:', selectedMaterial);
        
        if (action === 'edit') {
          // TODO: Implement edit functionality
          console.log('Edit action clicked');
        } else if (action === 'status') {
          // TODO: Implement status change functionality
          console.log('Status action clicked');
        }
      } else {
        console.error('No material found with ID:', selectedMaterialId);
      }
    }
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.headerButton} onClick={() => setIsAllDefinitionsModalOpen(true)}>
            {t.allDefinitions}
          </button>
          <button className={styles.headerButton} onClick={handleAddNewRawMaterial}>
            {t.addNewRawMaterial}
          </button>
        </div>
      </div>
      <AllDefinitionsModal isOpen={isAllDefinitionsModalOpen} onClose={() => setIsAllDefinitionsModalOpen(false)} />
      <AddRMModal 
        isOpen={isAddRMModalOpen} 
        onClose={() => setIsAddRMModalOpen(false)} 
        onRawMaterialAdded={handleRawMaterialAdded}
      />

      {selectedMaterial && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={language === 'en' ? "Back to raw materials list" : "Hammadde listesine dön"}
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedMaterial}: {selectedMaterial.rawMaterialName || selectedMaterial.ID}</h2>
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
                {selectedMaterial.rawMaterialName ? String(selectedMaterial.rawMaterialName).charAt(0) : 'R'}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedMaterial.rawMaterialName || '-'}</h3>
                  {selectedMaterial.Active !== undefined && (
                    <span className={`${styles.statusBadge} ${getStatusColor(selectedMaterial.Active)}`}>
                      {getDisplayValue(selectedMaterial.Active, null, 'activeOptions')}
                    </span>
                  )}
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <span>{selectedMaterial.rawMaterialStandardNO || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span>{t.rawMaterialGroupName}: {selectedMaterial.rawMaterialGroupName || '-'}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span>{t.rawMaterialStandardName}: {selectedMaterial.rawMaterialStandardName || '-'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedMaterial.specificWeight || '-'}</div>
                <div className={styles.statLabel}>{t.specificWeight}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedMaterial.rawMaterialGroupID || '-'}</div>
                <div className={styles.statLabel}>{t.rawMaterialGroupID}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedMaterial.rawMaterialStandardID || '-'}</div>
                <div className={styles.statLabel}>{t.rawMaterialStandardID}</div>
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
                            )}
                          </th>
                        )
                      )}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map(material => (
                      <tr 
                        key={material.ID} 
                        className={`${styles.tableRow} ${selectedMaterialId === material.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectMaterial(material.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedMaterialId === material.ID}
                              onChange={() => {}}
                              name="selectedMaterial"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(key => 
                          visibleColumns[key] && (
                            <td key={`${material.ID}-${key}`}>
                              {key === 'Active' ? (
                                <span className={`${styles.statusBadge} ${getStatusColor(material[key])}`}>
                                  {getDisplayValue(material[key], null, 'activeOptions')}
                                </span>
                              ) : (
                                material[key] !== null && material[key] !== undefined ? String(material[key]) : '-'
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
                  {t.showingText} {totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.materialsText}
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
    </div>
  );
};

export default RawMaterialManagementPage; 