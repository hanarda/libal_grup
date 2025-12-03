import React, { useState, useEffect } from 'react';
import { FiCalendar } from 'react-icons/fi';
import styles from '../OrderMailManagement.module.css';
import Modal from '../Modal';
import { useLanguage } from '../../../context/LanguageContext';

// Helper functions from the original file
const stripHtmlAndFooter = (html) => {
  if (!html) return '';
  // Remove HTML tags
  let text = html.replace(/<[^>]*>?/gm, '');
  // Remove common email footers
  const footerPatterns = [
    /(?:(?:\r\n|\r|\n){2,}.*?\b(?:regards|saygılar|teşekkürler|thanks|sincerely|en iyi dileklerimle|iyi çalışmalar|işlerinizde başarılar|saygılarımla|best regards|kind regards|best),?\b[\s\S]*)/i,
    /(?:(?:\r\n|\r|\n){2,}.*?\b(?:phone|tel|gsm|e[\-\s]?mail|web|www\.|http|https|adres|address)\b[\s\S]*)/i,
  ];
  
  footerPatterns.forEach(pattern => {
    const match = text.match(pattern);
    if (match) {
      text = text.substring(0, match.index).trim();
    }
  });
  
  return text.trim();};

const removeCidImages = (html) => {
  if (!html) return '';
  return html.replace(/<img[^>]*src=["']cid:[^"']*["'][^>]*>/g, '');
};

const formatDateInputValue = (val) => {
  if (!val) return '';
  try {
    // If already a Date
    if (val instanceof Date && !isNaN(val.getTime())) {
      return val.toISOString().split('T')[0];
    }
    if (typeof val === 'string') {
      const s = val.trim();
      // ISO-like formats: 2025-08-11 or 2025-08-11T10:20:30Z
      const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
      // Turkish/European format: dd.MM.yyyy or dd.MM.yyyy HH:mm[:ss]
      const trMatch = s.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
      if (trMatch) {
        const [_, dd, mm, yyyy] = trMatch;
        return `${yyyy}-${mm}-${dd}`;
      }
      // Slash format: dd/MM/yyyy or yyyy/MM/dd
      const slashDMY = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
      if (slashDMY) {
        const [_, dd, mm, yyyy] = slashDMY;
        return `${yyyy}-${mm}-${dd}`;
      }
      const slashYMD = s.match(/^(\d{4})\/(\d{2})\/(\d{2})/);
      if (slashYMD) {
        const [_, yyyy, mm, dd] = slashYMD;
        return `${yyyy}-${mm}-${dd}`;
      }
    }
    // Fallback to Date parsing
    const date = new Date(val);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }
    return '';
  } catch (e) {
    console.error('Error formatting date:', e);
    return '';
  }
};

