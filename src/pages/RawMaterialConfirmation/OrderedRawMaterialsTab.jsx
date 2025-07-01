import React, { useState, useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import styles from './RawMaterialConfirmationPage.module.css';
import { FiSearch, FiEdit2, FiFilter, FiDownload, FiRefreshCw, FiX, FiToggleLeft, FiArrowUp } from 'react-icons/fi';

const OrderedRawMaterialsTab = forwardRef(({ 
  language, 
  t, 
  searchTerm, 
  setSearchTerm, 
  currentPage, 
  setCurrentPage, 
  itemsPerPage, 
  sortConfig, 
  setSortConfig, 
  selectedProcessId, 
  setSelectedProcessId,
  measureTypes,
  formNames
}, ref) => {
  // State for processes data (ordered materials)
  const [processes, setProcesses] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  
  // Column filters for ordered materials
  const [columnFilters, setColumnFilters] = useState({
    ID: '',
    Status: '',
    OrderNumber: '',
    ProductCode: '',
    Quantity: '',
    RawMaterialForm: '',
    RawMaterialMeasures: '',
    RawMaterialName: '',
    RawMaterialGroup: '',
    CalculatedQuantity: '',
    OrderQuantity: '',
    RMOrderQuantity: '',
    Active: '',
    SupplierID: '',
    UnitPrice: '',
    CurrencyType: '',
    DeliveryDate: ''
  });
  
  // Visible columns for ordered materials
  const [visibleColumns, setVisibleColumns] = useState({
    ID: true,
    Status: true,
    OrderNumber: true,
    ProductCode: true,
    Quantity: true,
    RawMaterialForm: true,
    RawMaterialMeasures: true,
    RawMaterialName: true,
    RawMaterialGroup: true,
    CalculatedQuantity: true,
    OrderQuantity: true,
    RMOrderQuantity: true,
    Active: true,
    SupplierID: true,
    UnitPrice: true,
    CurrencyType: true,
    DeliveryDate: true
  });
  
  // Visible filters for ordered materials
  const [visibleFilters, setVisibleFilters] = useState({
    ID: false,
    Status: false,
    OrderNumber: false,
    ProductCode: false,
    Quantity: false,
    RawMaterialForm: false,
    RawMaterialMeasures: false,
    RawMaterialName: false,
    RawMaterialGroup: false,
    CalculatedQuantity: false,
    OrderQuantity: false,
    RMOrderQuantity: false,
    Active: false,
    SupplierID: false,
    UnitPrice: false,
    CurrencyType: false,
    DeliveryDate: false
  });
  
  // Column widths for ordered materials
  const [columnWidths, setColumnWidths] = useState({
    ID: 100,
    Status: 250,
    OrderNumber: 120,
    ProductCode: 120,
    Quantity: 100,
    RawMaterialForm: 150,
    RawMaterialMeasures: 180,
    RawMaterialName: 150,
    RawMaterialGroup: 150,
    CalculatedQuantity: 150,
    OrderQuantity: 120,
    RMOrderQuantity: 150,
    Active: 100,
    SupplierID: 120,
    UnitPrice: 120,
    CurrencyType: 100,
    DeliveryDate: 150
  });

  // Refs for resizing
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);
  const didResizeRef = useRef(false);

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

      Object.entries(columnFilters).forEach(([key, value]) => {
        if (value) {
          params.append(`${key}Filter`, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching prescriptions with query:", queryString);

      let url = `http://localhost:5000/api/raw-material-confirmation?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received data:", data);

      setProcesses(data.prescriptions);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      setError("We cannot fetch the prescriptions right now. Please check if the server is running.");
      setProcesses([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Load data on component mount and when dependencies change
  useEffect(() => {
    fetchProcesses();
  }, [fetchProcesses]);

  // Apply client-side filtering
  const currentItems = React.useMemo(() => {
    let filteredItems = [...processes];
    
    if (columnFilters.Active) {
      filteredItems = filteredItems.filter(process => {
        const activeValue = Number(process.Active);
        return activeValue === Number(columnFilters.Active);
      });
    }
    
    return filteredItems;
  }, [processes, columnFilters]);

  // Expose refresh function and getCurrentItems to parent component
  useImperativeHandle(ref, () => ({
    refresh: () => {
      fetchProcesses();
    },
    getCurrentItems: () => {
      return currentItems;
    }
  }), [fetchProcesses, currentItems]);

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
  const handleSelectProcess = (processId) => {
    setSelectedProcessId(processId === selectedProcessId ? null : processId);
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

  // Get status color based on Status field
  const getProcessStatusColor = (statusValue) => {
    switch (String(statusValue)) {
      case '0':
        return styles.status0Color;
      case '1':
        return styles.status1Color;
      case '2':
        return styles.status2Color;
      case '3':
        return styles.status3Color;
      case '4':
        return styles.status4Color;
      case '5':
        return styles.status5Color;
      default:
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
      return value === 1 ? t.activeStatus : t.inactiveStatus;
    }
    return String(value);
  };

  // Helper function to get measure type names from IDs
  const getMeasureTypeNames = (idString) => {
    if (!idString) return '-';
    
    const ids = idString.split(',').map(id => parseInt(id.trim()));
    
    const names = ids.map(id => {
      const measure = measureTypes.find(m => m.ID === id);
      return measure ? (language === 'en' ? measure.measureNameEN : measure.measureName) : id;
    });
    
    return names.join(', ');
  };

  // Helper function to get form name from form ID
  const getFormName = (formId) => {
    if (!formId) return '-';
    
    const formIdInt = parseInt(formId);
    const form = formNames.find(f => f.ID === formIdInt);
    
    return form ? form.formName : formId;
  };

  // Helper function to get status display value
  const getStatusDisplay = (statusValue) => {
    if (statusValue === null || statusValue === undefined) return '-';
    
    const statusString = String(statusValue);
    const statusKey = `status${statusString}`;
    
    return t[statusKey] || statusValue;
  };

  // Helper function to get clean column display names (remove "Material" word)
  const getColumnDisplayName = (columnKey) => {
    const displayNameMap = {
      'RawMaterialForm': 'Form',
      'RawMaterialMeasures': 'Measures', 
      'RawMaterialName': 'Name',
      'RawMaterialGroup': 'Group'
    };
    
    if (displayNameMap[columnKey]) {
      return displayNameMap[columnKey];
    }
    
    // For other columns, use the translation or fallback to the key
    return t[columnKey.charAt(0).toLowerCase() + columnKey.slice(1)] || columnKey;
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
      ID: '', Status: '', OrderNumber: '', ProductCode: '', Quantity: '', RawMaterialForm: '', RawMaterialMeasures: '', RawMaterialName: '', RawMaterialGroup: '',
      CalculatedQuantity: '', OrderQuantity: '', RMOrderQuantity: '', Active: '', SupplierID: '', UnitPrice: '', CurrencyType: '', DeliveryDate: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(visibleColumns).filter(key => visibleColumns[key]);

    const headers = exportColumns.map(key => {
      return getColumnDisplayName(key);
    });

    const csvData = currentItems.map(process =>
      exportColumns.map(key => {
        let value = process[key];
        if (key === 'Active') {
          return getDisplayValue(value, null, 'activeOptions');
        } else if (key === 'Status') {
          return getStatusDisplay(value);
        }
        return value !== null && value !== undefined ? value : '-';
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
    link.setAttribute('download', `ordered-raw-materials-${new Date().toISOString().slice(0, 10)}.csv`);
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

  // Handle refresh
  const handleRefresh = () => {
    fetchProcesses();
  };

  return (
    <div className={styles.tableContainer}>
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
                        <span>
                          {getColumnDisplayName(key)}
                        </span>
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
                        {getColumnDisplayName(key)}
                        {sortConfig.key === key && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, key)}
                        ></div>
                        {!['CreatedDate', 'ModifiedDate', 'DeliveryDate'].includes(key) && (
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
                            !['CreatedDate', 'ModifiedDate', 'DeliveryDate'].includes(key) && (
                              ['Active', 'Status'].includes(key) ? (
                                <select
                                  className={styles.columnFilter}
                                  value={columnFilters[key]}
                                  onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                >
                                  <option value="">{t.allFilter}</option>
                                  {key === 'Active' ? (
                                    <>
                                      <option value="1">{t.activeStatus}</option>
                                      <option value="0">{t.inactiveStatus}</option>
                                    </>
                                                                ) : key === 'Status' ? (
                                <>
                                  <option value="0">{t.status0}</option>
                                  <option value="1">{t.status1}</option>
                                  <option value="2">{t.status2}</option>
                                  <option value="3">{t.status3}</option>
                                  <option value="4">{t.status4}</option>
                                  <option value="5">{t.status5}</option>
                                </>
                              ) : (
                                <>
                                  <option value="1">Active</option>
                                  <option value="2">Pending</option>
                                  <option value="3">Completed</option>
                                </>
                              )}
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
                                {process[key] === null ? 'NULL' : getDisplayValue(process[key], null, 'activeOptions')}
                              </span>
                            ) : key === 'Status' ? (
                              <span className={`${styles.statusBadge} ${getProcessStatusColor(process[key])}`}>
                                {getStatusDisplay(process[key])}
                              </span>
                            ) : ['CreatedDate', 'ModifiedDate', 'DeliveryDate'].includes(key) ? (
                              process[key] ? new Date(process[key]).toLocaleString() : 'NULL'
                            ) : key === 'UnitPrice' ? (
                              process[key] ? `${process[key]} ${process.CurrencyType || ''}` : 'NULL'
                            ) : key === 'RawMaterialForm' ? (
                              process.RawMaterialFormName || process[key] || 'NULL'
                            ) : (
                              process[key] !== null && process[key] !== undefined ? String(process[key]) : 'NULL'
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
  );
});

OrderedRawMaterialsTab.displayName = 'OrderedRawMaterialsTab';

export default OrderedRawMaterialsTab; 