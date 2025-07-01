import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import styles from './RawMaterialConfirmationPage.module.css';
import { FiSearch, FiEdit2, FiFilter, FiDownload, FiRefreshCw, FiX, FiToggleLeft, FiArrowUp } from 'react-icons/fi';
import OrderFormModal from './OrderFormModal';

const OrdersNeedingConfirmationTab = forwardRef(({ 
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
  formNames,
  triggerAddOrder
}, ref) => {
  // State for production requirements data
  const [productionRequirements, setProductionRequirements] = useState([]);
  const [prTotalCount, setPrTotalCount] = useState(0);
  const [prTotalPages, setPrTotalPages] = useState(0);
  const [prLoading, setPrLoading] = useState(true);
  const [prError, setPrError] = useState(null);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isOrderFormModalOpen, setIsOrderFormModalOpen] = useState(false);
  
  // Column filters for production requirements
  const [prColumnFilters, setPrColumnFilters] = useState({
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
    CreatedDate: '',
    ModifiedDate: '',
    Active: ''
  });
  
  // Visible columns for production requirements
  const [prVisibleColumns, setPrVisibleColumns] = useState({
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
    CreatedDate: true,
    ModifiedDate: true,
    Active: true
  });
  
  // Visible filters for production requirements
  const [prVisibleFilters, setPrVisibleFilters] = useState({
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
    CreatedDate: false,
    ModifiedDate: false,
    Active: false
  });
  
  // Column widths for production requirements
  const [prColumnWidths, setPrColumnWidths] = useState({
    ID: 100,
    Status: 250,
    OrderNumber: 160,
    ProductCode: 160,
    Quantity: 140,
    RawMaterialForm: 190,
    RawMaterialMeasures: 220,
    RawMaterialName: 200,
    RawMaterialGroup: 200,
    CalculatedQuantity: 150,
    OrderQuantity: 120,
    CreatedDate: 180,
    ModifiedDate: 180,
    Active: 100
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

  // Fetch production requirements from API
  const fetchProductionRequirements = useCallback(async () => {
    try {
      setPrLoading(true);
      setPrError(null);

      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', itemsPerPage);
      params.append('sortBy', sortConfig.key);
      params.append('sortDir', sortConfig.direction === 'ascending' ? 'asc' : 'desc');

      if (searchTerm) {
        params.append('searchTerm', searchTerm);
      }

      Object.entries(prColumnFilters).forEach(([key, value]) => {
        if (value) {
          params.append(`${key}Filter`, value);
        }
      });

      const queryString = params.toString();
      console.log("Fetching production requirements with query:", queryString);

      let url = `http://localhost:5000/api/raw-material-confirmation/production-requirements?${queryString}`;
      let response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Received production requirements data:", data);

      setProductionRequirements(data.productionRequirements);
      setPrTotalCount(data.totalCount);
      setPrTotalPages(data.totalPages);

    } catch (error) {
      console.error('Error fetching production requirements:', error);
      setPrError("We cannot fetch the production requirements right now. Please check if the server is running.");
      setProductionRequirements([]);
      setPrTotalCount(0);
      setPrTotalPages(0);
    } finally {
      setPrLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, prColumnFilters]);

  // Load data on component mount and when dependencies change
  useEffect(() => {
    fetchProductionRequirements();
  }, [fetchProductionRequirements]);

  // Apply client-side filtering
  const currentItems = React.useMemo(() => {
    let filteredItems = [...productionRequirements];
    
    if (prColumnFilters.Active) {
      filteredItems = filteredItems.filter(process => {
        const activeValue = Number(process.Active);
        return activeValue === Number(prColumnFilters.Active);
      });
    }
    
    return filteredItems;
  }, [productionRequirements, prColumnFilters]);

  // Handle page change
  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= prTotalPages) {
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
    const newSelectedId = processId === selectedProcessId ? null : processId;
    setSelectedProcessId(newSelectedId);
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
    const translationKey = columnKey.charAt(0).toLowerCase() + columnKey.slice(1).replace(/([A-Z])/g, '$1');
    return t[translationKey] || columnKey;
  };

  // Column resizing handlers
  const handleResizeStart = (e, columnId) => {
    e.preventDefault();
    e.stopPropagation();
    didResizeRef.current = false;
    resizingColumnRef.current = columnId;
    startXRef.current = e.clientX;
    startWidthRef.current = prColumnWidths[columnId];
    
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
    
    document.body.classList.add('resizing');
  };

  const handleResizeMove = (e) => {
    if (resizingColumnRef.current) {
      const columnId = resizingColumnRef.current;
      const diffX = e.clientX - startXRef.current;
      const newWidth = Math.max(50, startWidthRef.current + diffX);
      
      setPrColumnWidths(prev => ({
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
    setPrColumnFilters(prev => ({
      ...prev,
      [column]: value
    }));
    setCurrentPage(1);
  };

  // Toggle filter visibility for a column
  const toggleFilterVisibility = (column) => {
    setPrVisibleFilters(prev => ({
      ...prev,
      [column]: !prev[column]
    }));
  };

  // Toggle column visibility
  const toggleColumnVisibility = (column) => {
    setPrVisibleColumns(prev => ({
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
    return Object.values(prColumnFilters).some(filter => filter !== '');
  };

  // Handle clearing column filters
  const handleClearColumnFilters = () => {
    setPrColumnFilters({
      ID: '', Status: '', OrderNumber: '', ProductCode: '', Quantity: '', RawMaterialForm: '', RawMaterialMeasures: '',
      RawMaterialName: '', RawMaterialGroup: '', CalculatedQuantity: '', OrderQuantity: '', 
      CreatedDate: '', ModifiedDate: '', Active: ''
    });
    setCurrentPage(1);
  };

  // Handle CSV Export
  const handleExport = () => {
    const exportColumns = Object.keys(prVisibleColumns).filter(key => prVisibleColumns[key]);

    const headers = exportColumns.map(key => {
      return getColumnDisplayName(key);
    });

    const csvData = currentItems.map(process =>
      exportColumns.map(key => {
        let value = process[key];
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

    const BOM = '\uFEFF';
    const csvContentWithBOM = BOM + csvContent;

    const blob = new Blob([csvContentWithBOM], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `production-requirements-${new Date().toISOString().slice(0, 10)}.csv`);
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
    fetchProductionRequirements();
  };

  // Handle Add Order button click
  const handleAddOrder = () => {
    if (!selectedProcessId) {
      alert(t.pleaseSelectRow);
      return;
    }
    setIsOrderModalOpen(true);
  };

  // Listen for trigger from parent component
  React.useEffect(() => {
    if (triggerAddOrder === true) {
      handleAddOrder();
    }
  }, [triggerAddOrder]);

  // Get selected process data
  const getSelectedProcess = () => {
    return currentItems.find(process => process.ID === selectedProcessId);
  };

  // Handle order modal actions
  const handlePlaceOrder = () => {
    // Close confirmation modal and open order form
    setIsOrderModalOpen(false);
    setIsOrderFormModalOpen(true);
  };

  const handleReserve = () => {
    const selectedProcess = getSelectedProcess();
    console.log('Reserving:', selectedProcess);
    // TODO: Implement reserve logic
    setIsOrderModalOpen(false);
  };

  const handleCancelOrder = () => {
    setIsOrderModalOpen(false);
  };

  // Handle order form modal close
  const handleCloseOrderForm = () => {
    setIsOrderFormModalOpen(false);
  };

  useImperativeHandle(ref, () => ({
    getCurrentItems: () => currentItems,
    refresh: handleRefresh
  }));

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
                    {Object.keys(prVisibleColumns).map(key => (
                      <label key={key} className={styles.columnVisibilityLabel}>
                        <div className={styles.customCheckbox}>
                          <input
                            type="checkbox"
                            checked={prVisibleColumns[key]}
                            onChange={() => toggleColumnVisibility(key)}
                            className={styles.hiddenCheckbox}
                          />
                          <div className={`${styles.checkboxIndicator} ${prVisibleColumns[key] ? styles.checkboxChecked : ''}`}>
                            {prVisibleColumns[key] && <span className={styles.checkMark}>✓</span>}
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
        {prLoading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>{t.loadingText}</p>
          </div>
        ) : prError ? (
          <div className={styles.errorState}>
            <p>{prError}</p>
          </div>
        ) : (
          <>
            <table className={`${styles.table} ${styles.resizableTable}`}>
              <colgroup>
                <col style={{ width: '40px' }} />
                {Object.keys(prVisibleColumns).map(key => 
                  prVisibleColumns[key] && <col key={key} style={{ width: `${prColumnWidths[key]}px` }} />
                )}
              </colgroup>
              <thead>
                <tr>
                  <th className={styles.radioCell}></th>
                  {Object.keys(prVisibleColumns).map(key => 
                    prVisibleColumns[key] && (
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
                        style={{ width: `${prColumnWidths[key]}px` }}
                      >
                        {getColumnDisplayName(key)}
                        {sortConfig.key === key && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, key)}
                        ></div>
                        {!['CreatedDate', 'ModifiedDate'].includes(key) && (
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
                {Object.values(prVisibleFilters).some(isVisible => isVisible) && (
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
                    {Object.keys(prVisibleColumns).map(key => 
                      prVisibleColumns[key] && (
                        <th key={`${key}-filter`}>
                          {prVisibleFilters[key] && (
                            !['CreatedDate', 'ModifiedDate'].includes(key) && (
                              key === 'Active' ? (
                                <select
                                  className={styles.columnFilter}
                                  value={prColumnFilters[key]}
                                  onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                >
                                  <option value="">{t.allFilter}</option>
                                  <option value="1">{t.activeStatus}</option>
                                  <option value="0">{t.inactiveStatus}</option>
                                </select>
                              ) : key === 'Status' ? (
                                <select
                                  className={styles.columnFilter}
                                  value={prColumnFilters[key]}
                                  onChange={(e) => handleColumnFilterChange(key, e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                >
                                  <option value="">{t.allFilter}</option>
                                  <option value="0">{t.status0}</option>
                                  <option value="1">{t.status1}</option>
                                  <option value="2">{t.status2}</option>
                                  <option value="3">{t.status3}</option>
                                  <option value="4">{t.status4}</option>
                                  <option value="5">{t.status5}</option>
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  className={styles.columnFilter}
                                  placeholder={t[`${key.charAt(0).toLowerCase() + key.slice(1).replace(/([A-Z])/g, '$1')}Filter`] || `${key}...`}
                                  value={prColumnFilters[key]}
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
                      {Object.keys(prVisibleColumns).map(key => 
                        prVisibleColumns[key] && (
                          <td key={`${process.ID}-${key}`}>
                            {key === 'Active' ? (
                              <span className={`${styles.statusBadge} ${getStatusColor(process[key])}`}>
                                {process[key] === null ? 'NULL' : getDisplayValue(process[key], null, 'activeOptions')}
                              </span>
                            ) : ['CreatedDate', 'ModifiedDate'].includes(key) ? (
                              process[key] ? new Date(process[key]).toLocaleString() : 'NULL'
                            ) : key === 'RawMaterialForm' ? (
                              getFormName(process[key])
                            ) : key === 'Status' ? (
                              <span className={`${styles.statusBadge} ${getProcessStatusColor(process[key])}`}>
                                {getStatusDisplay(process[key])}
                              </span>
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
                    <td colSpan={Object.values(prVisibleColumns).filter(v => v).length + 1} className={styles.noData}>
                      {t.noDataText}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className={styles.tablePagination}>
              <div className={styles.paginationInfo}>
                {t.showingText} {prTotalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}- {Math.min(currentPage * itemsPerPage, prTotalCount)} {t.ofText} {prTotalCount} {t.processesText}
              </div>
              <div className={styles.paginationControls}>
                <button
                  className={styles.paginationButton}
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  {t.previousButton}
                </button>

                {getPaginationItems(currentPage, prTotalPages, 1).map((page, index) => {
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
                  disabled={currentPage === prTotalPages || prTotalPages === 0}
                >
                  {t.nextButton}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Order Modal */}
      {isOrderModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>{t.addOrderTitle}</h2>
              <button className={styles.closeButton} onClick={handleCancelOrder}>
                <FiX />
              </button>
            </div>
            <div className={styles.modalBody}>
              {(() => {
                const selectedProcess = getSelectedProcess();
                return (
                  <>
                    <p style={{ marginBottom: '1.5rem', fontSize: '1rem', color: '#334155' }}>
                      {t.orderConfirmationText} <strong>{selectedProcess?.CalculatedQuantity || 0}</strong> {t.ofRawMaterial}
                    </p>
                    <div className={styles.quantityOptions}>
                      <button 
                        className={styles.quantityOption}
                        onClick={handlePlaceOrder}
                        style={{ backgroundColor: '#059669' }}
                      >
                        <span>{t.placeOrderButton}</span>
                      </button>
                      <button 
                        className={styles.quantityOption}
                        onClick={handleReserve}
                        style={{ backgroundColor: '#0ea5e9' }}
                      >
                        <span>{t.reserveButton}</span>
                      </button>
                      <button 
                        className={styles.quantityOption}
                        onClick={handleCancelOrder}
                        style={{ backgroundColor: '#ef4444' }}
                      >
                        <span>{t.cancelButton}</span>
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Order Form Modal */}
      <OrderFormModal
        isOpen={isOrderFormModalOpen}
        onClose={handleCloseOrderForm}
        t={t}
        selectedProcess={getSelectedProcess()}
      />
    </div>
  );
});

OrdersNeedingConfirmationTab.displayName = 'OrdersNeedingConfirmationTab';

export default OrdersNeedingConfirmationTab; 