const MailDetailModal = ({ 
  isOpen,
  mail, 
  onClose, 
  onSubmit,
  formData: initialFormData,
  onFormChange,
  isSubmitting = false
}) => {
  const { language } = useLanguage();
  const t = {
    tr: {
      mailDetail: 'Mail Detayı',
      subject: 'Konu',
      sender: 'Gönderen',
      date: 'Tarih',
      mailContent: 'Mail İçeriği',
      quoteNo: 'Teklif No',
      quoteDate: 'Teklif Geliş Tarihi',
      customerProjectNo: 'Müşteri Proje No',
      firstDeliveryDate: 'İlk Teslim Tarihi',
      companyName: 'Firma Adı',
      deadline: 'Teslim Tarihi',
      save: 'Kaydet',
      cancel: 'İptal'
    },
    en: {
      mailDetail: 'Mail Detail',
      subject: 'Subject',
      sender: 'Sender',
      date: 'Date',
      mailContent: 'Mail Content',
      quoteNo: 'Quote No',
      quoteDate: 'Quote Date',
      customerProjectNo: 'Customer Project No',
      firstDeliveryDate: 'First Delivery Date',
      companyName: 'Company Name',
      deadline: 'Deadline',
      save: 'Save',
      cancel: 'Cancel'
    }
  }[language];

  const [localFormData, setLocalFormData] = useState(initialFormData || {});
  
  // Update local form data when props change
  useEffect(() => {
    if (initialFormData) {
      setLocalFormData(initialFormData);
    }
  }, [initialFormData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const newFormData = { ...localFormData, [name]: value };
    setLocalFormData(newFormData);
    if (onFormChange) {
      onFormChange(newFormData);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(localFormData);
    }
  };

  if (!isOpen || !mail) return null;

  return (
    <Modal open={isOpen} onClose={onClose} title={t.mailDetail} width={700}>
      <div className={styles.modalBody}>
        {mail && (
          <div style={{marginBottom: 18}}>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 6 }}>{mail.subject}</div>
            <div style={{ fontSize: 15, color: '#475569', marginBottom: 2 }}><strong>{t.sender}:</strong> {mail.sender}</div>
            <div style={{ color: '#64748b', fontSize: 14, marginBottom: 8 }}><strong>{t.date}:</strong> {mail.date}</div>
            {mail.body && (
              <div style={{ 
                color: '#334155', 
                fontSize: 16, 
                marginTop: 8, 
                background: '#e0e7ef', 
                borderRadius: 10, 
                padding: 16, 
                fontStyle: 'italic', 
                maxHeight: '30vh', 
                overflowY: 'auto', 
                whiteSpace: 'pre-line' 
              }}>
                {stripHtmlAndFooter(removeCidImages(mail.body))}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.processMailForm} style={{ 
          marginTop: 8, 
          background: 'linear-gradient(120deg,#f8fafc 60%,#e0e7ef 100%)', 
          borderRadius: 18, 
          padding: '32px 32px 28px 32px', 
          width: '100%', 
          boxShadow: '0 4px 32px rgba(30,41,59,0.10)', 
          border: '1.5px solid #e0e7ef', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 18, 
          alignItems: 'stretch', 
          minWidth: 0 
        }}>
          <div style={{
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '24px',
            background: '#fff',
            boxShadow: '0 2px 8px rgba(30,41,59,0.05)'
          }}>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '24px', width:'100%'}}>
              {[
                "quoteNo", "quoteDate", "customerProjectNo", "firstDeliveryDate", "companyName"
              ].map(col => (
                <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{fontWeight: 600, color: '#334155', fontSize: '14px'}}>{t[col]}</label>
                  <span style={{color: '#475569', fontSize: '14px'}}>
                    {col.toLowerCase().includes('date') ? formatDateInputValue(localFormData[col]) : (localFormData[col] || '-')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{display:'flex', flexDirection:'column', gap:6, marginTop:12}}>
            <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t.deadline}</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                name="deadline"
                value={formatDateInputValue(localFormData.deadline) || ''}
                onChange={handleInputChange}
                placeholder={t.deadline}
                type="date"
                style={{ 
                  borderRadius: 8, 
                  border: '1.5px solid #dbeafe', 
                  padding: '10px 14px 10px 40px', 
                  fontSize: 15, 
                  background:'#f1f5f9', 
                  color:'#1e293b', 
                  outline:'none', 
                  transition:'border 0.2s', 
                  boxShadow:'0 1px 4px rgba(30,41,59,0.04)',
                  width: '100%'
                }}
              />
              <FiCalendar 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  color: '#64748b', 
                  fontSize: '16px',
                  cursor: 'pointer',
                  transition: 'color 0.2s'
                }} 
                onClick={() => {
                  const dateInput = document.querySelector('input[name="deadline"]');
                  if (dateInput) {
                    dateInput.showPicker();
                  }
                }}
                onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                onMouseLeave={(e) => e.target.style.color = '#64748b'}
              />
            </div>
          </div>

          <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
            <button 
              type="button" 
              className={styles.saveButton} 
              style={{ 
                background:'#aaa', 
                color:'#fff', 
                fontWeight:600, 
                fontSize:16, 
                padding:'10px 28px', 
                borderRadius:10 
              }} 
              onClick={() => {
                if (onClose) onClose();
              }}
            >
              {language === 'tr' ? 'Vazgeç' : 'Cancel'}
            </button>
            <button 
              type="submit" 
              className={styles.saveButton} 
              style={{ 
                background: '#2563eb', 
                color: '#fff', 
                fontWeight: 600, 
                fontSize: 16, 
                padding: '10px 28px', 
                borderRadius: 10 
              }} 
              disabled={isSubmitting}
            >
              {language === 'tr' ? 'Kaydet' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default MailDetailModal;
