import React from 'react';
import { FiCalendar } from 'react-icons/fi';
import Modal from '../Modal.jsx';
import styles from '../OrderMailManagement.module.css';

function EditOrderModal({
  isOpen,
  onClose,
  onSave,
  language,
  t,
  formData,
  onChange,
  errors,
  showValidationErrors,
  setShowValidationErrors,
  validateForm,
  isSubmitting,
  formatDateInputValue
}) {
  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const validationErrors = validateForm ? validateForm() : {};
    if (validationErrors && Object.keys(validationErrors).length > 0) {
      // Parent owns errors state. We just trigger the flag here if provided.
      setShowValidationErrors && setShowValidationErrors(true);
      return;
    }
    setShowValidationErrors && setShowValidationErrors(false);
    await onSave();
    onClose && onClose();
  };

  return (
    <Modal open={isOpen} onClose={onClose} title={t.editWorkOrder} width={900}>
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, height: '100%', padding: '18px 32px 0 32px', background: '#f6faff', scrollbarWidth: 'thin', scrollbarColor: '#3b82f6 #e0e7ef' }}>
        <form onSubmit={handleSubmit} className={styles.processMailForm}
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
          {/* Step 1 content only */}
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: '18px 24px', width:'100%'}}>
            {['quoteNo', 'quoteDate', 'deadline', 'documentNo', 'customerProjectNo', 'firstDeliveryDate', 'revisedDelivery', 'companyName'].map(col => (
              <div key={col} style={{display:'flex', flexDirection:'column', gap:6}}>
                <label style={{fontWeight:600, color:'#334155', marginBottom:2, fontSize:15}}>
                  {col === 'quantity' ? (language === 'tr' ? 'Yıllık Adet' : 'Yearly Quantity') : t[col]}
                  <span style={{color: '#ef4444', marginLeft: 4}}>*</span>
                </label>
                {col === 'quoteNo' ? (
                  <input
                    name="quoteNo"
                    value={formData.quoteNo}
                    readOnly
                    style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', opacity: 0.7, cursor: 'not-allowed' }}
                  />
                ) : col === 'documentNo' ? (
                  <input
                    name="documentNo"
                    value={formData.documentNo || (formData.quoteNo ? `G-${formData.quoteNo}` : '')}
                    readOnly
                    style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)', opacity: 0.7, cursor: 'not-allowed' }}
                  />
                ) : col === 'revisedDelivery' ? (
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      name="revisedDelivery"
                      value={formatDateInputValue(formData.revisedDelivery) || ''}
                      onChange={onChange}
                      placeholder={t.revisedDelivery}
                      type="date"
                      style={{ 
                        borderRadius: 8, 
                        border: showValidationErrors && errors.revisedDelivery ? '2px solid #ef4444' : '1.5px solid #dbeafe', 
                        padding: '10px 14px 10px 40px', 
                        fontSize: 15, 
                        background: showValidationErrors && errors.revisedDelivery ? '#fef2f2' : '#f1f5f9', 
                        color:'#1e293b', 
                        outline:'none', 
                        transition:'border 0.2s', 
                        boxShadow: showValidationErrors && errors.revisedDelivery ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 4px rgba(30,41,59,0.04)',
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
                        const dateInput = document.querySelector('input[name="revisedDelivery"]');
                        if (dateInput) dateInput.showPicker();
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                      onMouseLeave={(e) => e.target.style.color = '#64748b'}
                    />
                  </div>
                ) : (
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      name={col}
                      value={col.toLowerCase().includes('date') || col === 'deadline' ? formatDateInputValue(formData[col]) || '' : formData[col] || ''}
                      onChange={onChange}
                      placeholder={t[col]}
                      type={col.toLowerCase().includes('date') || col === 'deadline' ? 'date' : 'text'}
                      style={{ 
                        borderRadius: 8, 
                        border: showValidationErrors && errors[col] ? '2px solid #ef4444' : '1.5px solid #dbeafe', 
                        padding: (col.toLowerCase().includes('date') || col === 'deadline') ? '10px 14px 10px 40px' : '10px 14px', 
                        fontSize: 15, 
                        background: showValidationErrors && errors[col] ? '#fef2f2' : '#f1f5f9', 
                        color:'#1e293b', 
                        outline:'none', 
                        transition:'border 0.2s', 
                        boxShadow: showValidationErrors && errors[col] ? '0 1px 4px rgba(239,68,68,0.2)' : '0 1px 4px rgba(30,41,59,0.04)',
                        width: '100%'
                      }}
                    />
                    {(col.toLowerCase().includes('date') || col === 'deadline') && (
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
                          const dateInput = document.querySelector(`input[name="${col}"]`);
                          if (dateInput) dateInput.showPicker();
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#2563eb'}
                        onMouseLeave={(e) => e.target.style.color = '#64748b'}
                      />
                    )}
                  </div>
                )}
                {showValidationErrors && errors[col] && (
                  <div style={{color: '#ef4444', fontSize: 12, marginTop: 4, fontWeight: 600}}>{errors[col]}</div>
                )}
              </div>
            ))}
          </div>

          <div style={{display:'flex', gap:14, marginTop:22, justifyContent:'center', width:'100%', gridColumn: '1 / -1'}}>
            <button type="button" className={styles.saveButton} style={{ background:'#aaa', color:'#fff', fontWeight:600, fontSize:16, padding:'10px 28px', borderRadius:10 }} onClick={onClose}>
              {language === 'tr' ? 'Vazgeç' : 'Cancel'}
            </button>
            <button 
              type="submit" 
              className={styles.saveButton} 
              style={{ 
                background:'#2563eb', 
                color:'#fff', 
                fontWeight:600, 
                fontSize:16, 
                padding:'10px 28px',
                borderRadius:10,
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                language === 'tr' ? 'Kaydediliyor...' : 'Saving...'
              ) : (
                language === 'tr' ? 'Kaydet' : 'Save'
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default EditOrderModal;
