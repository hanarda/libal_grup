import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './IsPlanlamaPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp, FiGitBranch } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import IsPlanlamaTreeViewModal from './IsPlanlamaTreeViewModal';
import AddJobModal from './AddJobModal';
import EditJobModal from './EditJobModal';
import AddDepartmentModal from './AddDepartmentModal';
import ChangeJobStatusModal from './ChangeJobStatusModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Job Planning Management",
    pageDescription: "Manage organizational structure and job positions",
    addButton: "Add New Job",
    treeViewButton: "Organizational Tree",
    selectedJob: "Selected Job",
    searchPlaceholder: "Search jobs...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading jobs...",
    noDataText: "No jobs found",
    showingText: "Showing",
    ofText: "of",
    jobsText: "jobs",
    previousButton: "Previous",
    nextButton: "Next",
    // Job action buttons
    viewDetails: "View Details",
    editButton: "Edit",
    deleteButton: "Delete",
    // Column headers
    id: "ID",
    jobCode: "Job Code",
    jobName: "Job Name",
    parentJobName: "Parent Job",
    jobLevel: "Level",
    departmentCode: "Department",
    maxEmployees: "Max Employees",
    currentEmployees: "Current Employees",
    isManagerial: "Managerial",
    isOperational: "Operational",
    active: "Active",
    // Filter placeholders
    jobCodeFilter: "Job Code...",
    jobNameFilter: "Job Name...",
    departmentFilter: "Department...",
    levelFilter: "Level...",
    managerialFilter: "Managerial...",
    allFilter: "All",
    // Status values
    activeStatus: "Active",
    inactive: "Inactive",
    yes: "Yes",
    no: "No",
    // Clear Filters
    clearColumnFilters: "Clear Column Filters",
    noParent: "No Parent"
  },
  tr: {
    pageTitle: "İş Planlama Yönetimi",
    pageDescription: "Organizasyon yapısı ve iş pozisyonlarını yönetin",
    addButton: "Yeni İş Ekle",
    treeViewButton: "Organizasyon Ağacı",
    selectedJob: "Seçili İş",
    searchPlaceholder: "İş ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "İşler yükleniyor...",
    noDataText: "İş bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    jobsText: "iş",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Job action buttons
    viewDetails: "Detay Görüntüle",
    editButton: "Düzenle",
    deleteButton: "Sil",
    // Column headers
    id: "ID",
    jobCode: "İş Kodu",
    jobName: "İş Adı",
    parentJobName: "Üst İş",
    jobLevel: "Seviye",
    departmentCode: "Departman",
    maxEmployees: "Maks Çalışan",
    currentEmployees: "Mevcut Çalışan",
    isManagerial: "Yönetici",
    isOperational: "Operasyonel",
    active: "Aktif",
    // Filter placeholders
    jobCodeFilter: "İş Kodu...",
    jobNameFilter: "İş Adı...",
    departmentFilter: "Departman...",
    levelFilter: "Seviye...",
    managerialFilter: "Yönetici...",
    allFilter: "Tümü",
    // Status values
    activeStatus: "Aktif",
    inactive: "Pasif",
    yes: "Evet",
    no: "Hayır",
    // Clear Filters
    clearColumnFilters: "Sütun Filtrelerini Temizle",
    noParent: "Üst Yok"
  }
};

// Helper function to generate pagination items - FIXED VERSION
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
          case (hasLeftSpill && !hasRightSpill): {
          const extraPagesLeft = Array.from({ length: spillOffset + 1 }, (_, i) => startPage - 1 - i).reverse();
          finalPages = [1, '...', ...extraPagesLeft, ...pages, totalPages];
          break;
          }
          case (!hasLeftSpill && hasRightSpill): {
          const extraPagesRight = Array.from({ length: spillOffset + 1 }, (_, i) => endPage + 1 + i);
          finalPages = [1, ...pages, ...extraPagesRight, '...', totalPages];
          break;
          }
          default: {
          finalPages = [1, '...', ...pages, '...', totalPages];
          break;
          }
     }

     return finalPages;
};

const IsPlanlamaPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for jobs data
  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'jobLevel', direction: 'ascending' });
  const [departments, setDepartments] = useState([]);
  
  // Filter states
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({
    jobCode: '',
    jobName: '',
    departmentCode: '',
    jobLevel: '',
    isManagerial: ''
  });
  
  // Column visibility
  const [visibleColumns] = useState({
    ID: true,
    jobCode: true,
    jobName: true,
    parentJobName: true,
    jobLevel: true,
    departmentCode: true,
    maxEmployees: true,
    currentEmployees: true,
    isManagerial: true,
    isOperational: true,
    Active: true
  });

  // Modal states
  const [isTreeViewModalOpen, setIsTreeViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  // Filter data
  
  const [levels, setLevels] = useState([]);

  // Add Department states
  const [isAddDepartmentModalOpen, setIsAddDepartmentModalOpen] = useState(false);

  // Change Job Status states
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  // Fetch jobs data
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        sortBy: sortConfig.key,
        sortDir: sortConfig.direction === 'ascending' ? 'asc' : 'desc',
        searchTerm: searchTerm,
        ...Object.fromEntries(
          Object.entries(columnFilters).filter(([, value]) => value !== '')
        )
      });

      const response = await fetch(`http://localhost:5000/api/is-planlama?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setJobs(data.data || []);
      setTotalCount(data.total || 0);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, sortConfig, searchTerm, columnFilters]);

  // Fetch filter data
  const fetchFilterData = async () => {
    try {
      const [deptResponse, levelResponse] = await Promise.all([
        fetch('http://localhost:5000/api/is-planlama/filters/departments'),
        fetch('http://localhost:5000/api/is-planlama/filters/levels')
      ]);

      if (deptResponse.ok) {
        const deptData = await deptResponse.json();
        setDepartments(deptData.data || []);
      }

      if (levelResponse.ok) {
        const levelData = await levelResponse.json();
        setLevels(levelData.data || []);
      }
    } catch (error) {
      console.error('Error fetching filter data:', error);
    }
  };

  // Initial load
  useEffect(() => {
    fetchJobs();
    fetchFilterData();
  }, [fetchJobs]);

  // Handle refresh
  const handleRefresh = () => {
    fetchJobs();
    fetchFilterData();
  };

  // Handle pagination
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Handle sorting
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Handle job selection
  const handleSelectJob = (jobId) => {
    setSelectedJobId(selectedJobId === jobId ? null : jobId);
  };

  // Handle actions
  const handleActionClick = async (action, e) => {
    e?.stopPropagation();
    
    switch (action) {
      case 'add':
        setIsAddModalOpen(true);
        break;
      case 'treeView':
        setIsTreeViewModalOpen(true);
        break;
      case 'edit':
        if (selectedJobId) {
          const job = jobs.find(j => j.ID === selectedJobId);
          setEditingJob(job);
          setIsEditModalOpen(true);
        }
        break;
      default:
        break;
    }
  };

  

  // Handle modal success
  const handleModalSuccess = () => {
    fetchJobs();
    setIsAddModalOpen(false);
    setIsEditModalOpen(false);
    setEditingJob(null);
  };

  // Handle column filter change
  const handleColumnFilterChange = (column, value) => {
    setColumnFilters(prev => ({
      ...prev,
      [column]: value
    }));
    setCurrentPage(1);
  };

  // Handle search
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Clear filters
  const handleClearColumnFilters = () => {
    setColumnFilters({
      jobCode: '',
      jobName: '',
      departmentCode: '',
      jobLevel: '',
      isManagerial: ''
    });
    setCurrentPage(1);
  };

  // Get display values
  const getDisplayValue = (value, optionsKey = null) => {
    if (value === null || value === undefined) {
      return '-';
    }
    
    if (optionsKey === 'boolean') {
      return value === 1 || value === true ? t.yes : t.no;
    }
    
    return value.toString();
  };

  const getStatusColor = (statusId) => {
    switch (statusId) {
      case 1:
      case true:
        return styles.statusActive;
      case 0:
      case false:
        return styles.statusInactive;
      default:
        return '';
    }
  };

  return (
    <div className={styles.pageContainer}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.pageHeaderLeft}>
          <h1 className={styles.pageTitle}>{t.pageTitle}</h1>
          <p className={styles.pageDescription}>{t.pageDescription}</p>
        </div>
        <div className={styles.pageHeaderRight}>
          <button 
            className={styles.primaryButton}
            onClick={() => handleActionClick('add')}
          >
            <FiPlus size={16} />
            {t.addButton}
          </button>
          <button 
            className={styles.secondaryButton}
            onClick={() => handleActionClick('treeView')}
          >
            <FiGitBranch size={16} />
            {t.treeViewButton}
          </button>
          <button 
            className={styles.addDepartmentButton}
            onClick={() => setIsAddDepartmentModalOpen(true)}
          >
            <FiPlus size={16} /> Add Department
          </button>
        </div>
      </div>

      {selectedJobId && (
        <div className={styles.detailsInlinePanel}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button className={styles.backButton} onClick={() => setSelectedJobId(null)} title={t.previousButton}>
                <FiChevronLeft size={16} color="#fff" />
              </button>
              <h2>{t.selectedJob}: {jobs.find(j => j.ID === selectedJobId)?.jobName || selectedJobId}</h2>
            </div>
            <div className={styles.detailsInlineActions}>
              <button className={styles.closeButton} onClick={() => setSelectedJobId(null)} title={t.nextButton}>
                <FiX size={20} color="#070808" />
              </button>
            </div>
          </div>
          <div className={styles.detailsInlineContent}>
            <div className={styles.detailsAvatar}>
              {jobs.find(j => j.ID === selectedJobId)?.jobName?.charAt(0) || 'J'}
            </div>
            <div className={styles.detailsOverview}>
              <div className={styles.detailsName}>
                <h3>{jobs.find(j => j.ID === selectedJobId)?.jobName || '-'}</h3>
                {typeof jobs.find(j => j.ID === selectedJobId)?.Active !== 'undefined' && (
                  <span className={`${styles.statusBadge} ${(Number(jobs.find(j => j.ID === selectedJobId)?.Active) === 1) ? styles.statusActive : styles.statusInactive}`}>
                    {Number(jobs.find(j => j.ID === selectedJobId)?.Active) === 1 ? t.activeStatus : t.inactive}
                  </span>
                )}
              </div>
              <div className={styles.detailsContact}>
                <div className={styles.contactItem}>
                  <FiUser className={styles.contactIcon} />
                  <span>{t.jobCode}: {jobs.find(j => j.ID === selectedJobId)?.jobCode || '-'}</span>
                </div>
                <div className={styles.contactItem}>
                  <span>{t.departmentCode}: {jobs.find(j => j.ID === selectedJobId)?.departmentCode || '-'}</span>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.actionButtonsContainer}>
            <button className={styles.actionMenuButton} style={{ backgroundColor: '#3B82F6', color: '#fff' }} onClick={() => { setEditingJob(jobs.find(j => j.ID === selectedJobId)); setIsEditModalOpen(true); }}>
              <FiEdit2 size={20} color="#fff" />
              <span>{t.editButton}</span>
            </button>
            <button className={styles.actionMenuButton} style={{ backgroundColor: '#10B981', color: '#fff' }} onClick={() => setIsStatusModalOpen(true)}>
              <FiToggleLeft size={20} color="#fff" />
              <span>{jobs.find(j => j.ID === selectedJobId)?.Active === 1 ? t.inactive : t.active}</span>
            </button>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className={styles.controlsSection}>
        <div className={styles.leftControls}>
          <div className={styles.searchBox}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />
          </div>
        </div>
        
        <div className={styles.rightControls}>
          <button 
            className={styles.iconButton}
            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
          >
            <FiFilter size={16} />
            {t.filterButton}
          </button>
          <button 
            className={styles.iconButton}
            onClick={handleRefresh}
          >
            <FiRefreshCw size={16} />
            {t.refreshButton}
          </button>
        </div>
      </div>

      {/* Filter Dropdown */}
      {isFilterDropdownOpen && (
        <div className={styles.filterDropdown}>
          <div className={styles.filterGrid}>
            <div className={styles.filterItem}>
              <label>{t.jobCodeFilter}</label>
              <input
                type="text"
                value={columnFilters.jobCode}
                onChange={(e) => handleColumnFilterChange('jobCode', e.target.value)}
                placeholder={t.jobCodeFilter}
              />
            </div>
            <div className={styles.filterItem}>
              <label>{t.departmentFilter}</label>
              <select
                value={columnFilters.departmentCode}
                onChange={(e) => handleColumnFilterChange('departmentCode', e.target.value)}
              >
                <option value="">{t.allFilter}</option>
                {departments.map(dept => (
                  <option key={dept.departmentCode} value={dept.departmentCode}>
                    {dept.departmentCode}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filterItem}>
              <label>{t.levelFilter}</label>
              <select
                value={columnFilters.jobLevel}
                onChange={(e) => handleColumnFilterChange('jobLevel', e.target.value)}
              >
                <option value="">{t.allFilter}</option>
                {levels.map(level => (
                  <option key={level.jobLevel} value={level.jobLevel}>
                    Level {level.jobLevel}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.filterItem}>
              <label>{t.managerialFilter}</label>
              <select
                value={columnFilters.isManagerial}
                onChange={(e) => handleColumnFilterChange('isManagerial', e.target.value)}
              >
                <option value="">{t.allFilter}</option>
                <option value="true">{t.yes}</option>
                <option value="false">{t.no}</option>
              </select>
            </div>
          </div>
          <div className={styles.filterActions}>
            <button 
              className={styles.clearButton}
              onClick={handleClearColumnFilters}
            >
              {t.clearColumnFilters}
            </button>
          </div>
        </div>
      )}

      

      {/* Data Table */}
      <div className={styles.dataTableContainer}>
        {loading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>{t.loadingText}</p>
          </div>
        ) : error ? (
          <div className={styles.errorState}>
            <p>Error: {error}</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className={styles.emptyState}>
            <p>{t.noDataText}</p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    {visibleColumns.ID && (
                      <th onClick={() => requestSort('ID')}>
                        {t.id}
                        {sortConfig.key === 'ID' && (
                          <span className={styles.sortIcon}>
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </th>
                    )}
                    {visibleColumns.jobCode && (
                      <th onClick={() => requestSort('jobCode')}>
                        {t.jobCode}
                        {sortConfig.key === 'jobCode' && (
                          <span className={styles.sortIcon}>
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </th>
                    )}
                    {visibleColumns.jobName && (
                      <th onClick={() => requestSort('jobName')}>
                        {t.jobName}
                        {sortConfig.key === 'jobName' && (
                          <span className={styles.sortIcon}>
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </th>
                    )}
                    {visibleColumns.parentJobName && (
                      <th>{t.parentJobName}</th>
                    )}
                    {visibleColumns.jobLevel && (
                      <th onClick={() => requestSort('jobLevel')}>
                        {t.jobLevel}
                        {sortConfig.key === 'jobLevel' && (
                          <span className={styles.sortIcon}>
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </th>
                    )}
                    {visibleColumns.departmentCode && (
                      <th onClick={() => requestSort('departmentCode')}>
                        {t.departmentCode}
                        {sortConfig.key === 'departmentCode' && (
                          <span className={styles.sortIcon}>
                            {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                          </span>
                        )}
                      </th>
                    )}
                    {visibleColumns.maxEmployees && (
                      <th>{t.maxEmployees}</th>
                    )}
                    {visibleColumns.currentEmployees && (
                      <th>{t.currentEmployees}</th>
                    )}
                    {visibleColumns.isManagerial && (
                      <th>{t.isManagerial}</th>
                    )}
                    {visibleColumns.isOperational && (
                      <th>{t.isOperational}</th>
                    )}
                    {visibleColumns.Active && (
                      <th>{t.active}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr 
                      key={job.ID}
                      className={`${selectedJobId === job.ID ? styles.selectedRow : ''}`}
                      onClick={() => {handleSelectJob(job.ID); console.log(job.ID)}}
                    >
                      {visibleColumns.ID && <td>{job.ID}</td>}
                      {visibleColumns.jobCode && <td>{job.jobCode}</td>}
                      {visibleColumns.jobName && <td>{job.jobName}</td>}
                      {visibleColumns.parentJobName && <td>{job.parentJobName || t.noParent}</td>}
                      {visibleColumns.jobLevel && <td>{job.jobLevel}</td>}
                      {visibleColumns.departmentCode && <td>{job.departmentCode}</td>}
                      {visibleColumns.maxEmployees && <td>{job.maxEmployees}</td>}
                      {visibleColumns.currentEmployees && <td>{job.currentEmployees}</td>}
                      {visibleColumns.isManagerial && (
                        <td>
                          <span className={getStatusColor(job.isManagerial)}>
                            {getDisplayValue(job.isManagerial, 'boolean')}
                          </span>
                        </td>
                      )}
                      {visibleColumns.isOperational && (
                        <td>
                          <span className={getStatusColor(job.isOperational)}>
                            {getDisplayValue(job.isOperational, 'boolean')}
                          </span>
                        </td>
                      )}
                      {visibleColumns.Active && (
                        <td>
                          <span className={getStatusColor(job.Active)}>
                            {getDisplayValue(job.Active, 'boolean')}
                          </span>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className={styles.pagination}>
              <div className={styles.paginationInfo}>
                {t.showingText} {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalCount)} {t.ofText} {totalCount} {t.jobsText}
              </div>
              <div className={styles.paginationControls}>
                <button 
                  className={styles.paginationButton}
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  {t.previousButton}
                </button>
                
                {getPaginationItems(currentPage, totalPages).map((page, index) => (
                  page === '...' ? (
                    <span key={`ellipsis-${index}`} className={styles.ellipsis}>...</span>
                  ) : (
                    <button
                      key={page}
                      className={`${styles.paginationNumber} ${currentPage === page ? styles.active : ''}`}
                      onClick={() => paginate(page)}
                    >
                      {page}
                    </button>
                  )
                ))}
                
                <button 
                  className={styles.paginationButton}
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  {t.nextButton}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      <IsPlanlamaTreeViewModal 
        isOpen={isTreeViewModalOpen}
        onClose={() => setIsTreeViewModalOpen(false)}
        onSuccess={handleModalSuccess}
      />

      <AddJobModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleModalSuccess}
      />

      <EditJobModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={handleModalSuccess}
        job={editingJob}
      />

      {/* Change Job Status Modal */}
      <ChangeJobStatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        job={jobs.find(j => j.ID === selectedJobId)}
        onSave={() => {
          fetchJobs();
          setIsStatusModalOpen(false);
        }}
      />

      {/* Add Department Button */}
      <AddDepartmentModal isOpen={isAddDepartmentModalOpen} onClose={() => setIsAddDepartmentModalOpen(false)} onSuccess={fetchFilterData} />
    </div>
  );
};

export default IsPlanlamaPage;