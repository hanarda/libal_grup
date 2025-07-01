import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import styles from './Sidebar.module.css';
import { 
  FiHome, 
  FiUsers, 
  FiShoppingBag, 
  FiPieChart, 
  FiSettings, 
  FiHelpCircle,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiPackage,
  FiDatabase,
  FiTool,
  FiClipboard,
  FiTruck,
  FiBox,
  FiLayers,
  FiSlack,
  FiActivity,
  FiFileText,
  FiBarChart
} from 'react-icons/fi';

const Sidebar = ({ onCollapse }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const location = useLocation();
  const { language } = useLanguage();

  // Translations object
  const translations = {
    en: {
      logoTitle: 'Libal Admin',
      dashboard: 'Dashboard',
      adminMenu: 'Admin Menu',
      userManagement: 'User Management',
      userPermissions: 'User Permissions',
      customerMenu: 'Customer Menu',
      customerManagement: 'Customer Management',
      supplierMenu: 'Supplier Menu',
      supplierManagement: 'Supplier Management',
      orderManagement: 'Order Management',
      orders: 'Orders',
      pendingOrders: 'Pending Orders',
      rawMaterialMenu: 'Raw Material Menu',
      rawMaterialManagement: 'Raw Material Management',
      rawMaterialApproval: 'Raw Material Confirmation',
      rawMaterialStock: 'Raw Material Stock',
      orderMailManagement: 'Order Mail Management',
      planningMenu: 'Planning Menu',
      processManagement: 'Process Management',
      recipeManagement: 'Recipe Management',
      workOrderManagement: 'Work Order Management',
      planningManagement: 'Planning Management',
      machineAssignment: 'Machine Assignment',
      definitions: 'Definitions',
      shiftManagement: 'Shift Management',
      warehouseManagement: 'Warehouse Management',
      wasteReasons: 'Waste Reasons',
      downtimeReasons: 'Downtime Reasons',
      createChecklist: 'Create Checklist',
      machineMenu: 'Machine Menu',
      machineManagement: 'Machine Management',
      alarmReport: 'Alarm Report',
      messageReport: 'Message Report',
      factoryManagement: 'Factory Management',
      operatorScreen: 'Operator Screen',
      manualOperatorScreen: 'Manual Operator Screen',
      productMenu: 'Product Menu',
      productManagement: 'Product Management',
      cutterTipManagement: 'Cutter Tip Management',
      cutterTipDefinition: 'Cutter Tip Definition',
      cutterTipOrder: 'Cutter Tip Order',
      cutterTipStock: 'Cutter Tip Stock',
      reportManagement: 'Report Management',
      cutterTipReport: 'Cutter Tip Report',
      cutterTipTracking: 'Cutter Tip Tracking',
      machineDowntimeReport: 'Machine Downtime Report',
      cutterTipWarehousePrepReport: 'Cutter Tip Warehouse Prep Report',
      userActionReport: 'User Action Report',
      stockManagement: 'Stock Management',
      constantDefinitions: 'Constant Definitions'
    },
    tr: {
      logoTitle: 'Libal Admin',
      dashboard: 'Dashboard',
      adminMenu: 'Yönetici Menü',
      userManagement: 'Kullanıcı Yönetimi',
      userPermissions: 'Kullanıcı Yetkileri',
      customerMenu: 'Müşteri Menü',
      customerManagement: 'Müşteri Yönetimi',
      supplierMenu: 'Tedarikçi Menü',
      supplierManagement: 'Tedarikçi Yönetimi',
      orderManagement: 'Sipariş Yönetimi',
      orders: 'Siparişler',
      pendingOrders: 'Onay Bekleyen Siparişler',
      rawMaterialMenu: 'Hammadde Menü',
      rawMaterialManagement: 'Ham Malzeme Yönetimi',
      rawMaterialApproval: 'Ham Malzeme Onay',
      rawMaterialStock: 'Ham Malzeme Stok',
      orderMailManagement: 'Sipariş Mail Yönetimi',
      planningMenu: 'Planlama Menü',
      processManagement: 'İşlem Yönetimi',
      recipeManagement: 'Reçete Yönetimi',
      workOrderManagement: 'İş Emri Yönetimi',
      planningManagement: 'Planlama Yönetimi',
      machineAssignment: 'Makine Atama',
      definitions: 'Tanımlamalar',
      shiftManagement: 'Vardiya Yönetimi',
      warehouseManagement: 'Depo Yönetimi',
      wasteReasons: 'Fire Nedenleri',
      downtimeReasons: 'Duruş Nedenleri',
      createChecklist: 'Kontrol Listesi Oluşturma',
      machineMenu: 'Makina Menü',
      machineManagement: 'Makina Yönetimi',
      alarmReport: 'Alarm Rapor',
      messageReport: 'Mesaj Rapor',
      factoryManagement: 'Fabrika Yönetimi',
      operatorScreen: 'Operatör Ekranı',
      manualOperatorScreen: 'Manuel Operatör Ekranı',
      productMenu: 'Ürün Menü',
      productManagement: 'Ürün Yönetimi',
      cutterTipManagement: 'Kesici Uç Yönetimi',
      cutterTipDefinition: 'Kesici Uç Tanımlama',
      cutterTipOrder: 'Kesici Uç Sipariş',
      cutterTipStock: 'Kesici Uç Stok',
      reportManagement: 'Rapor Yönetimi',
      cutterTipReport: 'Kesici Uç Rapor',
      cutterTipTracking: 'Kesici Uç Takibi',
      machineDowntimeReport: 'Makine Duruş Raporu',
      cutterTipWarehousePrepReport: 'Kesici Uç Depo Hazırlık Raporu',
      userActionReport: 'Kullanıcı Aksiyon Raporu',
      stockManagement: 'Stok Yönetimi',
      constantDefinitions: 'Sabit Tanımlamaları'
    }
  };

  const t = translations[language];

  const toggleSidebar = () => {
    const newCollapsedState = !collapsed;
    setCollapsed(newCollapsedState);
    if (onCollapse) {
      onCollapse(newCollapsedState);
    }
  };

  const toggleMenu = (menuKey) => {
    if (collapsed) {
      setCollapsed(false);
      if (onCollapse) {
        onCollapse(false);
      }
      
      setTimeout(() => {
        setOpenMenus({
          [menuKey]: true
        });
      }, 50);
      return;
    }
    
    // Simply toggle the clicked menu and close others
    setOpenMenus(prev => {
      const wasOpen = prev[menuKey];
      
      // Create an object with all menus closed
      const allClosed = {};
      Object.keys(prev).forEach(key => {
        allClosed[key] = false;
      });
      
      // If the clicked menu was open, just close everything
      if (wasOpen) {
        return allClosed;
      }
      
      // Otherwise, open only the clicked menu
      return {
        ...allClosed,
        [menuKey]: true
      };
    });
  };

  const menuItems = [
    {
      key: 'dashboard',
      title: t.dashboard,
      icon: <FiHome className={styles.navIcon} />,
      link: '/dashboard'
    },
    {
      key: 'admin',
      title: t.adminMenu,
      icon: <FiUsers className={styles.navIcon} />,
      submenu: [
        { title: t.userManagement, link: '/user-management' },
        { title: t.userPermissions, link: '/user-permissions' }
      ]
    },
    {
      key: 'customer',
      title: t.customerMenu,
      icon: <FiUsers className={styles.navIcon} />,
      submenu: [
        { title: t.customerManagement, link: '/customer-management' }
      ]
    },
    {
      key: 'supplier',
      title: t.supplierMenu,
      icon: <FiTruck className={styles.navIcon} />,
      submenu: [
        { title: t.supplierManagement, link: '/supplier-management' }
      ]
    },
    {
      key: 'order',
      title: t.orderManagement,
      icon: <FiShoppingBag className={styles.navIcon} />,
      submenu: [
        { title: t.orders, link: '/orders' },
        { title: t.pendingOrders, link: '/pending-orders' }
      ]
    },
    {
      key: 'raw-material',
      title: t.rawMaterialMenu,
      icon: <FiPackage className={styles.navIcon} />,
      submenu: [
        { title: t.rawMaterialManagement, link: '/raw-material-management' },
        { title: t.rawMaterialApproval, link: '/raw-material-approval' },
        { title: t.rawMaterialStock, link: '/raw-material-stock' },
        { title: t.orderMailManagement, link: '/order-mail-management' }
      ]
    },
    {
      key: 'planning',
      title: t.planningMenu,
      icon: <FiPieChart className={styles.navIcon} />,
      submenu: [
        { title: t.processManagement, link: '/process-management' },
        { title: t.recipeManagement, link: '/prescription-management' },
        { title: t.workOrderManagement, link: '/work-order-management' },
        { title: t.planningManagement, link: '/planning-management' },
        { title: t.machineAssignment, link: '/machine-assignment' }
      ]
    },
    {
      key: 'definitions',
      title: t.definitions,
      icon: <FiClipboard className={styles.navIcon} />,
      submenu: [
        { title: t.shiftManagement, link: '/shift-management' },
        { title: t.warehouseManagement, link: '/warehouse-management' },
        { title: t.wasteReasons, link: '/waste-reasons' },
        { title: t.downtimeReasons, link: '/downtime-reasons' },
        { title: t.definitions, link: '/definitions' },
        { title: t.createChecklist, link: '/create-checklist' }
      ]
    },
    {
      key: 'machine',
      title: t.machineMenu,
      icon: <FiTool className={styles.navIcon} />,
      submenu: [
        { title: t.machineManagement, link: '/machine-management' },
        { title: t.alarmReport, link: '/alarm-report' },
        { title: t.messageReport, link: '/message-report' },
        { title: t.factoryManagement, link: '/factory-management' },
        { title: t.operatorScreen, link: '/operator-screen' },
        { title: t.manualOperatorScreen, link: '/manual-operator-screen' }
      ]
    },
    
    {
      key: 'product',
      title: t.productMenu,
      icon: <FiBox className={styles.navIcon} />,
      submenu: [
        { title: t.productManagement, link: '/product-management' }
      ]
    },
    {
      key: 'cutter-tip',
      title: t.cutterTipManagement,
      icon: <FiSlack className={styles.navIcon} />,
      submenu: [
        { title: t.cutterTipDefinition, link: '/cutter-tip-definition' },
        { title: t.cutterTipOrder, link: '/cutter-tip-order' },
        { title: t.cutterTipStock, link: '/cutter-tip-stock' }
      ]
    },
    {
      key: 'reports',
      title: t.reportManagement,
      icon: <FiBarChart className={styles.navIcon} />,
      submenu: [
        { title: t.cutterTipReport, link: '/cutter-tip-report' },
        { title: t.cutterTipTracking, link: '/cutter-tip-tracking' },
        { title: t.machineDowntimeReport, link: '/machine-downtime-report' },
        { title: t.cutterTipWarehousePrepReport, link: '/cutter-tip-warehouse-prep-report' },
        { title: t.userActionReport, link: '/user-action-report' }
      ]
    },
    {
      key: 'stock',
      title: t.stockManagement,
      icon: <FiDatabase className={styles.navIcon} />,
      submenu: [
        { title: t.stockManagement, link: '/stock-management' }
      ]
    },
    {
      key: 'constant-definitions',
      title: t.constantDefinitions,
      icon: <FiFileText className={styles.navIcon} />,
      submenu: [
        { title: t.constantDefinitions, link: '/constant-definitions' }
      ]
    },
  ];

  // Function to check if a menu item is active
  const isMenuActive = (item) => {
    if (item.link && location.pathname === item.link) {
      return true;
    }
    
    if (item.submenu) {
      return item.submenu.some(subItem => location.pathname === subItem.link);
    }
    
    return false;
  };

  const renderMenuItem = (item) => {
    const active = isMenuActive(item);
    
    if (item.submenu) {
      // Auto-open menus when navigating directly to their submenu pages
      React.useEffect(() => {
        if (active && !openMenus[item.key] && !collapsed) {
          setOpenMenus(prev => ({
            ...prev,
            [item.key]: true
          }));
        }
      }, [location.pathname]);
      
      return (
        <li key={item.key} className={`${styles.navItem} ${active ? styles.active : ''}`}>
          <div 
            className={`${styles.navLink} ${styles.menuTitle}`} 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleMenu(item.key);
            }}
          >
            {item.icon}
            {!collapsed && (
              <>
                <span className={styles.menuText}>{item.title}</span>
                {openMenus[item.key] ? 
                  <FiChevronUp className={styles.chevron} /> : 
                  <FiChevronDown className={styles.chevron} />
                }
              </>
            )}
          </div>
          
          {!collapsed && (
            <ul className={`${styles.submenu} ${openMenus[item.key] ? styles.open : ''}`}>
              {item.submenu.map((subItem, index) => (
                <li key={index} className={`${styles.submenuItem} ${location.pathname === subItem.link ? styles.active : ''}`}>
                  <Link 
                    to={subItem.link} 
                    className={styles.submenuLink}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>{subItem.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      );
    } else {
      return (
        <li key={item.key} className={`${styles.navItem} ${active ? styles.active : ''}`}>
          <Link to={item.link} className={styles.navLink}>
            {item.icon}
            {!collapsed && <span>{item.title}</span>}
          </Link>
        </li>
      );
    }
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.sidebarHeader}>
        <div className={styles.logo}>
          {!collapsed && <h2>{t.logoTitle}</h2>}
        </div>
        <button className={styles.toggleButton} onClick={toggleSidebar}>
          {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
      </div>

      <nav className={styles.navigation}>
        <ul className={styles.navList}>
          {menuItems.map(renderMenuItem)}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar; 