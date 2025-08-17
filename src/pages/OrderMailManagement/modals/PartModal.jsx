import React from 'react';
import { FiCalendar } from 'react-icons/fi';
import Modal from '../Modal.jsx';
import styles from '../OrderMailManagement.module.css';

function PartModal({
  isOpen,
  onClose,
  language,
  t,
  items,
  onItemChange,
  errors,
  showValidationErrors,
  getInputStyle,
  inputStyle,
  formatDateInputValue,
  onOpenDrawings,
  onOpenOperations,
  onOpenMaterials,
  onRemoveItem,
  onAddItem,
  onValidateAndSave,
  isSubmitting
}) {
  if (!isOpen) return null;

  return (
    <Modal open={isOpen} onClose={onClose} title={t.editWorkOrder} width={900}>
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
        <form className={styles.processMailForm}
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
          <div
            style={{
              overflowX: 'auto',
              borderRadius: 18,
              background: '#f8fafc',
              marginBottom: 18,
              boxShadow: '0 1px 6px rgba(30,41,59,0.06)',
              padding: 0,
              scrollbarWidth: 'thin',
              scrollbarColor: '#3b82f6 #e0e7ef',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '140px 140px 140px 90px 90px 140px 90px 180px 180px 70px',
                border: '1.5px solid #dbeafe',
                borderRadius: 12,
                background: '#f8fafc',
                minWidth: '1300px',
              }}
            >
              {/* Başlıklar */}
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.partCode} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.oldPartCode}</div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.libalCode} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.quantity} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.batchQty} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.date} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}>{t.drawings} <span style={{color: '#ef4444', marginLeft: 2}}>*</span></div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 16, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 8px', background: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.operations}</div>
              <div style={{ fontWeight: 700, color: '#334155', fontSize: 16, textAlign: 'center', borderBottom: '1px solid #dbeafe', borderRight: '1px solid #dbeafe', padding: '16px 8px', background: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.materials}</div>
              <div style={{ fontWeight: 300, color: '#334155', fontSize: 17, textAlign: 'center', borderBottom: '1px solid #dbeafe', padding: '16px 10px', background: '#f1f5f9' }}></div>
              {/* Satırları map ile render et */}
              {items.map((item, idx) => (
                <React.Fragment key={idx}>
                  <div style={{ position: 'relative' }}>
                    <input 
                      name="partCode" 
                      value={item.partCode} 
                      onChange={e => onItemChange(idx, 'partCode', e.target.value)} 
                      style={getInputStyle(showValidationErrors && errors[`item_${idx}_partCode`])} 
                    />
                    {showValidationErrors && errors[`item_${idx}_partCode`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{errors[`item_${idx}_partCode`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input 
                      name="oldPartCode" 
                      value={item.oldPartCode || ''} 
                      onChange={e => onItemChange(idx, 'oldPartCode', e.target.value)} 
                      style={inputStyle} 
                    />
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input 
                      name="libalCode" 
                      value={item.libalCode} 
                      onChange={e => onItemChange(idx, 'libalCode', e.target.value)} 
                      style={getInputStyle(showValidationErrors && errors[`item_${idx}_libalCode`])} 
                    />
                    {showValidationErrors && errors[`item_${idx}_libalCode`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{errors[`item_${idx}_libalCode`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input 
                      name="quantity" 
                      type="number" 
                      value={item.quantity} 
                      onChange={e => onItemChange(idx, 'quantity', e.target.value)} 
                      style={getInputStyle(showValidationErrors && errors[`item_${idx}_quantity`])} 
                    />
                    {showValidationErrors && errors[`item_${idx}_quantity`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{errors[`item_${idx}_quantity`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input 
                      name="batchQty" 
                      type="number" 
                      value={item.batchQty} 
                      onChange={e => onItemChange(idx, 'batchQty', e.target.value)} 
                      style={getInputStyle(showValidationErrors && errors[`item_${idx}_batchQty`])} 
                    />
                    {showValidationErrors && errors[`item_${idx}_batchQty`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{errors[`item_${idx}_batchQty`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input 
                      name={`date_${idx}`} 
                      type="date" 
                      value={item.date} 
                      onChange={e => onItemChange(idx, 'date', e.target.value)} 
                      style={{
                        ...getInputStyle(showValidationErrors && errors[`item_${idx}_date`], true),
                        fontSize: 16
                      }} 
                    />
                    <FiCalendar 
                      style={{ 
                        position: 'absolute', 
                        left: '4px', 
                        color: '#64748b', 
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: 'color 0.2s'
                      }} 
                      onClick={() => {
                        const dateInput = document.querySelector(`input[name="date_${idx}"]`);
                        if (dateInput) {
                          dateInput.showPicker();
                        }
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                      onMouseLeave={(e) => e.target.style.color = '#64748b'}
                    />
                    {showValidationErrors && errors[`item_${idx}_date`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600}}>{errors[`item_${idx}_date`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <div
                      style={{
                        borderRight: '1px solid #dbeafe',
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        minHeight: 48,
                        cursor: 'pointer',
                        background: showValidationErrors && errors[`item_${idx}_drawings`] ? '#fef2f2' : '#f8fafc',
                        padding: '8px 6px',
                        border: showValidationErrors && errors[`item_${idx}_drawings`] ? '2px solid #ef4444' : 'none',
                        borderRadius: showValidationErrors && errors[`item_${idx}_drawings`] ? '4px' : '0'
                      }}
                      onClick={() => onOpenDrawings(idx)}
                    >
                      {item.drawings && item.drawings.length > 0 ? (
                        <>
                          <img
                            src={item.drawings[0].drawing_path ? `http://localhost:5000${item.drawings[0].drawing_path}` : ''}
                            alt={item.drawings[0].drawing_no || 'Çizim'}
                            style={{ width: 24, height: 24, objectFit: 'cover', borderRadius: 3, border: '1px solid #dbeafe', cursor: 'pointer' }}
                          />
                          {item.drawings.length > 1 && (
                            <span style={{ marginLeft: 4, fontSize: 12, color: '#2563eb', background: '#e0e7ef', borderRadius: 6, padding: '2px 6px', fontWeight: 600 }}>
                              +{item.drawings.length - 1}
                            </span>
                          )}
                        </>
                      ) : (
                        <span style={{ color: showValidationErrors && errors[`item_${idx}_drawings`] ? '#ef4444' : '#aaa', fontSize: 13, fontWeight: showValidationErrors && errors[`item_${idx}_drawings`] ? 600 : 400 }}>Yok</span>
                      )}
                    </div>
                    {showValidationErrors && errors[`item_${idx}_drawings`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600, textAlign: 'center'}}>{errors[`item_${idx}_drawings`]}</div>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <div
                      style={{
                        borderRight: '1px solid #dbeafe',
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        minHeight: 48,
                        cursor: 'pointer',
                        background: showValidationErrors && errors[`item_${idx}_operations`] ? '#fef2f2' : '#f8fafc',
                        padding: '8px 6px',
                        border: showValidationErrors && errors[`item_${idx}_operations`] ? '2px solid #ef4444' : 'none',
                        borderRadius: showValidationErrors && errors[`item_${idx}_operations`] ? '4px' : '0'
                      }}
                      onClick={() => onOpenOperations(idx)}
                    >
                      {item.operations && item.operations.length > 0 ? (
                        <>
                          <span style={{ color: '#2563eb', fontWeight: 600, fontSize: 13 }}>{item.operations.length} Op</span>
                        </>
                      ) : (
                        <span style={{ color: showValidationErrors && errors[`item_${idx}_operations`] ? '#ef4444' : '#aaa', fontSize: 11, fontWeight: showValidationErrors && errors[`item_${idx}_operations`] ? 600 : 400 }}>Yok</span>
                      )}
                    </div>
                    {showValidationErrors && errors[`item_${idx}_operations`] && (
                      <div style={{color: '#ef4444', fontSize: 11, marginTop: 4, fontWeight: 600, textAlign: 'center'}}>{errors[`item_${idx}_operations`]}</div>
                    )}
                  </div>
                  <div
                    style={{
                      borderRight: '1px solid #dbeafe',
                      textAlign: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      minHeight: 48,
                      cursor: 'pointer',
                      background: '#f8fafc',
                      padding: '8px 6px'
                    }}
                    onClick={() => onOpenMaterials(item)}
                    title="Malzeme Bilgileri"
                  >
                    <span style={{ color: '#3b82f6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2, fontSize: 11 }}>
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" /></svg>
                      {t.materials}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 60, width: 70 }}>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(idx)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        padding: '6px 12px',
                        fontWeight: 600,
                        fontSize: 12,
                        cursor: 'pointer',
                        minWidth: '50px',
                        minHeight: '32px'
                      }}
                    >
                      Sil
                    </button>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
          {/* Satır ekle butonu */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
            <button type="button" className={styles.saveButton} style={{ background: '#22c55e', color: '#fff', fontWeight: 700, fontSize: 16, padding: '8px 24px', borderRadius: 10 }} onClick={onAddItem}>
              + Parça Ekle
            </button>
          </div>
          <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
            <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={onClose}>
              {language === 'tr' ? 'Vazgeç' : 'Cancel'}
            </button>
            <button type="button" className={styles.saveButton} style={{ background: '#2563eb', color: '#fff', fontWeight: 600, fontSize: 16, padding: '10px 28px', borderRadius: 10 }} disabled={isSubmitting} onClick={onValidateAndSave}>
              {language === 'tr' ? 'Kaydet' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default PartModal;
