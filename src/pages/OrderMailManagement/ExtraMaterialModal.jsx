import React from 'react';
import { FiX, FiEdit, FiCheckCircle } from 'react-icons/fi';
import styles from './OrderMailManagement.module.css';

const ExtraMaterialModal = ({
  open,
  onClose,
  language,
  extraFieldsEditMode,
  extraFieldsDraft,
  setExtraFieldsDraft,
  extraFieldColumns,
  dynamicProperties,
  setDynamicProperties,
  newPropertyName,
  setNewPropertyName,
  selectedGridMaterialTypeId,
  setSelectedGridMaterialTypeId,
  materialTypes,
  showAddMaterialType,
  setShowAddMaterialType,
  newMaterialTypeName,
  setNewMaterialTypeName,
  handleAddMaterialType,
  allExtraFields,
  extraFieldsPage,
  setExtraFieldsPage,
  handleExtraFieldsEdit,
  handleExtraFieldsSave,
  currentEuroRate
}) => {
  if (!open) return null;
  // Kartları iki sayfaya eşit böl
  const half = Math.ceil(extraFieldColumns.length / 2);
  const page1Fields = extraFieldColumns.slice(0, half);
  const page2Fields = extraFieldColumns.slice(half);
  const baseFields = extraFieldsPage === 1 ? page1Fields : page2Fields;
  let allFields;
  if (extraFieldsPage === 1) {
    const kesitIdx = baseFields.findIndex(f => f.key === 'kesit');
    allFields = [
      ...baseFields.slice(0, kesitIdx + 1),
      ...dynamicProperties.map((prop, idx) => ({
        key: `dynamic_${idx}`,
        label: { tr: prop.measureName, en: prop.measureName },
        type: 'text',
        isDynamic: true,
        value: prop.value,
        idx,
      })),
      ...baseFields.slice(kesitIdx + 1),
      { key: 'add_dynamic', isAddDynamic: true }
    ];
  } else {
    allFields = [...baseFields];
  }
  const inputStyle = {
    borderRadius: 8,
    border: '1.5px solid #dbeafe',
    padding: '10px 14px',
    fontSize: 15,
    background: '#f1f5f9',
    color: '#1e293b',
    outline: 'none',
    transition: 'border 0.2s',
    boxShadow: '0 1px 4px rgba(30,41,59,0.04)'
  };
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} style={{ background: '#fff', borderRadius: 22, boxShadow: '0 8px 40px rgba(37,99,235,0.18)', padding: 0, maxWidth: '100vw', width: '66vw', minWidth: 320, maxHeight: '90vh', overflowY: 'auto', border: '2px solid #dbeafe', position: 'relative' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)', padding: '22px 38px 18px 38px', display: 'flex', alignItems: 'center', gap: 16, borderBottom: '1.5px solid #dbeafe' }}>
          <FiEdit style={{ color: '#fff', fontSize: 28 }} />
          <h3 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: 0.5 }}>
            {language === 'tr' ? 'Ek Malzeme Bilgileri' : 'Extra Material Info'}
          </h3>
          <button onClick={onClose} style={{marginLeft:'auto', background:'none', border:'none', color:'#fff', fontSize:28, cursor:'pointer'}}><FiX /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 28, padding: '38px 38px 0 38px', minWidth: 320, maxWidth: '100%' }}>
          {extraFieldsPage === 1 && (
            <>
              <div style={{ background: '#f6faff', borderRadius: 18, padding: '38px 38px', marginBottom: 24, boxShadow: '0 2px 12px rgba(30,41,59,0.07)', border: '2px solid #dbeafe', width: '100%', maxWidth: '100%', gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[0].label[language]}</label>
                  <input
                    type="text"
                    value={extraFieldsDraft.orjMalz || ''}
                    disabled={!extraFieldsEditMode}
                    placeholder={language === 'tr' ? 'Orijinal malzeme türünü giriniz' : 'Enter original material type'}
                    onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, orjMalz: e.target.value }))}
                    style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                  />
                  <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Siparişte istenen orijinal malzeme türünü giriniz.' : 'Enter the original material type requested in the order.'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[1].label[language]}</label>
                  <input
                    type="text"
                    value={extraFieldsDraft.islem || ''}
                    disabled={!extraFieldsEditMode}
                    placeholder={language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem' : 'Special conditions or heat treatment'}
                    onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, islem: e.target.value }))}
                    style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                  />
                  <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem gereksinimlerini belirtiniz.' : 'Specify special conditions or heat treatment requirements for the material.'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[2].label[language]}</label>
                  <input
                    type="text"
                    value={extraFieldsDraft.alternatif || ''}
                    disabled={!extraFieldsEditMode}
                    placeholder={language === 'tr' ? 'Varsa önerilen alternatif malzeme' : 'Recommended alternative material (if any)'}
                    onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, alternatif: e.target.value }))}
                    style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                  />
                  <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Varsa önerilen alternatif malzeme türünü giriniz.' : 'Enter the recommended alternative material type, if any.'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontWeight: 600, color: '#334155', fontSize: 15 }}>{extraFieldColumns[3].label[language]}</label>
                  <input
                    type="text"
                    value={extraFieldsDraft.oneri || ''}
                    disabled={!extraFieldsEditMode || !(extraFieldsDraft.alternatif && extraFieldsDraft.alternatif.trim())}
                    placeholder={language === 'tr' ? 'Alternatif malzeme için ek şartlar' : 'Additional conditions for alternative material'}
                    onChange={e => extraFieldsEditMode && setExtraFieldsDraft(prev => ({ ...prev, oneri: e.target.value }))}
                    style={{ borderRadius: 8, border: '2px solid #2563eb', padding: '10px 14px', fontSize: 17, background: '#fff', color: '#1e293b', outline: 'none', fontWeight: 700, width: '100%' }}
                  />
                  <span style={{ color: '#64748b', fontSize: 13 }}>{language === 'tr' ? 'Alternatif malzeme için ek şartları belirtiniz.' : 'Specify additional conditions for the alternative material.'}</span>
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                  {language === 'tr' ? 'Kesit Tipi' : 'Section Type'}
                </label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    value={selectedGridMaterialTypeId}
                    onChange={e => setSelectedGridMaterialTypeId(e.target.value)}
                    style={{ borderRadius: 10, border: '2px solid #2563eb', padding: '10px 16px', fontSize: 16, background: '#f3f4f6', color: '#1e293b', outline: 'none', fontWeight: 600 }}
                  >
                    <option value="">{language === 'tr' ? 'Seçiniz' : 'Select'}</option>
                    {materialTypes.map(mt => (
                      <option key={mt.Id} value={mt.Id}>{mt.Name}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => setShowAddMaterialType(v => !v)} disabled={!extraFieldsEditMode} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 16, cursor: extraFieldsEditMode ? 'pointer' : 'not-allowed' }}>
                    +
                  </button>
                  {showAddMaterialType && (
                    <>
                      <input
                        type="text"
                        value={newMaterialTypeName}
                        onChange={e => setNewMaterialTypeName(e.target.value)}
                        placeholder={language === 'tr' ? 'Yeni madde cinsi...' : 'New material type...'}
                        style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '8px 12px', fontSize: 15, background:'#f1f5f9', color:'#1e293b', outline:'none', minWidth: 180, flex: 1, marginTop: 8 }}
                      />
                      <button type="button" onClick={handleAddMaterialType} style={{ background: '#22c55e', color: '#fff', minWidth: 80, padding: '8px 18px', fontWeight: 700, fontSize: 15, marginLeft: 4, marginTop: 8 }}>
                        {language === 'tr' ? 'Ekle' : 'Add'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
          {allFields.map(col => {
            if (col.isDynamic) {
              return (
                <div
                  key={col.key}
                  style={{
                    background: '#fff',
                    borderRadius: 16,
                    boxShadow: extraFieldsEditMode ? '0 4px 24px rgba(37,99,235,0.13)' : '0 2px 10px rgba(30,41,59,0.07)',
                    padding: '22px 18px 18px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    border: extraFieldsEditMode ? '2px solid #2563eb' : '2px solid #e0e7ef',
                    transition: 'border 0.2s, box-shadow 0.2s, transform 0.2s',
                    transform: extraFieldsEditMode ? 'scale(1.03)' : 'scale(1)',
                    minWidth: 0,
                  }}
                >
                  <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                    {col.label[language]}
                  </label>
                  <input
                    type={col.type === 'number' ? 'number' : 'text'}
                    value={dynamicProperties[col.idx]?.value || ''}
                    disabled={!extraFieldsEditMode}
                    placeholder={col.label[language]}
                    onChange={e => {
                      if (!extraFieldsEditMode) return;
                      setDynamicProperties(props => props.map((p, i) => i === col.idx ? { ...p, value: e.target.value } : p));
                    }}
                    style={{
                      borderRadius: 10,
                      border: extraFieldsEditMode ? '2px solid #2563eb' : '1.5px solid #d1d5db',
                      padding: '14px 16px',
                      fontSize: 16,
                      background: extraFieldsEditMode ? '#e0e7ef' : '#f3f4f6',
                      color: '#1e293b',
                      outline: 'none',
                      fontWeight: 600,
                    }}
                  />
                </div>
              );
            }
            if (col.isAddDynamic) {
              return (
                <div
                  key={col.key}
                  style={{
                    background: '#f1f5f9',
                    borderRadius: 16,
                    boxShadow: '0 2px 10px rgba(30,41,59,0.07)',
                    padding: '22px 18px 18px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    border: '2px dashed #2563eb',
                    minWidth: 0,
                    alignItems: 'stretch',
                  }}
                >
                  <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                    {language === 'tr' ? 'Özellik adı' : 'Property name'}
                  </label>
                  <input
                    type="text"
                    value={newPropertyName}
                    onChange={e => setNewPropertyName(e.target.value)}
                    placeholder={language === 'tr' ? 'Özellik adı...' : 'Property name...'}
                    style={{ borderRadius: 8, border: '1.5px solid #dbeafe', padding: '10px 14px', fontSize: 15, background:'#fff', color:'#1e293b', outline:'none', transition:'border 0.2s', boxShadow:'0 1px 4px rgba(30,41,59,0.04)' }}
                    onKeyDown={async e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                          await handleAddMaterialType();
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                        await handleAddMaterialType();
                      }
                    }}
                    style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 6 }}
                  >
                    {language === 'tr' ? 'Ekle' : 'Add'}
                  </button>
                </div>
              );
            }
            if (["orjMalz","islem","alternatif","oneri"].includes(col.key)) {
              return null;
            }
            return (
              <div
                key={col.key}
                style={{
                  background: '#fff',
                  borderRadius: 16,
                  boxShadow: extraFieldsEditMode ? '0 4px 24px rgba(37,99,235,0.13)' : '0 2px 10px rgba(30,41,59,0.07)',
                  padding: '22px 18px 18px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  border: extraFieldsEditMode ? '2px solid #2563eb' : '2px solid #e0e7ef',
                  transition: 'border 0.2s, box-shadow 0.2s, transform 0.2s',
                  transform: extraFieldsEditMode ? 'scale(1.03)' : 'scale(1)',
                  minWidth: 0,
                }}
              >
                <label style={{ fontWeight: 700, color: '#2563eb', fontSize: 16, marginBottom: 2, letterSpacing: 0.2 }}>
                  {col.label[language]}
                </label>
                <input
                  type={col.type === 'number' ? 'number' : 'text'}
                  value={extraFieldsDraft[col.key] || ''}
                  disabled={!extraFieldsEditMode}
                  placeholder={col.label[language]}
                  onChange={e => {
                    if (!extraFieldsEditMode) return;
                    if (col.key === 'fiyatTL') {
                      const priceTL = parseFloat(e.target.value.replace(',', '.'));
                      const euroRate = parseFloat(currentEuroRate || '');
                      let fiyatEuro = '';
                      if (!isNaN(priceTL) && !isNaN(euroRate) && euroRate > 0) {
                        fiyatEuro = (priceTL / euroRate).toFixed(2);
                      }
                      setExtraFieldsDraft(prev => ({ ...prev, fiyatTL: e.target.value, fiyatEuro }));
                    } else {
                      setExtraFieldsDraft(prev => ({ ...prev, [col.key]: e.target.value }));
                    }
                  }}
                  style={{
                    borderRadius: 10,
                    border: extraFieldsEditMode ? '2px solid #2563eb' : '1.5px solid #d1d5db',
                    padding: '14px 16px',
                    fontSize: 16,
                    background: extraFieldsEditMode ? '#e0e7ef' : '#f3f4f6',
                    color: '#1e293b',
                    outline: 'none',
                    fontWeight: 600,
                  }}
                />
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 32 }}>
          <button
            onClick={() => setExtraFieldsPage(1)}
            disabled={extraFieldsPage === 1}
            style={{
              background: extraFieldsPage === 1 ? '#dbeafe' : '#2563eb',
              color: extraFieldsPage === 1 ? '#64748b' : '#fff',
              fontWeight: 700,
              fontSize: 16,
              padding: '10px 32px',
              borderRadius: 10,
              border: 'none',
              cursor: extraFieldsPage === 1 ? 'default' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {language === 'tr' ? 'Sayfa 1' : 'Page 1'}
          </button>
          <button
            onClick={() => setExtraFieldsPage(2)}
            disabled={extraFieldsPage === 2}
            style={{
              background: extraFieldsPage === 2 ? '#dbeafe' : '#2563eb',
              color: extraFieldsPage === 2 ? '#64748b' : '#fff',
              fontWeight: 700,
              fontSize: 16,
              padding: '10px 32px',
              borderRadius: 10,
              border: 'none',
              cursor: extraFieldsPage === 2 ? 'default' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {language === 'tr' ? 'Sayfa 2' : 'Page 2'}
          </button>
        </div>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'flex-end', marginTop: 32, padding: '0 38px' }}>
          {!extraFieldsEditMode ? (
            <button
              className={styles.saveButton}
              style={{ background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)', color: '#fff', fontWeight: 800, fontSize: 18, padding: '13px 48px', borderRadius: 12, boxShadow: '0 2px 12px rgba(37,99,235,0.10)', border: 'none', letterSpacing: 0.3, display: 'flex', alignItems: 'center', gap: 10 }}
              onClick={handleExtraFieldsEdit}
            >
              <FiEdit style={{ fontSize: 20 }} /> {language === 'tr' ? 'Düzenle' : 'Edit'}
            </button>
          ) : (
            <>
              <button
                className={styles.saveButton}
                style={{ background: 'linear-gradient(90deg, #64748b 0%, #94a3b8 100%)', color: '#fff', fontWeight: 700, fontSize: 17, padding: '13px 36px', borderRadius: 12, border: 'none', display: 'flex', alignItems: 'center', gap: 8 }}
                onClick={() => {
                  setExtraFieldsDraft({});
                  handleExtraFieldsEdit();
                }}
              >
                <FiX style={{ fontSize: 19 }} /> {language === 'tr' ? 'Vazgeç' : 'Cancel'}
              </button>
              <button
                className={styles.saveButton}
                style={{ background: 'linear-gradient(90deg, #22c55e 0%, #4ade80 100%)', color: '#fff', fontWeight: 800, fontSize: 18, padding: '13px 48px', borderRadius: 12, boxShadow: '0 2px 12px rgba(34,197,94,0.10)', border: 'none', display: 'flex', alignItems: 'center', gap: 10 }}
                onClick={handleExtraFieldsSave}
              >
                <FiCheckCircle style={{ fontSize: 20 }} /> {language === 'tr' ? 'Kaydet' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
export default ExtraMaterialModal; 