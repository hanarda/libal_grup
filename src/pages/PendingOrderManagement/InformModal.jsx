import React, { useState, useEffect, useRef } from 'react';
import styles from './InformModal.module.css';
import { FiX, FiChevronDown, FiChevronUp, FiMail, FiUpload, FiPaperclip, FiCheck, FiAlertCircle, FiDownload, FiTrash2, FiClock, FiFileText, FiUser, FiUsers } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';
import axios from 'axios';

// Translations object
const translations = {
  en: {
    modalTitle: "Inform About Order",
    orderInfo: "Order Information",
    emailSection: "Customer Email",
    emailInfo: "Drag and drop email or click to upload",
    browseFiles: "Browse Files",
    emailDragHint: "Drag & drop email here or",
    emailContent: "Email Content",
    emailUploaded: "Email Uploaded",
    emailSubject: "Email Subject",
    emailSender: "Email Sender",
    emailRecipients: "Email Recipients",
    emailDate: "Email Date",
    emailNotes: "Additional Notes",
    emailStatusSection: "Email Status",
    previousEmailsSection: "Previously Uploaded Emails",
    noEmailsFound: "No emails have been uploaded for this order yet.",
    downloadEmail: "Download Email",
    deleteEmail: "Delete Email",
    emailDetail: "Email Detail",
    uploadedBy: "Uploaded by",
    uploadedOn: "Uploaded on",
    closeButton: "Close",
    clearButton: "Clear",
    saveButton: "Save Email",
    uploadingEmail: "Uploading email...",
    uploadSuccess: "Email uploaded successfully!",
    uploadFailed: "Failed to upload email",
    loadingEmails: "Loading emails...",
    errorLoadingEmails: "Error loading emails",
    noData: "N/A",
    invalidFile: "Invalid file format. Please upload an email file (.eml, .msg)",
    maxSizeExceeded: "File size exceeds maximum limit (10MB)",
    // Order info fields
    orderNo: "Order No",
    customerTitle: "Customer",
    customerOrderNo: "Customer Order No",
    orderDate: "Order Date",
    dueDate: "Due Date",
    customerProductCode: "Product Code",
  },
  tr: {
    modalTitle: "Sipariş Hakkında Bilgilendir",
    orderInfo: "Sipariş Bilgileri",
    emailSection: "Müşteri E-postası",
    emailInfo: "E-postayı sürükle bırak veya yüklemek için tıkla",
    browseFiles: "Dosya Seç",
    emailDragHint: "E-postayı buraya sürükle bırak veya",
    emailContent: "E-posta İçeriği",
    emailUploaded: "E-posta Yüklendi",
    emailSubject: "E-posta Konusu",
    emailSender: "Gönderen",
    emailRecipients: "Alıcılar",
    emailDate: "E-posta Tarihi",
    emailNotes: "Ek Notlar",
    emailStatusSection: "E-posta Durumu",
    previousEmailsSection: "Daha Önce Yüklenen E-postalar",
    noEmailsFound: "Bu sipariş için henüz e-posta yüklenmemiştir.",
    downloadEmail: "E-postayı İndir",
    deleteEmail: "E-postayı Sil",
    emailDetail: "E-posta Detayı",
    uploadedBy: "Yükleyen",
    uploadedOn: "Yüklenme tarihi",
    closeButton: "Kapat",
    clearButton: "Temizle",
    saveButton: "E-postayı Kaydet",
    uploadingEmail: "E-posta yükleniyor...",
    uploadSuccess: "E-posta başarıyla yüklendi!",
    uploadFailed: "E-posta yüklenemedi",
    loadingEmails: "E-postalar yükleniyor...",
    errorLoadingEmails: "E-postalar yüklenirken hata oluştu",
    noData: "Yok",
    invalidFile: "Geçersiz dosya formatı. Lütfen bir e-posta dosyası yükleyin (.eml, .msg)",
    maxSizeExceeded: "Dosya boyutu maksimum limiti aşıyor (10MB)",
    // Order info fields
    orderNo: "Sipariş No",
    customerTitle: "Müşteri",
    customerOrderNo: "Müşteri Sipariş No",
    orderDate: "Sipariş Tarihi",
    dueDate: "Teslim Tarihi",
    customerProductCode: "Ürün Kodu",
  }
};

