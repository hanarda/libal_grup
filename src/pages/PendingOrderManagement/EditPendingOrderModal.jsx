import React, { useState, useEffect, useRef } from 'react';
import styles from './EditPendingOrderModal.module.css';
import { FiX, FiCalendar, FiChevronDown, FiChevronUp, FiMail, FiSend, FiCheck, FiAlertTriangle, FiEdit, FiAlertCircle, FiClock, FiFilter, FiRefreshCw, FiAlertOctagon, FiXCircle, FiUpload, FiPaperclip, FiDownload, FiFile, FiFileText } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';
import ConfirmPendingOrderModal from './ConfirmPendingOrderModal';
import ForceConfirmModal from './ForceConfirmModal';
import { toast } from 'react-toastify';

// Mock translations (add new ones for force confirm)
const translations = {
  en: {
    modalTitle: "Update Order",
    optionInfo: "Option Information",
    orderInfo: "Order Information",
    price: "Price",
    quantity: "Quantity",
    suggestedMinDate: "Suggested Min. Delivery",
    deliveryDate: "Delivery Date",
    customerProductCode: "Customer Product Code",
    currentRevision: "Current Revision",
    revision: "Revision",
    customerMail: "Primary Contact Email",
    primaryContactInfo: "Primary Contact: ",
    closeButton: "Close",
    clearButton: "Clear",
    updateButton: "Update Order",
    confirmOrderButtonDirect: "Confirm Order",
    noData: "N/A",
    emailSubject: "Your Order Update from Libal",
    emailSending: "Sending email...",
    emailSent: "Email sent!",
    emailFailed: "Failed to send email",
    emailGreeting: "Dear",
    emailIntro: "We would like to inform you about the following update to your order:",
    emailOrderInfo: "Order Information",
    emailOrderNo: "Order No",
    emailProductCode: "Product Code",
    emailYourOffer: "Your Offer",
    emailYourOrder: "Your Order",
    emailOurNewOffer: "Our New Offer",
    emailOurAgreement: "Our Agreement",
    emailMinimumPrice: "Minimum Price",
    emailMinimumQuantity: "Minimum Quantity",
    emailDeliveryDate: "Delivery Date",
    emailFooter: "Please contact us if you have any questions regarding this order.",
    emailRegards: "Best regards,",
    emailCompany: "Libal Team",
    forceConfirmTitle: "Confirm Despite Requirements",
    forceConfirmMessage: "The order does not meet the option requirements. Do you still want to confirm the order?",
    confirmAnywayButton: "Confirm Anyway",
    cancelButton: "Cancel",
    sendOfferEmailButton: "Send New Offer To Customer",
    confirmationSubject: "Your Order is Confirmed",
    confirmationGreeting: "Dear",
    confirmationIntro: "We are pleased to inform you that your order has been confirmed with the following details:",
    confirmationOrderInfo: "Confirmed Order Details",
    confirmationOrderNo: "Order No",
    confirmationProductCode: "Product Code",
    confirmationPrice: "Price",
    confirmationQuantity: "Quantity",
    confirmationDeliveryDate: "Delivery Date",
    confirmationRevision: "Revision",
    confirmationFooter: "Thank you for your business. Please contact us if you have any questions.",
    confirmationRegards: "Best regards,",
    confirmationCompany: "Libal Team",
    editOption: "Edit Option Value",
    editOptionValue: "Edit Option Value",
    saveOptionChanges: "Save Changes",
    cancelEdit: "Cancel",
    optionUpdateSuccess: "Option updated successfully!",
    optionUpdateFailed: "Failed to update option",
    requiredPrice: "Required Price",
    currentPrice: "Current Price",
    requiredQuantity: "Required Quantity",
    currentQuantity: "Current Quantity",
    isOfferAccepted: "Is the offer accepted by customer?",
    offerHistory: "Offer History",
    offerDate: "Offer Date",
    noOffersYet: "No offers have been sent to this customer yet.",
    refreshOffers: "Refresh Offers",
    acceptedOffer: "Accepted",
    notAccepted: "Not Accepted",
    offerNumber: "Offer #",
    sendAsNewOffer: "Send as New Offer",
    orderInfoWithNumber: "Order Information #",
    pendingOffer: "Pending Offer",
    refreshOfferHistory: "Refresh Offer History",
    rejectOffer: "Customer Rejected Offer",
    offerAwaitingResponse: "Please accept or reject the offer based on the customer's response.",
    makeDecision: "Please mark the offer as accepted or rejected",
    createNewOffer: "Create New Offer",
    confirmAutoConfirm: "This will automatically confirm the entire order. Proceed?",
    pendingOfferExists: "An offer is awaiting customer response. Please handle it before creating a new offer.",
    acceptOffer: "Customer Accepted Offer",
    offerAccepted: "Customer Accepted Offer",
    orderAutoConfirmed: "Order Automatically Confirmed",
    sureToRejectOffer: "Are you sure you want to reject this offer?",
    uploadCustomerEmail: "Upload Customer Email",
    emailDragHint: "Drag & drop email here or",
    browseFiles: "Browse Files",
    emailInfo: "Drag and drop email or click to upload",
    emailUploaded: "Email Uploaded",
    uploadingEmail: "Uploading email...",
    uploadSuccess: "Email uploaded successfully!",
    uploadFailed: "Failed to upload email",
    invalidFile: "Invalid file format. Please upload an email file (.eml, .msg)",
    maxSizeExceeded: "File size exceeds maximum limit (10MB)",
    emailNotes: "Additional Notes",
    fileNotesPlaceholder: "Add any notes about this customer response..."
  },
  tr: {
    modalTitle: "Sipariş Güncelle",
    optionInfo: "Opsiyon Bilgileri",
    orderInfo: "Sipariş Bilgileri",
    price: "Fiyat",
    quantity: "Adet",
    suggestedMinDate: "Önerilen Asgari Teslim Tarihi",
    deliveryDate: "Teslim Tarihi",
    customerProductCode: "Müşteri Ürün Kodu",
    currentRevision: "Güncel Revizyon",
    revision: "Revizyon",
    customerMail: "Birincil İletişim E-postası",
    primaryContactInfo: "Birincil İletişim: ",
    closeButton: "Kapat",
    clearButton: "Temizle",
    updateButton: "Siparişi Güncelle",
    confirmOrderButtonDirect: "Siparişi Onayla",
    noData: "Yok",
    emailSubject: "Libal Sipariş Güncellemesi",
    emailSending: "E-posta gönderiliyor...",
    emailSent: "E-posta gönderildi!",
    emailFailed: "E-posta gönderilemedi",
    emailGreeting: "Sayın",
    emailIntro: "Siparişinizle ilgili aşağıdaki güncellemeyi size bildirmek isteriz:",
    emailOrderInfo: "Sipariş Bilgileri",
    emailOrderNo: "Sipariş No",
    emailProductCode: "Ürün Kodu",
    emailYourOffer: "Sizin Teklifiniz",
    emailYourOrder: "Siparişiniz",
    emailOurNewOffer: "Yeni Teklifimiz",
    emailOurAgreement: "Anlaşmamız",
    emailMinimumPrice: "Asgari Fiyat",
    emailMinimumQuantity: "Asgari Adet",
    emailDeliveryDate: "Teslim Tarihi",
    emailFooter: "Bu siparişle ilgili herhangi bir sorunuz varsa, lütfen bizimle iletişime geçin.",
    emailRegards: "Saygılarımızla,",
    emailCompany: "Libal Ekibi",
    forceConfirmTitle: "Gereksinimlere Rağmen Onayla",
    forceConfirmMessage: "Sipariş, opsiyon gereksinimlerini karşılamıyor. Yine de siparişi onaylamak istiyor musunuz?",
    confirmAnywayButton: "Yine de Onayla",
    cancelButton: "İptal",
    sendOfferEmailButton: "Müşteriye Yeni Teklif Gönder",
    confirmationSubject: "Siparişiniz Onaylandı",
    confirmationGreeting: "Sayın",
    confirmationIntro: "Siparişinizin aşağıdaki detaylarla onaylandığını bildirmekten memnuniyet duyarız:",
    confirmationOrderInfo: "Onaylanan Sipariş Detayları",
    confirmationOrderNo: "Sipariş No",
    confirmationProductCode: "Ürün Kodu",
    confirmationPrice: "Fiyat",
    confirmationQuantity: "Adet",
    confirmationDeliveryDate: "Teslim Tarihi",
    confirmationRevision: "Revizyon",
    confirmationFooter: "Bizimle çalıştığınız için teşekkür ederiz. Herhangi bir sorunuz olursa lütfen bizimle iletişime geçin.",
    confirmationRegards: "Saygılarımızla,",
    confirmationCompany: "Libal Ekibi",
    editOption: "Opsiyonu Düzenle",
    editOptionValue: "Opsiyon Değerini Düzenle",
    saveOptionChanges: "Değişiklikleri Kaydet",
    cancelEdit: "İptal",
    optionUpdateSuccess: "Opsiyon başarıyla güncellendi!",
    optionUpdateFailed: "Opsiyon güncellenemedi",
    requiredPrice: "Gerekli Fiyat",
    currentPrice: "Mevcut Fiyat",
    requiredQuantity: "Gerekli Miktar",
    currentQuantity: "Mevcut Miktar",
    isOfferAccepted: "Teklif müşteri tarafından kabul edildi mi?",
    offerHistory: "Teklif Geçmişi",
    offerDate: "Teklif Tarihi",
    noOffersYet: "Bu müşteriye henüz teklif gönderilmedi.",
    refreshOffers: "Teklifleri Yenile",
    acceptedOffer: "Kabul Edildi",
    notAccepted: "Kabul Edilmedi",
    offerNumber: "Teklif #",
    sendAsNewOffer: "Yeni Teklif Olarak Gönder",
    orderInfoWithNumber: "Sipariş Bilgileri #",
    pendingOffer: "Yeni Teklif",
    refreshOfferHistory: "Teklif Geçmişini Yenile",
    rejectOffer: "Teklif Müşteri Tarafından Reddedildi",
    offerAwaitingResponse: "Lütfen müşterinin yanıtına göre teklifi kabul veya red olarak işaretleyin",
    makeDecision: "Lütfen teklifi kabul veya red olarak işaretleyin",
    createNewOffer: "Yeni Teklif Oluştur",
    confirmAutoConfirm: "Bu, siparişin tamamını otomatik olarak onaylayacaktır. Devam etmek istiyor musunuz?",
    pendingOfferExists: "Müşteri yanıtı bekleyen bir teklif var. Lütfen yeni bir teklif oluşturmadan önce bunu ele alın.",
    acceptOffer: "Teklif Müşteri Tarafından Kabul Edildi",
    offerAccepted: "Teklif Müşteri Tarafından Kabul Edildi",
    orderAutoConfirmed: "Sipariş Otomatik Olarak Onaylandı",
    sureToRejectOffer: "Bu teklifi reddetmek istediğinizden emin misiniz?",
    uploadCustomerEmail: "Müşteri E-postası Yükle",
    emailDragHint: "E-postayı buraya sürükle bırak veya",
    browseFiles: "Dosya Seç",
    emailInfo: "E-postayı sürükle bırak veya yüklemek için tıkla",
    emailUploaded: "E-posta Yüklendi",
    uploadingEmail: "E-posta yükleniyor...",
    uploadSuccess: "E-posta başarıyla yüklendi!",
    uploadFailed: "E-posta yüklenemedi",
    invalidFile: "Geçersiz dosya formatı. Lütfen bir e-posta dosyası yükleyin (.eml, .msg)",
    maxSizeExceeded: "Dosya boyutu maksimum limiti aşıyor (10MB)",
    emailNotes: "Ek Notlar",
    fileNotesPlaceholder: "Bu müşteri yanıtı hakkında notlar ekleyin..."
  },
};

