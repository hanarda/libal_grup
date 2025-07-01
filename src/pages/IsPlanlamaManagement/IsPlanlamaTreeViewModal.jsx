import React, { useState, useEffect } from 'react';
import styles from './IsPlanlamaTreeView.module.css';
import { FiX, FiChevronRight, FiChevronDown, FiFolder, FiFolderPlus, FiEdit2, FiUsers, FiUser, FiBriefcase, FiChevronDown as FiDropDown } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    title: 'Organizational Tree View',
    close: 'Close',
    loading: 'Loading jobs...',
    noData: 'No jobs found',
    searchPlaceholder: 'Search jobs...',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    editJob: 'Edit Job',
    jobName: 'Job Name',
    jobCode: 'Job Code',
    departmentCode: 'Department',
    parentJob: 'Parent Job',
    jobLevel: 'Job Level',
    maxEmployees: 'Max Employees',
    currentEmployees: 'Current Employees',
    jobDescription: 'Job Description',
    jobResponsibilities: 'Job Responsibilities',
    requiredSkills: 'Required Skills',
    isManagerial: 'Managerial Position',
    isOperational: 'Operational Position',
    active: 'Active',
    saving: 'Saving...',
    success: 'Job updated successfully',
    error: 'Error updating job',
    noParent: 'No Parent Job',
    level: 'Level',
    employees: 'employees',
    managerial: 'Managerial',
    operational: 'Operational',
    showJobDetails: 'Show Job Details',
    hideJobDetails: 'Hide Job Details'
  },
  tr: {
    title: 'Organizasyon Ağaç Görünümü',
    close: 'Kapat',
    loading: 'İşler yükleniyor...',
    noData: 'İş bulunamadı',
    searchPlaceholder: 'İş ara...',
    expandAll: 'Tümünü Genişlet',
    collapseAll: 'Tümünü Daralt',
    edit: 'Düzenle',
    save: 'Kaydet',
    cancel: 'İptal',
    editJob: 'İş Düzenle',
    jobName: 'İş Adı',
    jobCode: 'İş Kodu',
    departmentCode: 'Departman',
    parentJob: 'Üst İş',
    jobLevel: 'İş Seviyesi',
    maxEmployees: 'Maks Çalışan',
    currentEmployees: 'Mevcut Çalışan',
    jobDescription: 'İş Tanımı',
    jobResponsibilities: 'İş Sorumlulukları',
    requiredSkills: 'Gerekli Yetenekler',
    isManagerial: 'Yöneticilik Pozisyonu',
    isOperational: 'Operasyonel Pozisyon',
    active: 'Aktif',
    saving: 'Kaydediliyor...',
    success: 'İş başarıyla güncellendi',
    error: 'İş güncellenirken hata oluştu',
    noParent: 'Üst İş Yok',
    level: 'Seviye',
    employees: 'çalışan',
    managerial: 'Yönetici',
    operational: 'Operasyonel',
    showJobDetails: 'İş Detaylarını Göster',
    hideJobDetails: 'İş Detaylarını Gizle'
  }
};

