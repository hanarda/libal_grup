import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import styles from './DepoManagementPage.module.css';
import { FiSearch, FiPlus, FiChevronLeft, FiX, FiUser, FiEdit2, FiToggleLeft, FiMapPin, FiFilter, FiDownload, FiRefreshCw } from 'react-icons/fi';
import Modal from 'react-modal';

// Placeholder translation function and object (expand as needed)
const translationData = {
  tr: {
    pageTitle: 'Depo Yönetimi',
    pageDescription: 'Depolarınızı yönetin ve takip edin',
    addButton: 'Yeni Depo Ekle',
    locationModal: 'Lokasyon Yönetimi',
    searchPlaceholder: 'Depo ara...',
    loadingText: 'Depolar yükleniyor...',
    noDataText: 'Kayıt bulunamadı.',
    previousButton: 'Önceki',
    nextButton: 'Sonraki',
    select: 'Seç',
    active: 'Aktif',
    inactive: 'Pasif',
    status: 'Durum',
    filterButton: 'Filtrele',
    exportButton: 'Dışa Aktar',
    refreshButton: 'Yenile',
    showingText: 'Gösteriliyor',
    ofText: '/',
    usersText: 'depo',
    allFilter: 'Tümü',
    close: 'Kapat',
    clear: 'Temizle',
    apply: 'Uygula',
    add: 'Ekle',
    cancel: 'İptal',
    save: 'Kaydet',
    // Column headers
    ID: 'ID',
    warehouseCode: 'Depo Kodu',
    warehouseName: 'Depo Adı',
    warehouseFeature: 'Özellik',
    warehouseManager: 'Sorumlu',
    warehouseCapacity: 'Kapasite',
    warehouseLocation: 'Lokasyon',
    info: 'Bilgi',
    devCode: 'Dev Kod',
    Active: 'Durum',
    createdDate: 'Oluşturulma Tarihi',
    createdBy: 'Oluşturan',
    details: 'Depo Detayları',
    back: 'Geri',
    performance: 'Performance',
    loadTime: 'Load Time',
    queryTime: 'Query Time',
    // Modal fields
    addWarehouse: 'Depo Ekle',
    warehouseCodePlaceholder: 'Depo kodunu giriniz',
    warehouseNamePlaceholder: 'Depo adını giriniz',
    warehouseFeaturePlaceholder: 'Depo özelliğini giriniz',
    warehouseManagerPlaceholder: 'Sorumlu ID giriniz',
    warehouseCapacityPlaceholder: 'Kapasite giriniz (m³)',
    warehouseLocationPlaceholder: 'Lokasyon giriniz',
    infoPlaceholder: 'Ek bilgi giriniz',
    selectStatus: 'Durum Seçiniz',
    warehouseAddedSuccessfully: 'Depo başarıyla eklendi!',
    warehouseAddError: 'Depo eklenirken hata oluştu!',
    refreshed: 'Veriler yenilendi!',
  },
  en: {
    pageTitle: 'Warehouse Management',
    pageDescription: 'Manage and track your warehouses',
    addButton: 'Add New Warehouse',
    locationModal: 'Location management',
    searchPlaceholder: 'Search warehouse...',
    loadingText: 'Loading warehouses...',
    noDataText: 'No records found.',
    previousButton: 'Previous',
    nextButton: 'Next',
    select: 'Select',
    active: 'Active',
    inactive: 'Inactive',
    status: 'Status',
    filterButton: 'Filter',
    exportButton: 'Export',
    refreshButton: 'Refresh',
    showingText: 'Showing',
    ofText: 'of',
    usersText: 'warehouses',
    allFilter: 'All',
    close: 'Close',
    clear: 'Clear',
    apply: 'Apply',
    add: 'Add',
    cancel: 'Cancel',
    save: 'Save',
    // Column headers
    ID: 'ID',
    warehouseCode: 'Warehouse Code',
    warehouseName: 'Warehouse Name',
    warehouseFeature: 'Feature',
    warehouseManager: 'Manager',
    warehouseCapacity: 'Capacity',
    warehouseLocation: 'Location',
    info: 'Info',
    devCode: 'Dev Code',
    Active: 'Status',
    createdDate: 'Created Date',
    createdBy: 'Created By',
    details: 'Warehouse Details',
    back: 'Back',
    performance: 'Performance',
    loadTime: 'Load Time',
    queryTime: 'Query Time',
    // Modal fields
    addWarehouse: 'Add Warehouse',
    warehouseCodePlaceholder: 'Enter warehouse code',
    warehouseNamePlaceholder: 'Enter warehouse name',
    warehouseFeaturePlaceholder: 'Enter warehouse feature',
    warehouseManagerPlaceholder: 'Enter manager ID',
    warehouseCapacityPlaceholder: 'Enter capacity (m³)',
    warehouseLocationPlaceholder: 'Enter location',
    infoPlaceholder: 'Enter additional info',
    selectStatus: 'Select Status',
    warehouseAddedSuccessfully: 'Warehouse added successfully!',
    warehouseAddError: 'Error adding warehouse!',
    refreshed: 'Data refreshed!',
  }
};

// You can later connect this to a real language context/provider
const useLanguage = () => {
  return { language: 'tr' };
};

// ===== PERFORMANCE OPTIMIZATIONS =====
// Removed complex cache and performance monitoring to match users module simplicity

// Ensure react-modal is set up correctly
if (typeof window !== 'undefined') {
  Modal.setAppElement('#root');
}

