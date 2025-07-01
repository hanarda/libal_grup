import React, { useState, useEffect } from 'react';
import styles from './ProcessTreeViewModal.module.css';
import { FiX, FiChevronRight, FiChevronDown, FiFolder, FiFolderPlus, FiEdit2 } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    title: 'Process Tree View',
    close: 'Close',
    loading: 'Loading processes...',
    noData: 'No processes found',
    searchPlaceholder: 'Search processes...',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    editProcess: 'Edit Process',
    processName: 'Process Name',
    processType: 'Process Type',
    parentID: 'Parent ID',
    info: 'Additional Info',
    active: 'Active',
    saving: 'Saving...',
    success: 'Process updated successfully',
    error: 'Error updating process',
    interiorProcess: 'Interior Process',
    exteriorProcess: 'Exterior Process',
    processTypePlaceholder: 'Select process type',
    noParent: 'Select parent process'
  },
  tr: {
    title: 'İşlem Ağaç Görünümü',
    close: 'Kapat',
    loading: 'İşlemler yükleniyor...',
    noData: 'İşlem bulunamadı',
    searchPlaceholder: 'İşlem ara...',
    expandAll: 'Tümünü Genişlet',
    collapseAll: 'Tümünü Daralt',
    edit: 'Düzenle',
    save: 'Kaydet',
    cancel: 'İptal',
    editProcess: 'İşlem Düzenle',
    processName: 'İşlem Adı',
    processType: 'İşlem Tipi',
    parentID: 'Üst ID',
    info: 'Ek Bilgi',
    active: 'Aktif',
    saving: 'Kaydediliyor...',
    success: 'İşlem başarıyla güncellendi',
    error: 'İşlem güncellenirken hata oluştu',
    interiorProcess: 'İç Proses',
    exteriorProcess: 'Dış Proses',
    processTypePlaceholder: 'İşlem tipi seçin',
    noParent: 'Üst işlem seçin'
  }
};

const ProcessTreeViewModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const t = translations[language];

  const [processes, setProcesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [parentProcesses, setParentProcesses] = useState([]);
  const [isLoadingParents, setIsLoadingParents] = useState(false);
  
  // Edit state
  const [editingProcess, setEditingProcess] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveMessageType, setSaveMessageType] = useState('success'); // 'success' or 'error'

  // Fetch all processes to build the tree
  useEffect(() => {
    if (isOpen) {
      fetchProcesses();
      fetchParentProcesses();
      // Reset edit state when modal opens
      setEditingProcess(null);
      setEditFormData({});
      setSaveMessage(null);
    }
  }, [isOpen]);
  
  // Clear save message after a delay
  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => {
        setSaveMessage(null);
      }, 3000); // Clear message after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  // Fetch parent processes for the dropdown
  const fetchParentProcesses = async () => {
    try {
      setIsLoadingParents(true);
      const response = await fetch('http://localhost:5000/api/processes?limit=1000');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setParentProcesses(data.processes || []);
    } catch (error) {
      console.error('Error fetching parent processes:', error);
    } finally {
      setIsLoadingParents(false);
    }
  };

  // Handle edit button click
  const handleEditClick = (process) => {
    setEditingProcess(process);
    setEditFormData({
      processName: process.processName || '',
      processType: process.processType || '',
      parentID: process.parentID || '0',
      info: process.info || '',
      Active: process.Active === 1 || process.Active === true ? 1 : 0
    });
  };

  // Handle form input changes
  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
    }));
  };

  // Handle save button click
  const handleSave = async () => {
    if (!editingProcess) return;
    
    try {
      setIsSaving(true);
      setSaveMessage(null);
      
      const response = await fetch(`http://localhost:5000/processes/${editingProcess.ID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editFormData,
          // Ensure we're sending the right data types
          Active: editFormData.Active === 1 || editFormData.Active === true ? 1 : 0
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      // Update the process in the local state
      setProcesses(prevProcesses => {
        return prevProcesses.map(p => {
          if (p.ID === editingProcess.ID) {
            return { ...p, ...editFormData };
          }
          return p;
        });
      });
      
      setSaveMessage(t.success);
      setSaveMessageType('success');
      setEditingProcess(null); // Close the edit form
    } catch (error) {
      console.error('Error updating process:', error);
      setSaveMessage(t.error);
      setSaveMessageType('error');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle cancel button click
  const handleCancel = () => {
    setEditingProcess(null);
    setEditFormData({});
    setSaveMessage(null);
  };

  const fetchProcesses = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all processes without pagination to build the complete tree
      const response = await fetch('http://localhost:5000/processes?limit=1000');
      
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setProcesses(data.processes || []);
    } catch (error) {
      console.error('Error fetching processes:', error);
      setError("We cannot fetch the processes right now. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  // Build tree structure from flat data
  const buildProcessTree = (processes) => {
    // Filter processes based on search term if one exists
    const filteredProcesses = searchTerm 
      ? processes.filter(p => {
          const searchLower = searchTerm.toLowerCase();
          return (
            (typeof p.processName === 'string' && p.processName.toLowerCase().includes(searchLower)) ||
            (typeof p.processType === 'string' && p.processType.toLowerCase().includes(searchLower)) ||
            (typeof p.info === 'string' && p.info.toLowerCase().includes(searchLower)) ||
            (p.ID !== undefined && p.ID !== null && p.ID.toString().includes(searchTerm))
          );
        }) 
      : processes;

    // Create a map for quick lookup
    const processMap = {};
    filteredProcesses.forEach(process => {
      processMap[process.ID] = { ...process, children: [] };
    });

    // Create tree structure
    const tree = [];
    filteredProcesses.forEach(process => {
      // If the process has a parent and the parent exists in our map
      if (process.parentID && process.parentID !== '0' && processMap[process.parentID]) {
        // Add it as a child to its parent
        processMap[process.parentID].children.push(processMap[process.ID]);
      } else {
        // It's a root node
        tree.push(processMap[process.ID]);
      }
    });

    return tree;
  };

  // Toggle expansion of a node
  const toggleNodeExpansion = (nodeId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  // Expand or collapse all nodes
  const expandCollapseAll = (expand) => {
    if (expand) {
      // Create object with all nodes expanded
      const expandAll = {};
      processes.forEach(process => {
        expandAll[process.ID] = true;
      });
      setExpandedNodes(expandAll);
    } else {
      // Reset to empty object (all collapsed)
      setExpandedNodes({});
    }
  };

  // Render a tree node
  const renderTreeNode = (node, level = 0, stripeClass = "") => {
    const isExpanded = expandedNodes[node.ID];
    const hasChildren = node.children && node.children.length > 0;
    const isEditing = editingProcess && editingProcess.ID === node.ID;
    
    return (
      <div key={node.ID} className={styles.treeNode}>
        {isEditing ? (
          <div className={styles.editForm} style={{ paddingLeft: `${level * 20 + 20}px` }}>
            <h4 className={styles.editFormTitle}>{t.editProcess}</h4>
            <div className={styles.editFormFields}>
              <div className={styles.editFormField}>
                <label htmlFor={`processName-${node.ID}`}>{t.processName}</label>
                <input 
                  id={`processName-${node.ID}`}
                  name="processName"
                  type="text"
                  value={editFormData.processName || ''}
                  onChange={handleEditFormChange}
                  className={styles.editFormInput}
                />
              </div>
              
              <div className={styles.editFormField}>
                <label htmlFor={`processType-${node.ID}`}>{t.processType}</label>
                <select
                  id={`processType-${node.ID}`}
                  name="processType"
                  value={editFormData.processType || ''}
                  onChange={handleEditFormChange}
                  className={styles.editFormInput}
                >
                  <option value="">{t.processTypePlaceholder}</option>
                  <option value="1">{t.exteriorProcess}</option>
                  <option value="2">{t.interiorProcess}</option>
                </select>
              </div>
              
              <div className={styles.editFormField}>
                <label htmlFor={`parentID-${node.ID}`}>{t.parentID}</label>
                <select
                  id={`parentID-${node.ID}`}
                  name="parentID"
                  value={editFormData.parentID || ''}
                  onChange={handleEditFormChange}
                  className={styles.editFormInput}
                >
                  <option value="">{t.noParent}</option>
                  {parentProcesses
                    .filter(p => p.ID !== node.ID) // Exclude current process from parent options
                    .map(parent => (
                      <option key={parent.ID} value={parent.ID}>
                        {parent.processName || `Process ${parent.ID}`}
                      </option>
                    ))}
                </select>
              </div>
              
              <div className={styles.editFormField}>
                <label htmlFor={`info-${node.ID}`}>{t.info}</label>
                <textarea 
                  id={`info-${node.ID}`}
                  name="info"
                  value={editFormData.info || ''}
                  onChange={handleEditFormChange}
                  className={styles.editFormTextarea}
                  rows={2}
                />
              </div>
              
              <div className={styles.editFormField}>
                <label className={styles.checkboxLabel}>
                  <input 
                    name="Active"
                    type="checkbox"
                    checked={editFormData.Active === 1}
                    onChange={handleEditFormChange}
                    className={styles.editFormCheckbox}
                  />
                  {t.active}
                </label>
              </div>
            </div>
            
            <div className={styles.editFormActions}>
              <button 
                className={styles.saveButton} 
                onClick={handleSave}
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
        ) : (
          <div 
            className={`${styles.nodeContent} ${stripeClass}`}
            style={{ paddingLeft: `${level * 20}px` }}
          >
            <div className={styles.nodeInfo}>
              <span 
                className={styles.expandIcon}
                onClick={() => hasChildren && toggleNodeExpansion(node.ID)}
              >
                {hasChildren ? (
                  isExpanded ? <FiChevronDown /> : <FiChevronRight />
                ) : (
                  <span className={styles.emptyIcon}></span>
                )}
              </span>
              <span className={styles.folderIcon}>
                {hasChildren ? <FiFolderPlus /> : <FiFolder />}
              </span>
              <span className={styles.nodeName}>
                {node.processName || `Process ${node.ID}`}
              </span>
              <span className={styles.nodeType}>
                {node.processType && `${node.processType === 1 ? t.interiorProcess : t.exteriorProcess} (${node.processType})`}
              </span>
              <button 
                className={styles.editButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(node);
                }}
                title={t.edit}
              >
                <FiEdit2 />
              </button>
            </div>
            <div className={styles.nodeDetails}>
              <span className={styles.nodeId}>ID: {node.ID}</span>
              {node.info && <span className={styles.nodeInfo}>{node.info}</span>}
            </div>
          </div>
        )}
        
        {hasChildren && isExpanded && !isEditing && (
          <div className={styles.nodeChildren}>
            {node.children.map((child, idx) => renderTreeNode(child, level + 1, idx % 2 === 0 ? styles.stripedRow : styles.stripedRowAlt))}
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  const processTree = buildProcessTree(processes);

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.title}>{t.title}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <span className={styles.closeIcon}>×</span>
            <span className={styles.closeText}>{t.close}</span>
          </button>
        </div>

        <div className={styles.modalBody}>
          {saveMessage && (
            <div className={styles[saveMessageType === 'success' ? 'successMessage' : 'errorMessage']}>
              {saveMessage}
            </div>
          )}
          
          <div className={styles.treeControls}>
            <div className={styles.searchContainer}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className={styles.expandCollapseButtons}>
              <button 
                className={styles.expandAllButton}
                onClick={() => expandCollapseAll(true)}
              >
                {t.expandAll}
              </button>
              <button 
                className={styles.collapseAllButton}
                onClick={() => expandCollapseAll(false)}
              >
                {t.collapseAll}
              </button>
            </div>
          </div>

          <div className={styles.treeContainer}>
            {loading ? (
              <div className={styles.loadingState}>{t.loading}</div>
            ) : error ? (
              <div className={styles.errorState}>{error}</div>
            ) : processTree.length === 0 ? (
              <div className={styles.emptyState}>{t.noData}</div>
            ) : (
              <div className={styles.treeView}>
                {processTree.map((node, idx) =>
                  renderTreeNode(
                    node,
                    0,
                    idx % 2 === 0 ? styles.stripedRow : styles.stripedRowAlt
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessTreeViewModal;
