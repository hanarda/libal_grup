import React from 'react';
import { FiX } from 'react-icons/fi';
import styles from './OrderMailManagement.module.css';

const MailDetailModal = ({
  open,
  mail,
  onClose,
  language,
  stripHtmlAndFooter,
  removeCidImages,
  t,
  formData,
  handleFormChange,
  handleFormSubmit,
  isSubmitting,
  formatDateInputValue,
  drawings,
  handleDrawingChange,
  handleAddDrawing,
  handleRemoveDrawing,
}) => {
  if (!open || !mail) return null;
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ minWidth: 600, maxWidth: 900, width: '98%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '90vh', minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px 18px 32px', borderBottom: '1.5px solid #dbeafe', background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)', borderTopLeftRadius: 18, borderTopRightRadius: 18, minHeight: 56 }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22, color: '#1e293b', letterSpacing: 0.5, textAlign: 'left' }}>{language === 'tr' ? 'Mail Detayı' : 'Mail Detail'}</h2>
          <button className={styles.closeButton} onClick={onClose} type="button" style={{ background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: '#64748b', zIndex: 2, marginLeft: 16 }} title="Kapat">
            <FiX />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
          <style>{`::-webkit-scrollbar{width:7px;}::-webkit-scrollbar-thumb{background:#3b82f6;border-radius:6px;}::-webkit-scrollbar-track{background:#e0e7ef;}`}</style>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b', marginBottom: 6 }}>{mail.subject}</div>
          <div style={{ fontSize: 15, color: '#475569', marginBottom: 2 }}><strong>Kimden:</strong> {mail.sender}</div>
          <div style={{ color: '#64748b', fontSize: 14, marginBottom: 8 }}><strong>Tarih:</strong> {mail.date}</div>
          {mail.body && (
            <div style={{
              color: '#334155',
              fontSize: 16,
              marginTop: 8,
              background: '#e0e7ef',
              borderRadius: 10,
              padding: 16,
              fontStyle: 'italic',
              maxHeight: '50vh',
              overflowY: 'auto',
              overflowX: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'pre-line',
              scrollbarWidth: 'thin',
              scrollbarColor: '#3b82f6 #e0e7ef'
            }}>
              {stripHtmlAndFooter(removeCidImages(mail.body))}
            </div>
          )}
          <form onSubmit={handleFormSubmit} className={styles.processMailForm} 
            style={{ 
              marginTop: 28, 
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
            }}
          >
            <div style={{
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '24px',
                background: '#fff',
                boxShadow: '0 2px 8px rgba(30,41,59,0.05)'
            }}>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap: '24px', width:'100%'}}>
                {[
                  "quoteNo", "quoteDate", "deadline", "customerProjectNo", "firstDeliveryDate", "companyName"
                ].map(col => {
                  return (
                    <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{fontWeight: 600, color: '#334155', fontSize: '14px'}}>{t[col]}</label>
                      <span style={{color: '#475569', fontSize: '14px'}}>
                        {col.toLowerCase().includes('date') ? formatDateInputValue(formData[col]) : (formData[col] || '-')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div key="projectNo" style={{display:'flex', flexDirection:'column', gap:6}}>
              <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t['projectNo']}</label>
              <input
                  name="projectNo"
                  value={formData['projectNo'] || ''}
                  onChange={handleFormChange}
                  placeholder={t['projectNo']}
                  type='text'
                  style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
              />
            </div>
            {/* Çoklu resim ve adet alanı GİZLENDİ */}
            {/*
            <div style={{gridColumn:'1 / -1', marginTop: 12}}>
              <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{t.drawingNo} + {t.quantity}</label>
              {drawings.map((d, idx) => (
                <div key={idx} style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={e => {
                      const file = e.target.files[0];
                      handleDrawingChange(idx, 'file', file);
                    }}
                    style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '7px 10px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', minWidth: 180 }}
                  />
                  <input
                    type="number"
                    min={1}
                    value={d.quantity}
                    onChange={e => handleDrawingChange(idx, 'quantity', e.target.value)}
                    placeholder={t.quantity}
                    style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '7px 10px', fontSize: 15, width: 80, background:'#f1f5f9', color:'#1e293b', outline:'none' }}
                  />
                  {drawings.length > 1 && (
                    <button type="button" onClick={() => handleRemoveDrawing(idx)} style={{ background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'6px 10px', fontWeight:700, fontSize:15, cursor:'pointer' }}>Sil</button>
                  )}
                  {d.file && typeof d.file === 'object' && (
                    <img src={URL.createObjectURL(d.file)} alt="Preview" style={{ maxWidth: 40, maxHeight: 40, borderRadius: 6, border: '1.5px solid #dbeafe', objectFit: 'cover', marginLeft: 8 }} />
                  )}
                </div>
              ))}
              <button type="button" onClick={handleAddDrawing} style={{ background:'#2563eb', color:'#fff', border:'none', borderRadius:8, padding:'7px 18px', fontWeight:700, fontSize:15, cursor:'pointer', marginTop:4 }}>{language === 'tr' ? 'Yeni Resim Ekle' : 'Add Drawing'}</button>
            </div>
            */}
            <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
              <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={onClose}>
                {language === 'tr' ? 'Vazgeç' : 'Cancel'}
              </button>
              <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
export default MailDetailModal; 