export default function DepoManagementPage() {
  const { language } = useLanguage();
  const t = useCallback((key) => {
    return translationData[language][key] || key;
  }, [language]);

  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);

  // Location States
  const [showLocationModal, setShowLocationModal] = useState(false);

  const [locations, setLocations] = useState([]);
  const [addingLocation, setAddingLocation] = useState(false);

  // end of the location states

  // sorumlular ve lokasyonlar

  const [sorumlular, setSorumlular] = useState([]);
  const [locationsDepolar, setLocationsDepolar] = useState([]);
  const [sorumluSearch, setSorumluSearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  
  // Add filter dropdown state
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Add column filter state
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    warehouseCode: '',
    warehouseName: '',
    warehouseFeature: '',
    warehouseManager: '',
    warehouseCapacity: '',
    warehouseLocation: '',
    info: '',
    Active: '',
    createdDate: '',
    createdBy: ''
  });

  // Add column visibility state - initially all columns are visible
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    warehouseCode: true,
    warehouseName: true,
    warehouseFeature: true,
    warehouseManager: true,
    warehouseCapacity: true,
    warehouseLocation: true,
    info: true,
    Active: true,
    createdDate: true,
    createdBy: true
  });

  // Track which column filters are visible
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    warehouseCode: false,
    warehouseName: false,
    warehouseFeature: false,
    warehouseManager: false,
    warehouseCapacity: false,
    warehouseLocation: false,
    info: false,
    Active: false,
    createdDate: false,
    createdBy: false
  });

  // Add column width state
  const [columnWidths, setColumnWidths] = useState({
    ID: 80,
    warehouseCode: 150,
    warehouseName: 200,
    warehouseFeature: 150,
    warehouseManager: 120,
    warehouseCapacity: 120,
    warehouseLocation: 180,
    info: 200,
    Active: 100,
    createdDate: 150,
    createdBy: 120
  });
  
  // Ref for the resizing state
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);

  const [showAddModal, setShowAddModal] = useState(false);

  // New warehouse form state
  const [newWarehouse, setNewWarehouse] = useState({
    warehouseCode: '',
    warehouseName: '',
    warehouseFeature: '',
    warehouseManager: '',
    warehouseCapacity: '',
    warehouseLocation: '',
    info: '',
    Active: 1
  });

  // Add edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [warehouseEdit, setWarehouseEdit] = useState({
    ID: null,
    warehouseCode: '',
    warehouseName: '',
    warehouseFeature: '',
    warehouseManager: '',
    warehouseCapacity: '',
    warehouseLocation: '',
    info: '',
    Active: 0
  });

  // --- Add state for dropdowns and search ---
  const [warehouseSearch, setWarehouseSearch] = useState('');
  const [rawMaterialGroupSearch, setRawMaterialGroupSearch] = useState('');
  const [formData, setFormData] = useState({
    warehouseID: '',
    locationName: '',
    locationCapacity: '',
    locationRawMaterialGroupID: '',
    Active: 1,
  });

  // --- Edit Location Modal State (must be at the top) ---
  const [showEditLocationModal, setShowEditLocationModal] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [editFormData, setEditFormData] = useState({
    locationName: '',
    locationCapacity: '',
    locationRawMaterialGroupID: '',
    Active: 1,
  });
  const [editSelectedWarehouses, setEditSelectedWarehouses] = useState([]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // add ve edit warehouselerdeki dropdown sorumlu ve lokasyon fetch yeri
  useEffect(() => {
    fetch('/api/warehouses/sorumlular')
    .then(res => res.json())
    .then(data => setSorumlular(Array.isArray(data) ? data : []));

    fetch('/api/warehouses/locations-dropdown')
    .then(res => res.json())
    .then(data => setLocationsDepolar(Array.isArray(data) ? data : []));

    //console.log('Sorumlular', sorumlular);
    //console.log('Lokasyonlar Dropdown icin', locationsDepolar);
  }, []);

  // Fetch locations WITH assigned warehouses for table and edit modal
  const fetchLocations = useCallback(async () => {
    try {
      const res = await fetch('/api/warehouses/locations-with-warehouses');
      const data = await res.json();
      //console.log('[DEBUG] /api/warehouses/locations-with-warehouses response:', data);
      setLocations(Array.isArray(data) ? data : []);
      //console.log('[DEBUG] locations state set to:', Array.isArray(data) ? data : []);
    } catch (err) {
      alert('error: ' + err);
    }
  }, []);

  useEffect(() => {
    if (showLocationModal) fetchLocations();
  }, [showLocationModal, fetchLocations])

  const fetchUpdateWarehouse = useCallback(async (id) => {
    try {
      // DON'T set loading state here - it causes issues
      // setLoading(true);
      setError(null);

      //console.log('[DEBUG] fetchUpdateWarehouse called with ID:', id);
      //console.log('[DEBUG] Window location:', window.location.href);
      
      // Copy the EXACT pattern from working fetchWarehouses function
      let url = '/api/warehouses/' + id;
      let response = await fetch(url);
      //console.log('[DEBUG] URL variable:', url);
      
      //console.log('[DEBUG] Response status:', response.status);
      //console.log('[DEBUG] Response statusText:', response.statusText);
      //console.log('[DEBUG] Response URL:', response.url);

      if (!response.ok) {
        let errorText = '';
        try {
          errorText = await response.text();
          //console.log('[DEBUG] Error response body:', errorText);
        } catch (textError) {
          console.log('[DEBUG] Could not read error response body:', textError.message);
        }
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      const data = await response.json();
      //console.log('[DEBUG] Successfully received data:', data);

      //console.log('[DEBUG] About to set warehouse edit data...');
      setWarehouseEdit({
        ID: data.ID,
        warehouseCode: data.warehouseCode,
        warehouseName: data.warehouseName,
        warehouseFeature: data.warehouseFeature,
        warehouseManager: data.warehouseManager,
        warehouseCapacity: data.warehouseCapacity,
        warehouseLocation: data.warehouseLocation,
        info: data.info,
        Active: data.Active
      });

      //console.log('[DEBUG] About to open edit modal...');
      //console.log('[DEBUG] Current showEditModal state:', showEditModal);
      setShowEditModal(true);
      //console.log('[DEBUG] setShowEditModal(true) called');

    } catch (error) {
      console.error('[DEBUG] Error fetching the warehouse:', error);
      setError("We cannot fetch that warehouse right now. Please check if the server is running.");
      setWarehouseEdit({});
    } finally {
      // Don't reset loading state here
      // setLoading(false);
    }
  }, [showEditModal]); // Added showEditModal to dependencies for debugging

  // Fetch warehouses from API - ULTRA-FAST like users module
  const fetchWarehouses = useCallback(async () => {
    //console.log('[DEBUG] fetchWarehouses called - checking stack trace');
    console.trace('[DEBUG] fetchWarehouses call stack');
    
    try {
      setLoading(true);
      setError(null);
      
      // Try the API endpoint without complex parameters - just get ALL data like users module
      let url = '/api/warehouses';
      let response = await fetch(url);
      //console.log(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Map the data from API to match our frontend structure like users module
      const mappedWarehouses = data.map(warehouse => ({
        ID: warehouse.ID,
        warehouseCode: warehouse.warehouseCode,
        warehouseName: warehouse.warehouseName,
        warehouseFeature: warehouse.warehouseFeature,
        warehouseManager: warehouse.warehouseManager,
        warehouseCapacity: warehouse.warehouseCapacity,
        warehouseLocation: warehouse.warehouseLocation,
        info: warehouse.info,
        devCode: warehouse.devCode,
        Active: warehouse.Active,
        createdDate: warehouse.createdDate ? new Date(warehouse.createdDate).toLocaleDateString() : null,
        createdBy: warehouse.createdBy
      }));
      
      setWarehouses(mappedWarehouses);
      //console.log('[DEBUG] fetchWarehouses completed successfully');
    } catch (error) {
      console.error('[DEBUG] fetchWarehouses error:', error);
      setError("We cannot fetch the warehouses right now. Please check if the server is running.");
      setWarehouses([]);
    } finally {
      setLoading(false);
    }
  }, []); // Removed complex dependencies

  // Memoized table columns
  const tableColumns = useMemo(() => ({
    ID: 'ID',
    warehouseCode: t('warehouseCode'),
    warehouseName: t('warehouseName'),
    warehouseFeature: t('warehouseFeature'),
    warehouseManager: t('warehouseManager'),
    warehouseCapacity: t('warehouseCapacity'),
    warehouseLocation: t('warehouseLocation'),
    info: t('info'),
    devCode: t('devCode'),
    Active: t('status'),
    createdDate: t('createdDate'),
    createdBy: t('createdBy'),
  }), [t]);

  // CLIENT-SIDE PROCESSING like users module
  
  // Sort warehouses - CLIENT-SIDE
  const sortedWarehouses = useMemo(() => {
    let sortableWarehouses = [...warehouses];
    if (sortConfig.key) {
      sortableWarehouses.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableWarehouses;
  }, [warehouses, sortConfig]);

  // Filter warehouses - CLIENT-SIDE like users module
  const filteredWarehouses = useMemo(() => {
    return sortedWarehouses.filter(warehouse => {
      // Global search filter
      const searchTermLower = debouncedSearchTerm.toLowerCase();
      const matchesGlobalSearch = debouncedSearchTerm === '' || 
        (warehouse.warehouseCode && String(warehouse.warehouseCode).toLowerCase().includes(searchTermLower)) ||
        (warehouse.warehouseName && String(warehouse.warehouseName).toLowerCase().includes(searchTermLower)) ||
        (warehouse.warehouseFeature && String(warehouse.warehouseFeature).toLowerCase().includes(searchTermLower)) ||
        (warehouse.warehouseLocation && String(warehouse.warehouseLocation).toLowerCase().includes(searchTermLower)) ||
        (warehouse.info && String(warehouse.info).toLowerCase().includes(searchTermLower));

      // Column-specific filters
      const matchesColumnFilters = Object.keys(columnFilters).every(column => {
        if (!columnFilters[column]) return true; // Skip empty filters
        
        // Handle Active field differently
        if (column === 'Active') {
          if (columnFilters[column].toLowerCase() === 'aktif' || columnFilters[column].toLowerCase() === 'active') {
            return warehouse[column] === 1;
          } else if (columnFilters[column].toLowerCase() === 'pasif' || columnFilters[column].toLowerCase() === 'inactive') {
            return warehouse[column] === 0;
          } else {
            return String(warehouse[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
          }
        }
        
        // For other columns, do a simple string match
        return warehouse[column] !== undefined && 
               String(warehouse[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
      });

      return matchesGlobalSearch && matchesColumnFilters;
    });
  }, [sortedWarehouses, debouncedSearchTerm, columnFilters]);

  // CLIENT-SIDE PAGINATION like users module
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredWarehouses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPagesClient = Math.ceil(filteredWarehouses.length / itemsPerPage);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  // Handle Refresh - SIMPLE like users module
  const handleRefresh = () => {
    fetchWarehouses();
  };

  const handleSort = (col) => {
    let direction = 'ascending';
    if (sortConfig.key === col && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key: col, direction });
    setCurrentPage(1); // Reset to first page when sorting
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPagesClient) {
      setCurrentPage(pageNumber);
    }
  };

  const handleSelectWarehouse = (warehouseId) => {
    setSelectedWarehouseId(warehouseId === selectedWarehouseId ? null : warehouseId);
  };

  const selectedWarehouse = warehouses.find(w => w.ID === selectedWarehouseId) || null;

  const handleCloseDetails = () => {
    setSelectedWarehouseId(null);
  };

  // Handle CSV Export
  const handleExport = () => {
    // Column headers for CSV
    const headers = [
      t('ID'),
      t('warehouseCode'),
      t('warehouseName'),
      t('warehouseFeature'),
      t('warehouseManager'),
      t('warehouseCapacity'),
      t('warehouseLocation'),
      t('info'),
      t('status'),
      t('createdDate'),
      t('createdBy')
    ];

    // Format data for CSV
    const csvData = filteredWarehouses.map(warehouse => [
      warehouse.ID,
      warehouse.warehouseCode,
      warehouse.warehouseName || '-',
      warehouse.warehouseFeature || '-',
      warehouse.warehouseManager || '-',
      warehouse.warehouseCapacity || '-',
      warehouse.warehouseLocation || '-',
      warehouse.info || '-',
      warehouse.Active === 1 ? t('active') : t('inactive'),
      warehouse.createdDate || '-',
      warehouse.createdBy || '-'
    ]);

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
    link.setAttribute('download', `warehouse-data-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Column selector - FIXED to maintain original order
  const handleColumnToggle = (col) => {
    setVisibleColumns(currentCols => {
      return {
        ...currentCols,
        [col]: !currentCols[col]
      };
    });
  };

  // Refresh function - ULTRA-SIMPLE like users module
  const handleRefreshButton = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setColumnFilters({
      ID: '',
      warehouseCode: '',
      warehouseName: '',
      warehouseFeature: '',
      warehouseManager: '',
      warehouseCapacity: '',
      warehouseLocation: '',
      info: '',
      Active: '',
      createdDate: '',
      createdBy: ''
    });
    setCurrentPage(1);
    handleRefresh(); // Just refetch data
    alert(t('refreshed'));
  };

  // Add warehouse functionality
  const handleAddWarehouse = () => {
    setShowAddModal(true);
  };

  const handleAddModalClose = () => {
    setShowAddModal(false);
    setNewWarehouse({
      warehouseCode: '',
      warehouseName: '',
      warehouseFeature: '',
      warehouseManager: '',
      warehouseCapacity: '',
      warehouseLocation: '',
      info: '',
      Active: 1
    });
  };

  const handleNewWarehouseChange = (e) => {
    const { name, value } = e.target;
    setNewWarehouse(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // ULTRA-SIMPLE warehouse creation like users module
  const handleAddWarehouseSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const warehouseData = {
        ...newWarehouse,
        warehouseManager: parseInt(newWarehouse.warehouseManager) || 0,
        warehouseCapacity: parseInt(newWarehouse.warehouseCapacity) || 0,
        Active: parseInt(newWarehouse.Active),
        createdBy: 1 // TODO: Get from user context
      };
      
      const response = await fetch('/api/warehouses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(warehouseData)
      });
      
      if (!response.ok) {
        console.log('warehouse Add problem', response);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      await response.json();
      
      alert(t('warehouseAddedSuccessfully'));
      handleAddModalClose();
      
      // SIMPLE REFRESH - Just refetch all data like users module
      handleRefresh();
      
    } catch (err) {
      console.error('[FRONTEND] Error adding warehouse:', err);
      alert(t('warehouseAddError') + ' ' + err.message);
    }
  };

  // Column resizing handlers
  const handleResizeStart = (e, columnId) => {
    e.preventDefault();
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

  // Close filter dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isFilterDropdownOpen && !event.target.closest(`.${styles.filterDropdownContainer}`)) {
        setIsFilterDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Handle edit button click
  const handleEditWarehouse = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    //console.log('[DEBUG] Edit button clicked');
    //console.log('[DEBUG] selectedWarehouse:', selectedWarehouse);
    //console.log('[DEBUG] selectedWarehouse.ID:', selectedWarehouse?.ID);
    
    if (selectedWarehouse && selectedWarehouse.ID) {
      //console.log('[DEBUG] Calling fetchUpdateWarehouse with ID:', selectedWarehouse.ID);
      
      // TEMPORARY: Test if the working fetchWarehouses also has issues
      //console.log('[DEBUG] First, testing the working fetchWarehouses...');
      fetch('/api/warehouses')
        .then(response => {
          //console.log('[DEBUG] Test fetchWarehouses response URL:', response.url);
          console.log('[DEBUG] Test fetchWarehouses response status:', response.status);
        })
        .catch(error => {
          console.log('[DEBUG] Test fetchWarehouses error:', error);
        });
      
      // Now call our problematic function
      fetchUpdateWarehouse(selectedWarehouse.ID);
    } else {
      //console.log('[DEBUG] No warehouse selected or no ID found');
      alert('Please select a warehouse first');
    }
  };

  // Handle edit modal close
  const handleEditModalClose = () => {
    setShowEditModal(false);
    setWarehouseEdit({
      ID: null,
      warehouseCode: '',
      warehouseName: '',
      warehouseFeature: '',
      warehouseManager: '',
      warehouseCapacity: '',
      warehouseLocation: '',
      info: '',
      Active: 0
    });
  };

  // Handle edit form changes
  const handleEditWarehouseChange = (e) => {
    const { name, value } = e.target;
    setWarehouseEdit(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle update warehouse submit
  const handleUpdateWarehouseSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const warehouseData = {
        ...warehouseEdit,
        warehouseManager: parseInt(warehouseEdit.warehouseManager) || 0,
        warehouseCapacity: parseInt(warehouseEdit.warehouseCapacity) || 0,
        Active: parseInt(warehouseEdit.Active),
      };
      
      const response = await fetch(`/api/warehouses/${warehouseEdit.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(warehouseData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      await response.json();
      
      alert(language === 'tr' ? 'Depo başarıyla güncellendi!' : 'Warehouse updated successfully!');
      handleEditModalClose();
      
      // Refresh data
      handleRefresh();
      
    } catch (err) {
      console.error('[FRONTEND] Error updating warehouse:', err);
      alert((language === 'tr' ? 'Depo güncellenirken hata oluştu! ' : 'Error updating warehouse! ') + err.message);
    }
  };

  // --- Fetch dropdown options on modal open ---
  const [rawMaterialGroupOptions, setRawMaterialGroupOptions] = useState([]);
  useEffect(() => {
    if (showLocationModal || showEditLocationModal) {
      fetch('/api/warehouses/raw-materials-groups')
        .then(res => res.json())
        .then(data => setRawMaterialGroupOptions(Array.isArray(data) ? data.map(g => ({ value: g.ID, label: g.groupName })) : []))
        .catch(() => setRawMaterialGroupOptions([]));
    }
  }, [showLocationModal, showEditLocationModal]);

  // --- Handle form input changes ---
  const handleFormInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Handle add location submit ---
  const handleAddLocation = async () => {
    setAddingLocation(true);
    try {
      await fetch('/api/warehouses/addLocation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          warehouseIDs: selectedWarehouses,
          locationName: formData.locationName,
          locationCapacity: parseFloat(formData.locationCapacity),
          locationRawMaterialGroupID: parseInt(formData.locationRawMaterialGroupID),
          Active: parseInt(formData.Active),
          createdBy: 1
        })
      });
      setFormData({ warehouseID: '', locationName: '', locationCapacity: '', locationRawMaterialGroupID: '', Active: 1 });
      setSelectedWarehouses([]);
      fetchLocations();
    } catch (err) {
      alert('Lokasyon eklenemedi! ' + (err?.message || ''));
    } finally {
      setAddingLocation(false);
    }
  };

  // --- Fetch warehouses for dropdown (for both add and edit) ---
  const [allWarehouses, setAllWarehouses] = useState([]);
  const [warehouseFetchError, setWarehouseFetchError] = useState(null);
  useEffect(() => {
    if (showLocationModal) { // Only fetch for add modal
      fetch('/api/warehouses/for-dropdown')
        .then(res => res.json())
        .then(data => {
          setAllWarehouses(Array.isArray(data) ? data : []);
          setWarehouseFetchError(null);
          //console.log('[DEBUG] Fetched allWarehouses:', data);
        })
        .catch(() => {
          setAllWarehouses([]);
          setWarehouseFetchError('Depolar yüklenemedi!');
        });
    }
    // Do not fetch for showEditLocationModal, let handleEditLocation setAllWarehouses
  }, [showLocationModal]);

  // --- Edit Modal Open Handler ---
  const handleEditLocation = async (location) => {
    if (!location.Active) {
      alert('Pasif lokasyonlar düzenlenemez!');
      return;
    }
    setEditingLocation(location);
    setEditFormData({
      locationName: location.locationName,
      locationCapacity: location.locationCapacity,
      locationRawMaterialGroupID: location.locationRawMaterialGroupID,
      Active: location.Active,
    });
    // Fetch unassigned warehouses and merge with currently assigned
    let unassigned = [];
    try {
      const res = await fetch('/api/warehouses/for-dropdown');
      unassigned = await res.json();
    } catch { /* ignore */ }
    // Merge: assigned warehouses (from location.warehouses) + unassigned (avoid duplicates)
    const assigned = (location.warehouses || []).map(w => ({ ID: w.warehouseID, warehouseName: w.warehouseName }));
    // Remove assigned from unassigned
    const assignedIDs = new Set(assigned.map(w => w.ID));
    const merged = [...assigned, ...unassigned.filter(w => !assignedIDs.has(w.ID))];
    setAllWarehouses(merged);
    setEditSelectedWarehouses(assigned.map(w => w.ID));
    setShowEditLocationModal(true);
  };

  // --- Edit Modal Form Change Handler ---
  const handleEditFormInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Edit Modal Multi-Select Handler ---
  const handleEditWarehouseToggle = (id) => {
    setEditSelectedWarehouses(prev =>
      prev.includes(id) ? prev.filter(wid => wid !== id) : [...prev, id]
    );
  };

  // --- Edit Modal Submit Handler ---
  const handleEditLocationSubmit = async (e) => {
    e.preventDefault();
    if (!editingLocation) return;
    try {
      await fetch(`/api/warehouses/locations/${editingLocation.ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locationName: editFormData.locationName,
          locationCapacity: parseFloat(editFormData.locationCapacity),
          locationRawMaterialGroupID: parseInt(editFormData.locationRawMaterialGroupID),
          Active: parseInt(editFormData.Active),
          warehouseIDs: editSelectedWarehouses,
        })
      });
      setShowEditLocationModal(false);
      setEditingLocation(null);
      fetchLocations();
    } catch (err) {
      alert('Lokasyon güncellenemedi! ' + (err?.message || ''));
    }
  };

  // --- Add Modal Multi-Select Handler ---
  const [selectedWarehouses, setSelectedWarehouses] = useState([]);
  const handleAddWarehouseToggle = (id) => {
    setSelectedWarehouses(prev =>
      prev.includes(id) ? prev.filter(wid => wid !== id) : [...prev, id]
    );
  };

  // Add at the top, after other useState:
  const [showSorumluDropdown, setShowSorumluDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showEditSorumluDropdown, setShowEditSorumluDropdown] = useState(false);
  const [showEditLocationDropdown, setShowEditLocationDropdown] = useState(false);
  const sorumluInputRef = useRef();
  const locationInputRef = useRef();
  const editSorumluInputRef = useRef();
  const editLocationInputRef = useRef();

  // Add effect to close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        sorumluInputRef.current && !sorumluInputRef.current.contains(event.target)
      ) setShowSorumluDropdown(false);
      if (
        locationInputRef.current && !locationInputRef.current.contains(event.target)
      ) setShowLocationDropdown(false);
      if (
        editSorumluInputRef.current && !editSorumluInputRef.current.contains(event.target)
      ) setShowEditSorumluDropdown(false);
      if (
        editLocationInputRef.current && !editLocationInputRef.current.contains(event.target)
      ) setShowEditLocationDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Add this effect after warehouseEdit and showEditModal are defined
  useEffect(() => {
    if (showEditModal && warehouseEdit) {
      // Set sorumluSearch to the selected manager's name
      const selectedSorumlu = sorumlular.find(s => s.ID == warehouseEdit.warehouseManager);
      if (selectedSorumlu) setSorumluSearch(selectedSorumlu.jobName);
      // Set locationSearch to the selected location's name
      const selectedLocation = locationsDepolar.find(l => l.ID == warehouseEdit.warehouseLocation);
      if (selectedLocation) setLocationSearch(selectedLocation.locationName);
    }
  }, [showEditModal, warehouseEdit, sorumlular, locationsDepolar]);

  // Helper to fetch only active locations for dropdowns
  const fetchActiveLocationsDepolar = useCallback(() => {
    fetch('/api/warehouses/locations-dropdown')
      .then(res => res.json())
      .then(data => setLocationsDepolar(Array.isArray(data) ? data.filter(l => l.Active === undefined || l.Active === 1) : []));
  }, []);

  // Replace previous locationsDepolar fetch in useEffect with this:
  useEffect(() => {
    fetch('/api/warehouses/sorumlular')
      .then(res => res.json())
      .then(data => setSorumlular(Array.isArray(data) ? data : []));
    fetchActiveLocationsDepolar();
  }, [fetchActiveLocationsDepolar]); // or just [] if fetchActiveLocationsDepolar is defined in the component

  return (
    <div className={styles.customerManagement}>
      {/* Debug modal state */}
      
      <div className={styles.pageHeader}>
        <div>
          <h1>{t('pageTitle')}</h1>
          <p>{t('pageDescription')}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={styles.addButton}
            onClick={() => setShowLocationModal(true)}
          >
            <FiMapPin /> {t('locationModal')}
          </button>
          <button 
            className={styles.addButton} 
            onClick={handleAddWarehouse}
          >
            <FiPlus /> {t('addButton')}
          </button>
        </div>
      </div>

      {selectedWarehouse && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button
                className={styles.backButton}
                onClick={handleCloseDetails}
                title={t('back')}
              >
                <FiChevronLeft size={16} color="#fff" />
              </button>
              <h2>{t('details')}: {selectedWarehouse.warehouseName || selectedWarehouse.ID}</h2>
            </div>
            <div className={styles.detailsInlineActions}>
              <button
                className={styles.closeButton}
                onClick={handleCloseDetails}
                title={t('close')}
              >
                <FiX size={20} color="#070808" />
              </button>
            </div>
          </div>
          <div className={styles.detailsInlineContent}>
            <div className={styles.customerAvatar}>
              {selectedWarehouse.warehouseName ? String(selectedWarehouse.warehouseName).charAt(0) : 'D'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedWarehouse.warehouseName || '-'}</h3>
                {selectedWarehouse.Active !== undefined && (
                  <span className={`${styles.statusBadge} ${selectedWarehouse.Active === 1 ? styles.statusActive : styles.statusInactive}`}>
                    {selectedWarehouse.Active === 1 ? t('active') : t('inactive')}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t('warehouseCode')}: {selectedWarehouse.warehouseCode || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <span>{t('warehouseFeature')}: {selectedWarehouse.warehouseFeature || '-'}</span>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.actionButtonsContainer}>
            <button
              className={styles.actionMenuButton}
              style={{ backgroundColor: '#3B82F6', color: '#fff' }}
              onClick={handleEditWarehouse}
            >
              <FiEdit2 size={20} color="#fff" />
              <span>{language === 'tr' ? 'Düzenle' : 'Update'}</span>
            </button>
            <button
              className={styles.actionMenuButton}
              style={{ backgroundColor: '#10B981', color: '#fff' }}
            >
              <FiToggleLeft size={20} color="#fff" />
              <span>{language === 'tr' ? 'Durum' : 'Status'}</span>
            </button>
            <button
              className={styles.actionMenuButton}
              style={{ backgroundColor: '#F59E42', color: '#fff' }}
            >
              <FiMapPin size={20} color="#fff" />
              <span>{language === 'tr' ? 'Lokasyon' : 'Location'}</span>
            </button>
          </div>
        </div>
      )}

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div className={styles.searchContainer}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              className={styles.searchInput}
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
          <div className={styles.tableActions}>
            <div className={styles.filterDropdownContainer}>
              <button 
                className={styles.actionButton}
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              >
                <FiFilter /> {t('filterButton')}
              </button>
              
              {isFilterDropdownOpen && (
                <div className={styles.filterDropdown}>
                  <div className={styles.filterDropdownHeader}>
                    <h4>{language === 'en' ? 'Show/Hide Columns' : 'Sütunları Göster/Gizle'}</h4>
                  </div>
                  <div className={styles.filterDropdownContent}>
                    <div className={styles.columnVisibilityControls}>
                      {Object.keys(visibleColumns).map(col => (
                        <label key={col} className={styles.columnVisibilityLabel}>
                          <input
                            type="checkbox"
                            checked={visibleColumns[col]}
                            onChange={() => handleColumnToggle(col)}
                          />
                          <span>{tableColumns[col]}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button className={styles.actionButton} onClick={handleExport}>
              <FiDownload /> {t('exportButton')}
            </button>
            <button className={styles.actionButton} onClick={handleRefreshButton}>
              <FiRefreshCw /> {t('refreshButton')}
            </button>
          </div>
        </div>

        <div className={styles.tableContainer}>
          {loading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{t('loadingText')}</p>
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
                  {Object.keys(visibleColumns).map(col => (
                    visibleColumns[col] && <col key={col} style={{ width: `${columnWidths[col]}px` }} />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.radioCell}></th>
                    {Object.keys(visibleColumns).map(col => (
                      visibleColumns[col] && (
                        <th key={col} onClick={() => handleSort(col)} className={styles.sortableHeader}>
                          {tableColumns[col]} {sortConfig.key === col && (
                            <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                          )}
                          <div 
                            className={styles.resizer} 
                            onMouseDown={(e) => handleResizeStart(e, col)}
                          ></div>
                          <FiSearch 
                            className={styles.columnSearchIcon} 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFilterVisibility(col);
                            }} 
                          />
                        </th>
                      )
                    ))}
                  </tr>
                  {/* Filter row - only show if at least one filter is visible */}
                  {Object.values(visibleFilters).some(isVisible => isVisible) && (
                    <tr className={styles.filterRow}>
                      <th></th>
                      {Object.keys(visibleColumns).map(col => (
                        visibleColumns[col] && (
                          <th key={col}>
                            {visibleFilters[col] && (
                              col === 'Active' ? (
                                <select
                                  className={styles.columnFilter}
                                  value={columnFilters[col]}
                                  onChange={(e) => handleColumnFilterChange(col, e.target.value)}
                                  autoFocus
                                >
                                  <option value="">{t('allFilter')}</option>
                                  <option value="Aktif">{t('active')}</option>
                                  <option value="Pasif">{t('inactive')}</option>
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  className={styles.columnFilter}
                                  placeholder={`${tableColumns[col]}...`}
                                  value={columnFilters[col]}
                                  onChange={(e) => handleColumnFilterChange(col, e.target.value)}
                                  autoFocus
                                />
                              )
                            )}
                          </th>
                        )
                      ))}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map((warehouse) => (
                      <tr 
                        key={warehouse.ID} 
                        className={`${styles.tableRow} ${selectedWarehouseId === warehouse.ID ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectWarehouse(warehouse.ID)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedWarehouseId === warehouse.ID}
                              onChange={() => {}}
                              name="selectedWarehouse"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {Object.keys(visibleColumns).map(col => (
                          visibleColumns[col] && (
                            <td key={col} className={col === 'warehouseName' ? styles.nameCell : ''}>
                              {col === 'Active' ? (
                                <span className={`${styles.statusBadge} ${warehouse[col] === 1 ? styles.statusActive : styles.statusInactive}`}>
                                  {warehouse[col] === 1 ? t('active') : t('inactive')}
                                </span>
                              ) : col === 'warehouseLocation' ? (
                                locationsDepolar.find(loc => loc.ID == warehouse.warehouseLocation)?.locationName || warehouse.warehouseLocation
                              ) : (
                                warehouse[col] || '-'
                              )}
                            </td>
                          )
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={Object.values(visibleColumns).filter(v => v).length + 1} className={styles.noData}>
                        {t('noDataText')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className={styles.tablePagination}>
                <div className={styles.paginationInfo}>
                  {t('showingText')} {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredWarehouses.length)} {t('ofText')} {filteredWarehouses.length} {t('usersText')}
                </div>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t('previousButton')}
                  </button>
                  {[...Array(totalPagesClient).keys()].map(number => (
                    <button
                      key={number + 1}
                      onClick={() => paginate(number + 1)}
                      className={`${styles.paginationNumber} ${currentPage === number + 1 ? styles.activePage : ''}`}
                    >
                      {number + 1}
                    </button>
                  ))}
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPagesClient}
                  >
                    {t('nextButton')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Warehouse Modal */}
      <Modal
        isOpen={showAddModal}
        onRequestClose={handleAddModalClose}
        className={styles.modal}
        overlayClassName={styles.modalBackdrop}
        ariaHideApp={false}
      >
        <div className={styles.modalHeader}>
          <h2>{t('addWarehouse')}</h2>
          <button className={styles.closeBtn} onClick={handleAddModalClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleAddWarehouseSubmit} className={styles.modalForm}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>{t('warehouseCode')}</label>
              <input
                type="text"
                name="warehouseCode"
                value={newWarehouse.warehouseCode}
                onChange={handleNewWarehouseChange}
                placeholder={t('warehouseCodePlaceholder')}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseName')}</label>
              <input
                type="text"
                name="warehouseName"
                value={newWarehouse.warehouseName}
                onChange={handleNewWarehouseChange}
                placeholder={t('warehouseNamePlaceholder')}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseFeature')}</label>
              <input
                type="text"
                name="warehouseFeature"
                value={newWarehouse.warehouseFeature}
                onChange={handleNewWarehouseChange}
                placeholder={t('warehouseFeaturePlaceholder')}
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseManager')}</label>
              <div style={{ position: 'relative' }} ref={sorumluInputRef}>
                <input
                  type="text"
                  placeholder="Sorumlu ara..."
                  value={sorumluSearch}
                  onChange={e => {
                    setSorumluSearch(e.target.value);
                    setShowSorumluDropdown(true);
                  }}
                  style={{ marginBottom: 6, width: '100%' }}
                  onFocus={() => setShowSorumluDropdown(true)}
                  autoComplete="off"
                />
                {showSorumluDropdown && (
                  <div style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #ccc', width: '100%', maxHeight: 180, overflowY: 'auto' }}>
                    {sorumlular
                      .filter(s => s.jobName.toLowerCase().includes(sorumluSearch.toLowerCase()))
                      .map(sorumlu => (
                        <div
                          key={sorumlu.ID}
                          style={{ padding: 8, cursor: 'pointer', background: newWarehouse.warehouseManager == sorumlu.ID ? '#e0e7ef' : '#fff' }}
                          onClick={() => {
                            setNewWarehouse(prev => ({ ...prev, warehouseManager: sorumlu.ID }));
                            setSorumluSearch(sorumlu.jobName);
                            setShowSorumluDropdown(false);
                          }}
                        >
                          {sorumlu.jobName}
                        </div>
                      ))}
                    {sorumlular.filter(s => s.jobName.toLowerCase().includes(sorumluSearch.toLowerCase())).length === 0 && (
                      <div style={{ padding: 8, color: '#888' }}>Sonuç yok</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseCapacity')}</label>
              <input
                type="number"
                name="warehouseCapacity"
                value={newWarehouse.warehouseCapacity}
                onChange={handleNewWarehouseChange}
                placeholder={t('warehouseCapacityPlaceholder')}
              />
            </div>
            <div className={styles.formGroup}>
              <label>Lokasyon</label>
              <div style={{ position: 'relative' }} ref={locationInputRef}>
                <input
                  type="text"
                  placeholder="Lokasyon ara..."
                  value={locationSearch}
                  onChange={e => {
                    setLocationSearch(e.target.value);
                    setShowLocationDropdown(true);
                  }}
                  style={{ marginBottom: 6, width: '100%' }}
                  onFocus={() => setShowLocationDropdown(true)}
                  autoComplete="off"
                />
                {showLocationDropdown && (
                  <div style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #ccc', width: '100%', maxHeight: 180, overflowY: 'auto' }}>
                    {locationsDepolar
                      .filter(loc => loc.locationName.toLowerCase().includes(locationSearch.toLowerCase()))
                      .map(loc => (
                        <div
                          key={loc.ID}
                          style={{ padding: 8, cursor: 'pointer', background: newWarehouse.warehouseLocation == loc.ID ? '#e0e7ef' : '#fff' }}
                          onClick={() => {
                            setNewWarehouse(prev => ({ ...prev, warehouseLocation: loc.ID }));
                            setLocationSearch(loc.locationName);
                            setShowLocationDropdown(false);
                          }}
                        >
                          {loc.locationName}
                        </div>
                      ))}
                    {locationsDepolar.filter(loc => loc.locationName.toLowerCase().includes(locationSearch.toLowerCase())).length === 0 && (
                      <div style={{ padding: 8, color: '#888' }}>Sonuç yok</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>{t('info')}</label>
              <textarea
                name="info"
                value={newWarehouse.info}
                onChange={handleNewWarehouseChange}
                placeholder={t('infoPlaceholder')}
                rows="3"
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('status')}</label>
              <select
                name="Active"
                value={newWarehouse.Active}
                onChange={handleNewWarehouseChange}
                required
              >
                <option value={1}>{t('active')}</option>
                <option value={0}>{t('inactive')}</option>
              </select>
            </div>
          </div>
          <div className={styles.modalActions}>
            <button 
              type="button" 
              onClick={handleAddModalClose}
              className={styles.cancelBtn}
            >
              {t('cancel')}
            </button>
            <button 
              type="submit"
              className={styles.submitBtn}
            >
              {t('add')}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Warehouse Modal */}
      <Modal
        isOpen={showEditModal}
        onRequestClose={handleEditModalClose}
        className={styles.modal}
        overlayClassName={styles.modalBackdrop}
        ariaHideApp={false}
      >
        <div className={styles.modalHeader}>
          <h2>{language === 'tr' ? 'Depo Düzenle' : 'Edit Warehouse'}</h2>
          <button className={styles.closeBtn} onClick={handleEditModalClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleUpdateWarehouseSubmit} className={styles.modalForm}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>{t('warehouseCode')}</label>
              <input
                type="text"
                name="warehouseCode"
                value={warehouseEdit.warehouseCode}
                onChange={handleEditWarehouseChange}
                placeholder={t('warehouseCodePlaceholder')}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseName')}</label>
              <input
                type="text"
                name="warehouseName"
                value={warehouseEdit.warehouseName}
                onChange={handleEditWarehouseChange}
                placeholder={t('warehouseNamePlaceholder')}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseFeature')}</label>
              <input
                type="text"
                name="warehouseFeature"
                value={warehouseEdit.warehouseFeature}
                onChange={handleEditWarehouseChange}
                placeholder={t('warehouseFeaturePlaceholder')}
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseManager')}</label>
              <div style={{ position: 'relative' }} ref={editSorumluInputRef}>
                <input
                  type="text"
                  placeholder="Sorumlu ara..."
                  value={sorumluSearch}
                  onChange={e => {
                    setSorumluSearch(e.target.value);
                    setShowEditSorumluDropdown(true);
                  }}
                  style={{ marginBottom: 6, width: '100%' }}
                  onFocus={() => setShowEditSorumluDropdown(true)}
                  autoComplete="off"
                />
                {showEditSorumluDropdown && (
                  <div style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #ccc', width: '100%', maxHeight: 180, overflowY: 'auto' }}>
                    {sorumlular
                      .filter(s => s.jobName.toLowerCase().includes(sorumluSearch.toLowerCase()))
                      .map(sorumlu => (
                        <div
                          key={sorumlu.ID}
                          style={{ padding: 8, cursor: 'pointer', background: warehouseEdit.warehouseManager == sorumlu.ID ? '#e0e7ef' : '#fff' }}
                          onClick={() => {
                            setWarehouseEdit(prev => ({ ...prev, warehouseManager: sorumlu.ID }));
                            setSorumluSearch(sorumlu.jobName);
                            setShowEditSorumluDropdown(false);
                          }}
                        >
                          {sorumlu.jobName}
                        </div>
                      ))}
                    {sorumlular.filter(s => s.jobName.toLowerCase().includes(sorumluSearch.toLowerCase())).length === 0 && (
                      <div style={{ padding: 8, color: '#888' }}>Sonuç yok</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseCapacity')}</label>
              <input
                type="number"
                name="warehouseCapacity"
                value={warehouseEdit.warehouseCapacity}
                onChange={handleEditWarehouseChange}
                placeholder={t('warehouseCapacityPlaceholder')}
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('warehouseLocation')}</label>
              <div style={{ position: 'relative' }} ref={editLocationInputRef}>
                <input
                  type="text"
                  placeholder="Lokasyon ara..."
                  value={locationSearch}
                  onChange={e => {
                    setLocationSearch(e.target.value);
                    setShowEditLocationDropdown(true);
                  }}
                  style={{ marginBottom: 6, width: '100%' }}
                  onFocus={() => setShowEditLocationDropdown(true)}
                  autoComplete="off"
                />
                {showEditLocationDropdown && (
                  <div style={{ position: 'absolute', zIndex: 10, background: '#fff', border: '1px solid #ccc', width: '100%', maxHeight: 180, overflowY: 'auto' }}>
                    {locationsDepolar
                      .filter(loc => loc.locationName.toLowerCase().includes(locationSearch.toLowerCase()))
                      .map(loc => (
                        <div
                          key={loc.ID}
                          style={{ padding: 8, cursor: 'pointer', background: warehouseEdit.warehouseLocation == loc.ID ? '#e0e7ef' : '#fff' }}
                          onClick={() => {
                            setWarehouseEdit(prev => ({ ...prev, warehouseLocation: loc.ID }));
                            setLocationSearch(loc.locationName);
                            setShowEditLocationDropdown(false);
                          }}
                        >
                          {loc.locationName}
                        </div>
                      ))}
                    {locationsDepolar.filter(loc => loc.locationName.toLowerCase().includes(locationSearch.toLowerCase())).length === 0 && (
                      <div style={{ padding: 8, color: '#888' }}>Sonuç yok</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.formGroup}>
              <label>{t('info')}</label>
              <textarea
                name="info"
                value={warehouseEdit.info}
                onChange={handleEditWarehouseChange}
                placeholder={t('infoPlaceholder')}
                rows="3"
              />
            </div>
            <div className={styles.formGroup}>
              <label>{t('status')}</label>
              <select
                name="Active"
                value={warehouseEdit.Active}
                onChange={handleEditWarehouseChange}
                required
              >
                <option value={1}>{t('active')}</option>
                <option value={0}>{t('inactive')}</option>
              </select>
            </div>
          </div>
          <div className={styles.modalActions}>
            <button 
              type="button" 
              onClick={handleEditModalClose}
              className={styles.cancelBtn}
            >
              {t('cancel')}
            </button>
            <button 
              type="submit"
              className={styles.submitBtn}
            >
              {language === 'tr' ? 'Güncelle' : 'Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Lokasyon Yönetimi Modali */}
      <Modal
        isOpen={showLocationModal}
        onRequestClose={() => setShowLocationModal(false)}
        className={styles.modalContent}
        overlayClassName={styles.modalOverlay}
        ariaHideApp={false}
      >
        <div className={styles.modalHeader} style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 28, fontWeight: 700 }}>Lokasyon Yönetimi</h2>
          <button className={styles.closeButton} onClick={() => setShowLocationModal(false)} title="Kapat">
            <FiX size={24} />
          </button>
        </div>
        <div className={styles.modalBody}>
          <form onSubmit={e => { e.preventDefault(); handleAddLocation(); }}>
            <div className={styles.formGrid} style={{ gridTemplateColumns: '1fr', gap: 24, marginBottom: 0 }}>
              {/* Section header */}
              <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>Lokasyon Bilgileri</div>
              {/* Warehouse Multi-Select */}
              <div className={styles.formGroup} style={{ width: '100%' }}>
                <label style={{ fontWeight: 500, fontSize: 15 }}>Depolar</label>
                <div style={{ marginBottom: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedWarehouses.length > 0 && allWarehouses.length > 0 && selectedWarehouses.map(id => {
                    const wh = allWarehouses.find(w => w.ID === id);
                    return wh ? (
                      <span key={id} style={{ background: '#e0e7ef', borderRadius: 12, padding: '4px 14px', fontSize: 14, marginRight: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        {wh.warehouseName}
                        <button type="button" style={{ background: 'none', border: 'none', color: '#3B82F6', cursor: 'pointer', fontSize: 16, marginLeft: 2 }} title="Kaldır" onClick={() => setSelectedWarehouses(selectedWarehouses.filter(wid => wid !== id))}>&times;</button>
                      </span>
                    ) : null;
                  })}
                  {selectedWarehouses.length > 0 && (
                    <button type="button" style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 600, marginLeft: 8, cursor: 'pointer', fontSize: 14 }} title="Tümünü Temizle" onClick={() => setSelectedWarehouses([])}>Tümünü Temizle</button>
                  )}
                </div>
                <div className={styles.multiSelectBox} style={{ minHeight: 48, border: '1px solid #e2e8f0', borderRadius: 8, background: '#f8fafc', padding: 4, width: '100%', maxWidth: 600 }}>
                  <input
                    type="text"
                    placeholder="Depo ara..."
                    value={warehouseSearch}
                    onChange={e => setWarehouseSearch(e.target.value)}
                    className={styles.dropdownSearch}
                    style={{ marginBottom: 4, width: '100%' }}
                  />
                  <div className={styles.multiSelectDropdown} style={{ maxHeight: 180, overflowY: 'auto', width: '100%' }}>
                    {warehouseFetchError ? (
                      <div style={{ color: 'red', padding: 8 }}>{warehouseFetchError}</div>
                    ) : allWarehouses.length === 0 ? (
                      <div style={{ color: '#64748b', padding: 8 }}>Depo bulunamadı.</div>
                    ) : (
                      allWarehouses
                        .filter(opt => opt.warehouseName.toLowerCase().includes(warehouseSearch.toLowerCase()))
                        .map(opt => (
                          <label key={opt.ID} className={styles.multiSelectOption} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 6, fontSize: 15 }}>
                            <input
                              type="checkbox"
                              checked={selectedWarehouses.includes(opt.ID)}
                              onChange={() => handleAddWarehouseToggle(opt.ID)}
                            />
                            {opt.warehouseName}
                          </label>
                        ))
                    )}
                  </div>
                </div>
              </div>
              {/* Location Name */}
              <div className={styles.formGroup}>
                <label>Lokasyon Adı</label>
                <input
                  type="text"
                  name="locationName"
                  value={formData.locationName}
                  onChange={handleFormInputChange}
                  className={styles.formInput}
                  placeholder="Lokasyon adı girin"
                  required
                />
              </div>
              {/* Location Capacity */}
              <div className={styles.formGroup}>
                <label>Lokasyon Kapasitesi</label>
                <input
                  type="number"
                  name="locationCapacity"
                  value={formData.locationCapacity}
                  onChange={handleFormInputChange}
                  className={styles.formInput}
                  placeholder="Kapasite"
                  min="0"
                  required
                />
              </div>
              {/* Raw Material Group Dropdown */}
              <div className={styles.formGroup}>
                <label>Hammadde Grubu</label>
                <input
                  type="text"
                  placeholder="Grup ara..."
                  value={rawMaterialGroupSearch}
                  onChange={e => setRawMaterialGroupSearch(e.target.value)}
                  className={styles.dropdownSearch}
                />
                <select
                  className={styles.formSelect}
                  name="locationRawMaterialGroupID"
                  value={formData.locationRawMaterialGroupID}
                  onChange={handleFormInputChange}
                  required
                >
                  <option value="">Grup seçiniz</option>
                  {(rawMaterialGroupOptions || [])
                    .filter(opt => opt.label.toLowerCase().includes(rawMaterialGroupSearch.toLowerCase()))
                    .map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
              </div>
              {/* Active Toggle */}
              <div className={styles.formGroup}>
                <label>Durum</label>
                <select
                  name="Active"
                  value={formData.Active}
                  onChange={handleFormInputChange}
                  className={styles.formSelect}
                  style={{ maxWidth: 120 }}
                >
                  <option value={1}>Aktif</option>
                  <option value={0}>Pasif</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <button
                  className={styles.primaryButton}
                  type="submit"
                  disabled={addingLocation || !formData.locationName || !formData.locationCapacity || !formData.locationRawMaterialGroupID}
                >
                  {addingLocation ? <span className={styles.spinner}></span> : 'Ekle'}
                </button>
              </div>
            </div>
          </form>
          {/* Table Section Header */}
          <div style={{ fontWeight: 600, fontSize: 18, margin: '32px 0 12px 0' }}>Kayıtlı Lokasyonlar</div>
          {/* Mini Table */}
          <div className={styles.tableCard} style={{ marginTop: 0, overflowX: 'auto', background: '#f8fafc', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <table className={styles.table} style={{ minWidth: 700, fontSize: 15 }}>
              <thead>
                <tr>
                  <th style={{ padding: '12px 10px' }}>ID</th>
                  <th style={{ padding: '12px 10px' }}>Lokasyon Kod</th>
                  <th style={{ padding: '12px 10px' }}>Lokasyon Adı</th>
                  <th style={{ padding: '12px 10px' }}>Depolar</th>
                  <th style={{ padding: '12px 10px' }}>Aktif/Pasif</th>
                  <th style={{ padding: '12px 10px' }}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {locations.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 20, fontSize: 16 }}>Kayıt bulunamadı.</td></tr>
                ) : locations.map(loc => (
                  <tr key={loc.ID}>
                    <td style={{ padding: '10px 8px' }}>{loc.ID}</td>
                    <td style={{ padding: '10px 8px' }}>{loc.devCode}</td>
                    <td style={{ padding: '10px 8px' }}>{loc.locationName}</td>
                    <td style={{ padding: '10px 8px' }}>{(loc.warehouses || []).map(w => w.warehouseName).join(', ')}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <span className={loc.Active ? styles.statusActive : styles.statusInactive} style={{ padding: '0.25rem 0.75rem', borderRadius: 12, fontWeight: 500 }}>
                        {loc.Active ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', padding: '10px 8px' }}>
                      <button
                        className={styles.secondaryButton}
                        style={{ minWidth: 110, marginRight: 8, background: '#3B82F6', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: 15, borderRadius: 8, boxShadow: '0 1px 4px rgba(59,130,246,0.08)' }}
                        onClick={() => handleEditLocation(loc)}
                        type="button"
                        title="Lokasyonu Düzenle"
                      >
                        <FiEdit2 style={{ marginRight: 4 }} /> Düzenle
                      </button>
                      <button
                        className={styles.secondaryButton}
                        style={{ minWidth: 110, background: loc.Active ? '#F59E42' : '#10B981', color: '#fff', fontWeight: 700, fontSize: 15, borderRadius: 8, boxShadow: '0 1px 4px rgba(16,185,129,0.08)', border: 'none', cursor: 'pointer' }}
                        onClick={async () => {
                          setAddingLocation(true);
                          await fetch(`/api/warehouses/locations/${loc.ID}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              ...loc,
                              Active: loc.Active ? 0 : 1,
                              warehouseIDs: (loc.warehouses || []).map(w => w.warehouseID),
                            })
                          });
                          fetchLocations();
                          fetchActiveLocationsDepolar();
                          setAddingLocation(false);
                        }}
                        disabled={addingLocation}
                        type="button"
                        title={loc.Active ? 'Pasifleştir' : 'Aktifleştir'}
                      >
                        {loc.Active ? 'Pasifleştir' : 'Aktifleştir'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* Edit Location Modal */}
      <Modal
        isOpen={showEditLocationModal}
        onRequestClose={() => setShowEditLocationModal(false)}
        className={styles.modalOverlay}
        overlayClassName={styles.modalBackdrop}
        ariaHideApp={false}
      >
        <div className={styles.modalContent}>
          <div className={styles.modalHeader}>
            <h2>Lokasyon Düzenle</h2>
            <button className={styles.closeButton} onClick={() => setShowEditLocationModal(false)}>
              <FiX size={20} />
            </button>
          </div>
          <div className={styles.modalBody}>
            <form onSubmit={handleEditLocationSubmit}>
              <div className={styles.formGrid} style={{ gridTemplateColumns: '1fr', marginBottom: 0 }}>
                {/* Warehouse Multi-Select */}
                <div className={styles.formGroup}>
                  <label>Depolar</label>
                  {/* Show selected warehouses as chips */}
                  <div style={{ marginBottom: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {editSelectedWarehouses.length > 0 && allWarehouses.length > 0 && editSelectedWarehouses.map(id => {
                      const wh = allWarehouses.find(w => w.ID === id);
                      return wh ? (
                        <span key={id} style={{ background: '#e0e7ef', borderRadius: 12, padding: '2px 10px', fontSize: 13, marginRight: 4 }}>{wh.warehouseName}</span>
                      ) : null;
                    })}
                  </div>
                  <div className={styles.multiSelectBox} style={{ minHeight: 48, border: '1px solid #e2e8f0', borderRadius: 8, background: '#f8fafc', padding: 4 }}>
                    <input
                      type="text"
                      placeholder="Depo ara..."
                      value={warehouseSearch}
                      onChange={e => setWarehouseSearch(e.target.value)}
                      className={styles.dropdownSearch}
                      style={{ marginBottom: 4 }}
                    />
                    <div className={styles.multiSelectDropdown} style={{ maxHeight: 120, overflowY: 'auto' }}>
                      {warehouseFetchError ? (
                        <div style={{ color: 'red', padding: 8 }}>{warehouseFetchError}</div>
                      ) : allWarehouses.length === 0 ? (
                        <div style={{ color: '#64748b', padding: 8 }}>Depo bulunamadı.</div>
                      ) : (
                        allWarehouses
                          .filter(opt => opt.warehouseName.toLowerCase().includes(warehouseSearch.toLowerCase()))
                          .map(opt => (
                            <label key={opt.ID} className={styles.multiSelectOption} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 4 }}>
                              <input
                                type="checkbox"
                                checked={editSelectedWarehouses.includes(opt.ID)}
                                onChange={() => handleEditWarehouseToggle(opt.ID)}
                              />
                              {opt.warehouseName}
                            </label>
                          ))
                      )}
                    </div>
                  </div>
                </div>
                {/* Location Name */}
                <div className={styles.formGroup}>
                  <label>Lokasyon Adı</label>
                  <input
                    type="text"
                    name="locationName"
                    value={editFormData.locationName}
                    onChange={handleEditFormInputChange}
                    className={styles.formInput}
                    placeholder="Lokasyon adı girin"
                    required
                  />
                </div>
                {/* Location Capacity */}
                <div className={styles.formGroup}>
                  <label>Lokasyon Kapasitesi</label>
                  <input
                    type="number"
                    name="locationCapacity"
                    value={editFormData.locationCapacity}
                    onChange={handleEditFormInputChange}
                    className={styles.formInput}
                    placeholder="Kapasite"
                    min="0"
                    required
                  />
                </div>
                {/* Raw Material Group Dropdown */}
                <div className={styles.formGroup}>
                  <label>Hammadde Grubu</label>
                  <input
                    type="text"
                    placeholder="Grup ara..."
                    value={rawMaterialGroupSearch}
                    onChange={e => setRawMaterialGroupSearch(e.target.value)}
                    className={styles.dropdownSearch}
                  />
                  <select
                    className={styles.formSelect}
                    name="locationRawMaterialGroupID"
                    value={editFormData.locationRawMaterialGroupID}
                    onChange={handleEditFormInputChange}
                    required
                  >
                    <option value="">Grup seçiniz</option>
                    {(rawMaterialGroupOptions || [])
                      .filter(opt => opt.label.toLowerCase().includes(rawMaterialGroupSearch.toLowerCase()))
                      .map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                  </select>
                </div>
                {/* Active Toggle */}
                <div className={styles.formGroup}>
                  <label>Durum</label>
                  <select
                    name="Active"
                    value={editFormData.Active}
                    onChange={handleEditFormInputChange}
                    className={styles.formSelect}
                    style={{ maxWidth: 120 }}
                  >
                    <option value={1}>Aktif</option>
                    <option value={0}>Pasif</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <button
                    className={styles.primaryButton}
                    type="submit"
                  >
                    Güncelle
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </Modal>
    </div>
  );
} 