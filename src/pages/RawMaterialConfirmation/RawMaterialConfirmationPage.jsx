import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from './RawMaterialConfirmationPage.module.css';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiFilter, FiDownload, FiRefreshCw, FiUser, FiMail, FiPhone, FiTag, FiShoppingBag, FiCalendar, FiX, FiChevronLeft, FiToggleLeft, FiMapPin, FiUsers, FiTruck, FiList, FiExternalLink, FiDollarSign, FiCreditCard, FiCalendar as FiCalendarIcon, FiArrowUp, FiCheck } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import OrdersNeedingConfirmationTab from './OrdersNeedingConfirmationTab';
import OrderedRawMaterialsTab from './OrderedRawMaterialsTab';
import OrderFormModal from './OrderFormModal';
import SendOrderToSupplier from './SendOrderToSupplier';
import CancelOrderModal from './CancelOrderModal';
import ShipmentRecordModal from './ShipmentRecordModal';
import RawMaterialReserveModal from './RawMaterialReserveModal';

// Translations object
const translations = {
  en: {
    pageTitle: "Raw Material Confirmation",
    pageDescription: "Manage and track raw material confirmations",
    addButton: "Add New Confirmation",
    treeViewButton: "Tree View",
    selectedProcess: "Selected Confirmation",
    searchPlaceholder: "Search confirmations...",
    filterButton: "Filter",
    exportButton: "Export",
    refreshButton: "Refresh",
    loadingText: "Loading confirmations...",
    noDataText: "No confirmations found",
    showingText: "Showing",
    ofText: "of",
    processesText: "confirmations",
    previousButton: "Previous",
    nextButton: "Next",
    // Tab labels
    ordersNeedingConfirmation: "Orders Needing Confirmation",
    orderedRawMaterials: "Ordered Materials",
    // Process action buttons
    viewDetails: "View Details",
    closeProcess: "Close Process",
    createRelatedProcess: "Create New Related Process",
    editButton: "Add Order",
    changeStatusButton: "Quick Approval",
    sendOrderToSupplier: "Send Order to Supplier",
    shipmentRecord: "Shipment Record",
    edit: "Edit",
    cancel: "Cancel",
    delete: "Delete",
    // Active status translations
    activeStatus: "Active",
    inactiveStatus: "Inactive",
    allFilter: "All",
    // Column headers exactly matching the SQL table
    id: "ID",
    libalProductID: "libalProductID",
    rawMaterialID: "rawMaterialID",
    rawMaterialQuantity: "rawMaterialQuantity",
    rawMaterialMeasureType: "rawMaterialMeasureType",
    rawMaterialFormID: "rawMaterialFormID",
    variationNumber: "variationNumber",
    active: "Active",
    createdDate: "createdDate",
    measureValues: "measureValues",
    // ProductionRequirements table columns
    orderNumber: "Order Number",
    productCode: "Product Code",
    quantity: "Quantity",
    rawMaterialForm: "Material Form",
    rawMaterialMeasures: "Material Measures",
    rawMaterialName: "Material Name",
    rawMaterialGroup: "Material Group",
    status: "Status",
    calculatedQuantity: "Calculated Quantity",
    orderQuantity: "Order Quantity",
    modifiedDate: "Modified Date",
    // Filter placeholders
    idFilter: "ID...",
    libalProductIDFilter: "libalProductID...",
    rawMaterialIDFilter: "rawMaterialID...",
    rawMaterialQuantityFilter: "rawMaterialQuantity...",
    rawMaterialMeasureTypeFilter: "rawMaterialMeasureType...",
    rawMaterialFormIDFilter: "rawMaterialFormID...",
    variationNumberFilter: "variationNumber...",
    activeFilter: "Active...",
    createdDateFilter: "createdDate...",
    measureValuesFilter: "measureValues...",
    // ProductionRequirements filter placeholders
    orderNumberFilter: "Order Number...",
    productCodeFilter: "Product Code...",
    quantityFilter: "Quantity...",
    rawMaterialFormFilter: "Material Form...",
    rawMaterialMeasuresFilter: "Material Measures...",
    rawMaterialNameFilter: "Material Name...",
    rawMaterialGroupFilter: "Material Group...",
    statusFilter: "Status...",
    calculatedQuantityFilter: "Calculated Quantity...",
    orderQuantityFilter: "Order Quantity...",
    modifiedDateFilter: "Modified Date...",
    // Status values
    status0: "Order Not Placed",
    status1: "Stock Reserved",
    status2: "Order Delivered to Supplier",
    status3: "Shipment Recorded",
    status4: "Recorded",
    status5: "Cancelled",
    // Modal translations
    addOrderTitle: "Add Order",
    orderConfirmationText: "Do you want to order the raw materials of",
    ofRawMaterial: "of raw material?",
    pleaseSelectRow: "Please select a row first",
    placeOrderButton: "Place Order",
    reserveButton: "Reserve",
    cancelButton: "Cancel",
    // Order Form Modal
    orderFormTitle: "Add Order",
    editOrderFormTitle: "Edit Order",
    supplierLabel: "Supplier",
    pleaseSelect: "Please Select",
    unitPriceLabel: "Unit Price",
    quantityLabel: "Quantity",
    currencyTypeLabel: "Currency Type",
    deliveryDateLabel: "Delivery Date",
    closeButton: "Close",
    clearButton: "Clear",
    addButton: "Add",
    updateButton: "Update",
    // Delete confirmation
    deleteConfirmationTitle: "Confirm Delete",
    deleteConfirmationMessage: "Are you sure you want to delete this production requirement? This action cannot be undone.",
    confirmDeleteButton: "Delete",
    cancelDeleteButton: "Cancel",
    // Send Order to Supplier Modal
    sendOrderToSupplierTitle: "Send Order to Supplier",
    orderDetailsTitle: "Order Details",
    supplierDetailsTitle: "Supplier Details",
    authorizedPersonnelTitle: "Authorized Personnel",
    noPersonnelFound: "No authorized personnel found for this supplier",
    pleaseSelectPersonnel: "Please select a contact person",
    sendOrderButton: "Send Order",
    primaryContact: "Primary",
    notes: "Notes",
    taxNumber: "Tax Number",
    noSupplierAssigned: "No supplier assigned to this order. Please edit the order to assign a supplier first.",
    // Cancel Order Modal
    cancelOrderTitle: "Cancel Order",
    cancelOrderWarning: "Are you sure you want to cancel this order?",
    cancelOrderWarningText: "This action will change the order status to \"Cancelled\" and cannot be undone.",
    cancelReason: "Cancellation Reason",
    cancelReasonPlaceholder: "Enter the reason for cancelling this order...",
    optional: "Optional",
    keepOrder: "Keep Order",
    confirmCancel: "Cancel Order",
    cancelling: "Cancelling...",
    unitPrice: "Unit Price",
    notifySupplier: "Notify supplier via email",
    selectPersonnel: "Select Contact Person",
    emailTemplateTitle: "Email Template",
    emailPreview: "Email Preview",
    editEmail: "Edit Email",
    viewPreview: "View Preview",
    greeting: "Greeting",
    emailContent: "Email Content",
    closingMessage: "Closing Message",
    signature: "Signature",
    company: "Company",
    senderName: "Sender Name",
    email: "Email",
    phone: "Phone",
    back: "Back",
    sendEmailAndCancel: "Send Email & Cancel Order",
    sendingEmail: "Sending Email...",
    proceedToEmail: "Proceed to Email",
    loadingData: "Loading...",
    loadingSupplierData: "Loading supplier data...",
    emailSentSuccessfully: "Email sent successfully!",
    recipient: "Recipient",
    // Shipment Record Modal
    documentNumber: "Document Number",
    acceptanceDate: "Acceptance Date",
    kilogram: "Kilogram",
    certificateNumber: "Certificate Number",
    certificate: "Certificate",
    currentWarehouseCapacityList: "Current Warehouse Capacity List",
    transferWarehouse: "Warehouse to Transfer Raw Material",
    warehouseName: "Warehouse Name",
    warehouseCode: "Warehouse Code",
    location: "Location",
    capacity: "Capacity",
    dropHere: "Drop warehouse here",
    reserveSuccessMessage: "Item reserved successfully!",
    // Reserve Modal
    rawMaterialReserve: "Raw Material Reserve",
    requiredAmount: "Required Amount",
    reservedAmount: "Reserved Amount",
    availableStock: "Available Stock",
    reservedMaterials: "Reserved Materials",
    usedAmount: "Used",
    supplier: "Supplier",
    acceptDate: "Accept Date",
    deleteReservation: "Delete Reservation",
    noReservedMaterials: "No reserved materials",
    noRowsToShow: "No Rows To Show",
    confirming: "Confirming...",
    confirmButton: "Confirm",
    // Drag and Drop & Toast Messages
    failedToLoadStock: "Failed to load stock data",
    reserveFailedMessage: "Failed to reserve material",
    itemRemovedFromReservation: "Item removed from reservation",
    itemReturnedToStock: "Item returned to available stock",
    materialReserved: "Material reserved successfully",
    dragDropInstruction: "Drag items from Available Stock to Reserved Materials to reserve them",
    dropHereToReserve: "Drop materials here to reserve them",
    selectQuantity: "Select Quantity",
    availableAmount: "Available Amount",
    quantityToReserve: "Quantity to Reserve",
    invalidQuantity: "Please enter a valid quantity",
    quantityExceedsAvailable: "Quantity exceeds available amount"
  },
  tr: {
    pageTitle: "Hammadde Onayı",
    pageDescription: "Hammadde onaylarını yönetin ve takip edin",
    addButton: "Yeni Onay Ekle",
    treeViewButton: "Ağaç Görünümü",
    selectedProcess: "Seçili Onay",
    searchPlaceholder: "Onay ara...",
    filterButton: "Filtrele",
    exportButton: "Dışa Aktar",
    refreshButton: "Yenile",
    loadingText: "Onaylar yükleniyor...",
    noDataText: "Onay bulunamadı",
    showingText: "Gösteriliyor",
    ofText: "/",
    processesText: "onay",
    previousButton: "Önceki",
    nextButton: "Sonraki",
    // Tab labels
    ordersNeedingConfirmation: "Onaylanacak Siparişler",
    orderedRawMaterials: "Sipariş Verilen Malzemeler",
    // Process action buttons
    viewDetails: "Detay Görüntüle",
    closeProcess: "Onayı Kapat",
    createRelatedProcess: "Yeni Bağlı Onay Oluştur",
    editButton: "Sipariş Ekle",
    changeStatusButton: "Hızlı Onay",
    sendOrderToSupplier: "Tedarikçiye Sipariş İlet",
    shipmentRecord: "Sevkiyat Kaydı",
    edit: "Düzenle",
    cancel: "İptal Et",
    delete: "Sil",
    // Active status translations
    activeStatus: "Aktif",
    inactiveStatus: "Pasif",
    allFilter: "Tümü",
    // Column headers exactly matching the SQL table
    id: "ID",
    libalProductID: "libalProductID",
    rawMaterialID: "rawMaterialID",
    rawMaterialQuantity: "rawMaterialQuantity",
    rawMaterialMeasureType: "rawMaterialMeasureType",
    rawMaterialFormID: "rawMaterialFormID",
    variationNumber: "variationNumber",
    active: "Active",
    createdDate: "createdDate",
    measureValues: "measureValues",
    // ProductionRequirements table columns
    orderNumber: "Sipariş Numarası",
    productCode: "Ürün Kodu",
    quantity: "Miktar",
    rawMaterialForm: "Malzeme Formu",
    rawMaterialMeasures: "Malzeme Ölçüleri",
    rawMaterialName: "Malzeme Adı",
    rawMaterialGroup: "Malzeme Grubu",
    status: "Durum",
    calculatedQuantity: "Hesaplanan Miktar",
    orderQuantity: "Sipariş Miktarı",
    modifiedDate: "Değiştirilme Tarihi",
    // Filter placeholders
    idFilter: "ID...",
    libalProductIDFilter: "libalProductID...",
    rawMaterialIDFilter: "rawMaterialID...",
    rawMaterialQuantityFilter: "rawMaterialQuantity...",
    rawMaterialMeasureTypeFilter: "rawMaterialMeasureType...",
    rawMaterialFormIDFilter: "rawMaterialFormID...",
    variationNumberFilter: "variationNumber...",
    activeFilter: "Active...",
    createdDateFilter: "createdDate...",
    measureValuesFilter: "measureValues...",
    // ProductionRequirements filter placeholders
    orderNumberFilter: "Sipariş Numarası...",
    productCodeFilter: "Ürün Kodu...",
    quantityFilter: "Miktar...",
    rawMaterialFormFilter: "Malzeme Formu...",
    rawMaterialMeasuresFilter: "Malzeme Ölçüleri...",
    rawMaterialNameFilter: "Malzeme Adı...",
    rawMaterialGroupFilter: "Malzeme Grubu...",
    statusFilter: "Durum...",
    calculatedQuantityFilter: "Hesaplanan Miktar...",
    orderQuantityFilter: "Sipariş Miktarı...",
    modifiedDateFilter: "Değiştirilme Tarihi...",
    // Status values
    status0: "Sipariş Verilmedi",
    status1: "Stok Rezervi Yapıldı",
    status2: "Sipariş Tedarikçiye Teslim Edildi",
    status3: "Sevkiyat Kaydı Yapıldı",
    status4: "Kayıt Edildi",
    status5: "İptal",
    // Modal translations
    addOrderTitle: "Sipariş Ekle",
    orderConfirmationText: "Bu hammaddenin",
    ofRawMaterial: "kg miktarını sipariş etmek istiyor musunuz?",
    pleaseSelectRow: "Lütfen önce bir satır seçin",
    placeOrderButton: "Sipariş Ver",
    reserveButton: "Rezerve Et",
    cancelButton: "İptal",
    // Order Form Modal
    orderFormTitle: "Sipariş Ekle",
    editOrderFormTitle: "Sipariş Düzenle",
    supplierLabel: "Tedarikçi",
    pleaseSelect: "Lütfen Seçiniz",
    unitPriceLabel: "Birim Fiyat",
    quantityLabel: "Miktar",
    currencyTypeLabel: "Döviz Tipi",
    deliveryDateLabel: "Teslim Tarihi",
    closeButton: "Kapat",
    clearButton: "Temizle",
    addButton: "Ekle",
    updateButton: "Güncelle",
    // Delete confirmation
    deleteConfirmationTitle: "Silme Onayı",
    deleteConfirmationMessage: "Bu üretim gereksinimini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.",
    confirmDeleteButton: "Sil",
    cancelDeleteButton: "İptal",
    // Send Order to Supplier Modal
    sendOrderToSupplierTitle: "Tedarikçiye Sipariş Gönder",
    orderDetailsTitle: "Sipariş Detayları",
    supplierDetailsTitle: "Tedarikçi Detayları",
    authorizedPersonnelTitle: "Yetkili Personel",
    noPersonnelFound: "Bu tedarikçi için yetkili personel bulunamadı",
    pleaseSelectPersonnel: "Lütfen bir iletişim kişisi seçin",
    sendOrderButton: "Sipariş Gönder",
    primaryContact: "Birincil",
    notes: "Notlar",
    taxNumber: "Vergi Numarası",
    noSupplierAssigned: "Bu siparişe tedarikçi atanmamış. Lütfen önce siparişi düzenleyerek bir tedarikçi atayın.",
    // Cancel Order Modal
    cancelOrderTitle: "Siparişi İptal Et",
    cancelOrderWarning: "Bu siparişi iptal etmek istediğinizden emin misiniz?",
    cancelOrderWarningText: "Bu işlem sipariş durumunu \"İptal\" olarak değiştirecek ve geri alınamaz.",
    cancelReason: "İptal Sebebi",
    cancelReasonPlaceholder: "Bu siparişi iptal etme sebebinizi giriniz...",
    optional: "İsteğe Bağlı",
    keepOrder: "Siparişi Koru",
    confirmCancel: "Siparişi İptal Et",
    cancelling: "İptal Ediliyor...",
    unitPrice: "Birim Fiyat",
    notifySupplier: "Tedarikçiyi e-posta ile bilgilendir",
    selectPersonnel: "İletişim Kişisi Seçin",
    emailTemplateTitle: "E-posta Şablonu",
    emailPreview: "E-posta Önizlemesi",
    editEmail: "E-postayı Düzenle",
    viewPreview: "Önizlemeyi Görüntüle",
    greeting: "Selamlama",
    emailContent: "E-posta İçeriği",
    closingMessage: "Kapanış Mesajı",
    signature: "İmza",
    company: "Şirket",
    senderName: "Gönderen Adı",
    email: "E-posta",
    phone: "Telefon",
    back: "Geri",
    sendEmailAndCancel: "E-posta Gönder ve Siparişi İptal Et",
    sendingEmail: "E-posta Gönderiliyor...",
    proceedToEmail: "E-postaya Geç",
    loadingData: "Yükleniyor...",
    loadingSupplierData: "Tedarikçi bilgileri yükleniyor...",
    emailSentSuccessfully: "E-posta başarıyla gönderildi!",
    recipient: "Alıcı",
    // Shipment Record Modal
    documentNumber: "Döküm Numarası",
    acceptanceDate: "Kabul Tarihi",
    kilogram: "Kilogram",
    certificateNumber: "Sertifika No",
    certificate: "Sertifika",
    currentWarehouseCapacityList: "Mevcut Depo Kapasite Listesi",
    transferWarehouse: "Ham Malzemenin Aktarılacağı Depo",
    warehouseName: "Depo Adı",
    warehouseCode: "Depo Kon...",
    location: "Lokasyon",
    capacity: "Kapasite",
    dropHere: "Depoyu buraya bırakın",
    reserveSuccessMessage: "Öğe başarıyla rezerve edildi!",
    // Reserve Modal
    rawMaterialReserve: "Ham Malzeme Rezerve",
    requiredAmount: "Gerekli Miktar",
    reservedAmount: "Rezerve Miktarı",
    availableStock: "Kullanılabilir Stok",
    reservedMaterials: "Rezerve Malzemeler",
    usedAmount: "Kullanılan",
    supplier: "Tedarikçi",
    acceptDate: "Kabul Tarihi",
    deleteReservation: "Rezervasyonu Sil",
    noReservedMaterials: "Rezerve malzemeler yok",
    noRowsToShow: "Gösterilecek Satırlar Yok",
    confirming: "Onaylandı...",
    confirmButton: "Onayla",
    // Drag and Drop & Toast Messages
    failedToLoadStock: "Stok verileri yüklenemedi",
    reserveFailedMessage: "Malzeme rezerve edilemedi",
    itemRemovedFromReservation: "Öğe rezervasyondan kaldırıldı",
    itemReturnedToStock: "Öğe stok için geri döndürüldü",
    materialReserved: "Malzeme başarıyla rezerve edildi",
    dragDropInstruction: "Kullanılabilir stoktan rezerve malzemelere tıklayarak onları rezerve edin",
    dropHereToReserve: "Malzemeleri buraya bırakın rezerve etmek için",
    selectQuantity: "Miktar Seç",
    availableAmount: "Kullanılabilir Miktar",
    quantityToReserve: "Rezerve Etmek İçin Miktar",
    invalidQuantity: "Lütfen geçerli bir miktar girin",
    quantityExceedsAvailable: "Miktar kullanılabilir miktarı aşıyor"
  }
};