const IsPlanlamaTreeViewModal = ({ isOpen, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [parentJobs, setParentJobs] = useState([]);
  
  // Edit state
  const [editingJob, setEditingJob] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveMessageType, setSaveMessageType] = useState('success');

  // Fetch all jobs to build the tree
  useEffect(() => {
    if (isOpen) {
      fetchJobs();
      fetchParentJobs();
      // Reset edit state when modal opens
      setEditingJob(null);
      setEditFormData({});
      setSaveMessage(null);
    }
  }, [isOpen]);
  
  // Clear save message after a delay
  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => {
        setSaveMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  // Fetch parent jobs for the dropdown
  const fetchParentJobs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/is-planlama?limit=1000');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setParentJobs(data.data || []);
    } catch (error) {
      console.error('Error fetching parent jobs:', error);
    }
  };

  // Handle edit button click
  const handleEditClick = (job) => {
    setEditingJob(job);
    setEditFormData({
      jobCode: job.jobCode || '',
      jobName: job.jobName || '',
      jobDescription: job.jobDescription || '',
      parentJobID: job.parentJobID || null,
      jobLevel: job.jobLevel || 1,
      departmentCode: job.departmentCode || '',
      jobResponsibilities: job.jobResponsibilities || '',
      requiredSkills: job.requiredSkills || '',
      maxEmployees: job.maxEmployees || 1,
      currentEmployees: job.currentEmployees || 0,
      isManagerial: job.isManagerial === 1 || job.isManagerial === true ? 1 : 0,
      isOperational: job.isOperational === 1 || job.isOperational === true ? 1 : 0,
      Active: job.Active === 1 || job.Active === true ? 1 : 0
    });
  };

  // Handle form input changes
  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : 
               type === 'number' ? parseInt(value) || 0 : value
    }));
  };

  // Handle cancel button click
  const handleCancel = () => {
    setEditingJob(null);
    setEditFormData({});
    setSaveMessage(null);
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use the hierarchy endpoint for better tree structure
      const response = await fetch('http://localhost:5000/api/is-planlama/hierarchy');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setJobs(data.data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Build tree structure from flat job list
  const buildJobTree = (jobs) => {
    const jobMap = {};
    const rootJobs = [];

    // Create a map of all jobs
    jobs.forEach(job => {
      jobMap[job.ID] = { ...job, children: [] };
    });

    // Build the tree structure
    jobs.forEach(job => {
      if (job.parentJobID && jobMap[job.parentJobID]) {
        jobMap[job.parentJobID].children.push(jobMap[job.ID]);
      } else {
        rootJobs.push(jobMap[job.ID]);
      }
    });

    return rootJobs;
  };

  // Filter jobs based on search term
  const filterJobs = (jobs, searchTerm) => {
    if (!searchTerm) return jobs;
    
    const filtered = [];
    
    const searchInJob = (job) => {
      const searchLower = searchTerm.toLowerCase();
      const matches = 
        job.jobName?.toLowerCase().includes(searchLower) ||
        job.jobCode?.toLowerCase().includes(searchLower) ||
        job.departmentCode?.toLowerCase().includes(searchLower) ||
        job.jobDescription?.toLowerCase().includes(searchLower);
      
      const filteredChildren = job.children ? job.children.filter(searchInJob) : [];
      
      if (matches || filteredChildren.length > 0) {
        filtered.push({
          ...job,
          children: filteredChildren
        });
        return true;
      }
      
      return false;
    };
    
    jobs.forEach(searchInJob);
    return filtered;
  };

  // Toggle node expansion
  const toggleNodeExpansion = (nodeId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Expand or collapse all nodes
  const expandCollapseAll = (expand) => {
    const newExpandedNodes = {};
    
    const processNode = (job) => {
      newExpandedNodes[job.ID] = expand;
      if (job.children) {
        job.children.forEach(processNode);
      }
    };
    
    buildJobTree(jobs).forEach(processNode);
    setExpandedNodes(newExpandedNodes);
  };

  // Get job level icon
  const getJobLevelIcon = (job) => {
    if (job.isManagerial) {
      return <FiBriefcase className={styles.managerialIcon} />;
    } else if (job.isOperational) {
      return <FiUser className={styles.operationalIcon} />;
    }
    return <FiUsers className={styles.generalIcon} />;
  };

  // Get job level badge
  const getJobLevelBadge = (level) => {
    return (
      <span className={`${styles.levelBadge} ${styles[`level${level}`]}`}>
        {t.level} {level}
      </span>
    );
  };

  // Helper to get all descendant IDs for a node
  const getDescendantIds = (node) => {
    let ids = [];
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => {
        ids.push(child.ID);
        ids = ids.concat(getDescendantIds(child));
      });
    }
    return ids;
  };

  // Render tree node
  const renderTreeNode = (node, level = 0, stripeClass = "") => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.ID];
    const isEditing = editingJob && editingJob.ID === node.ID;
    const descendantIds = getDescendantIds(node);

    return (
      <div key={node.ID} className={`${styles.treeNode} ${stripeClass}`}>
        <div 
          className={`${styles.nodeContent} ${styles[`level${Math.min(level, 5)}`]}`}
          style={{ paddingLeft: `${level * 1.5}rem`, position: 'relative' }}
        >
          <div className={styles.nodeHeader}>
            <div className={styles.nodeIcon}>{getJobLevelIcon(node)}</div>
            <div
              className={styles.nodeInfo}
              style={hasChildren && !isEditing ? { cursor: 'pointer' } : {}}
              onClick={hasChildren && !isEditing ? () => toggleNodeExpansion(node.ID) : undefined}
            >
              {!isEditing ? (
                <>
                  <div className={styles.nodeTitle}>
                    <span className={styles.jobName}>{node.jobName}</span>
                    <span className={styles.jobCode}>({node.jobCode})</span>
                    {getJobLevelBadge(node.jobLevel)}
                  </div>
                  <div className={styles.nodeSubtitle}>
                    <span className={styles.department}>{node.departmentCode}</span>
                    <span className={styles.employees}>
                      {node.currentEmployees}/{node.maxEmployees} {t.employees}
                    </span>
                    {node.isManagerial && (
                      <span className={styles.managerialBadge}>{t.managerial}</span>
                    )}
                  </div>
                  {node.jobDescription && (
                    <div className={styles.jobDescription}>
                      {node.jobDescription}
                    </div>
                  )}
                </>
              ) : (
                <div className={styles.editForm}>
                  <div className={styles.editFormRow}>
                    <div className={styles.editFormGroup}>
                      <label>{t.jobCode}</label>
                      <input
                        type="text"
                        name="jobCode"
                        value={editFormData.jobCode}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                      />
                    </div>
                    <div className={styles.editFormGroup}>
                      <label>{t.jobName}</label>
                      <input
                        type="text"
                        name="jobName"
                        value={editFormData.jobName}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                      />
                    </div>
                  </div>
                  <div className={styles.editFormRow}>
                    <div className={styles.editFormGroup}>
                      <label>{t.departmentCode}</label>
                      <input
                        type="text"
                        name="departmentCode"
                        value={editFormData.departmentCode}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                      />
                    </div>
                  </div>
                  <div className={styles.editFormRow}>
                    <div className={styles.editFormGroup}>
                      <label>{t.parentJob}</label>
                      <select
                        name="parentJobID"
                        value={editFormData.parentJobID || ''}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                      >
                        <option value="">{t.noParent}</option>
                        {parentJobs
                          .filter(j => j.ID !== node.ID && !descendantIds.includes(j.ID))
                          .map(j => (
                            <option key={j.ID} value={j.ID}>
                              {j.jobName} (ID: {j.ID})
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <div className={styles.editFormRow}>
                    <div className={styles.editFormGroup}>
                      <label>{t.maxEmployees}</label>
                      <input
                        type="number"
                        name="maxEmployees"
                        value={editFormData.maxEmployees}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                        min="1"
                      />
                    </div>
                    <div className={styles.editFormGroup}>
                      <label>{t.currentEmployees}</label>
                      <input
                        type="number"
                        name="currentEmployees"
                        value={editFormData.currentEmployees}
                        onChange={handleEditFormChange}
                        className={styles.editInput}
                        min="0"
                      />
                    </div>
                  </div>
                  <div className={styles.editFormGroup}>
                    <label>{t.jobDescription}</label>
                    <textarea
                      name="jobDescription"
                      value={editFormData.jobDescription}
                      onChange={handleEditFormChange}
                      className={styles.editTextarea}
                      rows="2"
                    />
                  </div>
                  <div className={styles.editFormRow}>
                    <div className={styles.editFormGroup}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          name="isManagerial"
                          checked={editFormData.isManagerial === 1}
                          onChange={handleEditFormChange}
                        />
                        {t.isManagerial}
                      </label>
                    </div>
                    <div className={styles.editFormGroup}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          name="isOperational"
                          checked={editFormData.isOperational === 1}
                          onChange={handleEditFormChange}
                        />
                        {t.isOperational}
                      </label>
                    </div>
                    <div className={styles.editFormGroup}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          name="Active"
                          checked={editFormData.Active === 1}
                          onChange={handleEditFormChange}
                        />
                        {t.active}
                      </label>
                    </div>
                  </div>
                  <div className={styles.editFormActions}>
                    <button
                      className={styles.saveButton}
                      onClick={async (e) => {
                        e.preventDefault();
                        if (editFormData.parentJobID !== editingJob.parentJobID) {
                          await fetch('http://localhost:5000/api/is-planlama/updateLevels', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ jobId: editingJob.ID, newParentId: editFormData.parentJobID || null })
                          });
                          await fetchJobs();
                          setEditingJob(null);
                          setEditFormData({});
                          setSaveMessage(t.success);
                          setSaveMessageType('success');
                          if (onSuccess) onSuccess();
                          return;
                        }
                        setIsSaving(true);
                        setSaveMessage(null);
                        const response = await fetch(`http://localhost:5000/api/is-planlama/${editingJob.ID}`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            ...editFormData,
                            updatedBy: 'SYSTEM'
                          })
                        });
                        if (!response.ok) {
                          setSaveMessage(t.error);
                          setSaveMessageType('error');
                        } else {
                          setSaveMessage(t.success);
                          setSaveMessageType('success');
                          setEditingJob(null);
                          if (onSuccess) onSuccess();
                          await fetchJobs();
                        }
                        setIsSaving(false);
                      }}
                      disabled={isSaving}
                    >
                      {isSaving ? t.saving : t.save}
                    </button>
                    <button
                      className={styles.cancelButton}
                      onClick={handleCancel}
                      disabled={isSaving}
                    >
                      {t.cancel}
                    </button>
                  </div>
                </div>
              )}
            </div>
            {/* Right-aligned expand/collapse icon for nodes with children */}
            {hasChildren && (
              <div className={styles.nodeExpanderRight}>
                <button
                  className={styles.expanderButton}
                  onClick={(e) => { e.stopPropagation(); toggleNodeExpansion(node.ID); }}
                >
                  {isExpanded ? (
                    <FiChevronDown className={styles.expanderIcon} />
                  ) : (
                    <FiChevronRight className={styles.expanderIcon} />
                  )}
                </button>
              </div>
            )}
            {!isEditing && (
              <div className={styles.nodeActions}>
                <button
                  className={styles.editNodeButton}
                  onClick={(e) => { e.stopPropagation(); handleEditClick(node); }}
                  title={t.edit}
                >
                  <FiEdit2 />
                </button>
              </div>
            )}
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div className={styles.nodeChildren}>
            {node.children.map((child, index) => 
              renderTreeNode(
                child, 
                level + 1, 
                index % 2 === 0 ? styles.evenStripe : styles.oddStripe
              )
            )}
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  const filteredJobs = filterJobs(buildJobTree(jobs), searchTerm);

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{t.title}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className={styles.modalControls}>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.treeControls}>
            <button
              className={styles.controlButton}
              onClick={() => expandCollapseAll(true)}
            >
              {t.expandAll}
            </button>
            <button
              className={styles.controlButton}
              onClick={() => expandCollapseAll(false)}
            >
              {t.collapseAll}
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className={`${styles.saveMessage} ${styles[saveMessageType]}`}>
            {saveMessage}
          </div>
        )}

        <div className={styles.treeContainer}>
          {loading ? (
            <div className={styles.loadingState}>
              <div className={styles.spinner}></div>
              <p>{t.loading}</p>
            </div>
          ) : error ? (
            <div className={styles.errorState}>
              <p>{t.error}: {error}</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className={styles.emptyState}>
              <p>{t.noData}</p>
            </div>
          ) : (
            <div className={styles.treeView}>
              {filteredJobs.map((job, index) => 
                renderTreeNode(
                  job, 
                  0, 
                  index % 2 === 0 ? styles.evenStripe : styles.oddStripe
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IsPlanlamaTreeViewModal;