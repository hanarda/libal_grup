import React, { useState, useEffect } from 'react';
import styles from './EditPrescriptionModal.module.css';
import { FiX, FiMinus, FiPlus, FiInfo, FiEdit, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { useLanguage } from '../../../context/LanguageContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import RawMaterialsSelectionModal from './RawMaterialsSelectionModal';

const translations = {
  en: {
    title: 'Edit Prescription',
    titleNew: 'Add New Prescription',
    titleNewFromTemplate: 'Add New Prescription from Template',
    close: 'Close',
    save: 'Save',
    saving: 'Saving...',
    clear: 'Clear',
    active: 'Active',
    inactive: 'Inactive',
    addRawMaterial: 'Edit Raw Material',
    selectRawMaterial: 'Select Raw Material',
    changeRawMaterial: 'Change Raw Material',
    rawMaterialName: 'Raw Material Name',
    rawMaterialGroup: 'Raw Material Group',
    rawMaterialStandard: 'Raw Material Standard',
    rawMaterialStandardNo: 'Standard No',
    specificWeight: 'Specific Weight',
    info: 'Additional Info',
    active: 'Active',
    inactive: 'Inactive',
    unitRawMaterialQuantity: 'Unit Raw Material Quantity',
    measurementUnit: 'Measurement Unit',
    rawMaterialForm: 'Raw Material Form',
    length: 'Length(mm)',
    addProcess: 'Add Process',
    processName: 'Process Name',
    requiredSupplier: 'Required Supplier',
    duration: 'Duration(s)',
    inputAmount: 'Input(pcs)',
    outputAmount: 'Output(pcs)',
    wastage: 'Wastage',
    driver: 'Bar Feeder',
    addProcessBtn: 'Add Process',
    edit: 'Edit',
    delete: 'Delete',
    noProcesses: 'No processes added',
    processTable: 'Process Table',
    noData: 'No prescription data available',
    loading: 'Loading...',
    requiredField: 'This field is required',
    invalidNumber: 'Please enter a valid number',
    errorTitle: 'Error',
    successTitle: 'Success',
    prescriptionUpdated: 'Prescription updated successfully',
    prescriptionCreated: 'Prescription created successfully',
    pleaseSelectRawMaterial: 'Please select a raw material first'
  },
  tr: {
    title: 'Reçete Düzenle',
    titleNew: 'Yeni Reçete Ekle',
    titleNewFromTemplate: 'Şablondan Yeni Reçete Ekle',
    close: 'Kapat',
    save: 'Kaydet',
    saving: 'Kaydediliyor...',
    clear: 'Temizle',
    active: 'Aktif',
    inactive: 'Pasif',
    addRawMaterial: 'Ham Malzeme Düzenle',
    selectRawMaterial: 'Ham Malzeme Seç',
    changeRawMaterial: 'Ham Malzeme Değiştir',
    rawMaterialName: 'Ham Malzeme Adı',
    rawMaterialGroup: 'Ham Malzeme Grubu',
    rawMaterialStandard: 'Ham Malzeme Standardı',
    rawMaterialStandardNo: 'Standart No',
    specificWeight: 'Özgül Ağırlık',
    info: 'Ek Bilgi',
    active: 'Aktif',
    inactive: 'Pasif',
    unitRawMaterialQuantity: 'Birim Ham Malzeme Miktarı',
    measurementUnit: 'Ölçüm Birimi',
    rawMaterialForm: 'Ham Malzeme Formu',
    length: 'Uzunluk(mm)',
    addProcess: 'Proses Ekle',
    processName: 'Proses Adı',
    requiredSupplier: 'Zorunlu Tedarikçi',
    duration: 'Süre(s)',
    inputAmount: 'Girdi(Adet)',
    outputAmount: 'Çıktı(Adet)',
    wastage: 'Fire',
    driver: 'Sürücü',
    addProcessBtn: 'Proses Ekle',
    edit: 'Düzenle',
    delete: 'Sil',
    noProcesses: 'Proses eklenmemiş',
    processTable: 'Proses Tablosu',
    noData: 'Reçete verisi bulunamadı',
    loading: 'Yükleniyor...',
    requiredField: 'Bu alan zorunludur',
    invalidNumber: 'Lütfen geçerli bir sayı girin',
    errorTitle: 'Hata',
    successTitle: 'Başarılı',
    prescriptionUpdated: 'Reçete başarıyla güncellendi',
    prescriptionCreated: 'Reçete başarıyla oluşturuldu',
    pleaseSelectRawMaterial: 'Lütfen önce bir ham malzeme seçin'
  }
};

// Sample measurement units for dropdown
const measurementUnits = [
  { id: 1, name: 'kg' },
  { id: 2, name: 'g' },
  { id: 3, name: 'pcs' },
  { id: 4, name: 'mm' },
  { id: 5, name: 'L' },
  { id: 6, name: 'mL' }
];

// Helper function for robust form matching
function findFormByName(forms, name) {
  if (!name || typeof name !== 'string') return undefined;
  // Try exact match first
  let form = forms.find(f => f.formName === name);
  if (form) return form;
  // Try case-insensitive match
  form = forms.find(f => f.formName && f.formName.trim().toLowerCase() === name.trim().toLowerCase());
  if (form) return form;
  // Try trimmed match
  form = forms.find(f => f.formName && f.formName.trim() === name.trim());
  return form;
}

const EditPrescriptionModal = ({ isOpen, onClose, prescription, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language] || translations.en;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isRawMaterialModalOpen, setIsRawMaterialModalOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [prescriptionRows, setPrescriptionRows] = useState([]);
  const [processes, setProcesses] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loadingProcessData, setLoadingProcessData] = useState(false);
  const [materialForms, setMaterialForms] = useState([]);
  const [measureFields, setMeasureFields] = useState([]);
  const [measureValues, setMeasureValues] = useState({});
  
  // Check if this is a new prescription
  const isNewPrescription = prescription?.isNewPrescription || prescription?.isNewFromTemplate || (!prescription?.prescriptionDbId && !prescription?.prescriptionID);
  
  // Form state
  const [formData, setFormData] = useState({
    rawMaterialID: null,
    rawMaterialName: '',
    rawMaterialGroup: '',
    rawMaterialGroupID: null,
    rawMaterialStandard: '',
    rawMaterialStandardID: null,
    rawMaterialStandardNO: '',
    specificWeight: null,
    info: '',
    active: true,
    quantity: '',
    measurementUnit: 'kg',
    materialForm: 'AA',
    libalProductID: null,
    orderNumber: null,
    orderQuantity: null
  });

  // Toggle add process section - always start expanded
  const [processExpanded, setProcessExpanded] = useState(true);
  
  // Process form state
  const [processForm, setProcessForm] = useState({
    processID: '',
    inputQuantity: '',
    outputQuantity: '',
    wastageQuantity: '',
    processTime: '',
    mandatorySupplierID: '',
    driver: 'Sürücüsüz'
  });
  
  // Track if we're editing an existing row
  const [editingRowId, setEditingRowId] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // For new prescriptions, we'll store processes temporarily in this state
  const [tempProcessRows, setTempProcessRows] = useState([]);
  const [tempRowCounter, setTempRowCounter] = useState(1);

  // Fetch order data including quantity when modal opens
  useEffect(() => {
    if (isOpen && prescription) {
      console.log('EditPrescriptionModal opened with orderNo:', prescription.orderNumber || 'No order number available');
      
      // If we have an order number, fetch the complete order data including quantity
      if (prescription.orderNumber) {
        const fetchOrderData = async () => {
          try {
            // Use our new specialized endpoint that returns complete order data
            const timestamp = new Date().getTime(); // Prevent caching
            const response = await axios.get(
              `http://localhost:5000/api/prescriptions/order/complete-data/${prescription.orderNumber}?t=${timestamp}`
            );
            
            console.log('Complete order data:', response.data);
            
            if (response.data && response.data.orderQuantity) {
              console.log('Order Quantity:', response.data.orderQuantity);
              
              // Update form data with order quantity
              setFormData(prev => ({
                ...prev,
                orderQuantity: response.data.orderQuantity
              }));
              
              // If we have prescription rows, calculate the total weight
              if (prescriptionRows.length > 0) {
                const totalWeight = calculateTotalWeight(response.data.orderQuantity, prescriptionRows);
                console.log('Calculated Total Weight:', totalWeight);
              } else if (tempProcessRows.length > 0) {
                const totalWeight = calculateTotalWeight(response.data.orderQuantity, tempProcessRows);
                console.log('Calculated Total Weight (from temp rows):', totalWeight);
              }
            } else {
              console.log('Order Quantity: No order quantity available');
            }
          } catch (err) {
            console.error('Error fetching complete order data:', err);
          }
        };
        
        fetchOrderData();
      } else {
        console.log('Order Quantity:', prescription.orderQuantity || 'No order quantity available');
      }
    }
  }, [isOpen, prescription, prescriptionRows, tempProcessRows]);

  // Initialize form data when prescription changes
  useEffect(() => {
    if (prescription) {
      console.log('Initializing form with prescription:', prescription);
      setFormData({
        rawMaterialID: prescription.rawMaterialID || prescription.rawMaterialId || null,
        rawMaterialName: prescription.rawMaterialName || prescription.material || '',
        rawMaterialGroup: prescription.rawMaterialGroup || prescription.group || '',
        rawMaterialGroupID: prescription.rawMaterialGroupID || prescription.groupId || null,
        rawMaterialStandard: prescription.rawMaterialStandard || prescription.standard || '',
        rawMaterialStandardID: prescription.rawMaterialStandardID || prescription.standardId || null,
        rawMaterialStandardNO: prescription.rawMaterialStandardNO || prescription.rawMaterialStandardNo || '',
        specificWeight: prescription.specificWeight || null,
        info: prescription.info || '',
        active: prescription.active !== undefined ? prescription.active : true,
        quantity: prescription.quantity || prescription.rawMaterialQuantity || '',
        measurementUnit: prescription.measurementUnit || 'kg',
        materialForm: prescription.materialForm || prescription.form || 'AA',
        variationNumber: prescription.variationNumber || null,
        libalProductID: prescription.libalProductID || null,
        orderNumber: prescription.orderNumber || null,
        orderQuantity: prescription.orderQuantity || null
      });
      
      // Parse measureValues from prescription if available
      if (prescription.measureValues && prescription.rawMaterialMeasureType) {
        console.log('=== PARSING MEASURE VALUES FROM PRESCRIPTION PROP ===');
        console.log('measureValues:', prescription.measureValues);
        console.log('rawMaterialMeasureType:', prescription.rawMaterialMeasureType);
        
        try {
          const measureTypeIds = prescription.rawMaterialMeasureType.split(',').map(id => parseInt(id.trim()));
          const measureValuesList = prescription.measureValues.split(',');
          
          console.log('measureTypeIds:', measureTypeIds);
          console.log('measureValuesList:', measureValuesList);
          
          const parsedMeasureValues = {};
          measureTypeIds.forEach((typeId, index) => {
            if (measureValuesList[index] && measureValuesList[index].trim() !== '') {
              parsedMeasureValues[typeId] = measureValuesList[index].trim();
              console.log(`Setting measure field ${typeId} = ${measureValuesList[index].trim()}`);
            }
          });
          
          console.log('Final parsed measure values:', parsedMeasureValues);
          console.log('=================================================');
          setMeasureValues(parsedMeasureValues);
        } catch (err) {
          console.error('Error parsing measure values from prescription prop:', err);
          setMeasureValues({});
        }
      } else {
        console.log('No measureValues or rawMaterialMeasureType found in prescription prop');
        // Clear measure values if no data
        setMeasureValues({});
      }
      
      setValidationErrors({});
      setError(null);
    }
  }, [prescription]);

  // Fetch prescription details from Prescriptions table when editing existing prescription
  useEffect(() => {
    const fetchPrescriptionDetails = async () => {
      if (!isOpen || isNewPrescription || !prescription) return;
      
      const orderPrescriptionID = prescription.prescriptionDbId || prescription.prescriptionID || prescription.ID;
      if (!orderPrescriptionID || orderPrescriptionID === '-') return;
      
      console.log(`Fetching prescription details for orderPrescriptionID: ${orderPrescriptionID}`);
      
      try {
        const response = await axios.get(
          `http://localhost:5000/api/prescriptions/prescription-details/${orderPrescriptionID}`
        );
        
        if (response.data) {
          const details = response.data;
          console.log('Received prescription details:', details);
          
          // Update form data with the fetched details, preserving existing data
          setFormData(prev => ({
            ...prev,
            rawMaterialID: details.rawMaterialID || prev.rawMaterialID,
            rawMaterialName: details.rawMaterialName || prev.rawMaterialName,
            rawMaterialGroup: details.groupName || prev.rawMaterialGroup,
            rawMaterialGroupID: details.rawMaterialGroupID || prev.rawMaterialGroupID,
            rawMaterialStandard: details.StandardName || prev.rawMaterialStandard,
            rawMaterialStandardID: details.rawMaterialStandardID || prev.rawMaterialStandardID,
            rawMaterialStandardNO: details.rawMaterialStandardNO || prev.rawMaterialStandardNO,
            specificWeight: details.specificWeight || prev.specificWeight,
            info: details.rawMaterialInfo || prev.info,
            quantity: details.rawMaterialQuantity || prev.quantity,
            materialForm: details.rawMaterialForm || prev.materialForm, // This will now be the correct form name
            variationNumber: details.variationNumber || prev.variationNumber,
            libalProductID: details.libalProductID || prev.libalProductID
          }));
          
          // Parse and set measure values if they exist
          if (details.measureValues && details.rawMaterialMeasureType) {
            const measureTypeIds = details.rawMaterialMeasureType.split(',').map(id => parseInt(id.trim()));
            const measureValuesList = details.measureValues.split(',');
            
            const parsedMeasureValues = {};
            measureTypeIds.forEach((typeId, index) => {
              if (measureValuesList[index] && measureValuesList[index].trim() !== '') {
                parsedMeasureValues[typeId] = measureValuesList[index].trim();
              }
            });
            
            console.log('Parsed measure values:', parsedMeasureValues);
            setMeasureValues(parsedMeasureValues);
          }
        }
      } catch (err) {
        console.error('Error fetching prescription details:', err);
        // Don't show error to user as this is not critical
      }
    };
    
    fetchPrescriptionDetails();
  }, [isOpen, prescription, isNewPrescription]);

  // Validate form data
  const validateForm = () => {
    const errors = {};
    
    // Required fields validation
    if (!formData.rawMaterialID) {
      errors.rawMaterialID = t.requiredField;
    }
    
    if (!formData.quantity || formData.quantity === '') {
      errors.quantity = t.requiredField;
    } else if (isNaN(parseFloat(formData.quantity)) || parseFloat(formData.quantity) <= 0) {
      errors.quantity = t.invalidNumber;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Save calculation results to ProductionRequirements table
  const saveToProductionRequirements = async (prescriptionQuantityResult, totalWeightResult) => {
    try {
      console.log('Saving to ProductionRequirements:', {
        prescriptionQuantityResult,
        totalWeightResult,
        orderNumber: formData.orderNumber,
        orderNumberType: typeof formData.orderNumber,
        originalPrescription: prescription
      });

      // Find the raw material form ID from the selected form name
      const selectedForm = materialForms.find(form => form.formName === formData.materialForm);
      const rawMaterialFormID = selectedForm ? selectedForm.ID : null;

      // Convert measureValues object to comma-separated string
      // Get measure fields in order and build string from their values
      let rawMaterialMeasuresString = null;
      if (measureFields.length > 0 && Object.keys(measureValues).length > 0) {
        // Sort measure fields by ID to ensure consistent order
        const sortedMeasureFields = [...measureFields].sort((a, b) => a.ID - b.ID);
        
        // Get values in the same order as the sorted fields
        const measureValuesArray = sortedMeasureFields
          .map(field => measureValues[field.ID] || '')
          .filter(value => value !== ''); // Only include non-empty values
        
        if (measureValuesArray.length > 0) {
          rawMaterialMeasuresString = measureValuesArray.join(',');
        }
      }

      const productionRequirementData = {
        orderNumber: formData.orderNumber || prescription?.orderNumber,
        quantity: prescriptionQuantityResult, // PRESCRIPTION QUANTITY CALCULATION result
        calculatedQuantity: totalWeightResult, // TOTAL WEIGHT CALCULATION result
        orderQuantity: formData.orderQuantity,
        rawMaterialFormID: rawMaterialFormID,
        rawMaterialMeasures: rawMaterialMeasuresString,
        rawMaterialName: formData.rawMaterialName,
        rawMaterialGroup: formData.rawMaterialGroup
      };

      await axios.post(
        'http://localhost:5000/api/prescriptions/production-requirements',
        productionRequirementData
      );

      console.log('ProductionRequirements saved successfully');
    } catch (err) {
      console.error('Error saving to ProductionRequirements:', err);
      // Don't throw error to avoid breaking the main save flow
    }
  };

  // Save temporary process rows to the database after prescription is created
  const saveTempProcessRows = async (prescriptionId) => {
    if (tempProcessRows.length === 0) return;
    
    console.log(`Saving ${tempProcessRows.length} temporary process rows to prescription ID ${prescriptionId}`);
    
    // Sort rows by row number to ensure they're inserted in the correct order
    const sortedRows = [...tempProcessRows].sort((a, b) => a.rowNumber - b.rowNumber);
    
    // Save each temporary row to the database
    for (const row of sortedRows) {
      try {
        const processRowData = {
          orderPrescriptionID: prescriptionId,
          processID: row.processID,
          rowNumber: row.rowNumber,
          inputQuantity: row.inputQuantity,
          outputQuantity: row.outputQuantity,
          wastageQuantity: row.wastageQuantity,
          processTime: row.processTime,
          mandatorySupplierID: row.mandatorySupplierID,
          driver: row.driver,
          unitWeight: row.unitWeight, // Use the pre-calculated values
          unitPrescriptionWeight: row.unitPrescriptionWeight, // Use the pre-calculated values
          Active: 1
        };
        
        console.log('Saving process row to database:', processRowData);
        
        await axios.post(
          'http://localhost:5000/api/prescriptions/rows',
          processRowData
        );
      } catch (err) {
        console.error('Error saving temp process row:', err);
      }
    }
    
    // Clear temporary rows
    setTempProcessRows([]);
    setTempRowCounter(1);
  };
  
  // Calculate process quantities with a specific quantity
  const calculateProcessQuantitiesWithValue = (quantity) => {
    // Get prescription rows - either from stored prescriptionRows or tempProcessRows for new prescriptions
    const rows = prescriptionRows.length > 0 ? prescriptionRows : tempProcessRows;
    
    if (!rows || rows.length === 0) {
      console.log('No process rows to calculate');
      return;
    }
    
    console.log('----- PRESCRIPTION QUANTITY CALCULATION -----');
    console.log('Starting with quantity:', quantity);
    
    // Sort rows by row number in reverse (start from the last process)
    const sortedRows = [...rows].sort((a, b) => b.rowNumber - a.rowNumber);
    
    let currentQty = parseFloat(quantity);
    
    // Process each row from last to first
    sortedRows.forEach((row) => {
      const outputVal = parseFloat(row.outputQuantity) || 1;
      const wastageVal = parseFloat(row.wastageQuantity) || 0;
      
      // Calculate this step
      const result = currentQty * outputVal + wastageVal;
      
      // Log the calculation
      console.log(`${row.rowNumber}. ${row.processName}: ${currentQty} x ${outputVal}${wastageVal > 0 ? ` + ${wastageVal}` : ''} = ${result}`);
      
      // Update current quantity for next iteration
      currentQty = result;
    });
    
    console.log('Final result:', currentQty);
    console.log('--------------------------------------------------');
    
    return currentQty;
      };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      // Validate form first
      if (!validateForm()) {
        setError(t.requiredField);
        toast.error(t.requiredField);
        return;
      }
      
      const unitQuantity = parseFloat(formData.quantity) || 0;
      console.log(`Using unit raw material quantity for calculation: ${unitQuantity}`);
      
      // First, recalculate all process row weights with the current unit raw material quantity
      let updatedRows = [];
      if (prescriptionRows.length > 0) {
        updatedRows = recalculateProcessRowWeights(prescriptionRows, unitQuantity);
        setPrescriptionRows(updatedRows);
      } else if (tempProcessRows.length > 0) {
        updatedRows = recalculateProcessRowWeights(tempProcessRows, unitQuantity);
        setTempProcessRows(updatedRows);
      }
      
      // Calculate process quantities with the unit raw material quantity value
      const prescriptionQuantityResult = calculateProcessQuantitiesWithValue(unitQuantity);
      
      // Calculate total weight if we have order quantity (using updated rows with recalculated weights)
      let totalWeightResult = null;
      if (formData.orderQuantity) {
        const rowsToUse = updatedRows.length > 0 ? updatedRows : (prescriptionRows.length > 0 ? prescriptionRows : tempProcessRows);
        totalWeightResult = calculateTotalWeight(formData.orderQuantity, rowsToUse);
        console.log('Calculated Total Weight for ProductionRequirements:', totalWeightResult);
      }
      
      // For new prescriptions, ensure we have libalProductID
      if (isNewPrescription && !formData.libalProductID) {
        const errorMsg = 'Cannot create prescription: Missing product ID';
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }
      
      setLoading(true);
      setError(null);
      
      // Prepare common data for API call
      const prescriptionData = {
        rawMaterialID: formData.rawMaterialID,
        rawMaterialQuantity: parseFloat(formData.quantity) || 0,
        rawMaterialForm: formData.materialForm,
        measurementUnit: formData.measurementUnit,
        variationNumber: formData.variationNumber,
        measureValues: measureValues,
        orderNumber: formData.orderNumber // Include orderNumber in the data
      };

      console.log('Sending prescription data:', prescriptionData);

      let response;
      let updatedFormData;

      if (isNewPrescription) {
        // This is a new prescription
        console.log('Creating a new prescription', prescription?.isNewFromTemplate ? 'from template' : 'from scratch');
        
        const createData = {
          ...prescriptionData,
          libalProductID: formData.libalProductID,
          active: formData.active ? 1 : 0
        };
        
        console.log('Creating new prescription with data:', createData);
        
        // Call the API to create a new prescription
        response = await axios.post(
          'http://localhost:5000/api/prescriptions/create-prescription',
          createData
        );
        
        console.log('New prescription creation response:', response.data);
        
        // Set the new prescription ID in the form data
        updatedFormData = {
          ...formData,
          prescriptionDbId: response.data.prescriptionId,
          prescriptionID: response.data.prescriptionId,
          ...createData
        };
        
        // Save any temporary process rows
        await saveTempProcessRows(response.data.prescriptionId);
        
        // Save to ProductionRequirements table
        await saveToProductionRequirements(prescriptionQuantityResult, totalWeightResult);
        
        // Show success toast
        toast.success(t.prescriptionCreated);
        setError(null);
        
      } else {
        // This is an update to an existing prescription
        const prescriptionId = prescription.prescriptionDbId || prescription.prescriptionID;
        
        if (!prescriptionId || prescriptionId === '-') {
          const errorMsg = 'Cannot save: Missing prescription ID';
          setError(errorMsg);
          toast.error(errorMsg);
          console.error('Missing prescription ID for update:', prescription);
          return;
        }
        
        console.log('Updating prescription ID:', prescriptionId);
        console.log('Update data:', prescriptionData);
        
        // Call the API to update the existing prescription
        response = await axios.put(
          `http://localhost:5000/api/prescriptions/update-prescription/${prescriptionId}`,
          prescriptionData
        );
        
        console.log('Prescription update response:', response.data);
        
        // Save to ProductionRequirements table for existing prescriptions too
        await saveToProductionRequirements(prescriptionQuantityResult, totalWeightResult);
        
        // Show success toast
        toast.success(t.prescriptionUpdated);
        
        // Prepare the complete updated data for the parent component
        updatedFormData = {
          ...formData,
          prescriptionDbId: prescriptionId,
          prescriptionID: prescriptionId,
          ...prescriptionData
        };
      }
      
      // Call the onSave callback with the updated form data
      if (onSave) {
        onSave(updatedFormData);
      }
      
      // Close the modal after successful save
      setTimeout(() => {
        onClose();
      }, 500);
      
    } catch (err) {
      console.error('Error saving prescription:', err);
      const errorMessage = err.response?.data?.error || err.response?.data?.details || 'Failed to save prescription';
      setError(errorMessage);
      
      // Show error toast
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handle clear button
  const handleClear = () => {
    setFormData({
      ...formData,
      quantity: ''
    });
    setValidationErrors({});
  };

  // Toggle add process section
  const toggleProcessSection = () => {
    setProcessExpanded(!processExpanded);
    // Note: fetchPrescriptionRows is now handled by useEffect, so no need to call it here
  };
  
  // Fetch processes, suppliers and material forms for dropdown
  useEffect(() => {
    const fetchProcessData = async () => {
      try {
        setLoadingProcessData(true);
        
        // Fetch processes for dropdown
        const processesResponse = await axios.get('http://localhost:5000/api/prescriptions/processes');
        if (processesResponse.data && Array.isArray(processesResponse.data)) {
          setProcesses(processesResponse.data);
        }
        
        // Fetch suppliers for dropdown
        const suppliersResponse = await axios.get('http://localhost:5000/api/prescriptions/suppliers');
        if (suppliersResponse.data && Array.isArray(suppliersResponse.data)) {
          setSuppliers(suppliersResponse.data);
        }

        // Fetch material forms for dropdown
        const formsResponse = await axios.get('http://localhost:5000/api/prescriptions/form-names');
        if (formsResponse.data && Array.isArray(formsResponse.data)) {
          setMaterialForms(formsResponse.data);
        }
        
      } catch (err) {
        console.error('Error fetching process or supplier data:', err);
      } finally {
        setLoadingProcessData(false);
      }
    };
    
    if (isOpen) {
      fetchProcessData();
    }
  }, [isOpen]);

  // Fetch measure fields when materialForm changes or when materialForms are loaded
  useEffect(() => {
    if (!formData.materialForm || materialForms.length === 0) {
      setMeasureFields([]);
      setMeasureValues({});
      return;
    }
    const selectedForm = findFormByName(materialForms, formData.materialForm);
    console.log('Selected form for measure fields:', selectedForm, 'All forms:', materialForms, 'Selected name:', formData.materialForm);
    if (selectedForm && selectedForm.ID) {
      axios.get(`http://localhost:5000/api/prescriptions/form-measures/${selectedForm.ID}`)
        .then(res => {
          console.log('Fetched measure fields:', res.data);
          setMeasureFields(res.data);
          
          // Preserve existing measure values that match the new field IDs
          setMeasureValues(prevValues => {
            console.log('Preserving existing measure values:', prevValues);
            const validFieldIds = res.data.map(field => field.ID);
            const preservedValues = {};
            
            // Only keep values for fields that exist in the new form
            validFieldIds.forEach(fieldId => {
              if (prevValues[fieldId] !== undefined) {
                preservedValues[fieldId] = prevValues[fieldId];
                console.log(`Preserving measure value for field ${fieldId}: ${prevValues[fieldId]}`);
              }
            });
            
            console.log('Final preserved measure values:', preservedValues);
            return preservedValues;
          });
        })
        .catch((err) => {
          console.error('Error fetching measure fields:', err);
          setMeasureFields([]);
          setMeasureValues({});
        });
    } else {
      setMeasureFields([]);
      setMeasureValues({});
    }
  }, [formData.materialForm, materialForms]);
  
  // Set measure values when both measure fields and prescription measure data are available
  useEffect(() => {
    if (measureFields.length > 0 && prescription?.measureValues && prescription?.rawMaterialMeasureType) {
      console.log('=== SETTING MEASURE VALUES AFTER FIELDS ARE LOADED ===');
      console.log('Available measure fields:', measureFields);
      console.log('Prescription measureValues:', prescription.measureValues);
      console.log('Prescription rawMaterialMeasureType:', prescription.rawMaterialMeasureType);
      
      try {
        const measureTypeIds = prescription.rawMaterialMeasureType.split(',').map(id => parseInt(id.trim()));
        const measureValuesList = prescription.measureValues.split(',');
        
        const parsedMeasureValues = {};
        measureTypeIds.forEach((typeId, index) => {
          // Check if this field ID exists in the current measure fields
          const fieldExists = measureFields.some(field => field.ID === typeId);
          if (fieldExists && measureValuesList[index] && measureValuesList[index].trim() !== '') {
            parsedMeasureValues[typeId] = measureValuesList[index].trim();
            console.log(`Setting measure field ${typeId} = ${measureValuesList[index].trim()} (field exists)`);
          } else if (!fieldExists) {
            console.log(`Skipping measure field ${typeId} - field does not exist in current form`);
          }
        });
        
        console.log('Setting final measure values after fields loaded:', parsedMeasureValues);
        setMeasureValues(parsedMeasureValues);
        console.log('=======================================================');
      } catch (err) {
        console.error('Error setting measure values after fields loaded:', err);
      }
    }
  }, [measureFields, prescription?.measureValues, prescription?.rawMaterialMeasureType]);
  
  // Fetch prescription rows when a prescription is loaded
  const fetchPrescriptionRows = async () => {
    try {
      setLoadingProcessData(true);
      // Use the ID from orderPrescriptions table as the prescriptionID
      // This ID is stored in prescriptionDbId or prescriptionID in the prescription object
      const orderPrescriptionId = prescription.prescriptionDbId || prescription.prescriptionID || prescription.ID;
      
      if (!orderPrescriptionId || orderPrescriptionId === '-' || isNewPrescription) {
        setPrescriptionRows([]);
        return;
      }
      
      console.log(`Fetching prescription rows for order prescription ID: ${orderPrescriptionId}`);
      
      const response = await axios.get(`http://localhost:5000/api/prescriptions/rows/${orderPrescriptionId}`);
      
      console.log('Prescription rows response:', response.data);
      
      if (response.data && response.data.rows) {
        // Store the rows
        const rows = response.data.rows;
        setPrescriptionRows(rows);
        
        // Calculate total weight if we have order quantity
        if (formData.orderQuantity) {
          const totalWeight = calculateTotalWeight(formData.orderQuantity, rows);
          console.log('Calculated Total Weight:', totalWeight);
        }
        
        // Store rows but don't do any calculations here
        // The calculations will be done when the save button is clicked
        if (rows.length > 0) {
          console.log('Prescription rows loaded successfully');
        }
      } else {
        setPrescriptionRows([]);
      }
    } catch (err) {
      console.error('Error fetching prescription rows:', err);
      setPrescriptionRows([]);
    } finally {
      setLoadingProcessData(false);
    }
  };
  
  // Fetch prescription rows when prescription changes
  useEffect(() => {
    if (isOpen && prescription && (prescription.prescriptionDbId || prescription.prescriptionID) && !isNewPrescription) {
      fetchPrescriptionRows();
    } else {
      setPrescriptionRows([]);
    }
  }, [isOpen, prescription, isNewPrescription]);

  // Auto-calculate total weight when prescription rows are loaded and we have order quantity
  useEffect(() => {
    if (prescriptionRows.length > 0 && formData.orderQuantity) {
      const totalWeight = calculateTotalWeight(formData.orderQuantity, prescriptionRows);
      console.log('Auto-calculated Total Weight:', totalWeight);
    }
  }, [prescriptionRows, formData.orderQuantity]);

  // Auto-calculate total weight for new prescriptions with temp process rows
  useEffect(() => {
    if (tempProcessRows.length > 0 && formData.orderQuantity) {
      const totalWeight = calculateTotalWeight(formData.orderQuantity, tempProcessRows);
      console.log('Auto-calculated Total Weight (from temp rows):', totalWeight);
    }
  }, [tempProcessRows, formData.orderQuantity]);

  // Recalculate process row weights based on current unit raw material quantity
  const recalculateProcessRowWeights = (rows, unitQuantity) => {
    if (!rows || rows.length === 0) return [];
    
    console.log('----- RECALCULATING PROCESS ROW WEIGHTS -----');
    console.log('Unit raw material quantity:', unitQuantity);
    
    // Sort rows by row number in descending order (bottom to top)
    const sortedRows = [...rows].sort((a, b) => b.rowNumber - a.rowNumber);
    
    // Start with the unit quantity
    let currentWeight = parseFloat(unitQuantity);
    
    // Create updated rows with recalculated weights
    const updatedRows = rows.map(row => ({ ...row }));
    
    // Process each row from bottom to top to calculate weights
    for (const row of sortedRows) {
      const rowIndex = updatedRows.findIndex(r => 
        (r.ID && r.ID === row.ID) || (r.tempId && r.tempId === row.tempId)
      );
      
      if (rowIndex >= 0) {
        // Set unitWeight to current weight
        updatedRows[rowIndex].unitWeight = currentWeight;
        
        // Calculate unitPrescriptionWeight based on output and wastage
        const outputVal = parseFloat(row.outputQuantity) || 1;
        const wastageVal = parseFloat(row.wastageQuantity) || 0;
        const unitPrescriptionWeight = currentWeight * outputVal + wastageVal;
        updatedRows[rowIndex].unitPrescriptionWeight = unitPrescriptionWeight;
        
        console.log(`Row ${row.rowNumber}: unitWeight=${currentWeight}, unitPrescriptionWeight=${unitPrescriptionWeight}`);
        
        // Update current weight for next iteration
        currentWeight = unitPrescriptionWeight;
      }
    }
    
    console.log('--------------------------------------------------');
    return updatedRows;
  };

  // Recalculate process row weights when unit raw material quantity changes
  useEffect(() => {
    if (formData.quantity && (prescriptionRows.length > 0 || tempProcessRows.length > 0)) {
      const unitQuantity = parseFloat(formData.quantity) || 0;
      
      if (prescriptionRows.length > 0) {
        const updatedRows = recalculateProcessRowWeights(prescriptionRows, unitQuantity);
        setPrescriptionRows(updatedRows);
      } else if (tempProcessRows.length > 0) {
        const updatedRows = recalculateProcessRowWeights(tempProcessRows, unitQuantity);
        setTempProcessRows(updatedRows);
      }
    }
  }, [formData.quantity]);
  
  // Calculate process quantities with wastage
  const calculateProcessQuantities = (customQuantity = null) => {
    if (!prescriptionRows || prescriptionRows.length === 0) {
      console.log('No process rows to calculate');
      return;
    }
    
    // Get the base quantity from parameter, form data, prescription, or default
    const baseQuantity = customQuantity || formData.quantity || prescription?.orderQuantity || 470; // Default to 470 if no quantity available
    console.log('Base quantity:', baseQuantity);
    
    // Create a copy of rows and reverse to start from the last process
    const rowsReversed = [...prescriptionRows].sort((a, b) => b.rowNumber - a.rowNumber);
    
    let currentQuantity = parseFloat(baseQuantity);
    let calculations = [];
    
    // Process rows starting from the last one (highest row number)
    rowsReversed.forEach((row, index) => {
      const outputQty = parseFloat(row.outputQuantity) || 1;
      const wastageQty = parseFloat(row.wastageQuantity) || 0;
      
      // Calculate this row's result
      const rowResult = currentQuantity * outputQty + wastageQty;
      
      // Store the calculation details
      calculations.push({
        rowNumber: row.rowNumber,
        processName: row.processName,
        calculation: `${currentQuantity} x ${outputQty}${wastageQty > 0 ? ` + ${wastageQty}` : ''} = ${rowResult}`,
        result: rowResult
      });
      
      // Update the current quantity for the next iteration
      currentQuantity = rowResult;
    });
    
    // Log the calculations to console in reverse order (from first to last process)
    console.log('Process Quantity Calculations:');
    calculations.reverse().forEach(calc => {
      console.log(`${calc.rowNumber}. ${calc.processName}: ${calc.calculation}`);
    });
    console.log('Final result:', calculations.length > 0 ? calculations[0].result : baseQuantity);
    
    // Return the final calculation result
    return calculations.length > 0 ? calculations[0].result : baseQuantity;
  };
  
  // Method to calculate quantities using the example values from the image (470 quantity)
  window.calculatePrescriptionExample = () => {
    console.log('----- PRESCRIPTION QUANTITY CALCULATION EXAMPLE -----');
    calculateProcessQuantities(470);
    console.log('--------------------------------------------------');
  };
  
  // Handle process form input changes
  const handleProcessFormChange = (e) => {
    const { name, value } = e.target;
    setProcessForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle adding or updating a process
  const handleAddProcess = async () => {
    try {
      setLoadingProcessData(true);
      
      // Use the ID from orderPrescriptions table
      const orderPrescriptionId = prescription.prescriptionDbId || prescription.prescriptionID || prescription.ID;
      
      // Check if this is a new prescription (no ID yet)
      const isNewPrescriptionWithoutId = !orderPrescriptionId || orderPrescriptionId === '-';
      
      // Validate process form
      if (!processForm.processID) {
        const errorMsg = language === 'tr' ? 'Lütfen bir proses seçin' : 'Please select a process';
        setError(errorMsg);
        toast.error(errorMsg);
        return;
      }

      // Get the base quantity for calculations
      const baseQuantity = parseFloat(formData.quantity) || 0;
      console.log(`Base quantity for calculations: ${baseQuantity}`);

      // Check if we're editing an existing temporary row
      if (isNewPrescriptionWithoutId && isEditMode && editingRowId) {
        // For new prescriptions, find the temp row we're editing
        const editingIndex = tempProcessRows.findIndex(r => r.tempId === editingRowId);
        
        if (editingIndex >= 0) {
          const rowToEdit = tempProcessRows[editingIndex];
          console.log(`Editing temporary row ${rowToEdit.rowNumber}`);

          // Create updated rows array
          const updatedTempRows = [...tempProcessRows];

          // Update the edited row's values first
          updatedTempRows[editingIndex] = {
            ...updatedTempRows[editingIndex],
          processID: processForm.processID,
          processName: processes.find(p => p.ID === parseInt(processForm.processID))?.processName || 'Unknown Process',
          inputQuantity: processForm.inputQuantity ? parseInt(processForm.inputQuantity) : null,
          outputQuantity: processForm.outputQuantity ? parseInt(processForm.outputQuantity) : null,
          wastageQuantity: processForm.wastageQuantity ? parseFloat(processForm.wastageQuantity) : null,
          processTime: processForm.processTime ? parseInt(processForm.processTime) : null,
          mandatorySupplierID: processForm.mandatorySupplierID || null,
          mandatorySupplierName: processForm.mandatorySupplierID ? 
            suppliers.find(s => s.ID === parseInt(processForm.mandatorySupplierID))?.customerTitle : null,
            driver: processForm.driver
          };
          
          // Now recalculate all weights
          // Sort rows by row number in descending order (bottom to top)
          const sortedRows = [...updatedTempRows].sort((a, b) => b.rowNumber - a.rowNumber);
          
          // Start with the bottom row (highest row number)
          let currentWeight = baseQuantity;
          
          // Process each row from bottom to top
          for (let i = 0; i < sortedRows.length; i++) {
            const row = sortedRows[i];
            const rowIndex = updatedTempRows.findIndex(r => r.tempId === row.tempId);
            
            if (rowIndex >= 0) {
              // For all rows, unitWeight starts as the base quantity
              updatedTempRows[rowIndex].unitWeight = currentWeight;
              
              // Calculate unitPrescriptionWeight based on output and wastage
              const outputVal = parseFloat(row.outputQuantity) || 1;
              const wastageVal = parseFloat(row.wastageQuantity) || 0;
        
              // Calculate according to the formula
              const unitPrescriptionWeight = currentWeight * outputVal + wastageVal;
              updatedTempRows[rowIndex].unitPrescriptionWeight = unitPrescriptionWeight;
              
              // For the next iteration, the current weight becomes this row's unitPrescriptionWeight
              currentWeight = unitPrescriptionWeight;
            }
          }
          
          setTempProcessRows(updatedTempRows);
        
          // Clear the form and reset edit mode
        setProcessForm({
          processID: '',
          inputQuantity: '',
          outputQuantity: '',
          wastageQuantity: '',
          processTime: '',
          mandatorySupplierID: '',
          driver: 'Sürücüsüz'
        });
        
          setEditingRowId(null);
          setIsEditMode(false);
        
          // Show success toast for edit
          const successMsg = language === 'tr' ? 'Proses başarıyla güncellendi' : 'Process updated successfully';
          toast.success(successMsg);
        
        setError(null);
        setLoadingProcessData(false);
        return;
      }
      }

      // If this is a new prescription, calculate using tempProcessRows
      if (isNewPrescriptionWithoutId) {
        // Determine the row number for the new row
        const newRowNumber = tempProcessRows.length + 1;
        console.log(`Adding new row with row number: ${newRowNumber}`);

        // Create a new temporary row with initial values
        const newTempRow = {
          tempId: `temp-${Date.now()}-${tempRowCounter}`,
        processID: processForm.processID,
          processName: processes.find(p => p.ID === parseInt(processForm.processID))?.processName || 'Unknown Process',
          rowNumber: newRowNumber,
        inputQuantity: processForm.inputQuantity ? parseInt(processForm.inputQuantity) : null,
        outputQuantity: processForm.outputQuantity ? parseInt(processForm.outputQuantity) : null,
        wastageQuantity: processForm.wastageQuantity ? parseFloat(processForm.wastageQuantity) : null,
        processTime: processForm.processTime ? parseInt(processForm.processTime) : null,
        mandatorySupplierID: processForm.mandatorySupplierID || null,
          mandatorySupplierName: processForm.mandatorySupplierID ? 
            suppliers.find(s => s.ID === parseInt(processForm.mandatorySupplierID))?.customerTitle : null,
        driver: processForm.driver,
          unitWeight: 0, // Initial placeholder
          unitPrescriptionWeight: 0, // Initial placeholder
          Active: 1,
          isTemp: true
        };
        
        // Add to temporary rows
        const updatedRows = [...tempProcessRows, newTempRow];
        
        // Now recalculate all weights from bottom to top
        // Sort rows by row number in descending order (bottom to top)
        const sortedRows = [...updatedRows].sort((a, b) => b.rowNumber - a.rowNumber);
        
        // Start with the bottom row (highest row number)
        let currentWeight = baseQuantity;
        
        // Process each row from bottom to top
        const recalculatedRows = sortedRows.map(row => {
          // For all rows, unitWeight starts as the current weight (from previous iteration)
          const unitWeight = currentWeight;
          
          // Calculate unitPrescriptionWeight based on output and wastage
          const outputVal = parseFloat(row.outputQuantity) || 1;
          const wastageVal = parseFloat(row.wastageQuantity) || 0;
          
          // Calculate according to the formula
          const unitPrescriptionWeight = unitWeight * outputVal + wastageVal;
          
          // For the next iteration, the current weight becomes this row's unitPrescriptionWeight
          currentWeight = unitPrescriptionWeight;
          
          // Return the updated row
          return {
            ...row,
            unitWeight,
            unitPrescriptionWeight
          };
        });
        
        // Convert back to original order and update state
        const finalRows = updatedRows.map(row => {
          const recalcRow = recalculatedRows.find(r => r.tempId === row.tempId);
          return recalcRow || row;
        });
        
        console.log('Calculated rows:', finalRows);
        setTempProcessRows(finalRows);
        setTempRowCounter(prev => prev + 1);
        
        // Calculate total weight if we have order quantity
        if (formData.orderQuantity) {
          const totalWeight = calculateTotalWeight(formData.orderQuantity, finalRows);
          console.log('Calculated Total Weight (from temp rows):', totalWeight);
        }
      
        // Clear the process form
      setProcessForm({
        processID: '',
        inputQuantity: '',
        outputQuantity: '',
        wastageQuantity: '',
        processTime: '',
        mandatorySupplierID: '',
        driver: 'Sürücüsüz'
      });
      
      // Show success toast
      const successMsg = language === 'tr' ? 'Proses başarıyla eklendi' : 'Process added successfully';
      toast.success(successMsg);
      
      setError(null);
        setLoadingProcessData(false);
        return;
      }
      
      // For existing prescriptions, we need a similar approach but with database rows
      // Calculate weights for existing rows
      // ... existing code ...
    } catch (err) {
      console.error('Error adding process row:', err);
      const errorMessage = err.response?.data?.error || err.response?.data?.details || 'Failed to add process';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingProcessData(false);
    }
  };

  // Handle opening raw material selection modal
  const openRawMaterialModal = () => {
    setIsRawMaterialModalOpen(true);
  };

  // Handle toggle status of a row
  const handleToggleStatus = async (row) => {
    try {
      setLoadingProcessData(true);
      
      console.log(`Toggling active status for row ID: ${row.ID}`);
      
      // Call API to toggle status
      const response = await axios.put(
        `http://localhost:5000/api/prescriptions/rows/${row.ID}/toggle-status`
      );
      
      console.log('Toggle status response:', response.data);
      
      // Refresh the prescription rows
      await fetchPrescriptionRows();
      
      // Show success toast
      const successMsg = language === 'tr' ? 'Durum başarıyla değiştirildi' : 'Status changed successfully';
      toast.success(successMsg);
      
      setError(null);
    } catch (err) {
      console.error('Error toggling row status:', err);
      const errorMessage = err.response?.data?.error || err.response?.data?.details || 'Failed to toggle status';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingProcessData(false);
    }
  };
  
  // Handle edit row
  const handleEditRow = (row) => {
    console.log('Editing row:', row);
    
    // Set the form data with the row values
    setProcessForm({
      processID: row.processID,
      inputQuantity: row.inputQuantity || '',
      outputQuantity: row.outputQuantity || '',
      wastageQuantity: row.wastageQuantity || '',
      processTime: row.processTime || '',
      mandatorySupplierID: row.mandatorySupplierID || '',
      driver: row.driver === 1 ? 'Sürücülü' : 'Sürücüsüz'
    });
    
    // Set the editing state
    setEditingRowId(row.ID);
    setIsEditMode(true);
    
    // Scroll to the form section
    const formSection = document.querySelector(`.${styles.processForm}`);
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  // Handle raw material selection
  const handleRawMaterialSelect = async (material) => {
    console.log('Selected raw material:', material);
    
    try {
      setLoading(true);
      
      // Update form data with the selected material
      setFormData(prev => ({
        ...prev,
        rawMaterialID: material.ID,
        rawMaterialName: material.rawMaterialName || '',
        rawMaterialGroup: material.groupName || '',
        rawMaterialGroupID: material.rawMaterialGroupID,
        rawMaterialStandard: material.StandardName || '',
        rawMaterialStandardID: material.rawMaterialStandardID,
        rawMaterialStandardNO: material.rawMaterialStandardNO || '',
        specificWeight: material.specificWeight,
        info: material.info || '',
        active: material.Active === 1
      }));
      
      // Clear any validation errors for raw material
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.rawMaterialID;
        return newErrors;
      });
      
      setIsRawMaterialModalOpen(false);
      
      // Show success toast
      const successMsg = language === 'tr' ? 'Ham malzeme başarıyla seçildi' : 'Raw material selected successfully';
      toast.success(successMsg);
    } catch (err) {
      console.error('Error selecting raw material:', err);
      const errorMsg = 'Failed to select raw material';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Add this function after the calculateProcessQuantities function
  const calculateTotalWeight = (orderQuantity, rows) => {
    if (!rows || rows.length === 0 || !orderQuantity) {
      console.log('Cannot calculate total weight: Missing order quantity or process rows');
      return 0;
    }
    
    console.log('----- TOTAL WEIGHT CALCULATION -----');
    console.log('Starting with order quantity:', orderQuantity);
    
    // Sort rows by row number in descending order (bottom to top)
    const sortedRows = [...rows].sort((a, b) => b.rowNumber - a.rowNumber);
    
    // Start with the order quantity
    let currentQty = parseFloat(orderQuantity);
    
    // Process each row from bottom to top
    for (let i = 0; i < sortedRows.length; i++) {
      const row = sortedRows[i];
      const outputVal = parseFloat(row.outputQuantity) || 1;
      
      // Calculate this step
      const result = currentQty / outputVal;
      
      // Log the calculation
      console.log(`${i+1}. ${row.processName || 'Process ' + row.rowNumber}: ${currentQty} ÷ ${outputVal} = ${result}`);
      
      // Update current quantity for next iteration
      currentQty = result;
      
      // If this is the first process (last in the loop), round up
      if (i === sortedRows.length - 1) {
        currentQty = Math.ceil(currentQty);
        console.log(`Rounded up result: ${currentQty}`);
        
        // Multiply by the unitPrescriptionWeight of the first process
        const firstProcess = sortedRows[sortedRows.length - 1];
        const totalWeight = currentQty * (parseFloat(firstProcess.unitPrescriptionWeight) || 0);
        console.log(`Final calculation: ${currentQty} × ${firstProcess.unitPrescriptionWeight} = ${totalWeight}`);
        
        console.log('--------------------------------------------------');
        return totalWeight;
      }
    }
    
    console.log('--------------------------------------------------');
    return currentQty;
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <span className={styles.title}>
            {isNewPrescription ? 
              (prescription?.isNewFromTemplate ? t.titleNewFromTemplate : t.titleNew) : 
              t.title
            }
          </span>
          <button className={styles.closeButton} onClick={onClose} title={t.close}>
            <FiX size={22} />
          </button>
        </div>

        {loading ? (
          <div className={styles.loadingSection}>
            <p>{t.loading}</p>
          </div>
        ) : (
          <div className={styles.modalBody}>
            {/* Raw Material Section */}
            <div className={styles.rawMaterialSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <FiInfo />
                </div>
                <h3>{isNewPrescription ? t.selectRawMaterial : t.addRawMaterial}</h3>
                <button className={styles.collapseButton}>
                  <FiMinus />
                </button>
              </div>

              {/* Change Raw Material Button */}
              <div className={styles.changeRawMaterialButton}>
                <button 
                  className={styles.greenButton} 
                  onClick={openRawMaterialModal}
                  disabled={loading}
                >
                  <span className={styles.btnIcon}>👍</span>
                  {formData.rawMaterialID ? t.changeRawMaterial : t.selectRawMaterial}
                </button>
              </div>

              {/* Raw Material Info */}
              <div className={styles.rawMaterialInfoGrid}>
                <div className={styles.rawMaterialInfoItem} style={{ backgroundColor: '#8B5CF6' }}>
                  <div className={styles.infoLabel}>{t.rawMaterialName}</div>
                  <div className={styles.infoValue}>
                    {formData.rawMaterialName || (isNewPrescription ? t.pleaseSelectRawMaterial : '-')}
                  </div>
                  {formData.rawMaterialID && <div className={styles.infoSubtext}>ID: {formData.rawMaterialID}</div>}
                </div>
                <div className={styles.rawMaterialInfoItem} style={{ backgroundColor: '#F59E0B' }}>
                  <div className={styles.infoLabel}>{t.rawMaterialGroup}</div>
                  <div className={styles.infoValue}>{formData.rawMaterialGroup || '-'}</div>
                  {formData.rawMaterialGroupID && <div className={styles.infoSubtext}>ID: {formData.rawMaterialGroupID}</div>}
                </div>
                <div className={styles.rawMaterialInfoItem} style={{ backgroundColor: '#06B6D4' }}>
                  <div className={styles.infoLabel}>{t.rawMaterialStandard}</div>
                  <div className={styles.infoValue}>{formData.rawMaterialStandard || '-'}</div>
                  {formData.rawMaterialStandardID && <div className={styles.infoSubtext}>ID: {formData.rawMaterialStandardID}</div>}
                </div>
              </div>
              
              {/* Validation error for raw material */}
              {validationErrors.rawMaterialID && (
                <div className={styles.fieldError}>
                  {validationErrors.rawMaterialID}
                </div>
              )}

              {/* Input Fields */}
              <div className={styles.formFields}>
                <div className={styles.formField}>
                  <label>
                    {t.unitRawMaterialQuantity} <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    step="0.001"
                    min="0"
                    className={`${styles.formInput} ${validationErrors.quantity ? styles.errorInput : ''}`}
                    disabled={loading}
                  />
                  {validationErrors.quantity && (
                    <div className={styles.fieldError}>
                      {validationErrors.quantity}
                    </div>
                  )}
                </div>
                
                <div className={styles.formField}>
                  <label>{t.measurementUnit}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      name="measurementUnit"
                      value={formData.measurementUnit}
                      onChange={handleChange}
                      className={styles.formSelect}
                      disabled={loading}
                    >
                      {measurementUnits.map(unit => (
                        <option key={unit.id} value={unit.name}>{unit.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className={styles.formField}>
                  <label>{t.rawMaterialForm}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      name="materialForm"
                      value={formData.materialForm}
                      onChange={handleChange}
                      className={styles.formSelect}
                      disabled={loading}
                    >
                      {materialForms.map(form => (
                        <option key={form.ID} value={form.formName}>{form.formName}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Render dynamic measure fields */}
              {measureFields.length > 0 && (
                <div className={styles.formFields}>
                  {measureFields.map(field => (
                    <div className={styles.formField} key={field.ID}>
                      <label>
                        {language === 'tr' ? field.measureName : field.measureNameEN}
                      </label>
                      <input
                        type="number"
                        name={`measure_${field.ID}`}
                        value={measureValues[field.ID] || ''}
                        onChange={e => setMeasureValues({
                          ...measureValues,
                          [field.ID]: e.target.value
                        })}
                        step="0.01"
                        min="0"
                        className={styles.formInput}
                        disabled={loading}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Clear Button */}
              <div className={styles.clearButtonContainer}>
                <button 
                  className={styles.clearButton} 
                  onClick={handleClear}
                  disabled={loading}
                >
                  {t.clear}
                </button>
              </div>
            </div>

            {/* Add Process Section */}
            <div className={styles.processSection}>
              <div className={styles.sectionHeader} onClick={toggleProcessSection}>
                <div className={styles.sectionIcon}>
                  <FiInfo />
                </div>
                <h3>{t.addProcess}</h3>
                <button className={styles.collapseButton}>
                  {processExpanded ? <FiMinus /> : <FiPlus />}
                </button>
              </div>

              {processExpanded && (
                <div className={styles.processContent}>
                  {/* Process form */}
                  <div className={styles.processForm}>
                    <div className={styles.formGroup}>
                      <label>{t.processName}</label>
                      <select 
                        name="processID" 
                        value={processForm.processID} 
                        onChange={handleProcessFormChange}
                      >
                        <option value="" disabled>{language === 'tr' ? 'Lütfen seçiniz' : 'Please select'}</option>
                        {processes.map(process => (
                          <option key={process.ID} value={process.ID}>
                            {process.processName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.requiredSupplier}</label>
                      <select 
                        name="mandatorySupplierID" 
                        value={processForm.mandatorySupplierID} 
                        onChange={handleProcessFormChange}
                      >
                        <option value="">{language === 'tr' ? 'Yok' : 'None'}</option>
                        {suppliers.map(supplier => (
                          <option key={supplier.ID} value={supplier.ID}>
                            {supplier.customerTitle}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.duration}</label>
                      <input 
                        type="number" 
                        name="processTime" 
                        value={processForm.processTime} 
                        onChange={handleProcessFormChange} 
                        placeholder={language === 'tr' ? 'Süre' : 'Duration'} 
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.inputAmount}</label>
                      <input 
                        type="number" 
                        name="inputQuantity" 
                        value={processForm.inputQuantity} 
                        onChange={handleProcessFormChange} 
                        placeholder={language === 'tr' ? 'Girdi miktarı' : 'Input amount'} 
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.outputAmount}</label>
                      <input 
                        type="number" 
                        name="outputQuantity" 
                        value={processForm.outputQuantity} 
                        onChange={handleProcessFormChange} 
                        placeholder={language === 'tr' ? 'Çıktı miktarı' : 'Output amount'} 
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.wastage}</label>
                      <input 
                        type="number" 
                        name="wastageQuantity" 
                        value={processForm.wastageQuantity} 
                        onChange={handleProcessFormChange} 
                        placeholder={language === 'tr' ? 'Fire miktarı' : 'Wastage amount'} 
                        step="0.01"
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>{t.driver}</label>
                      <select 
                        name="driver" 
                        value={processForm.driver} 
                        onChange={handleProcessFormChange}
                      >
                        <option value="Sürücüsüz">{language === 'tr' ? 'Sürücüsüz' : 'No bar feeder'}</option>
                        <option value="Sürücülü">{language === 'tr' ? 'Sürücülü' : 'With bar feeder'}</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className={styles.processFormFooter}>
                    <button 
                      className={styles.addProcessBtn} 
                      onClick={handleAddProcess} 
                      disabled={loading || loadingProcessData}
                    >
                      {isEditMode ? (
                        <>
                          <FiEdit /> {language === 'tr' ? 'Prosesi Güncelle' : 'Update Process'}
                        </>
                      ) : (
                        <>
                          <FiPlus /> {t.addProcessBtn}
                        </>
                      )}
                    </button>
                    {isEditMode && (
                      <button 
                        className={styles.cancelEditBtn} 
                        onClick={() => {
                          setProcessForm({
                            processID: '',
                            inputQuantity: '',
                            outputQuantity: '',
                            wastageQuantity: '',
                            processTime: '',
                            mandatorySupplierID: '',
                            driver: 'Sürücüsüz'
                          });
                          setEditingRowId(null);
                          setIsEditMode(false);
                        }}
                      >
                        {language === 'tr' ? 'İptal' : 'Cancel'}
                      </button>
                    )}
                  </div>
                  
                  {/* Process table */}
                  <div className={styles.processTable}>
                    <h4>{t.processTable}</h4>
                    {loadingProcessData ? (
                      <div className={styles.loadingSection}>
                        <p>{t.loading}</p>
                      </div>
                    ) : (isNewPrescription && tempProcessRows.length > 0) ? (
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>{t.processName}</th>
                            <th>{t.requiredSupplier}</th>
                            <th>{t.duration}</th>
                            <th>{t.inputAmount}</th>
                            <th>{t.outputAmount}</th>
                            <th>{t.wastage}</th>
                            <th>{t.driver}</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tempProcessRows.map((row, index) => (
                            <tr key={row.tempId}>
                              <td>{index + 1}</td>
                              <td>{row.processName || '-'}</td>
                              <td>{row.mandatorySupplierName || '-'}</td>
                              <td>{row.processTime || '-'}</td>
                              <td>{row.inputQuantity || '-'}</td>
                              <td>{row.outputQuantity || '-'}</td>
                              <td>{row.wastageQuantity || '-'}</td>
                              <td>{row.driver === 'Sürücülü' ? (language === 'tr' ? 'Sürücülü' : 'With bar feeder') : 
                                   (language === 'tr' ? 'Sürücüsüz' : 'No bar feeder')}</td>
                              <td className={styles.actionButtons}>
                                <button 
                                  className={styles.editButton} 
                                  title={t.edit}
                                  onClick={() => {
                                    // Handle editing temp row
                                    const tempRow = tempProcessRows.find(r => r.tempId === row.tempId);
                                    if (tempRow) {
                                      setProcessForm({
                                        processID: tempRow.processID,
                                        inputQuantity: tempRow.inputQuantity || '',
                                        outputQuantity: tempRow.outputQuantity || '',
                                        wastageQuantity: tempRow.wastageQuantity || '',
                                        processTime: tempRow.processTime || '',
                                        mandatorySupplierID: tempRow.mandatorySupplierID || '',
                                        driver: tempRow.driver
                                      });
                                      setEditingRowId(row.tempId);
                                      setIsEditMode(true);
                                    }
                                  }}
                                >
                                  <FiEdit size={16} />
                                </button>
                                <button 
                                  className={styles.deleteButton}
                                  title={language === 'tr' ? 'Sil' : 'Delete'}
                                  onClick={() => {
                                    // Delete the temp row
                                    setTempProcessRows(prev => prev.filter(r => r.tempId !== row.tempId));
                                    // Reset edit mode if we were editing this row
                                    if (editingRowId === row.tempId) {
                                      setEditingRowId(null);
                                      setIsEditMode(false);
                                      setProcessForm({
                                        processID: '',
                                        inputQuantity: '',
                                        outputQuantity: '',
                                        wastageQuantity: '',
                                        processTime: '',
                                        mandatorySupplierID: '',
                                        driver: 'Sürücüsüz'
                                      });
                                    }
                                  }}
                                >
                                  <FiMinus size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : prescriptionRows.length > 0 ? (
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>{t.processName}</th>
                            <th>{t.requiredSupplier}</th>
                            <th>{t.duration}</th>
                            <th>{t.inputAmount}</th>
                            <th>{t.outputAmount}</th>
                            <th>{t.wastage}</th>
                            <th>{t.driver}</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prescriptionRows.map((row, index) => (
                            <tr key={row.ID} className={row.Active === 0 ? styles.inactiveRow : ''}>
                              <td>{index + 1}</td>
                              <td>{row.processName || '-'}</td>
                              <td>{row.mandatorySupplierID || '-'}</td>
                              <td>{row.processTime || '-'}</td>
                              <td>{row.inputQuantity || '-'}</td>
                              <td>{row.outputQuantity || '-'}</td>
                              <td>{row.wastageQuantity || '-'}</td>
                              <td>{row.driver === 1 ? (language === 'tr' ? 'Sürücülü' : 'With bar feeder') : 
                                   (language === 'tr' ? 'Sürücüsüz' : 'No bar feeder')}</td>
                              <td className={styles.actionButtons}>
                                <button 
                                  className={styles.editButton} 
                                  title={t.edit}
                                  onClick={() => handleEditRow(row)}
                                >
                                  <FiEdit size={16} />
                                </button>
                                <button 
                                  className={`${styles.toggleButton} ${row.Active === 1 ? styles.toggleActive : styles.toggleInactive}`}
                                  title={row.Active === 1 ? t.active : t.inactive}
                                  onClick={() => handleToggleStatus(row)}
                                >
                                  {row.Active === 1 ? <FiToggleRight size={16} /> : <FiToggleLeft size={16} />}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className={styles.noData}>
                        <p>{t.noProcesses}</p>
                        {isNewPrescription && (
                          <p className={styles.infoText}>
                            {language === 'tr' ? 
                              'Proses ekleyebilirsiniz. Reçete kaydedildiğinde otomatik olarak kaydedileceklerdir.' : 
                              'You can add processes. They will be automatically saved when the prescription is saved.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className={styles.errorMessage}>
            <span>{error}</span>
          </div>
        )}
        
        <div className={styles.footerRow}>
          <button 
            className={styles.footerCloseBtn} 
            onClick={onClose} 
            disabled={loading}
          >
            {t.close}
          </button>
          <button
            className={styles.footerSaveBtn}
            onClick={handleSubmit}
            disabled={loading || !formData.rawMaterialID || !formData.quantity}
          >
            {loading ? t.saving : t.save}
          </button>
        </div>
      </div>

      {/* Raw Materials Selection Modal */}
      <RawMaterialsSelectionModal
        isOpen={isRawMaterialModalOpen}
        onClose={() => setIsRawMaterialModalOpen(false)}
        onSelect={handleRawMaterialSelect}
      />
    </div>
  );
};

export default EditPrescriptionModal;