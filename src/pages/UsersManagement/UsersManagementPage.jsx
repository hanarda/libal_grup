import React, { useState, useEffect, useRef } from 'react';
import styles from './UsersManagementPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import EditUserModal from './EditUserModal';
import ChangeUserStatus from './ChangeUserStatus';
import AddUserModal from './AddUserModal';

// ID-to-Key Mappings
const isAdminMap = { 1: "Evet", 0: "Hayır" };
const activeMap = { 1: "Aktif", 0: "Pasif", 2: "Beklemede" };

// Translations object
const translations = {
  en: {
    pageTitle: "User Management",
    pageDescription: "Manage and track your user accounts",
    addButton: "Add New User",
    selectedUser: "Selected User",
    searchPlaceholder: "Search users...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading users...",
    noDataText: "No users found",
    showingText: "Showing",
    ofText: "of",
    usersText: "users",
    previousButton: "Previous",
    nextButton: "Next",
    // Column headers
    id: "ID",
    userName: "Username",
    name: "Name",
    surname: "Surname",
    departman: "Department",
    email: "Email",
    phone: "Phone",
    isAdmin: "Is Admin",
    active: "Active",
    birthday: "Birthday",
    updateDate: "Update Date",
    // Action buttons
    edit: "Edit",
    statusBtn: "Status",
    addresses: "Addresses",
    authorities: "Authorities",
    transporters: "Transporters",
    internalPrice: "Internal Process Price",
    externalPrice: "External Process Price",
    materialPrice: "Raw Material Price",
    orderType: "Order Type",
    // Boolean values
    yes: "Yes",
    no: "No",
    // Filter placeholders
    idFilter: "ID...",
    userNameFilter: "Username...",
    nameFilter: "Name...",
    surnameFilter: "Surname...",
    departmanFilter: "Department...",
    emailFilter: "Email...",
    phoneFilter: "Phone...",
    isAdminFilter: "Is Admin...",
    birthdayFilter: "Birthday...",
    updateDateFilter: "Update Date...",
    allFilter: "All",
    // Status values
    activeStatus: "Active",
    inactive: "Inactive",
    pending: "Pending",
    // Table data values
    paymentMethods: {
      "Kredi Kartı": "Credit Card",
      "Havale": "Wire Transfer",
      "Peşin": "Cash",
      "Vadeli": "Credit"
    },
    deliveryMethods: {
      "Kargo": "Courier",
      "Özel Kargo": "Special Courier",
      "Deniz Yolu": "Sea Freight",
      "Hava Yolu": "Air Freight", 
      "Kara Yolu": "Road Transport"
    },
    currencyTypesObj: {
        "TRY": "TRY",
        "USD": "USD",
        "EUR": "EUR",
        "GBP": "GBP"
    },
    days: {
      "Pazartesi": "Monday",
      "Salı": "Tuesday",
      "Çarşamba": "Wednesday",
      "Perşembe": "Thursday",
      "Cuma": "Friday"
    },
    statusOptionsObj: { // Corresponds to statusMap keys
      1: "Active",
      0: "Inactive",
      2: "Pending"
    },
    isDomesticOptions: { // Corresponds to isDomesticMap keys
      1: "Yes",
      0: "No"
    },
    adminOptions: {
      1: "Yes",
      0: "No"
    },
    activeOptions: {
      1: "Active",
      0: "Inactive"
    }
  },
  tr: {
    pageTitle: "Kullanıcı Yönetimi",
    pageDescription: "Kullanıcı hesaplarınızı yönetin ve takip edin",
    addButton: "Yeni Kullanıcı Ekle",
    selectedUser: "Seçili Kullanıcı",
    searchPlaceholder: "Kullanıcı ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Kullanıcılar yükleniyor...",
    noDataText: "Kullanıcı bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    usersText: "kullanıcı",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Column headers
    id: "ID",
    userName: "Kullanıcı Adı",
    name: "Ad",
    surname: "Soyad",
    departman: "Departman",
    email: "E-posta",
    phone: "Telefon",
    isAdmin: "Yönetici mi",
    active: "Aktif",
    birthday: "Doğum Tarihi",
    updateDate: "Güncelleme Tarihi",
    // Action buttons
    edit: "Düzenle",
    statusBtn: "Durum",
    addresses: "Adresler",
    authorities: "Yetkililer",
    transporters: "Nakliyeciler",
    internalPrice: "İç Proses Fiyat",
    externalPrice: "Dış Proses Fiyat",
    materialPrice: "HM Fiyat",
    orderType: "Sipariş Tipi",
    // Boolean values
    yes: "Evet",
    no: "Hayır",
    // Filter placeholders
    idFilter: "ID...",
    userNameFilter: "Kullanıcı Adı...",
    nameFilter: "Ad...",
    surnameFilter: "Soyad...",
    departmanFilter: "Departman...",
    emailFilter: "E-posta...",
    phoneFilter: "Telefon...",
    isAdminFilter: "Yönetici mi...",
    birthdayFilter: "Doğum Tarihi...",
    updateDateFilter: "Güncelleme Tarihi...",
    allFilter: "Tümü",
    // Status values
    activeStatus: "Aktif",
    inactive: "Pasif",
    pending: "Beklemede",
    // Table data values
    paymentMethods: {
      "Kredi Kartı": "Kredi Kartı",
      "Havale": "Havale",
      "Peşin": "Peşin",
      "Vadeli": "Vadeli"
    },
    deliveryMethods: {
      "Kargo": "Kargo",
      "Özel Kargo": "Özel Kargo",
      "Deniz Yolu": "Deniz Yolu",
      "Hava Yolu": "Hava Yolu",
      "Kara Yolu": "Kara Yolu"
    },
    currencyTypesObj: {
        "TRY": "TRY",
        "USD": "USD",
        "EUR": "EUR",
        "GBP": "GBP"
    },
    days: {
      "Pazartesi": "Pazartesi",
      "Salı": "Salı",
      "Çarşamba": "Çarşamba",
      "Perşembe": "Perşembe",
      "Cuma": "Cuma"
    },
    statusOptionsObj: {
      1: "Aktif",
      0: "Pasif",
      2: "Beklemede"
    },
    isDomesticOptions: {
       1: "Evet",
       0: "Hayır"
     },
    adminOptions: {
      1: "Evet",
      0: "Hayır"
    },
    activeOptions: {
      1: "Aktif",
      0: "Pasif"
    }
  }
};

