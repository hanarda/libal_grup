import React, { useState, useEffect } from 'react';
import styles from './RawMaterialConfirmationPage.module.css';
import { FiX, FiAlertTriangle, FiLoader, FiMail, FiUser, FiPhone, FiMapPin, FiSend, FiEdit3 } from 'react-icons/fi';
import libalLogo from '../../assets/liballogo.png';

const CancelOrderModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  t, 
  selectedOrder, 
  loading = false 
}) => {
  const [cancelReason, setCancelReason] = useState('');
  const [showEmailTemplate, setShowEmailTemplate] = useState(false);
  const [sendEmail, setSendEmail] = useState(false);
  const [supplierDetails, setSupplierDetails] = useState(null);
  const [authorizedPersonnel, setAuthorizedPersonnel] = useState([]);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState(null);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailTemplate, setEmailTemplate] = useState({
    greeting: '',
    content: 'Tarafımızdan verilen siparişin iptal edilmesi hakkında bilgilendirme yapmak istiyoruz.',
    closing: 'Siparişin iptal edilmesinden dolayı özür dileriz. Herhangi bir sorunuz veya endişeniz olursa lütfen bizimle iletişime geçmekten çekinmeyiniz.\n\nAnlayışınız için teşekkür ederiz.',
    signature: {
      company: 'LİBAL MAKİNA',
      senderName: 'Sistem Yöneticisi',
      email: 'sistem@libal.com.tr',
      phone: '0555 000 00 00'
    }
  });

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (sendEmail && !selectedPersonnel) {
      alert(t.pleaseSelectPersonnel || 'Please select a contact person');
      return;
    }
    
    if (sendEmail) {
      setShowEmailTemplate(true);
    } else {
      onConfirm(cancelReason);
    }
  };

  const handleClose = () => {
    setCancelReason('');
    setShowEmailTemplate(false);
    setSendEmail(false);
    setSupplierDetails(null);
    setAuthorizedPersonnel([]);
    setSelectedPersonnel(null);
    setEmailError(null);
    setIsEditingEmail(false);
    onClose();
  };

  // Fetch supplier data when sendEmail is enabled
  const fetchSupplierData = async (supplierId) => {
    try {
      setEmailLoading(true);
      setEmailError(null);

      // Fetch supplier details
      const supplierResponse = await fetch(`http://localhost:5000/api/order-raw-materials/supplier-details/${supplierId}`);
      if (!supplierResponse.ok) {
        throw new Error(`Failed to fetch supplier details: ${supplierResponse.status}`);
      }
      const supplierData = await supplierResponse.json();
      setSupplierDetails(supplierData);

      // Fetch authorized personnel
      const personnelResponse = await fetch(`http://localhost:5000/api/order-raw-materials/supplier-personnel/${supplierId}`);
      if (!personnelResponse.ok) {
        throw new Error(`Failed to fetch personnel: ${personnelResponse.status}`);
      }
      const personnelData = await personnelResponse.json();
      setAuthorizedPersonnel(personnelData);

      // Auto-select primary contact if available
      const primaryContact = personnelData.find(person => person.isPrimary === 1);
      if (primaryContact) {
        setSelectedPersonnel(primaryContact);
      } else if (personnelData.length > 0) {
        setSelectedPersonnel(personnelData[0]);
      }

    } catch (error) {
      console.error('Error fetching supplier data:', error);
      setEmailError(error.message);
    } finally {
      setEmailLoading(false);
    }
  };

  // Load supplier data when email option is enabled
  useEffect(() => {
    if (sendEmail && selectedOrder?.SupplierID) {
      fetchSupplierData(selectedOrder.SupplierID);
    }
  }, [sendEmail, selectedOrder]);

  // Generate email template greeting
  const generateEmailTemplate = () => {
    if (selectedPersonnel && selectedOrder) {
      setEmailTemplate(prev => ({
        ...prev,
        greeting: `Sayın ${selectedPersonnel.fullName},`
      }));
    }
  };

  // Update greeting when personnel changes
  useEffect(() => {
    generateEmailTemplate();
  }, [selectedPersonnel]);

  // Handle email sending
  const handleSendEmailAndCancel = async () => {
    try {
      setEmailLoading(true);
      setEmailError(null);

      // Prepare email data
      const emailData = {
        orderData: selectedOrder,
        supplierData: supplierDetails,
        selectedPersonnel: selectedPersonnel,
        subject: `Sipariş İptal Bildirimi - ${selectedOrder?.OrderNumber || 'Sipariş'}`,
        emailContent: generateHTMLEmailContent(),
        cancelReason: cancelReason
      };

      // Send cancellation email
      const response = await fetch('http://localhost:5000/api/order-raw-materials/send-cancellation-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send email');
      }

      const result = await response.json();
      
      // Cancel the order after successful email send
      onConfirm(cancelReason);
      
      alert(`${t.emailSentSuccessfully || 'Email sent successfully!'}\n${t.recipient || 'Recipient'}: ${result.recipientName} (${result.recipient})`);

    } catch (error) {
      console.error('Error sending email:', error);
      setEmailError(error.message);
      setEmailLoading(false);
    }
  };

  // Handle back to cancel form
  const handleBackToCancelForm = () => {
    setShowEmailTemplate(false);
    setIsEditingEmail(false);
  };

  // Generate HTML email content
  const generateHTMLEmailContent = () => {
    const orderData = selectedOrder || {};
    
    return `
      <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background-color: #ffffff; color: #333333;">
        <div style="padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #e9ecef;">
            <img src="cid:liballogo" alt="Libal Logo" style="max-width: 200px; height: auto;" />
          </div>
          
          <div style="margin-bottom: 30px;">
            <p style="margin-bottom: 15px; color: #333333; line-height: 1.6;">
              ${emailTemplate.greeting}
            </p>
            
            <p style="margin-bottom: 20px; color: #333333; line-height: 1.6;">
              ${emailTemplate.content}
            </p>
            
            <div style="background-color: #fee2e2; border: 1px solid #fecaca; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #dc2626;">İptal Edilen Sipariş Detayları</h3>
              <p style="margin: 5px 0; color: #333333;"><strong>Sipariş Numarası:</strong> ${orderData.OrderNumber || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Ürün Kodu:</strong> ${orderData.ProductCode || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Ham Malzeme:</strong> ${orderData.RawMaterialName || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Miktar:</strong> ${orderData.RMOrderQuantity || orderData.Quantity || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Birim Fiyat:</strong> ${orderData.UnitPrice ? `${orderData.UnitPrice} ${orderData.CurrencyType || 'EUR'}` : 'N/A'}</p>
              ${cancelReason ? `<p style="margin: 10px 0 5px 0; color: #333333;"><strong>İptal Sebebi:</strong> ${cancelReason}</p>` : ''}
            </div>
            
            <p style="margin: 20px 0; color: #333333; line-height: 1.6; white-space: pre-line;">
              ${emailTemplate.closing}
            </p>
            
            <div style="margin-top: 30px; color: #333333;">
              <p style="margin: 5px 0;"><strong>${emailTemplate.signature.company}</strong></p>
              <p style="margin: 5px 0;">${emailTemplate.signature.senderName}</p>
              <p style="margin: 5px 0;">e-mail: ${emailTemplate.signature.email}</p>
              <p style="margin: 5px 0;">Telefon: ${emailTemplate.signature.phone}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // Generate preview email content (for frontend display)
  const generatePreviewEmailContent = () => {
    const orderData = selectedOrder || {};
    
    return `
      <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto; background-color: #ffffff; color: #333333;">
        <div style="padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #e9ecef;">
            <img src="${libalLogo}" alt="Libal Logo" style="max-width: 200px; height: auto;" />
          </div>
          
          <div style="margin-bottom: 30px;">
            <p style="margin-bottom: 15px; color: #333333; line-height: 1.6;">
              ${emailTemplate.greeting}
            </p>
            
            <p style="margin-bottom: 20px; color: #333333; line-height: 1.6;">
              ${emailTemplate.content}
            </p>
            
            <div style="background-color: #fee2e2; border: 1px solid #fecaca; border-radius: 8px; padding: 15px; margin: 20px 0;">
              <h3 style="margin: 0 0 10px 0; color: #dc2626;">İptal Edilen Sipariş Detayları</h3>
              <p style="margin: 5px 0; color: #333333;"><strong>Sipariş Numarası:</strong> ${orderData.OrderNumber || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Ürün Kodu:</strong> ${orderData.ProductCode || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Ham Malzeme:</strong> ${orderData.RawMaterialName || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Miktar:</strong> ${orderData.RMOrderQuantity || orderData.Quantity || 'N/A'}</p>
              <p style="margin: 5px 0; color: #333333;"><strong>Birim Fiyat:</strong> ${orderData.UnitPrice ? `${orderData.UnitPrice} ${orderData.CurrencyType || 'EUR'}` : 'N/A'}</p>
              ${cancelReason ? `<p style="margin: 10px 0 5px 0; color: #333333;"><strong>İptal Sebebi:</strong> ${cancelReason}</p>` : ''}
            </div>
            
            <p style="margin: 20px 0; color: #333333; line-height: 1.6; white-space: pre-line;">
              ${emailTemplate.closing}
            </p>
            
            <div style="margin-top: 30px; color: #333333;">
              <p style="margin: 5px 0;"><strong>${emailTemplate.signature.company}</strong></p>
              <p style="margin: 5px 0;">${emailTemplate.signature.senderName}</p>
              <p style="margin: 5px 0;">e-mail: ${emailTemplate.signature.email}</p>
              <p style="margin: 5px 0;">Telefon: ${emailTemplate.signature.phone}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  // Status display helper
  const getStatusDisplay = (statusValue) => {
    if (statusValue === null || statusValue === undefined) return '-';
    
    const statusString = String(statusValue);
    const statusKey = `status${statusString}`;
    
    return t[statusKey] || statusValue;
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: showEmailTemplate ? '1400px' : '500px', maxHeight: '90vh' }}>
        <div className={styles.modalHeader}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiAlertTriangle style={{ color: '#f59e0b' }} />
            {showEmailTemplate ? (t.emailTemplateTitle || 'Email Template') : (t.cancelOrderTitle || 'Cancel Order')}
          </h2>
          <button 
            className={styles.closeButton}
            onClick={handleClose}
            disabled={loading || emailLoading}
          >
            <FiX />
          </button>
        </div>

        <div className={styles.modalBody}>
          {!showEmailTemplate ? (
            <>
              {/* Warning Message */}
              <div className={styles.warningMessage}>
                <FiAlertTriangle style={{ color: '#f59e0b', fontSize: '1.25rem' }} />
                <div>
                  <h4 style={{ margin: '0 0 0.5rem 0', color: '#92400e' }}>
                    {t.cancelOrderWarning || 'Are you sure you want to cancel this order?'}
                  </h4>
                  <p style={{ margin: 0, color: '#92400e', fontSize: '0.875rem' }}>
                    {t.cancelOrderWarningText || 'This action will change the order status to "Cancelled" and cannot be undone.'}
                  </p>
                </div>
              </div>

              {/* Order Details */}
              {selectedOrder && (
                <div className={styles.orderSummary}>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>
                    {t.orderDetails || 'Order Details'}
                  </h4>
                  <div className={styles.orderDetailsGrid}>
                    <div className={styles.orderDetailItem}>
                      <label>{t.orderNumber || 'Order Number'}</label>
                      <span>{selectedOrder.OrderNumber || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.productCode || 'Product Code'}</label>
                      <span>{selectedOrder.ProductCode || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.rawMaterialName || 'Material Name'}</label>
                      <span>{selectedOrder.RawMaterialName || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.orderQuantity || 'Order Quantity'}</label>
                      <span>{selectedOrder.RMOrderQuantity || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.unitPrice || 'Unit Price'}</label>
                      <span>{selectedOrder.UnitPrice ? `${selectedOrder.UnitPrice} ${selectedOrder.CurrencyType || ''}` : '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.status || 'Current Status'}</label>
                      <span>{getStatusDisplay(selectedOrder.Status)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Cancel Reason */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  {t.cancelReason || 'Cancellation Reason'} 
                  <span style={{ color: '#6b7280', fontWeight: 'normal' }}>
                    ({t.optional || 'Optional'})
                  </span>
                </label>
                <textarea
                  className={styles.formTextarea}
                  placeholder={t.cancelReasonPlaceholder || 'Enter the reason for cancelling this order...'}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  disabled={loading}
                />
              </div>

              {/* Email Option */}
              {selectedOrder?.SupplierID && (
                <div className={styles.formGroup}>
                  <label className={styles.columnVisibilityLabel}>
                    <div className={styles.customCheckbox}>
                      <input
                        type="checkbox"
                        checked={sendEmail}
                        onChange={(e) => setSendEmail(e.target.checked)}
                        className={styles.hiddenCheckbox}
                        disabled={loading}
                      />
                      <div className={`${styles.checkboxIndicator} ${sendEmail ? styles.checkboxChecked : ''}`}>
                        {sendEmail && <span className={styles.checkMark}>✓</span>}
                      </div>
                    </div>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiMail style={{ color: '#3b82f6' }} />
                      {t.notifySupplier || 'Notify supplier via email'}
                    </span>
                  </label>
                </div>
              )}

              {/* Email Loading */}
              {emailLoading && (
                <div className={styles.loadingState}>
                  <div className={styles.spinner}></div>
                  <p>{t.loadingSupplierData || 'Loading supplier data...'}</p>
                </div>
              )}

              {/* Email Error */}
              {emailError && (
                <div className={styles.errorMessage}>
                  <FiAlertTriangle />
                  {emailError}
                </div>
              )}

              {/* Personnel Selection */}
              {sendEmail && supplierDetails && authorizedPersonnel.length > 0 && !emailLoading && (
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>
                    {t.selectPersonnel || 'Select Contact Person'}
                  </label>
                  <div className={styles.personnelGrid} style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {authorizedPersonnel.map(person => (
                      <div 
                        key={person.ID} 
                        className={`${styles.personnelCard} ${selectedPersonnel?.ID === person.ID ? styles.selectedPersonnel : ''}`}
                        onClick={() => setSelectedPersonnel(person)}
                        style={{ padding: '0.5rem', cursor: 'pointer' }}
                      >
                        <div className={styles.personnelHeader}>
                          <div className={styles.personnelAvatar}>
                            {person.fullName?.charAt(0) || 'U'}
                          </div>
                          <div className={styles.personnelInfo}>
                            <h4 style={{ margin: '0', fontSize: '0.875rem' }}>{person.fullName}</h4>
                            <div className={styles.personnelPosition} style={{ fontSize: '0.75rem' }}>
                              {person.isPrimary === 1 && (
                                <span className={styles.primaryBadge}>{t.primaryContact || 'Primary'}</span>
                              )}
                              {person.position}
                            </div>
                          </div>
                        </div>
                        {person.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: '#64748b' }}>
                            <FiMail />
                            <span>{person.email}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Email Template View */
            <div className={styles.emailTemplateContainer}>
              {/* Email Template Section */}
              <div className={styles.emailTemplateSection}>
                <div className={styles.emailTemplateHeader}>
                  <h3>{t.emailPreview || 'Email Preview'}</h3>
                  <button 
                    className={styles.editEmailButton}
                    onClick={() => setIsEditingEmail(!isEditingEmail)}
                  >
                    <FiEdit3 />
                    {isEditingEmail ? (t.viewPreview || 'View Preview') : (t.editEmail || 'Edit Email')}
                  </button>
                </div>

                {isEditingEmail ? (
                  <div className={styles.emailEditForm}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.greeting || 'Greeting'}</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        value={emailTemplate.greeting}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, greeting: e.target.value }))}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.emailContent || 'Content'}</label>
                      <textarea
                        className={styles.formTextarea}
                        rows={4}
                        value={emailTemplate.content}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, content: e.target.value }))}
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.closingMessage || 'Closing Message'}</label>
                      <textarea
                        className={styles.formTextarea}
                        rows={4}
                        value={emailTemplate.closing}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, closing: e.target.value }))}
                      />
                    </div>
                    <div className={styles.signatureSection}>
                      <h4>{t.signature || 'Signature'}</h4>
                      <div className={styles.signatureGrid}>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>{t.company || 'Company'}</label>
                          <input
                            type="text"
                            className={styles.formInput}
                            value={emailTemplate.signature.company}
                            onChange={(e) => setEmailTemplate(prev => ({ 
                              ...prev, 
                              signature: { ...prev.signature, company: e.target.value }
                            }))}
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>{t.senderName || 'Sender Name'}</label>
                          <input
                            type="text"
                            className={styles.formInput}
                            value={emailTemplate.signature.senderName}
                            onChange={(e) => setEmailTemplate(prev => ({ 
                              ...prev, 
                              signature: { ...prev.signature, senderName: e.target.value }
                            }))}
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>{t.email || 'Email'}</label>
                          <input
                            type="email"
                            className={styles.formInput}
                            value={emailTemplate.signature.email}
                            onChange={(e) => setEmailTemplate(prev => ({ 
                              ...prev, 
                              signature: { ...prev.signature, email: e.target.value }
                            }))}
                          />
                        </div>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>{t.phone || 'Phone'}</label>
                          <input
                            type="text"
                            className={styles.formInput}
                            value={emailTemplate.signature.phone}
                            onChange={(e) => setEmailTemplate(prev => ({ 
                              ...prev, 
                              signature: { ...prev.signature, phone: e.target.value }
                            }))}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.emailPreview}>
                    <div 
                      className={styles.emailPreviewContent}
                      dangerouslySetInnerHTML={{ __html: generatePreviewEmailContent() }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          {!showEmailTemplate ? (
            <>
              <button
                className={styles.cancelButton}
                onClick={handleClose}
                disabled={loading || emailLoading}
              >
                {t.keepOrder || 'Keep Order'}
              </button>
              <button
                className={styles.deleteButton}
                onClick={handleConfirm}
                disabled={loading || emailLoading || (sendEmail && !selectedPersonnel)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {loading || emailLoading ? (
                  <>
                    <FiLoader className="animate-spin" />
                    {t.loadingData || 'Loading...'}
                  </>
                ) : (
                  <>
                    {sendEmail ? <FiSend /> : <FiX />}
                    {sendEmail ? (t.proceedToEmail || 'Proceed to Email') : (t.confirmCancel || 'Cancel Order')}
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                className={styles.cancelButton}
                onClick={handleBackToCancelForm}
                disabled={emailLoading}
              >
                {t.back || 'Back'}
              </button>
              <button
                className={styles.sendButton}
                onClick={handleSendEmailAndCancel}
                disabled={emailLoading}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {emailLoading ? (
                  <>
                    <FiLoader className="animate-spin" />
                    {t.sendingEmail || 'Sending Email...'}
                  </>
                ) : (
                  <>
                    <FiSend />
                    {t.sendEmailAndCancel || 'Send Email & Cancel Order'}
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CancelOrderModal; 