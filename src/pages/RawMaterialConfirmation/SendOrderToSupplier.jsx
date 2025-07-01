import React, { useState, useEffect } from 'react';
import { FiX, FiUser, FiMail, FiPhone, FiMapPin, FiBriefcase, FiAlertCircle, FiSend, FiEdit3 } from 'react-icons/fi';
import styles from './RawMaterialConfirmationPage.module.css';
import libalLogo from '../../assets/liballogo.png';

const SendOrderToSupplier = ({ 
  isOpen, 
  onClose, 
  t, 
  selectedOrder,
  onEmailSent 
}) => {
  const [supplierDetails, setSupplierDetails] = useState(null);
  const [authorizedPersonnel, setAuthorizedPersonnel] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [showEmailTemplate, setShowEmailTemplate] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailTemplate, setEmailTemplate] = useState({
    greeting: '',
    content: 'Firmamızın ihtiyaç duyduğu ham maddelerle ilgili olarak, sipariş detayları ve gerekli bilgiler aşağıdaki gibidir:',
    closing: 'Siparişimizin, belirttiğimiz en geç teslimat tarihine uygun olarak en kısa sürede işleme alınması büyük önem arz etmektedir.\n\nYukarıdaki tabloda siparişe ilişkin tüm detaylar yer almaktadır. Herhangi bir ek bilgiye ihtiyaç duymanız halinde lütfen bizimle iletişime geçmekten çekinmeyiniz.\n\nİş birliğimiz için teşekkür ederiz.',
    signature: {
      company: 'LİBAL MAKİNA',
      senderName: 'Sistem Yöneticisi',
      email: 'sistem@libal.com.tr',
      phone: '0555 000 00 00'
    }
  });

  // Fetch supplier details and personnel
  const fetchSupplierData = async (supplierId) => {
    try {
      setLoading(true);
      setError(null);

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
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load supplier data when modal opens
  useEffect(() => {
    if (isOpen && selectedOrder?.SupplierID) {
      fetchSupplierData(selectedOrder.SupplierID);
    }
  }, [isOpen, selectedOrder]);

  // Handle modal close
  const handleClose = () => {
    setSupplierDetails(null);
    setAuthorizedPersonnel([]);
    setSelectedPersonnel(null);
    setShowEmailTemplate(false);
    setIsEditingEmail(false);
    setError(null);
    onClose();
  };

  // Handle show email template
  const handleSendOrder = () => {
    if (!selectedPersonnel) {
      alert(t.pleaseSelectPersonnel || 'Please select a contact person');
      return;
    }
    
    setShowEmailTemplate(true);
  };

  // Handle actual email sending
  const handleConfirmAndSend = async () => {
    try {
      setLoading(true);
      setError(null);

      // Prepare email data
      const emailData = {
        orderData: selectedOrder,
        supplierData: supplierDetails,
        selectedPersonnel: selectedPersonnel,
        subject: `Sipariş Talebi - ${selectedOrder?.OrderNumber || 'Yeni Sipariş'}`,
        emailContent: generateHTMLEmailContent()
      };

      // Send email to supplier
      const response = await fetch('http://localhost:5000/api/order-raw-materials/send-email', {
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
      alert(`${t.emailSentSuccessfully || 'Email sent successfully!'}\n${t.recipient || 'Recipient'}: ${result.recipientName} (${result.recipient})`);
      
      // Trigger refresh in parent component if callback is provided
      if (onEmailSent) {
        onEmailSent();
      }
      
      handleClose();

    } catch (error) {
      console.error('Error sending email:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle back to personnel selection
  const handleBackToPersonnel = () => {
    setShowEmailTemplate(false);
    setIsEditingEmail(false);
  };

  // Generate default email template based on selected data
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

  // Generate HTML email content for preview (frontend)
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
            
            <table style="width: 100%; border-collapse: collapse; margin: 25px 0; font-size: 14px;">
              <thead>
                <tr style="background-color: #e9ecef;">
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Adı</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Biçim</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Ölçüsü</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Miktar (kg)</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Birim Fiyat</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">En Geç Teslimat Tarihi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.RawMaterialName || 'N/A'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">AA</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">Mesafe:22</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.RMOrderQuantity || orderData.Quantity || 'N/A'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.UnitPrice ? `${orderData.UnitPrice} ${orderData.CurrencyType || 'EUR'}` : '1 EUR'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.DeliveryDate ? new Date(orderData.DeliveryDate).toLocaleDateString('tr-TR') : '2025-06-09'}</td>
                </tr>
              </tbody>
            </table>
            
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

  // Generate HTML email content for actual email (backend)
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
            
            <table style="width: 100%; border-collapse: collapse; margin: 25px 0; font-size: 14px;">
              <thead>
                <tr style="background-color: #e9ecef;">
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Adı</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Biçim</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Ham Malzeme Ölçüsü</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Miktar (kg)</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">Birim Fiyat</th>
                  <th style="border: 1px solid #dee2e6; padding: 12px; text-align: left; color: #495057;">En Geç Teslimat Tarihi</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.RawMaterialName || 'N/A'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">AA</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">Mesafe:22</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.RMOrderQuantity || orderData.Quantity || 'N/A'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.UnitPrice ? `${orderData.UnitPrice} ${orderData.CurrencyType || 'EUR'}` : '1 EUR'}</td>
                  <td style="border: 1px solid #dee2e6; padding: 12px; color: #333333;">${orderData.DeliveryDate ? new Date(orderData.DeliveryDate).toLocaleDateString('tr-TR') : '2025-06-09'}</td>
                </tr>
              </tbody>
            </table>
            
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

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ maxWidth: '1400px', maxHeight: '90vh' }}>
        <div className={styles.modalHeader}>
          <h2>{t.sendOrderToSupplierTitle || 'Send Order to Supplier'}</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <FiX />
          </button>
        </div>
        
        <div className={styles.modalBody}>
          {loading && (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{showEmailTemplate ? (t.sendingEmail || 'Sending email...') : (t.loadingText || 'Loading supplier information...')}</p>
            </div>
          )}

          {error && (
            <div className={styles.errorMessage}>
              <FiAlertCircle />
              {error}
            </div>
          )}

          {!loading && !error && supplierDetails && !showEmailTemplate && (
            <div className={styles.supplierContainer}>
              {/* Top Section - Order Details and Supplier Details Side by Side */}
              <div className={styles.topSectionsContainer}>
                {/* Order Details Section */}
                <div className={styles.orderDetailsSection}>
                  <h3>{t.orderDetailsTitle || 'Order Details'}</h3>
                  <div className={styles.orderDetailsGrid}>
                    <div className={styles.orderDetailItem}>
                      <label>{t.orderNumber || 'Order Number'}:</label>
                      <span>{selectedOrder?.OrderNumber || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.productCode || 'Product Code'}:</label>
                      <span>{selectedOrder?.ProductCode || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.rawMaterialName || 'Raw Material'}:</label>
                      <span>{selectedOrder?.RawMaterialName || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.quantity || 'Quantity'}:</label>
                      <span>{selectedOrder?.RMOrderQuantity || selectedOrder?.Quantity || '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.unitPrice || 'Unit Price'}:</label>
                      <span>{selectedOrder?.UnitPrice ? `${selectedOrder.UnitPrice} ${selectedOrder.CurrencyType || ''}` : '-'}</span>
                    </div>
                    <div className={styles.orderDetailItem}>
                      <label>{t.deliveryDate || 'Delivery Date'}:</label>
                      <span>{selectedOrder?.DeliveryDate ? new Date(selectedOrder.DeliveryDate).toLocaleDateString() : '-'}</span>
                    </div>
                  </div>
                </div>

                {/* Supplier Details Section */}
                <div className={styles.supplierDetailsSection}>
                  <h3>{t.supplierDetailsTitle || 'Supplier Details'}</h3>
                  <div className={styles.supplierInfo}>
                    <div className={styles.supplierHeader}>
                      <div className={styles.supplierAvatar}>
                        {supplierDetails.customerTitle?.charAt(0) || 'S'}
                      </div>
                      <div className={styles.supplierBasicInfo}>
                        <h4>{supplierDetails.customerTitle}</h4>
                        <p>{t.taxNumber || 'Tax Number'}: {supplierDetails.taxNumber || '-'}</p>
                      </div>
                    </div>
                    
                    <div className={styles.supplierContactInfo}>
                      {supplierDetails.email && (
                        <div className={styles.contactItem}>
                          <FiMail className={styles.contactIcon} />
                          <span>{supplierDetails.email}</span>
                        </div>
                      )}
                      {supplierDetails.phone && (
                        <div className={styles.contactItem}>
                          <FiPhone className={styles.contactIcon} />
                          <span>{supplierDetails.phone}</span>
                        </div>
                      )}
                      {supplierDetails.address && (
                        <div className={styles.contactItem}>
                          <FiMapPin className={styles.contactIcon} />
                          <span>{supplierDetails.address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Authorized Personnel Section */}
              <div className={styles.personnelSection}>
                <h3>{t.authorizedPersonnelTitle || 'Authorized Personnel'}</h3>
                {authorizedPersonnel.length === 0 ? (
                  <div className={styles.noPersonnel}>
                    <FiUser />
                    <p>{t.noPersonnelFound || 'No authorized personnel found for this supplier'}</p>
                  </div>
                                 ) : (
                   <div className={styles.personnelGrid}>
                     {authorizedPersonnel.map(person => (
                       <div 
                         key={person.ID} 
                         className={`${styles.personnelCard} ${selectedPersonnel?.ID === person.ID ? styles.selectedPersonnel : ''}`}
                         onClick={() => setSelectedPersonnel(person)}
                       >
                         <div className={styles.personnelHeader}>
                           <div className={styles.personnelAvatar}>
                             {person.fullName?.charAt(0) || 'P'}
                           </div>
                           <div className={styles.personnelInfo}>
                             <h4>{person.fullName}</h4>
                             <p className={styles.personnelPosition}>
                               {person.position || '-'}
                               {person.isPrimary === 1 && (
                                 <span className={styles.primaryBadge}>
                                   {t.primaryContact || 'Primary'}
                                 </span>
                               )}
                             </p>
                           </div>
                         </div>
                         
                         <div className={styles.personnelContacts}>
                           {person.email && (
                             <div className={styles.contactItem}>
                               <FiMail className={styles.contactIcon} />
                               <span>{person.email}</span>
                             </div>
                           )}
                           {person.phone && (
                             <div className={styles.contactItem}>
                               <FiPhone className={styles.contactIcon} />
                               <span>{person.phone}</span>
                             </div>
                           )}
                           {person.department && (
                             <div className={styles.contactItem}>
                               <FiBriefcase className={styles.contactIcon} />
                               <span>{person.department}</span>
                             </div>
                           )}
                         </div>

                         {person.notes && (
                           <div className={styles.personnelNotes}>
                             <p><strong>{t.notes || 'Notes'}:</strong> {person.notes}</p>
                           </div>
                         )}
                       </div>
                     ))}
                   </div>
                 )}
              </div>
            </div>
          )}

          {/* Email Template Section - Shown after clicking Send Order */}
          {!loading && !error && showEmailTemplate && (
            <div className={styles.emailTemplateContainer}>
              <div className={styles.emailTemplateSection}>
                <div className={styles.emailTemplateHeader}>
                  <h3>{t.emailTemplate || 'E-Posta Şablonu'}</h3>
                  <button 
                    className={styles.editEmailButton}
                    onClick={() => setIsEditingEmail(!isEditingEmail)}
                  >
                    <FiEdit3 />
                    {isEditingEmail ? (t.finishEditing || 'Düzenlemeyi Bitir') : (t.editEmail || 'Düzenle')}
                  </button>
                </div>

                {isEditingEmail ? (
                  <div className={styles.emailEditForm}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.greeting || 'Selamlama'}:</label>
                      <input
                        type="text"
                        className={styles.formInput}
                        value={emailTemplate.greeting}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, greeting: e.target.value }))}
                        placeholder="Sayın ... Yetkilisi,"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.content || 'İçerik'}:</label>
                      <textarea
                        className={styles.formTextarea}
                        value={emailTemplate.content}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, content: e.target.value }))}
                        rows={3}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>{t.closing || 'Kapanış'}:</label>
                      <textarea
                        className={styles.formTextarea}
                        value={emailTemplate.closing}
                        onChange={(e) => setEmailTemplate(prev => ({ ...prev, closing: e.target.value }))}
                        rows={4}
                      />
                    </div>

                    <div className={styles.signatureSection}>
                      <h4>{t.signature || 'İmza'}</h4>
                      <div className={styles.signatureGrid}>
                        <div className={styles.formGroup}>
                          <label className={styles.formLabel}>{t.company || 'Şirket'}:</label>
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
                          <label className={styles.formLabel}>{t.senderName || 'Gönderen'}:</label>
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
                          <label className={styles.formLabel}>{t.email || 'E-posta'}:</label>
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
                          <label className={styles.formLabel}>{t.phone || 'Telefon'}:</label>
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
          {showEmailTemplate ? (
            <>
              <button 
                className={`${styles.actionButton} ${styles.cancelButton}`}
                onClick={handleBackToPersonnel}
                disabled={loading}
              >
                {t.backButton || 'Geri'}
              </button>
              <button 
                className={`${styles.actionButton} ${styles.sendButton}`}
                onClick={handleConfirmAndSend}
                disabled={loading}
              >
                <FiSend />
                {loading ? (t.sendingEmail || 'Gönderiliyor...') : (t.confirmAndSend || 'Onayla ve Gönder')}
              </button>
            </>
          ) : (
            <>
              <button 
                className={`${styles.actionButton} ${styles.cancelButton}`}
                onClick={handleClose}
              >
                {t.closeButton || 'Kapat'}
              </button>
              <button 
                className={`${styles.actionButton} ${styles.sendButton}`}
                onClick={handleSendOrder}
                disabled={!selectedPersonnel || loading}
              >
                <FiSend />
                {t.sendOrderButton || 'Sipariş Gönder'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendOrderToSupplier; 