const UsersManagementPage = () => {
  // Get current language from context
  const { language } = useLanguage();
  const t = translations[language];

  // State for users data
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'ascending' });
  const [selectedUserId, setSelectedUserId] = useState(null);
  
  // Add filter dropdown state
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // Add column filter state
  const [columnFilters, setColumnFilters] = useState({
    id: '',
    userName: '',
    name: '',
    surname: '',
    departman: '',
    email: '',
    phone: '',
    isAdmin: '',
    active: '',
    birthday: '',
    updateDate: ''
  });

  // Add column visibility state - initially all columns are visible
  const [visibleColumns, setVisibleColumns] = useState({
    id: true,
    userName: true,
    name: true,
    surname: true,
    departman: true,
    email: true,
    phone: true,
    isAdmin: true,
    active: true,
    birthday: true,
    updateDate: true
  });

  // Track which column filters are visible
  const [visibleFilters, setVisibleFilters] = useState({
    id: false,
    userName: false,
    name: false,
    surname: false,
    departman: false,
    email: false,
    phone: false,
    isAdmin: false,
    active: false,
    birthday: false,
    updateDate: false
  });

  // Add column width state
  const [columnWidths, setColumnWidths] = useState({
    id: 80,
    userName: 150,
    name: 150,
    surname: 150,
    departman: 150,
    email: 180,
    phone: 150,
    isAdmin: 120,
    active: 120,
    birthday: 150,
    updateDate: 180
  });
  
  // Ref for the resizing state
  const resizingColumnRef = useRef(null);
  const startXRef = useRef(null);
  const startWidthRef = useRef(null);

  // Add state for modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);

  // Action buttons configuration
  const actionButtons = [
    { id: 'edit', label: t.edit, icon: FiEdit2, color: '#6B7280', bgColor: '#F3F4F6' },
    { id: 'status', label: t.statusBtn, icon: FiToggleLeft, color: '#FFFFFF', bgColor: '#EF4444' }
  ];

  // Helper function to get display text based on ID, map, category, and language
  const getDisplayValue = (id, map, category) => {
    if (id === null || id === undefined) return '-'; // Handle null/undefined IDs

    const key = map[id]; // Get the base key 
    if (key === undefined) return id; // Return the ID itself if no mapping found

    // Use the translations object `t` directly with the category
    // Fallback to the key if the category or translation doesn't exist
    return t[category]?.[key] || key;
  };

  // Fetch data from API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try the API endpoint without the /api prefix first
      let url = 'http://localhost:5000/users';
      let response = await fetch(url);
      
      // If that fails, try with the /api prefix as a fallback
      if (!response.ok && response.status === 404) {
        url = 'http://localhost:5000/api/users';
        response = await fetch(url);
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Map the data from API to match our frontend structure
      const mappedUsers = data.map(user => ({
        id: user.ID,
        userName: user.userName,
        name: user.Name,
        surname: user.Surname,
        departman: user.Departman,
        email: user.eMail,
        phone: user.Phone,
        isAdmin: user.isAdmin,
        active: user.Active,
        birthday: user.Birthday ? new Date(user.Birthday).toLocaleDateString() : null,
        updateDate: user.updateDate ? new Date(user.updateDate).toLocaleDateString() : null
      }));
      
      setUsers(mappedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError("We cannot fetch the users right now. Please check if the server is running.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle Refresh
  const handleRefresh = () => {
    fetchUsers();
  };

  // Find selected user
  const selectedUser = React.useMemo(() => {
    return users.find(user => user.id === selectedUserId) || null;
  }, [users, selectedUserId]);

  // Sort users
  const sortedUsers = React.useMemo(() => {
    let sortableUsers = [...users];
    if (sortConfig.key) {
      sortableUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableUsers;
  }, [users, sortConfig]);

  // Request sort
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Filter users by search term and column filters
  const filteredUsers = React.useMemo(() => {
    return sortedUsers.filter(user => {
      // Global search filter
      const searchTermLower = searchTerm.toLowerCase();
      const matchesGlobalSearch = searchTerm === '' || 
        (user.userName && String(user.userName).toLowerCase().includes(searchTermLower)) ||
        (user.name && String(user.name).toLowerCase().includes(searchTermLower)) ||
        (user.surname && String(user.surname).toLowerCase().includes(searchTermLower)) ||
        (user.departman && String(user.departman).toLowerCase().includes(searchTermLower)) ||
        (user.email && String(user.email).toLowerCase().includes(searchTermLower)) ||
        (user.phone && String(user.phone).toLowerCase().includes(searchTermLower));

      // Column-specific filters
      const matchesColumnFilters = Object.keys(columnFilters).every(column => {
        if (!columnFilters[column]) return true; // Skip empty filters
        
        // Handle boolean/numeric fields differently
        if (column === 'isAdmin' || column === 'active') {
          if (columnFilters[column].toLowerCase() === 'evet' || columnFilters[column].toLowerCase() === 'yes') {
            return user[column] === 1;
          } else if (columnFilters[column].toLowerCase() === 'hayır' || columnFilters[column].toLowerCase() === 'no') {
            return user[column] === 0;
          } else {
            return String(user[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
          }
        }
        
        // For other columns, do a simple string match
        return user[column] !== undefined && 
               String(user[column]).toLowerCase().includes(columnFilters[column].toLowerCase());
      });

      return matchesGlobalSearch && matchesColumnFilters;
    });
  }, [sortedUsers, searchTerm, columnFilters]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  // Handle page change
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle row selection (single select)
  const handleSelectUser = (userId) => {
    if (selectedUserId === userId) {
      setSelectedUserId(null); // Deselect if already selected
    } else {
      setSelectedUserId(userId); // Select new user
    }
  };

  // Close user details
  const handleCloseDetails = () => {
    setSelectedUserId(null);
  };

  // Status badge color mapping
  const getStatusColor = (statusId) => {
    if (statusId === 1) { // Active
      return styles.statusActive;
    } else if (statusId === 0) { // Inactive
      return styles.statusInactive;
    } else if (statusId === 2) { // Pending
      return styles.statusPending;
    } else {
      return styles.statusDefault; // Add a default style if needed
    }
  };

  // Update handleActionClick to handle both edit and status changes
  const handleActionClick = (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for user ID: ${selectedUserId}`);
    
    if (selectedUserId) {
      // We already have the selected user from the selectedUser memoized value
      if (selectedUser) {
        console.log('Selected user for action:', selectedUser);
        
        if (action === 'edit') {
          setSelectedUserForEdit(selectedUser);
          setIsEditModalOpen(true);
        } else if (action === 'status') {
          setSelectedUserForEdit(selectedUser);
          setIsStatusModalOpen(true);
        }
      } else {
        console.error('No user found with ID:', selectedUserId);
      }
    }
  };

  // Handle edit modal close
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedUserForEdit(null);
  };

  // Handle status modal close
  const handleCloseStatusModal = () => {
    setIsStatusModalOpen(false);
    setSelectedUserForEdit(null);
  };

  // Handle user data update after edit or status change
  const handleUserUpdate = () => {
    // Refresh the user data after updating
    handleRefresh();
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
      if (isFilterDropdownOpen && !event.target.closest(`.${styles.filterDropdownContainer}`)) {
        setIsFilterDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isFilterDropdownOpen]);

  // Handle CSV Export
  const handleExport = () => {
    // Column headers for CSV
    const headers = [
      t.id,
      t.userName,
      t.name,
      t.surname,
      t.departman,
      t.email,
      t.phone,
      t.isAdmin,
      t.active,
      t.birthday,
      t.updateDate
    ];

    // Format data for CSV
    const csvData = filteredUsers.map(user => [
      user.id,
      user.userName,
      user.name || '-',
      user.surname || '-',
      user.departman || '-',
      user.email || '-',
      user.phone || '-',
      getDisplayValue(user.isAdmin, isAdminMap, 'adminOptions'),
      getDisplayValue(user.active, activeMap, 'activeOptions'),
      user.birthday || '-',
      user.updateDate || '-'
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
    link.setAttribute('download', `user-data-${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle opening the add user modal
  const handleAddUserClick = () => {
    setIsAddModalOpen(true);
  };

  // Handle add modal close
  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
        </div>
        <button 
          className={styles.addButton} 
          onClick={handleAddUserClick}
        >
          <FiPlus /> {t.addButton}
        </button>
      </div>

      {selectedUser && (
        <div className={styles.customerDetailsInline}>
          <div className={styles.detailsInlineHeader}>
            <div className={styles.detailsInlineTitle}>
              <button 
                className={styles.backButton}
                onClick={handleCloseDetails}
                title="Back to user list"
              >
                <FiChevronLeft />
              </button>
              <h2>{t.selectedUser}: {selectedUser.userName}</h2>
            </div>
            <div className={styles.detailsInlineActions}>
              <button 
                className={styles.closeButton} 
                onClick={handleCloseDetails}
                title="Close details"
              >
                <FiX />
              </button>
            </div>
          </div>
          
          <div className={styles.detailsInlineContent}>
            <div className={styles.detailsInlineProfile}>
              <div className={styles.customerAvatar}>
                {selectedUser.name ? selectedUser.name.charAt(0) : selectedUser.userName.charAt(0)}
              </div>
              <div className={styles.customerOverview}>
                <div className={styles.customerName}>
                  <h3>{selectedUser.name} {selectedUser.surname}</h3>
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedUser.active)}`}>
                    {getDisplayValue(selectedUser.active, activeMap, 'activeOptions')}
                  </span>
                </div>
                <div className={styles.customerContact}>
                  <div className={styles.contactItem}>
                    <FiUser className={styles.contactIcon} />
                    <span>{selectedUser.userName}</span>
                  </div>
                  {selectedUser.email && (
                    <div className={styles.contactItem}>
                      <FiMail className={styles.contactIcon} />
                      <span>{selectedUser.email}</span>
                    </div>
                  )}
                  {selectedUser.phone && (
                    <div className={styles.contactItem}>
                      <FiPhone className={styles.contactIcon} />
                      <span>{selectedUser.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className={styles.customerStats}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedUser.departman || '-'}</div>
                <div className={styles.statLabel}>{t.departman}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{getDisplayValue(selectedUser.isAdmin, isAdminMap, 'adminOptions')}</div>
                <div className={styles.statLabel}>{t.isAdmin}</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>{selectedUser.birthday || '-'}</div>
                <div className={styles.statLabel}>{t.birthday}</div>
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
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className={styles.tableActions}>
            <div className={styles.filterDropdownContainer}>
              <button 
                className={styles.actionButton}
                onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              >
                <FiFilter /> {t.filterButton}
              </button>
              
              {isFilterDropdownOpen && (
                <div className={styles.filterDropdown}>
                  <div className={styles.filterDropdownHeader}>
                    <h4>{language === 'en' ? 'Show/Hide Columns' : 'Sütunları Göster/Gizle'}</h4>
                  </div>
                  <div className={styles.filterDropdownContent}>
                    <div className={styles.columnVisibilityControls}>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.id}
                          onChange={() => toggleColumnVisibility('id')}
                        />
                        <span>{t.id}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.userName}
                          onChange={() => toggleColumnVisibility('userName')}
                        />
                        <span>{t.userName}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.name}
                          onChange={() => toggleColumnVisibility('name')}
                        />
                        <span>{t.name}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.surname}
                          onChange={() => toggleColumnVisibility('surname')}
                        />
                        <span>{t.surname}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.departman}
                          onChange={() => toggleColumnVisibility('departman')}
                        />
                        <span>{t.departman}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.email}
                          onChange={() => toggleColumnVisibility('email')}
                        />
                        <span>{t.email}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.phone}
                          onChange={() => toggleColumnVisibility('phone')}
                        />
                        <span>{t.phone}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.isAdmin}
                          onChange={() => toggleColumnVisibility('isAdmin')}
                        />
                        <span>{t.isAdmin}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.active}
                          onChange={() => toggleColumnVisibility('active')}
                        />
                        <span>{t.active}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.birthday}
                          onChange={() => toggleColumnVisibility('birthday')}
                        />
                        <span>{t.birthday}</span>
                      </label>
                      <label className={styles.columnVisibilityLabel}>
                        <input
                          type="checkbox"
                          checked={visibleColumns.updateDate}
                          onChange={() => toggleColumnVisibility('updateDate')}
                        />
                        <span>{t.updateDate}</span>
                      </label>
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
                  <col style={{ width: '40px' }} /> {/* Radio cell width */}
                  <col style={{ width: `${columnWidths.id}px` }} />
                  <col style={{ width: `${columnWidths.userName}px` }} />
                  <col style={{ width: `${columnWidths.name}px` }} />
                  <col style={{ width: `${columnWidths.surname}px` }} />
                  <col style={{ width: `${columnWidths.departman}px` }} />
                  <col style={{ width: `${columnWidths.email}px` }} />
                  <col style={{ width: `${columnWidths.phone}px` }} />
                  <col style={{ width: `${columnWidths.isAdmin}px` }} />
                  <col style={{ width: `${columnWidths.active}px` }} />
                  <col style={{ width: `${columnWidths.birthday}px` }} />
                  <col style={{ width: `${columnWidths.updateDate}px` }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className={styles.radioCell}></th>
                    {visibleColumns.id && (
                      <th onClick={() => requestSort('id')} className={styles.sortableHeader}>
                        {t.id} {sortConfig.key === 'id' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'id')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('id');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.userName && (
                      <th onClick={() => requestSort('userName')} className={styles.sortableHeader}>
                        {t.userName} {sortConfig.key === 'userName' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'userName')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('userName');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.name && (
                      <th onClick={() => requestSort('name')} className={styles.sortableHeader}>
                        {t.name} {sortConfig.key === 'name' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'name')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('name');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.surname && (
                      <th onClick={() => requestSort('surname')} className={styles.sortableHeader}>
                        {t.surname} {sortConfig.key === 'surname' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'surname')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('surname');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.departman && (
                      <th onClick={() => requestSort('departman')} className={styles.sortableHeader}>
                        {t.departman} {sortConfig.key === 'departman' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'departman')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('departman');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.email && (
                      <th onClick={() => requestSort('email')} className={styles.sortableHeader}>
                        {t.email} {sortConfig.key === 'email' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'email')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('email');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.phone && (
                      <th onClick={() => requestSort('phone')} className={styles.sortableHeader}>
                        {t.phone} {sortConfig.key === 'phone' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'phone')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('phone');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.isAdmin && (
                      <th onClick={() => requestSort('isAdmin')} className={styles.sortableHeader}>
                        {t.isAdmin} {sortConfig.key === 'isAdmin' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'isAdmin')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('isAdmin');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.active && (
                      <th onClick={() => requestSort('active')} className={styles.sortableHeader}>
                        {t.active} {sortConfig.key === 'active' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'active')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('active');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.birthday && (
                      <th onClick={() => requestSort('birthday')} className={styles.sortableHeader}>
                        {t.birthday} {sortConfig.key === 'birthday' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'birthday')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('birthday');
                          }} 
                        />
                      </th>
                    )}
                    {visibleColumns.updateDate && (
                      <th onClick={() => requestSort('updateDate')} className={styles.sortableHeader}>
                        {t.updateDate} {sortConfig.key === 'updateDate' && (
                          <span className={sortConfig.direction === 'ascending' ? styles.sortAsc : styles.sortDesc}></span>
                        )}
                        <div 
                          className={styles.resizer} 
                          onMouseDown={(e) => handleResizeStart(e, 'updateDate')}
                        ></div>
                        <FiSearch 
                          className={styles.columnSearchIcon} 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFilterVisibility('updateDate');
                          }} 
                        />
                      </th>
                    )}
                  </tr>
                  {/* Filter row - only show if at least one filter is visible */}
                  {Object.values(visibleFilters).some(isVisible => isVisible) && (
                    <tr className={styles.filterRow}>
                      <th></th>
                      {visibleColumns.id && (
                        <th>
                          {visibleFilters.id && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.idFilter}
                              value={columnFilters.id}
                              onChange={(e) => handleColumnFilterChange('id', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.userName && (
                        <th>
                          {visibleFilters.userName && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.userNameFilter}
                              value={columnFilters.userName}
                              onChange={(e) => handleColumnFilterChange('userName', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.name && (
                        <th>
                          {visibleFilters.name && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.nameFilter}
                              value={columnFilters.name}
                              onChange={(e) => handleColumnFilterChange('name', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.surname && (
                        <th>
                          {visibleFilters.surname && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.surnameFilter}
                              value={columnFilters.surname}
                              onChange={(e) => handleColumnFilterChange('surname', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.departman && (
                        <th>
                          {visibleFilters.departman && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.departmanFilter}
                              value={columnFilters.departman}
                              onChange={(e) => handleColumnFilterChange('departman', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.email && (
                        <th>
                          {visibleFilters.email && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.emailFilter}
                              value={columnFilters.email}
                              onChange={(e) => handleColumnFilterChange('email', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.phone && (
                        <th>
                          {visibleFilters.phone && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.phoneFilter}
                              value={columnFilters.phone}
                              onChange={(e) => handleColumnFilterChange('phone', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.isAdmin && (
                        <th>
                          {visibleFilters.isAdmin && (
                            <select
                              className={styles.columnFilter}
                              value={columnFilters.isAdmin}
                              onChange={(e) => handleColumnFilterChange('isAdmin', e.target.value)}
                              autoFocus
                            >
                              <option value="">{t.allFilter}</option>
                              <option value="Evet">{t.yes}</option>
                              <option value="Hayır">{t.no}</option>
                            </select>
                          )}
                        </th>
                      )}
                      {visibleColumns.active && (
                        <th>
                          {visibleFilters.active && (
                            <select
                              className={styles.columnFilter}
                              value={columnFilters.active}
                              onChange={(e) => handleColumnFilterChange('active', e.target.value)}
                              autoFocus
                            >
                              <option value="">{t.allFilter}</option>
                              <option value="Aktif">{t.activeStatus}</option>
                              <option value="Beklemede">{t.pending}</option>
                              <option value="Pasif">{t.inactive}</option>
                            </select>
                          )}
                        </th>
                      )}
                      {visibleColumns.birthday && (
                        <th>
                          {visibleFilters.birthday && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.birthdayFilter}
                              value={columnFilters.birthday}
                              onChange={(e) => handleColumnFilterChange('birthday', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                      {visibleColumns.updateDate && (
                        <th>
                          {visibleFilters.updateDate && (
                            <input
                              type="text"
                              className={styles.columnFilter}
                              placeholder={t.updateDateFilter}
                              value={columnFilters.updateDate}
                              onChange={(e) => handleColumnFilterChange('updateDate', e.target.value)}
                              autoFocus
                            />
                          )}
                        </th>
                      )}
                    </tr>
                  )}
                </thead>
                <tbody>
                  {currentItems.length > 0 ? (
                    currentItems.map(user => (
                      <tr 
                        key={user.id} 
                        className={`${styles.tableRow} ${selectedUserId === user.id ? styles.selectedRow : ''}`}
                        onClick={() => handleSelectUser(user.id)}
                      >
                        <td className={styles.radioCell}>
                          <div className={styles.radioControl}>
                            <input 
                              type="radio"
                              checked={selectedUserId === user.id}
                              onChange={() => {}}
                              name="selectedUser"
                            />
                            <span className={styles.radioCheckmark}></span>
                          </div>
                        </td>
                        {visibleColumns.id && <td>{user.id}</td>}
                        {visibleColumns.userName && <td className={styles.nameCell}>{user.userName}</td>}
                        {visibleColumns.name && <td>{user.name || '-'}</td>}
                        {visibleColumns.surname && <td>{user.surname || '-'}</td>}
                        {visibleColumns.departman && <td>{user.departman || '-'}</td>}
                        {visibleColumns.email && <td>{user.email || '-'}</td>}
                        {visibleColumns.phone && <td>{user.phone || '-'}</td>}
                        {visibleColumns.isAdmin && <td>{getDisplayValue(user.isAdmin, isAdminMap, 'adminOptions')}</td>}
                        {visibleColumns.active && (
                          <td>
                            <span className={`${styles.statusBadge} ${getStatusColor(user.active)}`}>
                              {getDisplayValue(user.active, activeMap, 'activeOptions')}
                            </span>
                          </td>
                        )}
                        {visibleColumns.birthday && <td>{user.birthday || '-'}</td>}
                        {visibleColumns.updateDate && <td>{user.updateDate || '-'}</td>}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="12" className={styles.noData}>
                        {t.noDataText}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              <div className={styles.tablePagination}>
                <div className={styles.paginationInfo}>
                  {t.showingText} {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredUsers.length)} {t.ofText} {filteredUsers.length} {t.usersText}
                </div>
                <div className={styles.paginationControls}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    {t.previousButton}
                  </button>
                  {[...Array(totalPages).keys()].map(number => (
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
                    disabled={currentPage === totalPages}
                  >
                    {t.nextButton}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <EditUserModal 
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        user={selectedUserForEdit}
        onSave={handleUserUpdate}
      />
      
      <ChangeUserStatus
        isOpen={isStatusModalOpen}
        onClose={handleCloseStatusModal}
        user={selectedUserForEdit}
        onSave={handleUserUpdate}
      />

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        onSave={handleUserUpdate}
      />
    </div>
  );
};

export default UsersManagementPage;