// Helper function to safely format date to YYYY-MM-DD
const formatToISODateString = (dateInput) => {
  if (!dateInput) return '';

  let date;
  // Check if the input is in DD.MM.YYYY format
  if (typeof dateInput === 'string' && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(dateInput)) {
    const parts = dateInput.split('.');
    const isoString = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    date = new Date(isoString);
  } else {
    date = new Date(dateInput);
  }

  if (isNaN(date.getTime())) {
    console.warn("Invalid date value received or could not parse:", dateInput);
    return '';
  }
  try {
    return date.toISOString().split('T')[0];
  } catch (error) {
    console.error("Error formatting date:", dateInput, error);
    return '';
  }
};

// Format date for display in email
const formatDateForDisplay = (dateInput, language) => {
  if (!dateInput) return '';
  try {
    const date = new Date(dateInput + 'T00:00:00Z');
    return date.toLocaleDateString(language === 'en' ? 'en-CA' : 'tr-TR', { timeZone: 'UTC' });
  } catch (error) {
    console.error("Error formatting date for display:", dateInput, error);
    return dateInput;
  }
};

// --- NEW --- Generate Standard Confirmation Email Content ---
const generateStandardConfirmationEmailContent = (finalData, orderInfo, contact, lang) => {
  const t = translations[lang] || translations.tr;
  const contactName = contact?.fullName || '';
  const confirmedDueDate = formatDateForDisplay(finalData.dueDate, lang);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
      <div style="text-align: center; margin-bottom: 30px;">
        <img src="cid:liballogo" alt="Libal Logo" style="max-width: 200px; height: auto; margin-bottom: 15px;">
        <h2 style="color: #1976d2;">${t.confirmationSubject}</h2>
      </div>
      <p>${t.confirmationGreeting} ${contactName},</p>
      <p>${t.confirmationIntro}</p>
      <div style="background-color: #f8f8f8; border-left: 4px solid #4CAF50; padding: 15px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #4CAF50;">${t.confirmationOrderInfo}</h3>
        <p><strong>${t.confirmationOrderNo}:</strong> ${orderInfo.orderNo}</p>
        <p><strong>${t.confirmationProductCode}:</strong> ${orderInfo.customerProductCode}</p>
        <ul style="list-style-type: none; padding-left: 10px; margin-top: 15px;">
          <li><strong>${t.confirmationPrice}:</strong> ${finalData.orderPrice || t.noData}</li>
          <li><strong>${t.confirmationQuantity}:</strong> ${finalData.orderQuantity || t.noData}</li>
          <li><strong>${t.confirmationDeliveryDate}:</strong> ${confirmedDueDate || t.noData}</li>
          <li><strong>${t.confirmationRevision}:</strong> ${finalData.customerProductRevision || t.noData}</li>
        </ul>
      </div>
      <p>${t.confirmationFooter}</p>
      <p>${t.confirmationRegards}<br>${t.confirmationCompany}</p>
      <div style="margin-top: 30px; border-top: 1px solid #eaeaea; padding-top: 20px; text-align: center;">
        <img src="cid:liballogo" alt="Libal Logo" style="max-width: 120px; height: auto; opacity: 0.7;">
        <p style="font-size: 12px; color: #777; margin-top: 10px;">© ${new Date().getFullYear()} Libal. All rights reserved.</p>
      </div>
    </div>
  `;
};

// --- NEW --- Generate Forced Confirmation Email Content (Can be same as standard for now) ---
const generateForcedConfirmationEmailContent = (finalData, orderInfo, contact, lang) => {
  // For now, using the same content as standard confirmation.
  // Modify this function if a different message is needed for forced confirmations.
  return generateStandardConfirmationEmailContent(finalData, orderInfo, contact, lang);
};
// --- END NEW ---

const EditPendingOrderModal = ({ isOpen, onClose, orderData, onDataRefresh }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.tr;

  const [formData, setFormData] = useState({});
  const [isOptionInfoOpen, setIsOptionInfoOpen] = useState(true);
  const [isOrderInfoOpen, setIsOrderInfoOpen] = useState(true);
  const [primaryContact, setPrimaryContact] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showForceConfirmModal, setShowForceConfirmModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isOfferAccepted, setIsOfferAccepted] = useState(false);
  const [offerHistory, setOfferHistory] = useState([]);
  const [isLoadingOffers, setIsLoadingOffers] = useState(false);

  // --- NEW --- State for option editing (copied from InformModal)
  const [isEditingOption, setIsEditingOption] = useState(false);
  const [editedOptionValues, setEditedOptionValues] = useState({
    unitPrice: '',
    minOrderQuantity: ''
  });
  const [optionUpdateStatus, setOptionUpdateStatus] = useState(null); // null, 'updating', 'success', 'error'
  // --- END NEW ---

  const [isPendingResponse, setIsPendingResponse] = useState(false);
  const [hasUnsavedOffer, setHasUnsavedOffer] = useState(false);

  // Add a new ref to scroll to the bottom of the table
  const tableEndRef = useRef(null);

  // Add new state for email upload functionality
  const [dragActive, setDragActive] = useState(false);
  const [emailFile, setEmailFile] = useState(null);
  const [emailContent, setEmailContent] = useState({
    subject: '',
    sender: '',
    recipients: '',
    date: '',
  });
  const [emailNotes, setEmailNotes] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null); // null, 'uploading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  // Add state for uploaded emails
  const [uploadedEmails, setUploadedEmails] = useState([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);

  // Check for unsaved offer details - moved from elsewhere to be with other hooks
  useEffect(() => {
    const hasOfferDetails = !!(
      formData.newOfferPrice || 
      formData.newOfferQuantity || 
      formData.newOfferSuggestedMinDate || 
      formData.newOfferCurrentRevision
    );
    setHasUnsavedOffer(hasOfferDetails);
  }, [formData]);

  useEffect(() => {
    // Default values for when no orderData is present
    let newFormData = {
      orderPrice: '',
      orderQuantity: '',
      dueDate: '',
      customerProductRevision: '',
      customerMail: '',
      newOfferPrice: '',
      newOfferQuantity: '',
      newOfferSuggestedMinDate: '',
      newOfferCurrentRevision: '',
    };
    
    let newEditedOptionValues = { unitPrice: '', minOrderQuantity: '' };
    
    // If orderData exists, override with actual values
    if (orderData) {
      console.log("Order Data Received:", orderData);
      newFormData = {
        orderPrice: orderData.orderPrice || '',
        orderQuantity: orderData.orderQuantity || '',
        dueDate: formatToISODateString(orderData.dueDate),
        customerProductRevision: orderData.customerProductRevision || '',
        customerMail: '',
        newOfferPrice: '',
        newOfferQuantity: '',
        newOfferSuggestedMinDate: '',
        newOfferCurrentRevision: '',
      };
      
      newEditedOptionValues = {
        unitPrice: orderData.requiredPrice || '',
        minOrderQuantity: orderData.requiredQuantity || ''
      };
      
      // Fetch primary contact email if customerID exists
      if (orderData.customerID) {
        fetchPrimaryContactEmail(orderData.customerID);
      } else {
        setPrimaryContact(null);
      }
      
      // Fetch offer history for this order
      if (orderData.ID) {
        fetchOfferHistory(orderData.ID);
      }
    } else {
      // Clear everything if no orderData
      setPrimaryContact(null);
      setOfferHistory([]);
    }
    
    // Set state regardless of condition to ensure consistent hook calling
    setFormData(newFormData);
    setEditedOptionValues(newEditedOptionValues);
    setEmailStatus(null);
    setShowConfirmModal(false);
    setShowForceConfirmModal(false);
    setIsOfferAccepted(false);
    setIsPendingResponse(false);
    setHasUnsavedOffer(false);
    setIsEditingOption(false);
    setOptionUpdateStatus(null);
    
  }, [orderData]);

  // Add new useEffect to fetch uploaded emails when the modal opens
  useEffect(() => {
    if (isOpen && orderData && orderData.ID) {
      fetchUploadedEmails(orderData.ID);
    }
  }, [isOpen, orderData]);

  const fetchPrimaryContactEmail = async (customerId) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`/api/pending-orders/customer/${customerId}/primary-email`);
      setPrimaryContact(response.data);
      if (response.data && response.data.email) {
        setFormData(prev => ({ ...prev, customerMail: response.data.email }));
      }
    } catch (error) {
      console.error("Error fetching primary contact:", error);
      setPrimaryContact(null);
      setFormData(prev => ({ ...prev, customerMail: '' })); // Clear email if fetch fails
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch offer history for this order
  const fetchOfferHistory = async (orderId) => {
    if (!orderId) return;
    
    setIsLoadingOffers(true);
    try {
      const response = await axios.get(`/api/pending-orders/${orderId}/offers`);
      console.log("Offer history fetched:", response.data);
      setOfferHistory(response.data.offers || []);
    } catch (error) {
      console.error("Error fetching offer history:", error);
      toast.error("Failed to load offer history");
    } finally {
      setIsLoadingOffers(false);
    }
  };

  // Scroll to the bottom of the table when new offers are added
  useEffect(() => {
    if (tableEndRef.current) {
      tableEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [offerHistory]);

  // Check for pending offers in the history
  useEffect(() => {
    if (offerHistory && offerHistory.length > 0) {
      // Check if there are any unresolved offers (not marked as accepted or rejected)
      const hasPendingOffer = offerHistory.some(offer => 
        !offer.isAccepted && // Not accepted
        offer.notes && offer.notes.toLowerCase().includes('pending')
      );
      
      if (hasPendingOffer) {
        setIsPendingResponse(true);
      } else if (isPendingResponse) {
        // Only reset if we previously thought there was a pending response
        setIsPendingResponse(false);
      }
    }
  }, [offerHistory, isPendingResponse]);

  // Function to fetch uploaded emails
  const fetchUploadedEmails = async (orderId) => {
    if (!orderId) return;
    
    setIsLoadingEmails(true);
    try {
      const response = await axios.get(`/api/pending-orders/${orderId}/emails`);
      console.log("Emails fetched:", response.data);
      setUploadedEmails(response.data.emails || []);
    } catch (error) {
      console.error("Error fetching emails:", error);
      toast.error("Failed to load emails");
    } finally {
      setIsLoadingEmails(false);
    }
  };

  if (!isOpen || !orderData) return null;

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      if (name === 'isOfferAccepted') {
        setIsOfferAccepted(checked);
        
        // If this is for a pending offer and it's being accepted, trigger auto-confirmation
        if (isPendingResponse && checked) {
          // Find the latest offer ID from history
          const pendingOfferId = offerHistory.length > 0 ? 
            offerHistory[0].ID : // Assuming offerHistory is sorted with newest first
            null;
            
          if (pendingOfferId) {
            // Confirm with user before proceeding with auto-confirmation
            if (window.confirm(t.confirmAutoConfirm || "This will automatically confirm the entire order. Proceed?")) {
              handleAutoConfirmOrder(pendingOfferId);
            } else {
              // If user cancels, just mark as accepted but don't confirm order
              setIsOfferAccepted(true);
            }
          }
        }
      } else {
        setFormData(prev => ({ ...prev, [name]: checked }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleClear = () => {
    setFormData({
      orderPrice: orderData.orderPrice || '',
      orderQuantity: orderData.orderQuantity || '',
      dueDate: formatToISODateString(orderData.dueDate),
      customerProductRevision: orderData.customerProductRevision || '',
      customerMail: primaryContact?.email || '',
    });
    setEmailStatus(null);
    setShowConfirmModal(false);
    setShowForceConfirmModal(false);
  };

  const generateEmailContent = () => {
    const customerName = orderData.customerTitle || '';
    const contactName = primaryContact?.fullName || '';
    const originalDueDate = formatDateForDisplay(orderData.dueDate, language);
    const updatedDueDate = formatDateForDisplay(formData.newOfferSuggestedMinDate || formData.dueDate, language);
    
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
        <div style="text-align: center; margin-bottom: 30px;">
          <img src="cid:liballogo" alt="Libal Logo" style="max-width: 200px; height: auto; margin-bottom: 15px;">
          <h2 style="color: #1976d2;">${t.emailSubject}</h2>
        </div>
        <p>${t.emailGreeting} ${contactName},</p>
        <p>${t.emailIntro}</p>
        <div style="background-color: #f8f8f8; border-left: 4px solid #1976d2; padding: 15px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #1976d2;">${t.emailOrderInfo}</h3>
          <p><strong>${t.emailOrderNo}:</strong> ${orderData.orderNo}</p>
          <p><strong>${t.emailProductCode}:</strong> ${orderData.customerProductCode}</p>
          <div style="margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc;">
            <h4 style="margin-bottom: 5px;">${t.emailYourOrder}</h4>
            <ul style="list-style-type: none; padding-left: 10px;">
              <li><strong>${t.price}:</strong> ${orderData.orderPrice || t.noData}</li>
              <li><strong>${t.quantity}:</strong> ${orderData.orderQuantity || t.noData}</li>
              <li><strong>${t.emailDeliveryDate}:</strong> ${originalDueDate || t.noData}</li>
              <li><strong>${t.revision}:</strong> ${orderData.customerProductRevision || t.noData}</li>
            </ul>
          </div>
          ${orderData.requiredPrice || orderData.requiredQuantity ? `
            <div style="margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc;">
              <h4 style="margin-bottom: 5px;">${t.emailOurAgreement}</h4>
              <ul style="list-style-type: none; padding-left: 10px;">
                ${orderData.requiredPrice ? `<li><strong>${t.emailMinimumPrice}:</strong> ${orderData.requiredPrice}</li>` : ''}
                ${orderData.requiredQuantity ? `<li><strong>${t.emailMinimumQuantity}:</strong> ${orderData.requiredQuantity}</li>` : ''}
              </ul>
            </div>
          ` : ''}
          <div style="margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc;">
            <h4 style="margin-bottom: 5px;">${t.emailOurNewOffer}</h4>
            <ul style="list-style-type: none; padding-left: 10px;">
              <li><strong>${t.price}:</strong> ${formData.newOfferPrice || t.noData}</li>
              <li><strong>${t.quantity}:</strong> ${formData.newOfferQuantity || t.noData}</li>
              <li><strong>${t.emailDeliveryDate}:</strong> ${updatedDueDate || t.noData}</li>
              <li><strong>${t.revision}:</strong> ${formData.newOfferCurrentRevision || t.noData}</li>
            </ul>
          </div>
        </div>
        <p>${t.emailFooter}</p>
        <p>${t.emailRegards}<br>${t.emailCompany}</p>
        <div style="margin-top: 30px; border-top: 1px solid #eaeaea; padding-top: 20px; text-align: center;">
          <img src="cid:liballogo" alt="Libal Logo" style="max-width: 120px; height: auto; opacity: 0.7;">
          <p style="font-size: 12px; color: #777; margin-top: 10px;">© ${new Date().getFullYear()} Libal. All rights reserved.</p>
        </div>
      </div>
    `;
  };

  const executeActualUpdate = async () => {
    try {
      console.log("Executing actual update. Data:", formData);
      setEmailStatus(null); // Reset status before update attempt

      const updatePayload = {
        orderPrice: formData.orderPrice,
        orderQuantity: formData.orderQuantity,
        dueDate: formData.dueDate,
        customerProductRevision: formData.customerProductRevision,
      };
      
      // Try with /api prefix first
      let updateResponse;
      try {
        updateResponse = await axios.put(`/api/pending-orders/${orderData.ID}`, updatePayload);
      } catch (prefixError) {
        console.log("Error with /api prefix, trying without prefix:", prefixError);
        // If fails, try without the /api prefix
        updateResponse = await axios.put(`/pending-orders/${orderData.ID}`, updatePayload);
      }
      
      console.log("Update response:", updateResponse.data);

      // Indicate success after update only
      console.log("Order updated successfully.");
      
      // Check if the update also updated the Orders table
      if (updateResponse.data.ordersUpdated !== undefined) {
        console.log(`Also updated ${updateResponse.data.ordersUpdated} records in Orders table`);
      }
      
      onClose(true); // Indicate success to parent and close

    } catch (error) {
      console.error("Error updating order:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      } else if (error.request) {
        console.error("Error request data:", error.request);
      } else {
        console.error("Error message:", error.message);
      }
      // Maybe set a different error state specific to update failure?
      setEmailStatus('failed'); // Reusing email status for now, might need refinement
    }
  };

  // New function to handle sending email only
  const handleSendEmailOnly = async () => {
    if (!primaryContact || !primaryContact.email) {
      console.log("No primary contact email available to send.");
      setEmailStatus('failed');
      toast.error(t.emailFailed);
      return;
    }

    try {
      setEmailStatus('sending');
      
      // Use the New Offer row values for the update
      const updatePayload = {
        orderPrice: formData.newOfferPrice || formData.orderPrice,
        orderQuantity: formData.newOfferQuantity || formData.orderQuantity,
        dueDate: formData.newOfferSuggestedMinDate || formData.dueDate,
        customerProductRevision: formData.newOfferCurrentRevision || formData.customerProductRevision,
      };
      
      // Update the order first - try with /api prefix first
      try {
        await axios.put(`/api/pending-orders/${orderData.ID}`, updatePayload);
      } catch (prefixError) {
        console.log("Error with /api prefix, trying without prefix:", prefixError);
        // If fails, try without the /api prefix
        await axios.put(`/pending-orders/${orderData.ID}`, updatePayload);
      }
      console.log("Order updated successfully before sending email");

      // Then send the email - try with /api prefix first
      const emailContent = generateEmailContent();
      console.log("Sending offer email. Subject:", t.emailSubject);
      try {
        await axios.post(`/api/pending-orders/${orderData.ID}/send-email`, {
          emailContent: emailContent,
          subject: t.emailSubject
        });
      } catch (prefixError) {
        console.log("Error with /api prefix for email, trying without prefix:", prefixError);
        // If fails, try without the /api prefix
        await axios.post(`/pending-orders/${orderData.ID}/send-email`, {
          emailContent: emailContent,
          subject: t.emailSubject
        });
      }
      setEmailStatus('sent');
      toast.success(t.emailSent);
      console.log("Offer email sent successfully");

      // Refresh the main table data
      if (onDataRefresh) {
        onDataRefresh(orderData.ID);
      }

      // Reset status after a delay
      setTimeout(() => {
        setEmailStatus(null);
      }, 3000);

    } catch (error) {
      console.error("Error in update and email process:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      } else if (error.request) {
        console.error("Error request data:", error.request);
      } else {
        console.error("Error message:", error.message);
      }
      setEmailStatus('failed');
      toast.error(t.emailFailed);
    }
  };

  const safeGet = (obj, path, defaultValue = t.noData) => {
    const value = path.split('.').reduce((acc, part) => acc && acc[part], obj);
    return value !== null && value !== undefined && value !== '' ? value : defaultValue;
  };

  const requiredPriceNum = parseFloat(safeGet(orderData, 'requiredPrice', ''));
  const requiredQuantityNum = parseFloat(safeGet(orderData, 'requiredQuantity', ''));
  const hasPriceRequirement = !isNaN(requiredPriceNum);
  const hasQuantityRequirement = !isNaN(requiredQuantityNum);

  const handleActionClick = (actionType) => {
    const currentPriceNumValue = parseFloat(formData.orderPrice);
    const currentQuantityNumValue = parseFloat(formData.orderQuantity);

    const isPriceCurrentlyMet = hasPriceRequirement && !isNaN(currentPriceNumValue) && currentPriceNumValue >= requiredPriceNum;
    const isQuantityCurrentlyMet = hasQuantityRequirement && !isNaN(currentQuantityNumValue) && currentQuantityNumValue >= requiredQuantityNum;

    const allCurrentRequirementsMet =
      (hasPriceRequirement ? isPriceCurrentlyMet : true) &&
      (hasQuantityRequirement ? isQuantityCurrentlyMet : true);

    setEmailStatus(null); // Clear status before any action

    if (actionType === 'update') {
      console.log("Update button clicked, proceeding with direct update.");
      executeActualUpdate();
    } else if (actionType === 'confirm') {
      console.log("Confirm button clicked, checking requirements.");
      if (allCurrentRequirementsMet) {
        console.log("Requirements met, showing standard confirm modal.");
        setShowConfirmModal(true);
      } else {
        console.log("Requirements NOT met, showing force confirm modal.");
        setShowForceConfirmModal(true);
      }
    }
  };
  
  const handleConfirmModalClose = (confirmed = false) => {
      setShowConfirmModal(false);
      if (confirmed) {
          onClose(true);
      }
  };

  const handleForceConfirmModalClose = (confirmed = false) => {
      setShowForceConfirmModal(false);
      if (confirmed) {
          onClose(true);
      }
  };

  const onCloseWrapper = () => {
      setShowConfirmModal(false);
      setShowForceConfirmModal(false);
      setEmailStatus(null);
      onClose();
  };

  const currentPriceNum = parseFloat(formData.orderPrice);
  const currentQuantityNum = parseFloat(formData.orderQuantity);
  const isCurrentPriceMet = hasPriceRequirement && !isNaN(currentPriceNum) && currentPriceNum >= requiredPriceNum;
  const isCurrentQuantityMet = hasQuantityRequirement && !isNaN(currentQuantityNum) && currentQuantityNum >= requiredQuantityNum;

  const priceInputClass = hasPriceRequirement 
    ? (isCurrentPriceMet ? styles.satisfiedInput : styles.unsatisfiedInput) 
    : '';
  const quantityInputClass = hasQuantityRequirement 
    ? (isCurrentQuantityMet ? styles.satisfiedInput : styles.unsatisfiedInput) 
    : '';

  const displaySuggestedDate = t.noData;
  const displayCurrentRevision = t.noData;

  // --- NEW --- Functions for Option Editing (adapted from InformModal) ---
  const toggleOptionEdit = () => {
    setIsEditingOption(!isEditingOption);
    if (!isEditingOption) {
      // Reset edited values to current values when starting edit
      setEditedOptionValues({
        unitPrice: orderData?.requiredPrice || '',
        minOrderQuantity: orderData?.requiredQuantity || ''
      });
    }
    // Reset any previous update status
    setOptionUpdateStatus(null);
  };

  const handleOptionInputChange = (e) => {
    const { name, value } = e.target;
    setEditedOptionValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const updateOption = async () => {
    // Check if we have the necessary IDs
    if (!orderData || !orderData.optionId || !orderData.customerID || !orderData.productID) {
      console.error('Missing required data for option update:', {
        optionId: orderData?.optionId,
        customerID: orderData?.customerID,
        productID: orderData?.productID
      });
      setOptionUpdateStatus('error'); // Show error if data is missing
      return;
    }

    try {
      setOptionUpdateStatus('updating');

      // Prepare data for update
      const updateData = {
        unitPrice: parseFloat(editedOptionValues.unitPrice),
        minOrderQuantity: parseInt(editedOptionValues.minOrderQuantity, 10),
        // Add other fields as needed from InformModal if necessary
        customerID: orderData.customerID,
        productID: orderData.productID, // Use productID from orderData
        updateBy: 1, // Replace with actual user ID from auth context later
        updateDate: new Date()
      };

      // Update the option using the correct optionId
      await axios.put(`/api/pending-orders/options/${orderData.optionId}`, updateData);

      setOptionUpdateStatus('success');

      // --- UPDATED --- Notify parent to refresh data (no longer passing data)
      if (onDataRefresh) {
        onDataRefresh(orderData.ID); // Pass only the ID, parent will refetch
      }
      // --- END UPDATED ---

      // Automatically exit edit mode after successful update
      setTimeout(() => {
        setIsEditingOption(false);
        setOptionUpdateStatus(null);
        // Manually update orderData in the parent state if no refresh function provided
        // This requires the parent component to handle state update based on this modal's changes.
        // Alternatively, re-fetch the orderData inside the modal (less ideal).
        // For now, we just exit edit mode. A full refresh is better.
      }, 1500);

    } catch (error) {
      console.error('Error updating option:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
      } else if (error.request) {
        console.error('Error request:', error.request);
      } else {
        console.error('Error message:', error.message);
      }
      setOptionUpdateStatus('error');
    }
  };
  // --- END NEW ---

  // Function to handle marking an offer as sent and awaiting response
  const markOfferAsPending = async () => {
    setIsPendingResponse(true);
    toast.info(t.offerAwaitingResponse);
    
    // If we find the latest offer in the history that isn't explicitly marked,
    // update it to include a pending status in the notes
    if (offerHistory.length > 0) {
      const latestOffer = offerHistory[0]; // Assuming sorted with newest first
      
      try {
        // Update the offer notes to indicate it's pending customer response
        await axios.put(`/api/pending-orders/${orderData.ID}/offers/${latestOffer.ID}`, {
          notes: "Pending customer response"
        });
        
        // Refresh offer history to reflect the change
        fetchOfferHistory(orderData.ID);
      } catch (error) {
        console.error("Error updating offer to pending status:", error);
      }
    }
  };

  // Function to reject the current pending offer
  const rejectPendingOffer = () => {
    if (isPendingResponse) {
      if (window.confirm(t.sureToRejectOffer)) {
        // Save the rejected offer to database (isAccepted = false)
        handleSendRejectedOffer();
      }
    }
  };

  // New function to handle saving a rejected offer
  const handleSendRejectedOffer = async () => {
    try {
      // Instead of creating a new rejected offer, update the existing pending one
      // Find the pending offer in history
      const pendingOffer = offerHistory.find(offer => 
        !offer.isAccepted && 
        offer.notes && offer.notes.toLowerCase().includes('pending')
      );
      
      if (pendingOffer) {
        // Update the existing offer as rejected
        await axios.put(`/api/pending-orders/${orderData.ID}/offers/${pendingOffer.ID}`, {
          isAccepted: false,
          notes: "Offer rejected by customer"
        });
        
        toast.success("Offer marked as rejected");
      } else {
        // If no pending offer found, create a new rejected one (fallback)
        const offerData = {
          offerPrice: formData.newOfferPrice || null,
          offerQuantity: formData.newOfferQuantity || null,
          offerDueDate: formData.newOfferSuggestedMinDate || null,
          offerRevision: formData.newOfferCurrentRevision || null,
          isAccepted: false,
          sentBy: 1, // Replace with actual user ID from auth context later
          notes: "Offer rejected by customer"
        };
        
        // Save the rejected offer to the database
        await axios.post(`/api/pending-orders/${orderData.ID}/offers`, offerData);
        toast.success("Offer marked as rejected");
      }
      
      // Reset the form for a new offer
      setFormData(prev => ({
        ...prev,
        newOfferPrice: '',
        newOfferQuantity: '',
        newOfferSuggestedMinDate: '',
        newOfferCurrentRevision: ''
      }));
      
      setIsPendingResponse(false);
      setIsOfferAccepted(false);
      
      // Refresh offer history
      fetchOfferHistory(orderData.ID);
      
    } catch (error) {
      console.error("Error handling rejected offer:", error);
      toast.error("Failed to process rejected offer");
    }
  };

  // Add a validateOfferForm function
  const validateOfferForm = () => {
    // Check that at least one field has been modified
    if (!formData.newOfferPrice && !formData.newOfferQuantity && 
        !formData.newOfferSuggestedMinDate && !formData.newOfferCurrentRevision) {
      toast.warning("Please fill in at least one field for the new offer");
      return false;
    }
    return true;
  };

  // Update the handleSendNewOffer function to validate form
  const handleSendNewOffer = async () => {
    // Validate that there is no pending offer awaiting decision
    if (isPendingResponse) {
      toast.warning(t.pendingOfferExists);
      return;
    }

    if (!primaryContact || !primaryContact.email) {
      console.log("No primary contact email available to send.");
      setEmailStatus('failed');
      toast.error(t.emailFailed);
      return;
    }

    // Validate form inputs before sending
    if (!validateOfferForm()) {
      return;
    }

    try {
      setEmailStatus('sending');
      
      // Create the new offer in the database
      const offerData = {
        offerPrice: formData.newOfferPrice || null,
        offerQuantity: formData.newOfferQuantity || null,
        offerDueDate: formData.newOfferSuggestedMinDate || null,
        offerRevision: formData.newOfferCurrentRevision || null,
        isAccepted: isOfferAccepted,
        sentBy: 1, // Replace with actual user ID from auth context later
        notes: isOfferAccepted ? "Offer accepted by customer" : "Pending customer response" // Explicitly mark as pending
      };
      
      // Save the offer to the database
      await axios.post(`/api/pending-orders/${orderData.ID}/offers`, offerData);
      
      // Generate and send the email
      const emailContent = generateEmailContent();
      console.log("Sending offer email. Subject:", t.emailSubject);
      await axios.post(`/api/pending-orders/${orderData.ID}/send-email`, {
        emailContent: emailContent,
        subject: t.emailSubject
      });
      
      setEmailStatus('sent');
      toast.success(t.emailSent);
      console.log("Offer email sent successfully");

      // Mark offer as pending customer response if not already accepted
      if (!isOfferAccepted) {
        // We don't need to call markOfferAsPending() separately now since we included the status in notes
        setIsPendingResponse(true);
      } else {
        // If accepted, clear the form for potential next offer
        setFormData(prev => ({
          ...prev,
          newOfferPrice: '',
          newOfferQuantity: '',
          newOfferSuggestedMinDate: '',
          newOfferCurrentRevision: ''
        }));
      }

      // Refresh the offer history
      fetchOfferHistory(orderData.ID);

      // Reset status after a delay
      setTimeout(() => {
        setEmailStatus(null);
      }, 3000);

    } catch (error) {
      console.error("Error in offer creation and email process:", error);
      if (error.response) {
        console.error("Error response data:", error.response.data);
        console.error("Error response status:", error.response.status);
      } else if (error.request) {
        console.error("Error request data:", error.request);
      } else {
        console.error("Error message:", error.message);
      }
      setEmailStatus('failed');
      toast.error(t.emailFailed);
    }
  };

  // Handler to start a new offer entry
  const handleCreateNewOffer = () => {
    setFormData(prev => ({
      ...prev,
      newOfferPrice: '',
      newOfferQuantity: '',
      newOfferSuggestedMinDate: '',
      newOfferCurrentRevision: ''
    }));
    setIsPendingResponse(false);
    setIsOfferAccepted(false);
  };

  // Handle automatically confirming order when offer is accepted
  const handleAutoConfirmOrder = async (offerId) => {
    try {
      setIsLoading(true);
      
      // Get the offer details first
      let offerDetails = null;
      if (offerId && offerHistory.length > 0) {
        offerDetails = offerHistory.find(offer => offer.ID === offerId);
      }
      
      // First, update the offer as accepted
      await axios.put(`/api/pending-orders/${orderData.ID}/offers/${offerId}`, {
        isAccepted: true,
        notes: "Offer accepted by customer and order confirmed"
      });
      
      // Then confirm the entire pending order with the offer values
      await axios.post(`/api/pending-orders/${orderData.ID}/confirm`, {
        offerPrice: offerDetails?.offerPrice,
        offerQuantity: offerDetails?.offerQuantity,
        offerDueDate: offerDetails?.offerDueDate,
        offerRevision: offerDetails?.offerRevision
      });
      
      toast.success(t.orderAutoConfirmed);
      
      // Update local state to reflect acceptance
      setIsOfferAccepted(true);
      setIsPendingResponse(false);
      
      // Refresh offer history
      await fetchOfferHistory(orderData.ID);
      
      // Refresh parent data if callback exists
      if (onDataRefresh) {
        onDataRefresh(orderData.ID);
      }
      
      // Update the local form data to reflect the changes
      if (offerDetails) {
        setFormData(prev => ({
          ...prev,
          orderPrice: offerDetails.offerPrice || prev.orderPrice,
          orderQuantity: offerDetails.offerQuantity || prev.orderQuantity,
          dueDate: formatToISODateString(offerDetails.offerDueDate) || prev.dueDate,
          customerProductRevision: offerDetails.offerRevision || prev.customerProductRevision
        }));
      }
      
      // Close modal after successful confirmation with a delay
      setTimeout(() => {
        onClose(true);
      }, 2000);
      
    } catch (error) {
      console.error("Error auto-confirming order:", error);
      toast.error("Failed to confirm order automatically");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Validate email file
  const validateFile = (file) => {
    // Check file type - accept common email formats
    const validTypes = ['message/rfc822', 'application/vnd.ms-outlook', 'text/plain'];
    const validExtensions = ['.eml', '.msg', '.txt'];
    
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isValidType = validTypes.includes(file.type) || validExtensions.includes(fileExtension);
    
    if (!isValidType) {
      setErrorMessage(t.invalidFile);
      return false;
    }
    
    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB in bytes
    if (file.size > maxSize) {
      setErrorMessage(t.maxSizeExceeded);
      return false;
    }
    
    return true;
  };

  // Process the dropped/uploaded file
  const processFile = (file) => {
    if (!validateFile(file)) {
      setUploadStatus('error');
      return;
    }
    
    setEmailFile(file);
    setErrorMessage('');
    
    // Create a preview of the email content
    // In a real app, you'd parse the email file here
    const fileNameParts = file.name.split('-');
    const mockSubject = fileNameParts.length > 1 ? fileNameParts.slice(1).join(' ').replace(/\.\w+$/, '') : file.name;
    
    setEmailContent({
      subject: mockSubject || 'Subject unavailable',
      sender: 'customer@example.com',
      recipients: 'sales@libal.com',
      date: new Date().toLocaleString(),
    });
    
    setUploadStatus('success');
  };

  // Handle drop event
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Handle file input change
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Handle email notes change
  const handleEmailNotesChange = (e) => {
    setEmailNotes(e.target.value);
  };

  // Update handleSaveEmail function to add the newly uploaded email to the list
  const handleSaveEmail = async () => {
    try {
      setUploadStatus('uploading');
      
      // Create form data to send to server
      const formData = new FormData();
      formData.append('emailFile', emailFile);
      formData.append('orderID', orderData.ID);
      formData.append('subject', emailContent.subject);
      formData.append('sender', emailContent.sender);
      formData.append('recipients', emailContent.recipients);
      formData.append('emailDate', emailContent.date);
      formData.append('notes', emailNotes);
      
      // Send to server
      const response = await axios.post(`/api/pending-orders/${orderData.ID}/email`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log('Email saved successfully:', response.data);
      setUploadStatus('success');
      toast.success(t.uploadSuccess);
      
      // Add the newly uploaded email to the list
      const newEmail = {
        ID: response.data.emailID,
        fileName: response.data.fileName,
        originalFileName: response.data.originalFileName,
        emailSubject: emailContent.subject,
        emailSender: emailContent.sender,
        emailRecipients: emailContent.recipients,
        emailDate: emailContent.date,
        notes: emailNotes,
        uploadDate: new Date().toISOString()
      };
      
      setUploadedEmails(prev => [newEmail, ...prev]);
      
      // Reset form after success
      setTimeout(() => {
        setEmailFile(null);
        setEmailContent({
          subject: '',
          sender: '',
          recipients: '',
          date: '',
        });
        setEmailNotes('');
        setUploadStatus(null);
      }, 1500);
      
    } catch (error) {
      console.error('Error saving email:', error);
      setUploadStatus('error');
      setErrorMessage(error.response?.data?.error || t.uploadFailed);
      toast.error(t.uploadFailed);
    }
  };

  // Open file browser when clicking the upload area
  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  // Function to download an email
  const handleDownloadEmail = async (emailId) => {
    try {
      window.open(`/api/pending-orders/${orderData.ID}/emails/${emailId}/download`, '_blank');
    } catch (error) {
      console.error('Error downloading email:', error);
      toast.error("Failed to download email");
    }
  };

  return (
    <>
      <div className={styles.modalOverlay} onClick={onCloseWrapper}>
        <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <h2>{t.modalTitle}{orderData?.orderNo ? ` - ${orderData.orderNo}` : ""}</h2>
            <div className={styles.headerActions}>
              <button 
                className={styles.refreshButton} 
                onClick={() => fetchOfferHistory(orderData?.ID)} 
                title={t.refreshOfferHistory}
                disabled={isLoadingOffers}
              >
                <FiRefreshCw className={isLoadingOffers ? styles.spinning : ''} />
              </button>
              <button onClick={onCloseWrapper} className={styles.closeIcon}>
                <FiX />
              </button>
            </div>
          </div>

          <div className={styles.modalBody}>
            <div className={styles.tableWrapper}>
              <table className={styles.infoTable}>
                <thead>
                  <tr>
                    <th></th>
                    <th>{t.price}</th>
                    <th>{t.quantity}</th>
                    <th>{t.suggestedMinDate}</th>
                    <th>{t.customerProductCode}</th>
                    <th>{t.currentRevision}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={styles.sectionLabel}>{t.optionInfo}</td>
                    <td>
                      {isEditingOption ? (
                        <input
                          type="number"
                          name="unitPrice"
                          value={editedOptionValues.unitPrice}
                          onChange={handleOptionInputChange}
                          className={styles.editInput}
                          step="0.01"
                          min="0"
                        />
                      ) : (
                        <input
                          type="text"
                          value={safeGet(orderData, 'requiredPrice')}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      )}
                    </td>
                    <td>
                      {isEditingOption ? (
                        <input
                          type="number"
                          name="minOrderQuantity"
                          value={editedOptionValues.minOrderQuantity}
                          onChange={handleOptionInputChange}
                          className={styles.editInput}
                          min="1"
                          step="1"
                        />
                      ) : (
                        <input
                          type="text"
                          value={safeGet(orderData, 'requiredQuantity')}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      )}
                    </td>
                    <td>
                      <input type="text" value={displaySuggestedDate} readOnly className={styles.readOnlyInput} />
                    </td>
                    <td>
                      <input type="text" value={safeGet(orderData, 'customerProductCode')} readOnly className={styles.readOnlyInput} />
                    </td>
                    <td>
                      <input type="text" value={displayCurrentRevision} readOnly className={styles.readOnlyInput} />
                    </td>
                  </tr>
                  
                  {/* Original Order Information Row */}
                  <tr>
                    <td className={styles.sectionLabel}>{t.orderInfoWithNumber}1</td>
                    <td>
                      <input
                        type="number"
                        id="orderPrice"
                        name="orderPrice"
                        value={formData.orderPrice}
                        onChange={handleInputChange}
                        className={priceInputClass}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        id="orderQuantity"
                        name="orderQuantity"
                        value={formData.orderQuantity}
                        onChange={handleInputChange}
                        className={quantityInputClass}
                        readOnly
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={formData.dueDate}
                        readOnly
                        className={styles.readOnlyInput}
                      />
                    </td>
                    <td>
                      <input type="text" value={safeGet(orderData, 'customerProductCode')} readOnly className={styles.readOnlyInput} />
                    </td>
                    <td>
                      <input
                        type="text"
                        id="customerProductRevision"
                        name="customerProductRevision"
                        value={formData.customerProductRevision}
                        onChange={handleInputChange}
                        placeholder={!orderData.customerProductRevision ? t.noData : ''}
                        readOnly
                      />
                    </td>
                  </tr>
                  
                  {/* Render Previous Offers */}
                  {offerHistory.map((offer, index) => (
                    <tr key={offer.ID} className={offer.isAccepted ? styles.acceptedRow : ''}>
                      <td className={styles.sectionLabel}>
                        {t.orderInfoWithNumber}{index + 2}
                        {offer.isAccepted && 
                          <span className={styles.acceptedBadgeSmall}>
                            <FiCheck />
                          </span>
                        }
                      </td>
                      <td>
                        <input
                          type="text"
                          value={offer.offerPrice || '-'}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={offer.offerQuantity || '-'}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={offer.offerDueDate ? new Date(offer.offerDueDate).toLocaleDateString() : '-'}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={safeGet(orderData, 'customerProductCode')}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={offer.offerRevision || '-'}
                          readOnly
                          className={styles.readOnlyInput}
                        />
                      </td>
                    </tr>
                  ))}
                  
                  {/* New Offer Row - Only show if there's no pending response or user is creating a new offer */}
                  {(hasUnsavedOffer || !isPendingResponse) && (
                    <tr className={isOfferAccepted ? styles.acceptedRow : isPendingResponse ? styles.pendingDecisionRow : styles.pendingRow}>
                      <td className={styles.sectionLabel}>
                        {isOfferAccepted ? t.orderInfoWithNumber + (offerHistory.length + 2) : t.pendingOffer}
                        {!isOfferAccepted && 
                          <span className={styles.pendingBadgeSmall}>
                            <FiAlertOctagon />
                          </span>
                        }
                      </td>
                      <td>
                        <input
                          type="number"
                          name="newOfferPrice"
                          value={formData.newOfferPrice || ''}
                          onChange={handleInputChange}
                          className={styles.newOfferInput}
                          placeholder="-"
                          disabled={isPendingResponse}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          name="newOfferQuantity"
                          value={formData.newOfferQuantity || ''}
                          onChange={handleInputChange}
                          className={styles.newOfferInput}
                          placeholder="-"
                          disabled={isPendingResponse}
                        />
                      </td>
                      <td>
                        <input
                          type="date"
                          name="newOfferSuggestedMinDate"
                          value={formData.newOfferSuggestedMinDate || ''}
                          onChange={handleInputChange}
                          className={styles.newOfferInput}
                          placeholder="-"
                          disabled={isPendingResponse}
                        />
                      </td>
                      <td>
                        <input 
                          type="text" 
                          value={safeGet(orderData, 'customerProductCode')} 
                          readOnly 
                          className={styles.readOnlyInput} 
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="newOfferCurrentRevision"
                          value={formData.newOfferCurrentRevision || ''}
                          onChange={handleInputChange}
                          className={styles.newOfferInput}
                          placeholder="-"
                          disabled={isPendingResponse}
                        />
                      </td>
                    </tr>
                  )}
                  {/* Hidden row for scrolling reference */}
                  <tr ref={tableEndRef} style={{ height: 0, opacity: 0 }}><td colSpan={6}></td></tr>
                </tbody>
              </table>
            </div>

            {isLoadingOffers && (
              <div className={styles.loadingIndicator}>
                <div className={styles.spinner}></div>
                <p>Loading offer history...</p>
              </div>
            )}

            {isPendingResponse && (
              <div className={styles.pendingResponseSection}>
                <div className={styles.pendingResponseMessage}>
                  <FiAlertOctagon /> {t.offerAwaitingResponse}
                  <div className={styles.pendingActions}>
                    <div className={styles.responseButtons}>
                      <button 
                        className={`${styles.acceptButton} ${isOfferAccepted ? styles.active : ''}`}
                        onClick={() => {
                          if (!isOfferAccepted) {
                            setIsOfferAccepted(true);
                            // Find the pending offer ID
                            const pendingOffer = offerHistory.find(o => 
                              o.isAccepted === false && 
                              o.notes && o.notes.toLowerCase().includes('pending')
                            );
                            
                            if (pendingOffer && window.confirm(t.confirmAutoConfirm)) {
                              handleAutoConfirmOrder(pendingOffer.ID);
                            }
                          }
                        }}
                      >
                        {t.acceptOffer} <FiCheck />
                      </button>
                      <button 
                        className={styles.rejectButton}
                        onClick={rejectPendingOffer}
                        title={t.rejectOffer}
                      >
                        {t.rejectOffer} <FiXCircle />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Email Upload Section */}
                <div className={styles.emailUploadSection}>
                  <h3 className={styles.emailUploadTitle}>
                    <FiMail /> {t.uploadCustomerEmail}
                  </h3>
                  
                  {/* Drag & Drop Area */}
                  <div 
                    className={`${styles.dropArea} ${dragActive ? styles.dragActive : ''} ${emailFile ? styles.hasFile : ''}`}
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={emailFile ? undefined : onButtonClick}
                  >
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      onChange={handleFileChange} 
                      accept=".eml,.msg,.txt"
                      style={{ display: 'none' }}
                    />
                    
                    {!emailFile ? (
                      <div className={styles.dropContent}>
                        <FiUpload className={styles.uploadIcon} />
                        <p>{t.emailDragHint}</p>
                        <button 
                          className={styles.browseButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            onButtonClick();
                          }}
                        >
                          {t.browseFiles}
                        </button>
                        <p className={styles.dropHint}>{t.emailInfo}</p>
                      </div>
                    ) : (
                      <div className={styles.filePreview}>
                        <div className={styles.fileHeader}>
                          <FiPaperclip className={styles.fileIcon} />
                          <span className={styles.fileName}>{emailFile.name}</span>
                          <span className={styles.fileSize}>
                            {(emailFile.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        
                        <div className={styles.emailPreview}>
                          <div className={styles.emailField}>
                            <label>{t.emailSubject}</label>
                            <p>{emailContent.subject}</p>
                          </div>
                          <div className={styles.emailField}>
                            <label>{t.emailSender}</label>
                            <p>{emailContent.sender}</p>
                          </div>
                        </div>
                        
                        <button 
                          className={styles.clearFileButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEmailFile(null);
                            setEmailContent({
                              subject: '',
                              sender: '',
                              recipients: '',
                              date: '',
                            });
                            setUploadStatus(null);
                          }}
                        >
                          <FiX /> 
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {errorMessage && (
                    <div className={styles.errorMessage}>
                      <FiAlertCircle />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                  
                  {/* Additional Notes */}
                  <div className={styles.formGroup}>
                    <label htmlFor="emailNotes">{t.emailNotes}</label>
                    <textarea
                      id="emailNotes"
                      value={emailNotes}
                      onChange={handleEmailNotesChange}
                      rows={3}
                      placeholder={language === 'en' ? t.fileNotesPlaceholder : t.fileNotesPlaceholder}
                      className={styles.emailNotesTextarea}
                    />
                  </div>
                  
                  {/* Upload Button & Status */}
                  <div className={styles.emailUploadActions}>
                    <button 
                      className={styles.saveEmailButton}
                      onClick={handleSaveEmail}
                      disabled={!emailFile || uploadStatus === 'uploading'}
                    >
                      {uploadStatus === 'uploading' ? (
                        <>
                          <FiUpload className={styles.spinIcon} /> {t.uploadingEmail}
                        </>
                      ) : (
                        <>
                          <FiPaperclip /> {t.emailUploaded}
                        </>
                      )}
                    </button>
                    
                    {uploadStatus === 'success' && (
                      <div className={`${styles.uploadStatus} ${styles.success}`}>
                        <FiCheck /> {t.uploadSuccess}
                      </div>
                    )}
                    
                    {uploadStatus === 'error' && (
                      <div className={`${styles.uploadStatus} ${styles.error}`}>
                        <FiAlertCircle /> {t.uploadFailed}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {optionUpdateStatus === 'success' && (
              <div className={`${styles.updateStatus} ${styles.success}`}>
                <FiCheck /> {t.optionUpdateSuccess}
              </div>
            )}
            {optionUpdateStatus === 'error' && (
              <div className={`${styles.updateStatus} ${styles.error}`}>
                <FiAlertCircle /> {t.optionUpdateFailed}
              </div>
            )}

            {isLoading && (
              <div className={styles.loadingIndicator}>
                <div className={styles.spinner}></div>
                <p>{t.orderAutoConfirmed}</p>
              </div>
            )}
          </div>

          {/* Add email list section at the bottom of the modal */}
          <div className={styles.uploadedEmailsSection}>
            <h3 className={styles.sectionTitle}>
              <FiMail /> {language === 'en' ? 'Uploaded Emails' : 'Yüklenen E-postalar'}
            </h3>
            
            {isLoadingEmails ? (
              <div className={styles.loadingIndicator}>
                <div className={styles.spinner}></div>
                <p>{language === 'en' ? 'Loading emails...' : 'E-postalar yükleniyor...'}</p>
              </div>
            ) : uploadedEmails.length > 0 ? (
              <div className={styles.emailList}>
                {uploadedEmails.map(email => (
                  <div key={email.ID} className={styles.emailItem}>
                    <div className={styles.emailIcon}>
                      <FiFileText />
                    </div>
                    <div className={styles.emailInfo}>
                      <div className={styles.emailSubject}>
                        {email.emailSubject || email.originalFileName || (language === 'en' ? 'No Subject' : 'Konu Yok')}
                      </div>
                      <div className={styles.emailMeta}>
                        {email.emailSender && (
                          <span className={styles.emailSender}>
                            {language === 'en' ? 'From: ' : 'Gönderen: '}{email.emailSender}
                          </span>
                        )}
                        {email.uploadDate && (
                          <span className={styles.emailDate}>
                            {new Date(email.uploadDate).toLocaleString()}
                          </span>
                        )}
                      </div>
                      {email.notes && (
                        <div className={styles.emailNotes}>
                          {email.notes}
                        </div>
                      )}
                    </div>
                    <button 
                      className={styles.downloadButton}
                      onClick={() => handleDownloadEmail(email.ID)}
                      title={language === 'en' ? 'Download Email' : 'E-posta İndir'}
                    >
                      <FiDownload />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noEmails}>
                <FiMail className={styles.noEmailsIcon} />
                <p>{language === 'en' ? 'No emails uploaded yet' : 'Henüz e-posta yüklenmedi'}</p>
              </div>
            )}
          </div>

          <div className={styles.modalFooter}>
            <button onClick={onCloseWrapper} className={`${styles.footerButton} ${styles.closeButton}`}>
              {t.closeButton}
            </button>
            <button onClick={handleClear} className={`${styles.footerButton} ${styles.clearButton}`}>
              {t.clearButton}
            </button>
            <div style={{ position: 'relative' }}>
              <button
                onClick={handleSendNewOffer}
                className={`${styles.footerButton} ${styles.sendOfferEmailButton} ${
                  emailStatus === 'sending' ? styles.sending : 
                  emailStatus === 'sent' ? styles.sent : 
                  emailStatus === 'failed' ? styles.failed : ''
                }`}
                disabled={
                  emailStatus === 'sending' || 
                  emailStatus === 'sent' || 
                  showConfirmModal || 
                  showForceConfirmModal ||
                  (isPendingResponse && !isOfferAccepted) // Disable when pending and not accepted
                }
              >
                {emailStatus === 'sending' ? (
                  <>
                    <FiSend className={styles.spinningIcon} /> {t.emailSending}
                  </>
                ) : emailStatus === 'sent' ? (
                  <>
                    <FiCheck /> {t.emailSent}
                  </>
                ) : emailStatus === 'failed' ? (
                  <>
                    <FiAlertCircle /> {t.emailFailed}
                  </>
                ) : (
                  <>
                    <FiSend /> {t.sendAsNewOffer}
                  </>
                )}
              </button>
            </div>
            <button
              onClick={() => handleActionClick('confirm')}
              className={`${styles.footerButton} ${styles.confirmButtonDirect}`}
              disabled={emailStatus === 'sending' || emailStatus === 'sent' || showConfirmModal || showForceConfirmModal}
            >
              {t.confirmOrderButtonDirect}
            </button>
          </div>
        </div>
      </div>

      <ConfirmPendingOrderModal
        isOpen={showConfirmModal}
        onClose={handleConfirmModalClose}
        orderData={orderData}
        primaryContact={primaryContact}
        generateConfirmationEmailContent={() => generateStandardConfirmationEmailContent(formData, orderData, primaryContact, language)}
      />

      <ForceConfirmModal
        isOpen={showForceConfirmModal}
        onClose={handleForceConfirmModalClose}
        orderData={orderData}
        primaryContact={primaryContact}
        generateConfirmationEmailContent={() => generateForcedConfirmationEmailContent(formData, orderData, primaryContact, language)}
      />
    </>
  );
};

export default EditPendingOrderModal; 