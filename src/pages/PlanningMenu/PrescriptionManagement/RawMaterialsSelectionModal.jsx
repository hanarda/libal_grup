import React, { useState, useEffect } from 'react';
import styles from './RawMaterialsSelectionModal.module.css';
import { FiX, FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';

const translations = {
  en: {
    title: 'Select Raw Material',
    close: 'Close',
    search: 'Search',
    select: 'Select',
    cancel: 'Cancel',
    loading: 'Loading...',
    noData: 'No raw materials found',
    id: 'ID',
    name: 'Material Name',
    group: 'Group',
    standard: 'Standard',
    standardNo: 'Standard No',
    specificWeight: 'Specific Weight',
    info: 'Info',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    nextPage: 'Next Page',
    prevPage: 'Previous Page',
    page: 'Page',
    of: 'of'
  },
  tr: {
    title: 'Ham Malzeme Seç',
    close: 'Kapat',
    search: 'Ara',
    select: 'Seç',
    cancel: 'İptal',
    loading: 'Yükleniyor...',
    noData: 'Ham malzeme bulunamadı',
    id: 'ID',
    name: 'Malzeme Adı',
    group: 'Grup',
    standard: 'Standart',
    standardNo: 'Standart No',
    specificWeight: 'Özgül Ağırlık',
    info: 'Bilgi',
    status: 'Durum',
    active: 'Aktif',
    inactive: 'Pasif',
    nextPage: 'Sonraki Sayfa',
    prevPage: 'Önceki Sayfa',
    page: 'Sayfa',
    of: '/'
  }
};

const RawMaterialsSelectionModal = ({ isOpen, onClose, onSelect }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  
  const [rawMaterials, setRawMaterials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [limit, setLimit] = useState(10);
  
  // Fetch raw materials
  useEffect(() => {
    if (isOpen) {
      fetchRawMaterials();
    } else {
      // Reset state when modal is closed
      setSelectedIdx(null);
      setSearchTerm('');
    }
  }, [isOpen, currentPage, searchTerm]);
  
  const fetchRawMaterials = async () => {
    if (!isOpen) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get('http://localhost:5000/api/prescriptions/raw-materials', {
        params: {
          page: currentPage,
          limit,
          searchTerm,
          sortBy: 'rawMaterialName',
          sortDir: 'asc'
        }
      });
      
      setRawMaterials(response.data.rawMaterials || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalCount(response.data.totalCount || 0);
      setCurrentPage(response.data.currentPage || 1);
    } catch (err) {
      console.error('Error fetching raw materials:', err);
      setError(err.response?.data?.error || 'Failed to fetch raw materials');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page when searching
    fetchRawMaterials();
  };
  
  // Handle pagination
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };
  
  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };
  
  // Handle select
  const handleSelect = () => {
    if (selectedIdx !== null && rawMaterials[selectedIdx]) {
      onSelect(rawMaterials[selectedIdx]);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <span className={styles.title}>{t.title}</span>
          <button className={styles.closeButton} onClick={onClose} title={t.close}>
            <FiX size={22} />
          </button>
        </div>
        
        <div className={styles.searchContainer}>
          <form onSubmit={handleSearch}>
            <div className={styles.searchInputWrapper}>
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.search}
                className={styles.searchInput}
              />
              <button type="submit" className={styles.searchButton}>
                <FiSearch size={18} />
              </button>
            </div>
          </form>
        </div>
        
        <div className={styles.tableWrapper}>
          {loading ? (
            <div className={styles.loadingMessage}>{t.loading}</div>
          ) : rawMaterials.length > 0 ? (
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>{t.id}</th>
                    <th>{t.name}</th>
                    <th>{t.group}</th>
                    <th>{t.standard}</th>
                    <th>{t.standardNo}</th>
                    <th>{t.specificWeight}</th>
                    <th>{t.info}</th>
                    <th>{t.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {rawMaterials.map((material, idx) => (
                    <tr
                      key={material.ID}
                      className={selectedIdx === idx ? styles.selectedRow : ''}
                      onClick={() => setSelectedIdx(idx)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>{material.ID}</td>
                      <td>{material.rawMaterialName || '-'}</td>
                      <td>{material.groupName || '-'}</td>
                      <td>{material.StandardName || '-'}</td>
                      <td>{material.rawMaterialStandardNO || '-'}</td>
                      <td>{material.specificWeight || '-'}</td>
                      <td>{material.info || '-'}</td>
                      <td style={{ color: material.Active === 1 ? '#22C55E' : '#ef4444' }}>
                        {material.Active === 1 ? t.active : t.inactive}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              <div className={styles.paginationControls}>
                <button 
                  className={styles.paginationButton} 
                  onClick={goToPrevPage}
                  disabled={currentPage <= 1}
                >
                  <FiChevronLeft size={18} />
                  <span>{t.prevPage}</span>
                </button>
                
                <div className={styles.paginationInfo}>
                  {t.page} {currentPage} {t.of} {totalPages}
                </div>
                
                <button 
                  className={styles.paginationButton} 
                  onClick={goToNextPage}
                  disabled={currentPage >= totalPages}
                >
                  <span>{t.nextPage}</span>
                  <FiChevronRight size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className={styles.noDataMessage}>{error || t.noData}</div>
          )}
        </div>
        
        <div className={styles.footerRow}>
          <button className={styles.footerCancelBtn} onClick={onClose}>{t.cancel}</button>
          <button 
            className={styles.footerSelectBtn} 
            onClick={handleSelect}
            disabled={selectedIdx === null || loading}
          >
            {t.select}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RawMaterialsSelectionModal;
