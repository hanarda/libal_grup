import React from 'react';
import styles from './OrderMailManagement.module.css';
import axios from 'axios';
import { toast } from 'react-toastify';

const DrawingsModal = ({
  open,
  onClose,
  drawings,
  onDeleteDrawing,
  onAddDrawing,
  itemIndex,
  setEditFormData,
  editFormData
}) => {
  if (!open) return null;
  return (
    <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center'}} onClick={onClose}>
      <div style={{background:'#fff', padding:32, borderRadius:12, minWidth:320, minHeight:120, maxWidth:600, maxHeight:'80vh', overflowY:'auto', position:'relative'}} onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:'absolute', top:12, right:12, background:'none', border:'none', fontSize:22, cursor:'pointer'}}>×</button>
        <h3 style={{marginBottom:18}}>Çizimler</h3>
        <div>
          {drawings && drawings.length > 0 ? (
            drawings.map((d, i) => (
              <div key={i} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:8, marginBottom:18, position:'relative'}}>
                <img src={d.drawing_path ? `http://localhost:5000${d.drawing_path}` : ''} alt={d.drawing_no || `Çizim ${i+1}`} style={{width:180, height:180, objectFit:'contain', border:'1px solid #ddd', borderRadius:8}} />
                <div style={{fontSize:13, color:'#64748b', marginTop:8}}>{d.drawing_no || `Çizim ${i+1}`}</div>
                <div style={{fontSize:12, color:'#94a3b8'}}>Adet: {d.quantity}</div>
                <button onClick={async () => {
                  if (d.id) {
                    try {
                      await axios.delete(`/api/order-mail-management/item-drawings/${d.id}`);
                      toast.success('Çizim veritabanından silindi!', { position: 'top-right', autoClose: 1500, theme: 'colored' });
                    } catch (err) {
                      toast.error('Çizim silinirken hata oluştu!', { position: 'top-right', autoClose: 2000, theme: 'colored' });
                      return;
                    }
                  }
                  onDeleteDrawing(i);
                }} style={{marginTop:6, background:'#ef4444', color:'#fff', border:'none', borderRadius:6, padding:'4px 16px', cursor:'pointer', fontSize:14, alignSelf:'center'}}>Sil</button>
              </div>
            ))
          ) : (
            <div>Çizim yok</div>
          )}
        </div>
        {/* Ekleme alanı */}
        <div style={{display:'flex', alignItems:'center', gap:12, marginTop:18}}>
          <input type="file" accept="image/*" onChange={async e => {
            const file = e.target.files[0];
            if (!file) return;
            // Upload
            const uploadData = new FormData();
            uploadData.append('drawing', file);
            const uploadRes = await axios.post('/api/order-mail-management/upload-drawing', uploadData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (uploadRes.data && uploadRes.data.filePath) {
              onAddDrawing({
                drawing_no: file.name,
                drawing_path: uploadRes.data.filePath,
                quantity: 1
              });
            }
          }} />
        </div>
      </div>
    </div>
  );
};
export default DrawingsModal; 