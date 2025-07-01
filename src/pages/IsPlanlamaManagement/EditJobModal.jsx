import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { FiX, FiSave } from 'react-icons/fi';
import styles from './IsPlanlamaModal.module.css';

const EditJobModal = ({ isOpen, onClose, onSuccess, job }) => {
  const [formData, setFormData] = useState({
    jobCode: '',
    jobName: '',
    parentJobID: '',
    jobLevel: 1,
    departmentCode: '',
    maxEmployees: 1,
    isManagerial: false,
    isOperational: true,
    Active: true
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [departmentSearch, setDepartmentSearch] = useState('');
  const [parentSearch, setParentSearch] = useState('');
  const parentSearchTimeout = useRef();
  const [showParentDropdown, setShowParentDropdown] = useState(false);
  const parentInputRef = useRef();
  const parentDropdownRef = useRef();

  useEffect(() => {
    if (!isOpen) return;
    // Fetch all jobs initially
    fetch('http://localhost:5000/api/is-planlama/dropdownSearch')
      .then(res => res.json())
      .then(data => setJobs(data.data ? data.data : []));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (parentSearchTimeout.current) clearTimeout(parentSearchTimeout.current);
    parentSearchTimeout.current = setTimeout(() => {
      const url = parentSearch.trim()
        ? `http://localhost:5000/api/is-planlama/dropdownSearch?q=${encodeURIComponent(parentSearch)}`
        : 'http://localhost:5000/api/is-planlama/dropdownSearch';
      fetch(url)
        .then(res => res.json())
        .then(data => setJobs(data.data ? data.data : []));
    }, 250);
    return () => clearTimeout(parentSearchTimeout.current);
  }, [parentSearch, isOpen]);

  useEffect(() => {
    fetch('http://localhost:5000/api/departments')
      .then(res => res.json())
      .then(data => setDepartments(data.data || []));
  }, []);

  useEffect(() => {
    if (job && isOpen) {
      setFormData({
        jobCode: job.jobCode || '',
        jobName: job.jobName || '',
        parentJobID: job.parentJobID || '',
        jobLevel: job.jobLevel || 1,
        departmentCode: job.departmentCode || '',
        maxEmployees: job.maxEmployees || 1,
        isManagerial: job.isManagerial || false,
        isOperational: job.isOperational || true,
        Active: job.Active || true
      });
    }
  }, [job, isOpen]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        parentDropdownRef.current &&
        !parentDropdownRef.current.contains(event.target) &&
        parentInputRef.current &&
        !parentInputRef.current.contains(event.target)
      ) {
        setShowParentDropdown(false);
      }
    }
    if (showParentDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showParentDropdown]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!job) return;

    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        parentJobID: formData.parentJobID === '' ? null : Number(formData.parentJobID),
        updatedBy: 'SYSTEM'
      };
      const response = await fetch(`http://localhost:5000/api/is-planlama/${job.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        onSuccess();
        handleClose();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update job');
      }
    } catch (error) {
      console.error('Error updating job:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  if (!isOpen || !job) return null;

  return ReactDOM.createPortal(
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>Edit Job - {job.jobName}</h2>
          <button className={styles.closeButton} onClick={handleClose}>
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="jobCode">Job Code *</label>
                <input
                  type="text"
                  id="jobCode"
                  name="jobCode"
                  value={formData.jobCode}
                  onChange={handleInputChange}
                  required
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="jobName">Job Name *</label>
                <input
                  type="text"
                  id="jobName"
                  name="jobName"
                  value={formData.jobName}
                  onChange={handleInputChange}
                  required
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="departmentCode">Department Code</label>
                <input
                  type="text"
                  placeholder="Search department..."
                  value={departmentSearch}
                  onChange={e => setDepartmentSearch(e.target.value)}
                  className={styles.dropdownSearch}
                />
                <select
                  id="departmentCode"
                  name="departmentCode"
                  value={formData.departmentCode}
                  onChange={handleInputChange}
                  className={styles.formSelect}
                  required
                >
                  {departments.filter(dept => dept.departmentCode.toLowerCase().includes(departmentSearch.toLowerCase())).map(dept => (
                    <option key={dept.ID} value={dept.departmentCode}>
                      {dept.departmentCode}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="jobLevel">Job Level</label>
                <input
                  type="number"
                  id="jobLevel"
                  name="jobLevel"
                  value={formData.jobLevel}
                  onChange={handleInputChange}
                  min="1"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="maxEmployees">Max Employees</label>
                <input
                  type="number"
                  id="maxEmployees"
                  name="maxEmployees"
                  value={formData.maxEmployees}
                  onChange={handleInputChange}
                  min="1"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup} style={{ position: 'relative' }}>
                <label htmlFor="parentJobID">Parent Job</label>
                <input
                  type="text"
                  placeholder="Search parent job..."
                  value={parentSearch}
                  onChange={e => {
                    setParentSearch(e.target.value);
                    setShowParentDropdown(true);
                  }}
                  className={styles.dropdownSearch}
                  ref={parentInputRef}
                  onFocus={() => setShowParentDropdown(true)}
                  autoComplete="off"
                />
                {showParentDropdown && (
                  <div ref={parentDropdownRef} className={styles.customDropdown}>
                    <div
                      className={styles.dropdownOption}
                      onClick={() => {
                        setFormData(prev => ({ ...prev, parentJobID: '' }));
                        setParentSearch('');
                        setShowParentDropdown(false);
                      }}
                      style={{ fontWeight: formData.parentJobID === '' ? 'bold' : 'normal' }}
                    >
                      No Parent
                    </div>
                    {jobs.filter(j => j.ID !== job.ID).length === 0 && parentSearch.trim() !== '' && (
                      <div className={styles.dropdownOption} style={{ color: '#888' }}>
                        No results
                      </div>
                    )}
                    {jobs.filter(j => j.ID !== job.ID).map(j => (
                      <div
                        key={j.ID}
                        className={styles.dropdownOption}
                        onClick={() => {
                          setFormData(prev => ({ ...prev, parentJobID: j.ID }));
                          setParentSearch(j.jobName);
                          setShowParentDropdown(false);
                        }}
                        style={{ fontWeight: formData.parentJobID === j.ID ? 'bold' : 'normal' }}
                      >
                        {j.jobName} (ID: {j.ID})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={styles.checkboxGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isManagerial"
                  checked={formData.isManagerial}
                  onChange={handleInputChange}
                />
                Managerial Position
              </label>

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isOperational"
                  checked={formData.isOperational}
                  onChange={handleInputChange}
                />
                Operational Position
              </label>

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="Active"
                  checked={formData.Active}
                  onChange={handleInputChange}
                />
                Active
              </label>
            </div>
          </div>

          <div className={styles.modalActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={loading}
            >
              {loading ? <span className={styles.spinner}></span> : <FiSave size={16} />}
              {loading ? 'Updating...' : 'Update Job'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default EditJobModal;