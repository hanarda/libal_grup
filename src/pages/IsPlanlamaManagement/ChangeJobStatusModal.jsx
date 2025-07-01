import React, { useState, useEffect } from 'react';
import { FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import styles from './IsPlanlamaModal.module.css';

const statusOptions = [
  {
    id: 1,
    value: 'Active',
    valueTr: 'Aktif',
    color: '#00c292',
    bgColor: 'rgba(0, 194, 146, 0.15)',
    icon: FiCheck
  },
  {
    id: 0,
    value: 'Inactive',
    valueTr: 'Pasif',
    color: '#f44336',
    bgColor: 'rgba(244, 67, 54, 0.15)',
    icon: FiX
  }
];

const ChangeJobStatusModal = ({ isOpen, onClose, job, onSave, language = 'tr' }) => {
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (job && isOpen && typeof job.Active !== 'undefined') {
      setSelectedStatus(Number(job.Active));
      console.log(job.Active)
      setShowSuccess(false);
      setSubmitError(null);
      setIsSubmitting(false);
    }
  }, [job, isOpen]);

  const handleStatusSelect = (id) => {
    setSelectedStatus(id);
  };

  const handleSave = async () => {
    if (selectedStatus === null || !job) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch(`http://localhost:5000/api/is-planlama/${job.ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...job,
          Active: selectedStatus,
          updatedBy: 'SYSTEM'
        })
      });
      if (!response.ok) {
        let errorDetails = `HTTP error! Status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorDetails = errorData.message || errorData.error || errorDetails;
        } catch { /* ignore */ }
        throw new Error(errorDetails);
      }
      onSave && onSave();
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose && onClose();
      }, 1200);
    } catch (error) {
      setSubmitError(error.message || 'Failed to update status');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !job || typeof job.Active === 'undefined') {
    return null;
  }

  const currentStatus = statusOptions.find(opt => opt.id === Number(job.Active));

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>{language === 'tr' ? 'İş Durumunu Değiştir' : 'Change Job Status'}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>
        <div className={styles.modalBody}>
          {showSuccess && (
            <div className={styles.successMessage}>
              {language === 'tr' ? 'Durum başarıyla güncellendi' : 'Status updated successfully'}
            </div>
          )}
          {submitError && (
            <div className={styles.errorMessage}>
              <FiAlertCircle /> {submitError}
            </div>
          )}
          <div className={styles.currentStatusSection}>
            <h3>{language === 'tr' ? 'Mevcut Durum' : 'Current Status'}</h3>
            {currentStatus && (
              <span className={styles.statusBadge} style={{ color: currentStatus.color, backgroundColor: currentStatus.bgColor }}>
                <currentStatus.icon className={styles.statusIcon} />
                {language === 'tr' ? currentStatus.valueTr : currentStatus.value}
              </span>
            )}
          </div>
          <div className={styles.newStatusSection}>
            <h3>{language === 'tr' ? 'Yeni Durum' : 'New Status'}</h3>
            <div className={styles.statusOptions}>
              {statusOptions.map(option => {
                const OptionIcon = option.icon;
                return (
                  <div
                    key={option.id}
                    className={`${styles.statusOption} ${selectedStatus === option.id ? styles.selected : ''}`}
                    onClick={() => handleStatusSelect(option.id)}
                  >
                    <div className={styles.statusHeader} style={{ backgroundColor: option.bgColor, color: option.color }}>
                      <OptionIcon size={20} />
                      <span>{language === 'tr' ? option.valueTr : option.value}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className={styles.modalActions}>
          <button type="button" className={styles.secondaryButton} onClick={onClose} disabled={isSubmitting}>
            {language === 'tr' ? 'İptal' : 'Cancel'}
          </button>
          <button type="button" className={styles.primaryButton} onClick={handleSave} disabled={selectedStatus === Number(job.Active) || isSubmitting}>
            {isSubmitting ? (language === 'tr' ? 'Kaydediliyor...' : 'Saving...') : (language === 'tr' ? 'Kaydet' : 'Save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeJobStatusModal; 