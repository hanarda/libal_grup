import React from 'react';
import { FiX, FiPlus } from 'react-icons/fi';
import styles from '../OrderMailManagement.module.css';

const OperationsManagementModal = ({
  isOpen,
  onClose,
  language,
  operationsLoading,
  operationsError,
  operationColumns,
  editFormData,
  openOperationsModalItemIndex,
  processes,
  handleOperationInputChange,
  handleMarkDeleteOperation,
  handleAddOperation,
  handleSaveOperations,
  handleCloseOperationsModalWithErrorClear
}) => {
  if (!isOpen) return null;

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(30,41,59,0.75)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'fadeIn 0.18s'
      }} 
      onClick={handleCloseOperationsModalWithErrorClear}
    >
      <div 
        style={{
          background: '#fff',
          borderRadius: 'var(--border-radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          minWidth: 800,
          maxWidth: 1400,
          width: '90vw',
          maxHeight: '85vh',
          overflowY: 'auto',
          position: 'relative',
          animation: 'modalSlideIn 0.3s ease'
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={handleCloseOperationsModalWithErrorClear} 
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'none',
            border: 'none',
            fontSize: 24,
            cursor: 'pointer',
            color: '#64748b',
            padding: 8,
            borderRadius: '50%',
            transition: 'all 0.2s ease',
            zIndex: 10
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#fee2e2';
            e.target.style.color = '#dc2626';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'none';
            e.target.style.color = '#64748b';
          }}
        >
          <FiX />
        </button>
        
        {/* Header */}
        <div style={{
          padding: '24px 32px 20px 32px',
          borderBottom: '1px solid var(--border-color)',
          background: 'linear-gradient(90deg, var(--primary-color) 0%, #60a5fa 100%)',
          color: '#fff',
          borderTopLeftRadius: 'var(--border-radius-lg)',
          borderTopRightRadius: 'var(--border-radius-lg)'
        }}>
          <h3 style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '-0.025em'
          }}>
            {language === 'tr' ? 'Operasyonlar Yönetimi' : 'Operations Management'}
          </h3>
          <p style={{
            margin: '4px 0 0 0',
            fontSize: '14px',
            color: 'rgba(255,255,255,0.9)',
            fontWeight: 400
          }}>
            {language === 'tr' ? 'Parça operasyonlarını düzenleyin ve yönetin' : 'Edit and manage part operations'}
          </p>
        </div>
        
        {/* Content */}
        <div style={{ 
          padding: '32px',
          background: 'var(--background-light)',
          borderBottomLeftRadius: 'var(--border-radius-lg)',
          borderBottomRightRadius: 'var(--border-radius-lg)'
        }}>
          {operationsLoading ? (
            <div style={{
              textAlign: 'center',
              color: 'var(--primary-color)',
              fontWeight: 600,
              fontSize: 16,
              margin: '40px 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16
            }}>
              <div style={{
                width: 32,
                height: 32,
                border: '3px solid #e2e8f0',
                borderTop: '3px solid var(--primary-color)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              {language === 'tr' ? 'Operasyonlar yükleniyor...' : 'Loading operations...'}
            </div>
          ) : operationsError ? (
            <div style={{
              textAlign: 'center',
              color: 'var(--error-color)',
              fontWeight: 600,
              fontSize: 16,
              margin: '40px 0',
              padding: '20px',
              background: '#fef2f2',
              borderRadius: 'var(--border-radius)',
              border: '1px solid #fecaca'
            }}>
              {operationsError}
            </div>
          ) : (
            <div style={{width: '100%'}}>
              {/* Table Container */}
              <div style={{
                background: '#fff',
                borderRadius: 'var(--border-radius-lg)',
                border: '1px solid var(--border-color)',
                overflow: 'hidden',
                marginBottom: 24,
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{
                  overflowX: 'auto',
                  maxHeight: '400px',
                  overflowY: 'auto'
                }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'separate',
                    borderSpacing: 0,
                    background: '#fff'
                  }}>
                    <thead style={{
                      position: 'sticky',
                      top: 0,
                      zIndex: 10
                    }}>
                      <tr>
                        {operationColumns.map(col => (
                          <th key={col.key} style={{
                            background: 'var(--background-light)',
                            color: 'var(--text-primary)',
                            fontWeight: 600,
                            fontSize: 13,
                            padding: '16px 12px',
                            borderBottom: '1px solid var(--border-color)',
                            textAlign: 'left',
                            whiteSpace: 'nowrap',
                            minWidth: 120
                          }}>
                            {col.label}
                          </th>
                        ))}
                        <th style={{
                          background: 'var(--background-light)',
                          color: 'var(--text-primary)',
                          fontWeight: 600,
                          fontSize: 13,
                          padding: '16px 12px',
                          borderBottom: '1px solid var(--border-color)',
                          textAlign: 'center',
                          minWidth: 100
                        }}>
                          {language === 'tr' ? 'İşlem' : 'Action'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {editFormData.items[openOperationsModalItemIndex].operations && 
                      editFormData.items[openOperationsModalItemIndex].operations.filter(op => !op._deleted).length > 0 ? (
                        editFormData.items[openOperationsModalItemIndex].operations.map((op, i) => !op._deleted && (
                          <tr key={op.id || i} style={{
                            transition: 'background-color 0.2s ease'
                          }}>
                            {operationColumns.map(col => (
                              <td key={col.key} style={{
                                padding: '12px',
                                borderBottom: '1px solid var(--border-color)',
                                background: '#fff',
                                verticalAlign: 'middle'
                              }}>
                                {col.key === 'processId' ? (
                                  <select
                                    value={op[col.key] || ''}
                                    onChange={e => handleOperationInputChange(i, col.key, e.target.value)}
                                    style={{
                                      borderRadius: 'var(--border-radius)',
                                      border: '2px solid var(--border-color)',
                                      padding: '10px 12px',
                                      fontSize: 14,
                                      width: '100%',
                                      background: '#fff',
                                      color: 'var(--text-primary)',
                                      outline: 'none',
                                      transition: 'all 0.2s ease',
                                      minWidth: 0
                                    }}
                                    onFocus={(e) => {
                                      e.target.style.borderColor = 'var(--primary-color)';
                                      e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                      e.target.style.borderColor = 'var(--border-color)';
                                      e.target.style.boxShadow = 'none';
                                    }}
                                  >
                                    <option value="">{language === 'tr' ? 'Operasyon Seçin' : 'Select Operation'}</option>
                                    {processes.map(process => (
                                      <option key={process.ID} value={process.ID}>
                                        {process.processName}
                                      </option>
                                    ))}
                                  </select>
                                ) : col.key === 'kayipliSurec' ? (
                                  <input
                                    type="text"
                                    value={op[col.key] || ''}
                                    readOnly
                                    onClick={(e) => {
                                      if ((!op.islemeSuresi || !op.verim) && op.islemeSuresi !== 0 && op.verim !== 0) {
                                        e.preventDefault();
                                        // Show toast notification
                                      }
                                    }}
                                    style={{
                                      borderRadius: 'var(--border-radius)',
                                      border: '1px solid var(--border-color)',
                                      padding: '10px 12px',
                                      fontSize: 14,
                                      width: '100%',
                                      background: '#f5f5f5',
                                      color: 'var(--text-secondary)',
                                      outline: 'none',
                                      transition: 'all 0.2s ease',
                                      minWidth: 0,
                                      cursor: 'not-allowed'
                                    }}
                                    placeholder={col.label}
                                  />
                                ) : col.key === 'adetVar' || col.key === 'tutar' ? (
                                  <input
                                    type="text"
                                    value={op[col.key] || ''}
                                    readOnly
                                    style={{
                                      borderRadius: 'var(--border-radius)',
                                      border: '1px solid var(--border-color)',
                                      padding: '10px 12px',
                                      fontSize: 14,
                                      width: '100%',
                                      background: '#f5f5f5',
                                      color: 'var(--text-secondary)',
                                      outline: 'none',
                                      transition: 'all 0.2s ease',
                                      minWidth: 0,
                                      cursor: 'not-allowed',
                                      textAlign: col.key === 'tutar' ? 'right' : 'left'
                                    }}
                                    placeholder={col.label}
                                  />
                                ) : (
                                  <input
                                    type="text"
                                    value={op[col.key] || ''}
                                    onChange={e => handleOperationInputChange(i, col.key, e.target.value)}
                                    style={{
                                      borderRadius: 'var(--border-radius)',
                                      border: '2px solid var(--border-color)',
                                      padding: '10px 12px',
                                      fontSize: 14,
                                      width: '100%',
                                      background: '#fff',
                                      color: 'var(--text-primary)',
                                      outline: 'none',
                                      transition: 'all 0.2s ease',
                                      minWidth: 0
                                    }}
                                    onFocus={(e) => {
                                      e.target.style.borderColor = 'var(--primary-color)';
                                      e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
                                    }}
                                    onBlur={(e) => {
                                      e.target.style.borderColor = 'var(--border-color)';
                                      e.target.style.boxShadow = 'none';
                                    }}
                                    placeholder={col.label}
                                  />
                                )}
                              </td>
                            ))}
                            <td style={{
                              textAlign: 'center',
                              borderBottom: '1px solid var(--border-color)',
                              background: '#fff',
                              padding: '12px'
                            }}>
                              <button 
                                type="button" 
                                onClick={() => handleMarkDeleteOperation(op, i)} 
                                style={{
                                  background: 'var(--error-color)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: 'var(--border-radius)',
                                  padding: '8px 16px',
                                  fontWeight: 600,
                                  fontSize: 13,
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.target.style.background = '#dc2626';
                                  e.target.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={(e) => {
                                  e.target.style.background = 'var(--error-color)';
                                  e.target.style.transform = 'translateY(0)';
                                }}
                              >
                                {language === 'tr' ? 'Sil' : 'Delete'}
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={operationColumns.length+1} style={{
                            textAlign: 'center',
                            color: 'var(--text-secondary)',
                            padding: '40px 20px',
                            background: '#f9fafb',
                            fontSize: 14,
                            fontWeight: 500
                          }}>
                            {language === 'tr' ? 'Henüz operasyon eklenmemiş' : 'No operations added yet'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                marginTop: 24,
                justifyContent: 'space-between',
                flexWrap: 'wrap'
              }}>
                <button 
                  type="button" 
                  onClick={handleAddOperation} 
                  style={{
                    background: 'var(--primary-color)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--border-radius)',
                    padding: '12px 24px',
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'var(--primary-hover)';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = 'var(--shadow-md)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'var(--primary-color)';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <FiPlus size={16} />
                  {language === 'tr' ? 'Operasyon Ekle' : 'Add Operation'}
                </button>
                <div style={{
                  display: 'flex',
                  gap: 12
                }}>
                  <button 
                    type="button" 
                    onClick={onClose} 
                    style={{
                      background: 'var(--background-light)',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--border-radius)',
                      padding: '12px 24px',
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#f1f5f9';
                      e.target.style.borderColor = '#cbd5e1';
                      e.target.style.color = '#334155';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'var(--background-light)';
                      e.target.style.borderColor = 'var(--border-color)';
                      e.target.style.color = 'var(--text-secondary)';
                    }}
                  >
                    {language === 'tr' ? 'Kapat' : 'Close'}
                  </button>
                  <button 
                    type="button" 
                    onClick={handleSaveOperations} 
                    style={{
                      background: 'var(--success-color)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 'var(--border-radius)',
                      padding: '12px 24px',
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#16a34a';
                      e.target.style.transform = 'translateY(-1px)';
                      e.target.style.boxShadow = 'var(--shadow-md)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.background = 'var(--success-color)';
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    {language === 'tr' ? 'Kaydet' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OperationsManagementModal;