// Active status mapping
const activeMap = { 1: "Aktif", 0: "Pasif" };



const ProcessManagementPage = () => {
  const { language } = useLanguage();
  const t = translations[language];

  // State for active tab
  const [activeTab, setActiveTab] = useState('prescriptions');

  const [measureTypes, setMeasureTypes] = useState([]);
  const [formNames, setFormNames] = useState([]);
  const [selectedProcessId, setSelectedProcessId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'ID', direction: 'ascending' });
  const [triggerAddOrder, setTriggerAddOrder] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState(null);
  const [showEditOrderModal, setShowEditOrderModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showSendOrderModal, setShowSendOrderModal] = useState(false);
  const [sendOrderItem, setSendOrderItem] = useState(null);
  const [showCancelOrderModal, setShowCancelOrderModal] = useState(false);
  const [cancelOrderItem, setCancelOrderItem] = useState(null);
  const [cancelOrderLoading, setCancelOrderLoading] = useState(false);
  const [showShipmentRecordModal, setShowShipmentRecordModal] = useState(false);
  const [shipmentRecordItem, setShipmentRecordItem] = useState(null);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [reserveItem, setReserveItem] = useState(null);
  const orderedMaterialsTabRef = useRef(null);
  const ordersNeedingConfirmationTabRef = useRef(null);


  // Action buttons configuration based on active tab and selected item status
  const getActionButtons = () => {
    if (activeTab === 'orderedMaterials') {
      // Get selected item data to determine button visibility
      let selectedItem = null;
      if (selectedProcessId && orderedMaterialsTabRef.current && orderedMaterialsTabRef.current.getCurrentItems) {
        try {
          const currentItems = orderedMaterialsTabRef.current.getCurrentItems();
          console.log('Current items from ref:', currentItems?.length || 0, 'items');
          selectedItem = currentItems.find(item => item.ID === selectedProcessId);
          console.log('Found selected item by ID', selectedProcessId, ':', selectedItem);
        } catch (error) {
          console.error('Error getting current items:', error);
        }
      } else {
        console.log('Ref not available or getCurrentItems method missing');
        console.log('selectedProcessId:', selectedProcessId);
        console.log('orderedMaterialsTabRef.current:', !!orderedMaterialsTabRef.current);
        console.log('getCurrentItems method:', !!orderedMaterialsTabRef.current?.getCurrentItems);
      }
      const itemStatus = selectedItem ? selectedItem.Status : null;
      
      // Base buttons that are always shown
      const baseButtons = [
        { id: 'sendOrderToSupplier', label: t.sendOrderToSupplier || 'Tedarikçiye Sipariş İlet', icon: FiExternalLink, color: '#FFFFFF', bgColor: '#F59E0B' },
        { id: 'shipmentRecord', label: t.shipmentRecord || 'Sevkiyat Kaydı', icon: FiShoppingBag, color: '#FFFFFF', bgColor: '#3B82F6' },
        { id: 'edit', label: t.edit || 'Düzenle', icon: FiEdit2, color: '#FFFFFF', bgColor: '#6B7280' }
      ];

      // Conditionally add cancel or delete button based on status
      console.log('Selected item:', selectedItem);
      console.log('Item status:', itemStatus, 'Type:', typeof itemStatus);
      
      // Convert status to number for comparison (handle both string and number types)
      const statusNumber = itemStatus !== null ? parseInt(itemStatus) : null;
      console.log('Status as number:', statusNumber);
      
      if (statusNumber === 2) {
        // Status 2 = Order Delivered to Supplier - show cancel button
        console.log('Showing CANCEL button for status 2');
        baseButtons.push({ id: 'cancel', label: t.cancel || 'İptal Et', icon: FiX, color: '#FFFFFF', bgColor: '#EF4444' });
      } else {
        // All other statuses - show delete button
        console.log('Showing DELETE button for status:', statusNumber);
        baseButtons.push({ id: 'delete', label: t.delete || 'Sil', icon: FiTrash2, color: '#FFFFFF', bgColor: '#EF4444' });
      }

      return baseButtons;
    } else {
      // OrdersNeedingConfirmationTab (prescriptions tab)
      const baseButtons = [];

      // Get selected item data to determine button visibility
      let selectedItem = null;
      if (selectedProcessId && ordersNeedingConfirmationTabRef.current && ordersNeedingConfirmationTabRef.current.getCurrentItems) {
        try {
          const currentItems = ordersNeedingConfirmationTabRef.current.getCurrentItems();
          selectedItem = currentItems.find(item => item.ID === selectedProcessId);
          console.log('Found selected item in prescriptions tab:', selectedItem);
        } catch (error) {
          console.error('Error getting current items from prescriptions tab:', error);
        }
      }

      const itemStatus = selectedItem ? selectedItem.Status : null;
      const statusNumber = itemStatus !== null ? parseInt(itemStatus) : null;
      
      // Add "Sipariş Ekle" (Add Order) button only if status is NOT 3
      if (statusNumber !== 3) {
        baseButtons.push({ 
          id: 'edit', 
          label: t.editButton || 'Add Order', 
          icon: FiPlus, 
          color: '#FFFFFF', 
          bgColor: '#3B82F6' 
        });
      }

      // Always show Quick Approval button
      baseButtons.push({ 
        id: 'changeStatus', 
        label: t.changeStatusButton || 'Quick Approval', 
        icon: FiExternalLink, 
        color: '#FFFFFF', 
        bgColor: '#10B981' 
      });
      
      // Add "Rezerve Et" button only for status 3 (Shipment Recorded)
      if (statusNumber === 3) {
        console.log('Showing REZERVE ET button for status 3');
        baseButtons.push({ 
          id: 'reserve', 
          label: t.reserveButton || 'Rezerve Et', 
          icon: FiCheck, 
          color: '#FFFFFF', 
          bgColor: '#8B5CF6' 
        });
      }

      return baseButtons;
    }
  };

  const actionButtons = React.useMemo(() => getActionButtons(), [activeTab, selectedProcessId]);



  // Fetch measure types
  const fetchMeasureTypes = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/api/raw-material-confirmation/measure-types');
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setMeasureTypes(data);
    } catch (error) {
      console.error('Error fetching measure types:', error);
    }
  }, []);

  // Fetch form names
  const fetchFormNames = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:5000/api/raw-material-confirmation/form-names');
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      setFormNames(data);
    } catch (error) {
      console.error('Error fetching form names:', error);
    }
  }, []);

  // Load measure types and form names on component mount
  useEffect(() => {
    fetchMeasureTypes();
    fetchFormNames();
  }, [fetchMeasureTypes, fetchFormNames]);

  // Reset page when tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  // Close process details
  const handleCloseDetails = () => {
    setSelectedProcessId(null);
  };

  // Function to refresh the OrderedRawMaterialsTab data
  const refreshOrderedMaterials = useCallback(() => {
    if (orderedMaterialsTabRef.current && orderedMaterialsTabRef.current.refresh) {
      orderedMaterialsTabRef.current.refresh();
    }
  }, []);

  // Handle delete confirmation
  const handleConfirmDelete = async () => {
    if (!deletingItemId) return;

    try {
      const response = await fetch(`http://localhost:5000/api/raw-material-confirmation/production-requirement/${deletingItemId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      toast.success('Production requirement deleted successfully!');
      
      // Reset states
      setShowDeleteConfirmation(false);
      setDeletingItemId(null);
      setSelectedProcessId(null);
      
      // Refresh the data in the OrderedRawMaterialsTab
      refreshOrderedMaterials();
      
    } catch (error) {
      console.error('Error deleting production requirement:', error);
      toast.error('Error deleting production requirement. Please try again.');
    }
  };

  // Handle delete cancellation
  const handleCancelDelete = () => {
    setShowDeleteConfirmation(false);
    setDeletingItemId(null);
  };

  // Function to get the selected item data for editing
  const getSelectedItemData = useCallback(async (itemId) => {
    try {
      // Get the current items from the OrderedRawMaterialsTab
      if (orderedMaterialsTabRef.current && orderedMaterialsTabRef.current.getCurrentItems) {
        const currentItems = orderedMaterialsTabRef.current.getCurrentItems();
        const selectedItem = currentItems.find(item => item.ID === itemId);
        return selectedItem;
      }
      return null;
    } catch (error) {
      console.error('Error getting selected item data:', error);
      return null;
    }
  }, []);

  // Handle edit order modal
  const handleEditOrder = async () => {
    if (!selectedProcessId) {
      toast.error(t.pleaseSelectRow);
      return;
    }

    const itemData = await getSelectedItemData(selectedProcessId);
    if (itemData) {
      setEditingItem(itemData);
      setShowEditOrderModal(true);
    } else {
      toast.error('Error loading item data for editing');
    }
  };

  // Handle edit order modal close
  const handleEditOrderModalClose = () => {
    setShowEditOrderModal(false);
    setEditingItem(null);
    refreshOrderedMaterials();
  };

  // Handle send order to supplier
  const handleSendOrderToSupplier = async () => {
    if (!selectedProcessId) {
      toast.error(t.pleaseSelectRow);
      return;
    }

    const itemData = await getSelectedItemData(selectedProcessId);
    if (itemData) {
      // Check if the item has a SupplierID
      if (!itemData.SupplierID) {
        toast.error(t.noSupplierAssigned || 'No supplier assigned to this order. Please edit the order to assign a supplier first.');
        return;
      }
      setSendOrderItem(itemData);
      setShowSendOrderModal(true);
    } else {
      toast.error('Error loading item data for sending order');
    }
  };

  // Handle send order modal close
  const handleSendOrderModalClose = () => {
    setShowSendOrderModal(false);
    setSendOrderItem(null);
    refreshOrderedMaterials();
  };

  // Handle email sent successfully
  const handleEmailSent = () => {
    refreshOrderedMaterials();
  };

  // Handle cancel order
  const handleCancelOrder = async () => {
    if (!selectedProcessId) {
      toast.error(t.pleaseSelectRow);
      return;
    }

    const itemData = await getSelectedItemData(selectedProcessId);
    if (itemData) {
      setCancelOrderItem(itemData);
      setShowCancelOrderModal(true);
    } else {
      toast.error('Error loading item data for cancellation');
    }
  };

  // Handle cancel order confirmation
  const handleCancelOrderConfirm = async (cancelReason) => {
    if (!cancelOrderItem) return;

    setCancelOrderLoading(true);

    try {
      const response = await fetch(`http://localhost:5000/api/raw-material-confirmation/cancel-order/${cancelOrderItem.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cancelReason: cancelReason || null
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      toast.success(language === 'en' ? 'Order cancelled successfully!' : 'Sipariş başarıyla iptal edildi!');
      
      // Reset states and refresh data
      setShowCancelOrderModal(false);
      setCancelOrderItem(null);
      setSelectedProcessId(null);
      refreshOrderedMaterials();
      
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error(language === 'en' ? 'Error cancelling order. Please try again.' : 'Sipariş iptal edilirken hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setCancelOrderLoading(false);
    }
  };

  // Handle cancel order modal close
  const handleCancelOrderModalClose = () => {
    setShowCancelOrderModal(false);
    setCancelOrderItem(null);
  };

  // Handle shipment record modal
  const handleShipmentRecord = async () => {
    if (!selectedProcessId) {
      toast.error(t.pleaseSelectRow);
      return;
    }

    const itemData = await getSelectedItemData(selectedProcessId);
    if (itemData) {
      setShipmentRecordItem(itemData);
      setShowShipmentRecordModal(true);
    } else {
      toast.error('Error loading item data for shipment record');
    }
  };

  // Handle shipment record modal close
  const handleShipmentRecordModalClose = () => {
    setShowShipmentRecordModal(false);
    setShipmentRecordItem(null);
    refreshOrderedMaterials();
  };

  // Handle reserve action for status 3 items
  const handleReserve = async () => {
    if (!selectedProcessId) {
      toast.error(t.pleaseSelectRow);
      return;
    }

    // Get the selected item data from the OrdersNeedingConfirmationTab
    let selectedItem = null;
    if (ordersNeedingConfirmationTabRef.current && ordersNeedingConfirmationTabRef.current.getCurrentItems) {
      try {
        const currentItems = ordersNeedingConfirmationTabRef.current.getCurrentItems();
        selectedItem = currentItems.find(item => item.ID === selectedProcessId);
      } catch (error) {
        console.error('Error getting selected item data:', error);
      }
    }

    if (selectedItem) {
      setReserveItem(selectedItem);
      setShowReserveModal(true);
    } else {
      toast.error('Error loading item data for reservation');
    }
  };

  // Handle reserve modal close
  const handleReserveModalClose = () => {
    setShowReserveModal(false);
    setReserveItem(null);
  };

  // Handle reserve confirmation from modal
  const handleReserveConfirm = async (reservedMaterials) => {
    try {
      // Update the ProductionRequirements status to 4 (Recorded)
      const response = await fetch(`http://localhost:5000/api/raw-material-confirmation/reserve/${reserveItem.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reservedMaterials: reservedMaterials
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to reserve item');
      }

      console.log('Status updated to 4 (Recorded) for ProductionRequirement ID:', reserveItem.ID);
      toast.success(t.reserveSuccessMessage || 'Öğe başarıyla rezerve edildi!');
      
      // Reset selected process
      setSelectedProcessId(null);
      
      // Refresh the data in the OrdersNeedingConfirmationTab
      if (ordersNeedingConfirmationTabRef.current && ordersNeedingConfirmationTabRef.current.refresh) {
        ordersNeedingConfirmationTabRef.current.refresh();
      }
      
    } catch (error) {
      console.error('Error reserving item:', error);
      throw error; // Re-throw to let modal handle the error display
    }
  };

  // Handle action button click
  const handleActionClick = async (action, e) => {
    e.stopPropagation();
    console.log(`Action clicked: ${action} for confirmation ID: ${selectedProcessId}`);
    
    if (activeTab === 'prescriptions') {
      // Actions for Orders Needing Confirmation tab
      if (action === 'edit') {
        // Add Order functionality - trigger the child component's modal
        setTriggerAddOrder(true);
        // Reset trigger after a brief moment
        setTimeout(() => setTriggerAddOrder(false), 100);
      } else if (action === 'changeStatus') {
        // Quick Approval functionality - to be implemented
        console.log('Quick Approval functionality for selected item');
      } else if (action === 'reserve') {
        // Reserve functionality for status 3 items
        console.log('Reserve functionality for selected item with status 3');
        handleReserve();
      }
    } else if (activeTab === 'orderedMaterials') {
      // Actions for Ordered Materials tab
      switch (action) {
        case 'sendOrderToSupplier':
          console.log('Send Order to Supplier functionality for ordered material');
          handleSendOrderToSupplier();
          break;
        case 'shipmentRecord':
          console.log('Shipment Record functionality for ordered material');
          handleShipmentRecord();
          break;
        case 'edit':
          console.log('Edit functionality for ordered material');
          handleEditOrder();
          break;
        case 'cancel':
          console.log('Cancel functionality for ordered material');
          if (!selectedProcessId) {
            toast.error(t.pleaseSelectRow);
            return;
          }
          handleCancelOrder();
          break;
        case 'delete':
          console.log('Delete functionality for ordered material');
          if (!selectedProcessId) {
            toast.error(t.pleaseSelectRow);
            return;
          }
          setDeletingItemId(selectedProcessId);
          setShowDeleteConfirmation(true);
          break;
        default:
          console.log(`Unknown action: ${action}`);
      }
    }
  };





  // Tab change handler
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Reset search and other filters when changing tabs
    setCurrentPage(1);
    setSearchTerm('');
    setSelectedProcessId(null);
  };

  // Get comprehensive selected process data for details display
  const getSelectedProcessData = useCallback(() => {
    if (!selectedProcessId) return null;

    let selectedItem = null;
    
    if (activeTab === 'prescriptions' && ordersNeedingConfirmationTabRef.current && ordersNeedingConfirmationTabRef.current.getCurrentItems) {
      try {
        const currentItems = ordersNeedingConfirmationTabRef.current.getCurrentItems();
        selectedItem = currentItems.find(item => item.ID === selectedProcessId);
      } catch (error) {
        console.error('Error getting selected item from prescriptions tab:', error);
      }
    } else if (activeTab === 'orderedMaterials' && orderedMaterialsTabRef.current && orderedMaterialsTabRef.current.getCurrentItems) {
      try {
        const currentItems = orderedMaterialsTabRef.current.getCurrentItems();
        selectedItem = currentItems.find(item => item.ID === selectedProcessId);
      } catch (error) {
        console.error('Error getting selected item from ordered materials tab:', error);
      }
    }

    return selectedItem ? {
      ...selectedItem,
      processName: selectedItem.OrderNumber || selectedItem.ProductCode || `Order ${selectedProcessId}`,
      displayName: selectedItem.RawMaterialName || selectedItem.ProductCode || `Order ${selectedProcessId}`
    } : { ID: selectedProcessId, processName: `Order ${selectedProcessId}`, displayName: `Order ${selectedProcessId}` };
  }, [selectedProcessId, activeTab]);

  const selectedProcess = getSelectedProcessData();

  // Get status color based on Status field - needed for selected process display
  const getStatusColor = (statusId) => {
    switch (statusId) {
      case 0:
        return styles.status0Color; // Order Not Placed
      case 1:
        return styles.status1Color; // Stock Reserved
      case 2:
        return styles.status2Color; // Order Delivered to Supplier
      case 3:
        return styles.status3Color; // Shipment Recorded
      case 4:
        return styles.status4Color; // Recorded
      case 5:
        return styles.status5Color; // Cancelled
      default:
        return styles.statusDefault;
    }
  };

  // Helper function to get display text for boolean/mapped values - needed for selected process display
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

  return (
    <div className={styles.customerManagement}>
      <div className={styles.pageHeader}>
        <div>
          <h1>{t.pageTitle}</h1>
          <p>{t.pageDescription}</p>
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
              {selectedProcess.displayName ? String(selectedProcess.displayName).charAt(0) : 'O'}
            </div>
            <div className={styles.customerOverview}>
              <div className={styles.customerName}>
                <h3>{selectedProcess.displayName || selectedProcess.processName || '-'}</h3>
                {selectedProcess.Status !== undefined && (
                  <span className={`${styles.statusBadge} ${getStatusColor(selectedProcess.Status)}`}>
                    {t[`status${selectedProcess.Status}`] || `Status ${selectedProcess.Status}`}
                  </span>
                )}
              </div>
              <div className={styles.customerContact}>
                {selectedProcess.OrderNumber && (
                  <div className={styles.contactItem}>
                    <FiTag className={styles.contactIcon} />
                    <span>{t.orderNumber}: {selectedProcess.OrderNumber}</span>
                  </div>
                )}
                {selectedProcess.ProductCode && (
                  <div className={styles.contactItem}>
                    <FiShoppingBag className={styles.contactIcon} />
                    <span>{t.productCode}: {selectedProcess.ProductCode}</span>
                  </div>
                )}
                {selectedProcess.RawMaterialName && (
                  <div className={styles.contactItem}>
                    <FiList className={styles.contactIcon} />
                    <span>{t.rawMaterialName}: {selectedProcess.RawMaterialName}</span>
                  </div>
                )}
                {selectedProcess.RawMaterialGroup && (
                  <div className={styles.contactItem}>
                    <FiUsers className={styles.contactIcon} />
                    <span>{t.rawMaterialGroup}: {selectedProcess.RawMaterialGroup}</span>
                  </div>
                )}
                {selectedProcess.RawMaterialForm && (
                  <div className={styles.contactItem}>
                    <FiTag className={styles.contactIcon} />
                    <span>{t.rawMaterialForm}: {selectedProcess.RawMaterialForm}</span>
                  </div>
                )}
                {selectedProcess.SupplierName && (
                  <div className={styles.contactItem}>
                    <FiTruck className={styles.contactIcon} />
                    <span>{t.supplier}: {selectedProcess.SupplierName}</span>
                  </div>
                )}
                {selectedProcess.ModifiedDate && (
                  <div className={styles.contactItem}>
                    <FiCalendar className={styles.contactIcon} />
                    <span>{t.modifiedDate}: {new Date(selectedProcess.ModifiedDate).toLocaleDateString()}</span>
                  </div>
                )}
                {selectedProcess.DeliveryDate && (
                  <div className={styles.contactItem}>
                    <FiCalendar className={styles.contactIcon} />
                    <span>{t.deliveryDateLabel}: {new Date(selectedProcess.DeliveryDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.customerStats}>
              {selectedProcess.Quantity && (
                <div className={styles.statItem}>
                  <div className={styles.statValue}>{selectedProcess.Quantity}</div>
                  <div className={styles.statLabel}>{t.quantity}</div>
                </div>
              )}
              {selectedProcess.CalculatedQuantity && (
                <div className={styles.statItem}>
                  <div className={styles.statValue}>{selectedProcess.CalculatedQuantity}</div>
                  <div className={styles.statLabel}>{t.calculatedQuantity}</div>
                </div>
              )}
              {selectedProcess.OrderQuantity && (
                <div className={styles.statItem}>
                  <div className={styles.statValue}>{selectedProcess.OrderQuantity}</div>
                  <div className={styles.statLabel}>{t.orderQuantity}</div>
                </div>
              )}
              {selectedProcess.UnitPrice && (
                <div className={styles.statItem}>
                  <div className={styles.statValue}>
                    {selectedProcess.UnitPrice} {selectedProcess.CurrencyType || ''}
                  </div>
                  <div className={styles.statLabel}>{t.unitPrice}</div>
                </div>
              )}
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
        <div className={styles.tabs}>
          <div 
            className={`${styles.tabItem} ${activeTab === 'prescriptions' ? styles.active : ''}`}
            onClick={() => handleTabChange('prescriptions')}
          >
            {t.ordersNeedingConfirmation}
          </div>
          <div 
            className={`${styles.tabItem} ${activeTab === 'orderedMaterials' ? styles.active : ''}`}
            onClick={() => handleTabChange('orderedMaterials')}
          >
            {t.orderedRawMaterials}
          </div>
        </div>

        <div className={`${styles.tabContent} ${activeTab === 'prescriptions' ? styles.active : ''}`}>
          <OrdersNeedingConfirmationTab
            ref={ordersNeedingConfirmationTabRef}
            language={language}
            t={t}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            sortConfig={sortConfig}
            setSortConfig={setSortConfig}
            selectedProcessId={selectedProcessId}
            setSelectedProcessId={setSelectedProcessId}
            measureTypes={measureTypes}
            formNames={formNames}
            triggerAddOrder={triggerAddOrder}
          />
        </div>
        
        {/* Second Tab Content - Ordered Materials */}
        <div className={`${styles.tabContent} ${activeTab === 'orderedMaterials' ? styles.active : ''}`}>
          <OrderedRawMaterialsTab
            ref={orderedMaterialsTabRef}
            language={language}
            t={t}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            sortConfig={sortConfig}
            setSortConfig={setSortConfig}
            selectedProcessId={selectedProcessId}
            setSelectedProcessId={setSelectedProcessId}
            measureTypes={measureTypes}
            formNames={formNames}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>{t.deleteConfirmationTitle}</h3>
            </div>
            <div className={styles.modalBody}>
              <p>{t.deleteConfirmationMessage}</p>
            </div>
            <div className={styles.modalFooter}>
              <button
                className={`${styles.actionButton} ${styles.cancelButton}`}
                onClick={handleCancelDelete}
              >
                {t.cancelDeleteButton}
              </button>
              <button
                className={`${styles.actionButton} ${styles.deleteButton}`}
                onClick={handleConfirmDelete}
              >
                {t.confirmDeleteButton}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Modal */}
      {showEditOrderModal && editingItem && (
        <OrderFormModal
          isOpen={showEditOrderModal}
          onClose={handleEditOrderModalClose}
          t={t}
          selectedProcess={editingItem}
          isEditMode={true}
        />
      )}

      {/* Send Order to Supplier Modal */}
      {showSendOrderModal && sendOrderItem && (
        <SendOrderToSupplier
          isOpen={showSendOrderModal}
          onClose={handleSendOrderModalClose}
          t={t}
          selectedOrder={sendOrderItem}
          onEmailSent={handleEmailSent}
        />
      )}

      {/* Cancel Order Modal */}
      {showCancelOrderModal && cancelOrderItem && (
        <CancelOrderModal
          isOpen={showCancelOrderModal}
          onClose={handleCancelOrderModalClose}
          onConfirm={handleCancelOrderConfirm}
          t={t}
          selectedOrder={cancelOrderItem}
          loading={cancelOrderLoading}
        />
      )}

      {/* Shipment Record Modal */}
      {showShipmentRecordModal && shipmentRecordItem && (
        <ShipmentRecordModal
          isOpen={showShipmentRecordModal}
          onClose={handleShipmentRecordModalClose}
          t={t}
          selectedOrder={shipmentRecordItem}
        />
      )}

      {/* Reserve Modal */}
      {showReserveModal && reserveItem && (
        <RawMaterialReserveModal
          isOpen={showReserveModal}
          onClose={handleReserveModalClose}
          onConfirm={handleReserveConfirm}
          t={t}
          selectedOrder={reserveItem}
        />
      )}
    </div>
  );
};

export default ProcessManagementPage;