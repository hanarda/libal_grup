import React from 'react';
import { FiX } from 'react-icons/fi';
import styles from './OrderMailManagement.module.css';

const EditOrderModal = ({
  open,
  formData,
  onChange,
  onSubmit,
  onCancel,
  step,
  setStep,
  t,
  isSubmitting,
  handleItemChange,
  handleAddItem,
  handleRemoveItem,
  editFormData,
  inputStyle,
  openDrawingsModalItemIndex,
  setOpenDrawingsModalItemIndex,
  language
}) => {
  if (!open) return null;
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} style={{ minWidth: 600, maxWidth: 1100, width: '99%', borderRadius: 18, boxShadow: '0 12px 48px rgba(30,41,59,0.18)', padding: 0, overflow: 'hidden', background: '#fff', position: 'relative', maxHeight: '90vh', minHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px 18px 32px', borderBottom: '1.5px solid #dbeafe', background: 'linear-gradient(90deg,#e0e7ff 0%,#f0f9ff 100%)', borderTopLeftRadius: 18, borderTopRightRadius: 18, minHeight: 56 }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22, color: '#1e293b', letterSpacing: 0.5, textAlign: 'left' }}>{t.editWorkOrder}</h2>
          <button className={styles.closeButton} onClick={onCancel} type="button" style={{ background: 'transparent', border: 'none', fontSize: 28, cursor: 'pointer', color: '#64748b', zIndex: 2, marginLeft: 16 }} title="Kapat">
            <FiX />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
          <form onSubmit={onSubmit} className={styles.processMailForm} 
            style={{ 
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
            }}
          >
            {step === 1 && (
              <>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: '18px 24px', width:'100%'}}>
                  {['quoteNo', 'quoteDate', 'deadline', 'documentNo', 'projectNo', 'customerProjectNo', 'firstDeliveryDate', 'revisedDelivery', 'companyName', 'productName', 'euroRate', 'dollarRate', 'poundRate'].map(col => (
                    <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                      <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>{col === 'quantity' ? (language === 'tr' ? 'Yıllık Adet' : 'Yearly Quantity') : t[col]}</label>
                      {col === "quoteNo" ? (
                        <input
                          name="quoteNo"
                          value={formData.quoteNo}
                          readOnly
                          style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', opacity: 0.7, cursor: 'not-allowed' }}
                        />
                      ) : col === 'revisedDelivery' ? (
                        <input
                          name="revisedDelivery"
                          value={formData.revisedDelivery || ''}
                          onChange={onChange}
                          placeholder={t.revisedDelivery}
                          type="date"
                          style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                        />
                      ) : (
                        <input
                          name={col}
                          value={formData[col] || ''}
                          onChange={onChange}
                          placeholder={t[col]}
                          type={col.toLowerCase().includes('date') ? 'date' : 'text'}
                          style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                  <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={onCancel}>
                    {language === 'tr' ? 'Vazgeç' : 'Cancel'}
                  </button>
                  <button type="button" className={styles.saveButton} style={{ background:'#2563eb', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setStep(2)}>
                    {language === 'tr' ? 'İlerle' : 'Next'}
                  </button>
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    border: '1.5px solid #dbeafe',
                    borderRadius: 12,
                    background: '#f8fafc',
                    marginBottom: 18,
                    overflow: 'hidden',
                  }}
                >
                  {/* Başlıklar */}
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Part Code</div>
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Libal Code</div>
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Yearly Quantity</div>
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Batch Qty</div>
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Date</div>
                  <div style={{ fontWeight: 600, color: '#334155', fontSize: 15, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}>Çizimler</div>
                  <div style={{ borderBottom: '1px solid #dbeafe', padding: '14px 0', background: '#f1f5f9' }}></div>
                  {/* Satırları map ile render et */}
                  {editFormData.items.map((item, idx) => (
                    <React.Fragment key={idx}>
                      <input name="partCode" value={item.partCode} onChange={e => handleItemChange(idx, 'partCode', e.target.value)} style={inputStyle} />
                      <input name="libalCode" value={item.libalCode} onChange={e => handleItemChange(idx, 'libalCode', e.target.value)} style={inputStyle} />
                      <input name="quantity" type="number" value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', e.target.value)} style={inputStyle} />
                      <input name="batchQty" type="number" value={item.batchQty} onChange={e => handleItemChange(idx, 'batchQty', e.target.value)} style={inputStyle} />
                      <input name="date" type="date" value={item.date} onChange={e => handleItemChange(idx, 'date', e.target.value)} style={{...inputStyle, minWidth:0, width:'100%', fontSize:15, padding:'8px 4px'}} />
                      <div
                        style={{
                          borderRight: '1px solid #dbeafe',
                          textAlign: 'center',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          minHeight: 40,
                          cursor: 'pointer',
                          background: '#f8fafc',
                          padding: '4px 0'
                        }}
                        onClick={() => setOpenDrawingsModalItemIndex(idx)}
                      >
                        {item.drawings && item.drawings.length > 0 ? (
                          <>
                            <img
                              src={item.drawings[0].drawing_path ? `http://localhost:5000${item.drawings[0].drawing_path}` : ''}
                              alt={item.drawings[0].drawing_no || 'Çizim'}
                              style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, border: '1.5px solid #dbeafe', cursor: 'pointer' }}
                            />
                            {item.drawings.length > 1 && (
                              <span style={{ marginLeft: 6, fontSize: 13, color: '#2563eb', background: '#e0e7ef', borderRadius: 8, padding: '2px 8px', fontWeight: 600 }}>
                                +{item.drawings.length - 1}
                              </span>
                            )}
                          </>
                        ) : (
                          <span style={{ color: '#aaa', fontSize: 13 }}>Yok</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          style={{
                            background: '#ef4444',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 6,
                            padding: '4px 10px',
                            fontWeight: 700,
                            fontSize: 15,
                            cursor: 'pointer'
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
                {/* Satır ekle butonu */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                  <button type="button" className={styles.saveButton} style={{ background: '#22c55e', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 24px', borderRadius: 10 }} onClick={handleAddItem}>
                    + Satır Ekle
                  </button>
                </div>
                <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
                  <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={() => setStep(1)}>
                    {language === 'tr' ? 'Geri' : 'Back'}
                  </button>
                  <button type="submit" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting}>{language === 'tr' ? 'Kaydet' : 'Save'}</button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
export default EditOrderModal; 