const InformModal = ({ isOpen, onClose, orderData, onDataRefresh }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.tr; // Default to Turkish if language not found

  const [dragActive, setDragActive] = useState(false);
  const [emailFile, setEmailFile] = useState(null);
  const [emailContent, setEmailContent] = useState({
    subject: '',
    sender: '',
    recipients: '',
    date: '',
    body: '',
  });
  const [notes, setNotes] = useState('');
  const [uploadStatus, setUploadStatus] = useState(null); // null, 'uploading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [isOrderInfoOpen, setIsOrderInfoOpen] = useState(true);
  const [isEmailSectionOpen, setIsEmailSectionOpen] = useState(true);
  const [isPreviousEmailsOpen, setIsPreviousEmailsOpen] = useState(true);
  
  // State for previous emails
  const [previousEmails, setPreviousEmails] = useState([]);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [emailsError, setEmailsError] = useState(null);

  const fileInputRef = useRef(null);

  // Fetch previous emails when modal opens
  useEffect(() => {
    if (isOpen && orderData && orderData.ID) {
      fetchPreviousEmails(orderData.ID);
    }
  }, [isOpen, orderData]);

  // Reset state when modal opens or closes
  useEffect(() => {
    if (!isOpen) {
      setDragActive(false);
      setEmailFile(null);
      setEmailContent({
        subject: '',
        sender: '',
        recipients: '',
        date: '',
        body: '',
      });
      setNotes('');
      setUploadStatus(null);
      setErrorMessage('');
    }
  }, [isOpen]);

  // Fetch previously uploaded emails for this order
  const fetchPreviousEmails = async (orderId) => {
    try {
      setIsLoadingEmails(true);
      setEmailsError(null);
      
      const response = await axios.get(`/api/pending-orders/${orderId}/emails`);
      setPreviousEmails(response.data.emails || []);
    } catch (error) {
      console.error('Error fetching previous emails:', error);
      setEmailsError(error.response?.data?.error || t.errorLoadingEmails);
      setPreviousEmails([]);
    } finally {
      setIsLoadingEmails(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return t.noData;
    
    try {
      const date = new Date(dateString);
      return date.toLocaleString(language === 'en' ? 'en-GB' : 'tr-TR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString; // Return original string if formatting fails
    }
  };

  // Download an email
  const handleDownloadEmail = async (emailId) => {
    try {
      // Direct download approach using window.open
      window.open(`/api/pending-orders/${orderData.ID}/emails/${emailId}/download`, '_blank');
    } catch (error) {
      console.error('Error downloading email:', error);
      // Could add user-facing error notification here
    }
  };

  // Delete an email
  const handleDeleteEmail = async (emailId) => {
    const confirmDelete = window.confirm(
      language === 'en' 
        ? 'Are you sure you want to delete this email?' 
        : 'Bu e-postayı silmek istediğinizden emin misiniz?'
    );
    
    if (!confirmDelete) return;
    
    try {
      await axios.delete(`/api/pending-orders/${orderData.ID}/emails/${emailId}`);
      // Refresh the emails list after deletion
      fetchPreviousEmails(orderData.ID);
    } catch (error) {
      console.error('Error deleting email:', error);
      // Could add user-facing error notification here
    }
  };

  if (!isOpen || !orderData) return null;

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
    // For demo purposes, we'll just extract basic info from the file
    const fileNameParts = file.name.split('-');
    const mockSubject = fileNameParts.length > 1 ? fileNameParts.slice(1).join(' ').replace(/\.\w+$/, '') : file.name;
    
    setEmailContent({
      subject: mockSubject || 'Subject unavailable',
      sender: 'customer@example.com',
      recipients: 'sales@libal.com',
      date: new Date().toLocaleString(),
      body: 'Email content would be parsed and displayed here...'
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

  // Handle notes change
  const handleNotesChange = (e) => {
    setNotes(e.target.value);
  };

  // Handle save button click
  const handleSave = async () => {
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
      formData.append('notes', notes);
      
      // Send to server
      const response = await axios.post(`/api/pending-orders/${orderData.ID}/email`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log('Email saved successfully:', response.data);
      setUploadStatus('success');
      
      // Refresh the list of emails
      fetchPreviousEmails(orderData.ID);
      
      // Clear the form after success
      setTimeout(() => {
        setEmailFile(null);
        setEmailContent({
          subject: '',
          sender: '',
          recipients: '',
          date: '',
          body: '',
        });
        setNotes('');
        setUploadStatus(null);
      }, 1500); // Give user a moment to see the success state
      
    } catch (error) {
      console.error('Error saving email:', error);
      setUploadStatus('error');
      setErrorMessage(error.response?.data?.error || t.uploadFailed);
    }
  };

  // Helper to safely access nested properties or display placeholder
  const safeGet = (obj, path, defaultValue = t.noData) => {
    const value = path.split('.').reduce((acc, part) => acc && acc[part], obj);
    return value !== null && value !== undefined && value !== '' ? value : defaultValue;
  };

  // Open file browser when clicking the upload area
  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button onClick={onClose} className={styles.closeIcon}>
            <FiX />
          </button>
        </div>
        
        <div className={styles.modalBody}>
          {/* Order Information Section */}
          <div className={styles.formSection}>
            <div className={styles.sectionHeader} onClick={() => setIsOrderInfoOpen(!isOrderInfoOpen)}>
              <span>{t.orderInfo}</span>
              {isOrderInfoOpen ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {isOrderInfoOpen && (
              <div className={styles.orderInfo}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>{t.orderNo}</label>
                    <input type="text" value={safeGet(orderData, 'orderNo')} readOnly className={styles.readOnlyInput} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.customerTitle}</label>
                    <input type="text" value={safeGet(orderData, 'customerTitle')} readOnly className={styles.readOnlyInput} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.customerOrderNo}</label>
                    <input type="text" value={safeGet(orderData, 'customerOrderNo')} readOnly className={styles.readOnlyInput} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.customerProductCode}</label>
                    <input type="text" value={safeGet(orderData, 'customerProductCode')} readOnly className={styles.readOnlyInput} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.orderDate}</label>
                    <input type="text" value={safeGet(orderData, 'orderDate')} readOnly className={styles.readOnlyInput} />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{t.dueDate}</label>
                    <input type="text" value={safeGet(orderData, 'dueDate')} readOnly className={styles.readOnlyInput} />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Email Upload Section */}
          <div className={styles.formSection}>
            <div className={styles.sectionHeader} onClick={() => setIsEmailSectionOpen(!isEmailSectionOpen)}>
              <span>{t.emailSection}</span>
              {isEmailSectionOpen ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {isEmailSectionOpen && (
              <div className={styles.emailSection}>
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
                        <div className={styles.emailField}>
                          <label>{t.emailRecipients}</label>
                          <p>{emailContent.recipients}</p>
                        </div>
                        <div className={styles.emailField}>
                          <label>{t.emailDate}</label>
                          <p>{emailContent.date}</p>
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
                            body: '',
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
                  <label htmlFor="notes">{t.emailNotes}</label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={notes}
                    onChange={handleNotesChange}
                    rows={4}
                    placeholder={language === 'en' ? "Add any additional notes about this email..." : "Bu e-posta hakkında ek notlar ekleyin..."}
                    className={styles.notesTextarea}
                  />
                </div>
                
                {/* Upload Status */}
                {uploadStatus && (
                  <div className={`${styles.emailStatus} ${styles[uploadStatus]}`}>
                    {uploadStatus === 'uploading' && <span><FiUpload className={styles.spinIcon} /> {t.uploadingEmail}</span>}
                    {uploadStatus === 'success' && <span><FiCheck /> {t.uploadSuccess}</span>}
                    {uploadStatus === 'error' && <span><FiAlertCircle /> {t.uploadFailed}</span>}
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Previously Uploaded Emails Section */}
          <div className={styles.formSection}>
            <div className={styles.sectionHeader} onClick={() => setIsPreviousEmailsOpen(!isPreviousEmailsOpen)}>
              <span>{t.previousEmailsSection}</span>
              {isPreviousEmailsOpen ? <FiChevronUp /> : <FiChevronDown />}
            </div>
            
            {isPreviousEmailsOpen && (
              <div className={styles.previousEmailsSection}>
                {isLoadingEmails ? (
                  <div className={styles.loadingState}>
                    <span className={styles.loadingSpinner}></span>
                    <p>{t.loadingEmails}</p>
                  </div>
                ) : emailsError ? (
                  <div className={styles.errorState}>
                    <FiAlertCircle />
                    <p>{emailsError}</p>
                  </div>
                ) : previousEmails.length === 0 ? (
                  <div className={styles.emptyState}>
                    <FiMail className={styles.emptyIcon} />
                    <p>{t.noEmailsFound}</p>
                  </div>
                ) : (
                  <div className={styles.emailsList}>
                    {previousEmails.map((email) => (
                      <div key={email.ID} className={styles.emailCard}>
                        <div className={styles.emailCardHeader}>
                          <FiFileText className={styles.emailCardIcon} />
                          <div className={styles.emailCardInfo}>
                            <h4 className={styles.emailCardTitle}>{email.emailSubject || email.originalFileName}</h4>
                            <div className={styles.emailCardMeta}>
                              <span className={styles.emailCardDate}>
                                <FiClock /> {formatDate(email.uploadDate)}
                              </span>
                              <span className={styles.emailCardSize}>
                                <FiPaperclip /> {(email.fileSize / 1024).toFixed(1)} KB
                              </span>
                            </div>
                          </div>
                          <div className={styles.emailCardActions}>
                            <button 
                              className={styles.emailCardAction} 
                              title={t.downloadEmail}
                              onClick={() => handleDownloadEmail(email.ID)}
                            >
                              <FiDownload />
                            </button>
                            <button 
                              className={`${styles.emailCardAction} ${styles.emailCardActionDelete}`} 
                              title={t.deleteEmail}
                              onClick={() => handleDeleteEmail(email.ID)}
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                        <div className={styles.emailCardBody}>
                          {email.emailSender && (
                            <div className={styles.emailCardDetail}>
                              <FiUser className={styles.emailCardDetailIcon} />
                              <span className={styles.emailCardDetailLabel}>{t.emailSender}:</span>
                              <span className={styles.emailCardDetailValue}>{email.emailSender}</span>
                            </div>
                          )}
                          {email.emailRecipients && (
                            <div className={styles.emailCardDetail}>
                              <FiUsers className={styles.emailCardDetailIcon} />
                              <span className={styles.emailCardDetailLabel}>{t.emailRecipients}:</span>
                              <span className={styles.emailCardDetailValue}>{email.emailRecipients}</span>
                            </div>
                          )}
                          {email.notes && (
                            <div className={styles.emailCardNotes}>
                              <p>{email.notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className={styles.modalFooter}>
          <button onClick={onClose} className={`${styles.footerButton} ${styles.closeButton}`}>
            {t.closeButton}
          </button>
          <button 
            onClick={() => {
              setEmailFile(null);
              setEmailContent({
                subject: '',
                sender: '',
                recipients: '',
                date: '',
                body: '',
              });
              setNotes('');
              setUploadStatus(null);
              setErrorMessage('');
            }} 
            className={`${styles.footerButton} ${styles.clearButton}`}
            disabled={!emailFile && !notes}
          >
            {t.clearButton}
          </button>
          <button 
            onClick={handleSave} 
            className={`${styles.footerButton} ${styles.saveButton}`}
            disabled={!emailFile || uploadStatus === 'uploading'}
          >
            {t.saveButton}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InformModal; 