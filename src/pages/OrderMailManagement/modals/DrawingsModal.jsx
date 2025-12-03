import React from 'react';
import axios from 'axios';

const DrawingsModal = ({
  isOpen,
  onClose,
  editFormData,
  openDrawingsModalItemIndex,
  setEditFormData,
  language
}) => {
  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    try {
      const uploadData = new FormData();
      uploadData.append('drawing', file);
      const uploadRes = await axios.post('/api/order-mail-management/upload-drawing', uploadData, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      
      if (uploadRes.data?.filePath) {
        setEditFormData(prev => {
          const newItems = [...prev.items];
          newItems[openDrawingsModalItemIndex].drawings = [
            ...(newItems[openDrawingsModalItemIndex].drawings || []),
            {
              drawing_no: file.name,
              drawing_path: uploadRes.data.filePath,
              quantity: 1
            }
          ];
          return { ...prev, items: newItems };
        });
      }
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  const handleDeleteDrawing = (index) => {
    setEditFormData(prev => {
      const newItems = [...prev.items];
      newItems[openDrawingsModalItemIndex].drawings = 
        newItems[openDrawingsModalItemIndex].drawings.filter((_, idx) => idx !== index);
      return { ...prev, items: newItems };
    });
  };

  const drawings = editFormData.items[openDrawingsModalItemIndex]?.drawings || [];

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0,0,0,0.5)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }} 
      onClick={onClose}
    >
      <div 
        style={{
          background: '#fff',
          borderRadius: 12,
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
          minWidth: 500,
          maxWidth: 800,
          maxHeight: '80vh',
          overflowY: 'auto',
          position: 'relative'
        }} 
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose} 
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            background: 'none',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            color: '#666',
            padding: 4
          }}
        >
          ×
        </button>
        
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <h3 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 600,
            color: '#333'
          }}>
            {language === 'tr' ? 'Çizimler' : 'Drawings'}
          </h3>
        </div>
        
        {/* Content */}
        <div style={{ padding: '24px' }}>
          <div>
            {drawings.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                marginBottom: 20
              }}>
                {drawings.map((d, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    position: 'relative',
                    background: '#f9fafb',
                    borderRadius: 8,
                    padding: 16,
                    border: '1px solid #e2e8f0'
                  }}>
                    <img 
                      src={d.drawing_path ? `http://localhost:5000${d.drawing_path}` : ''} 
                      alt={d.drawing_no || `${language === 'tr' ? 'Çizim' : 'Drawing'} ${i+1}`} 
                      style={{
                        width: 140,
                        height: 140,
                        objectFit: 'contain',
                        borderRadius: 6,
                        border: '1px solid #e2e8f0'
                      }} 
                    />
                    <div style={{
                      textAlign: 'center',
                      width: '100%'
                    }}>
                      <div style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2563eb',
                        marginBottom: 4,
                        wordBreak: 'break-word'
                      }}>
                        {d.drawing_no || `${language === 'tr' ? 'Çizim' : 'Drawing'} ${i+1}`}
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: '#6b7280'
                      }}>
                        {language === 'tr' ? 'Adet' : 'Quantity'}: {d.quantity}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteDrawing(i)}
                      style={{
                        background: '#ef4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 6,
                        padding: '6px 12px',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >
                      {language === 'tr' ? 'Sil' : 'Delete'}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: '#6b7280',
                fontSize: '14px',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px dashed #e2e8f0'
              }}>
                {language === 'tr' ? 'Çizim bulunamadı' : 'No drawings found'}
              </div>
            )}
          </div>
          
          {/* File Upload Area */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginTop: 20,
            padding: '16px',
            background: '#f9fafb',
            borderRadius: 8,
            border: '1px dashed #e2e8f0'
          }}>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                background: '#fff',
                fontSize: 13,
                color: '#374151',
                cursor: 'pointer'
              }}
            />
            <div style={{
              fontSize: 13,
              color: '#6b7280',
              whiteSpace: 'nowrap'
            }}>
              {language === 'tr' ? 'Dosya seçilmedi' : 'No file selected'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawingsModal;
