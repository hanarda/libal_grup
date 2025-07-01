import React, { useState, useEffect } from 'react';
import styles from './EditOrderModal.module.css'; // Import new CSS module
import { FiPlus, FiX, FiMaximize2, FiSave, FiTrash2 } from 'react-icons/fi';
// import { useLanguage } from '../../context/LanguageContext'; // Import if language context is needed

// Remove static customerOptions
// const customerOptions = [...];

// Remove static addressOptions - will fetch dynamically
// const addressOptions = {...};

const orderTypeOptions = [
    { value: 't1', label: 'Tip 1' },
    { value: 't2', label: 'Tip 2' },
];

const EditOrderModal = ({ isOpen, onClose, orderData }) => {
    // const { language } = useLanguage();
    // const t = translations[language];

    // State for form fields
    const [customer, setCustomer] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [orderType, setOrderType] = useState('');
    const [orderNumber, setOrderNumber] = useState('');
    const [orderRows, setOrderRows] = useState([]);

    // State for dynamic options
    const [customerList, setCustomerList] = useState([]); // State for fetched customers
    const [addressList, setAddressList] = useState([]); // State for fetched addresses
    const [orderTypeList, setOrderTypeList] = useState([]);
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
    const [isLoadingOrderTypes, setIsLoadingOrderTypes] = useState(false);
    const [error, setError] = useState(null); // State for potential fetch errors
    const [validationErrors, setValidationErrors] = useState({});
    const [productNames, setProductNames] = useState({}); // New state to store product names

    // Initialize form with order data when modal opens
    useEffect(() => {
        if (isOpen && orderData) {
            setCustomer(orderData.customerID || '');
            setDeliveryAddress(orderData.deliveryAddressID || '');
            setOrderType(orderData.orderTypeID || '');
            setOrderNumber(orderData.customerOrderNo || '');
            
            // Format order rows data to match the expected structure
            const formattedRow = {
                id: orderData.ID,
                customerProductCode: orderData.customerProductCode || '',
                libalProductCode: orderData.orderNo || '', // Set libalProductCode to orderNo
                revision: orderData.customerProductRevision || '',
                deliveryDate: orderData.dueDate || '',
                quantity: orderData.orderQuantity || '',
                price: orderData.orderPrice || ''
            };
            
            setOrderRows([formattedRow]);

            // Fetch product name for the existing row if there's a customer product code
            if (orderData.customerProductCode) {
                searchProduct(orderData.customerProductCode, 0);
            }
        }
    }, [isOpen, orderData]);

    // Effect to fetch customers when modal opens
    useEffect(() => {
        if (isOpen) {
            const fetchCustomers = async () => {
                setIsLoadingCustomers(true);
                setError(null);
                try {
                    // First try without /api prefix and request ALL customer types
                    let response = await fetch('http://localhost:5000/customers?customerType=0&limit=1000');
                    
                    if (!response.ok && response.status === 404) {
                        console.log("Retrying with /api prefix...");
                        response = await fetch('http://localhost:5000/api/customers?customerType=0&limit=1000');
                    }
                    
                    if (!response.ok) {
                        throw new Error(`HTTP error! Status: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    console.log("Received customer data:", data); // Debug log
                    
                    // The API returns an object with a customers property, not an array directly
                    if (data && data.customers && Array.isArray(data.customers)) {
                        setCustomerList(data.customers);
                    } else if (Array.isArray(data)) {
                        setCustomerList(data);
                    } else {
                        console.error("Unexpected API response format:", data);
                        setCustomerList([]);
                    }
                } catch (error) {
                    console.error("Error fetching customers:", error);
                    setError("Müşteriler yüklenemedi."); // t.errorLoadingCustomers
                    setCustomerList([]); // Clear list on error
                }
                setIsLoadingCustomers(false);
            };
            fetchCustomers();
        }
    }, [isOpen]); // Re-fetch if modal re-opens

    // Effect to fetch addresses when customer changes
    useEffect(() => {
        if (customer) {
            const fetchAddresses = async () => {
                setIsLoadingAddresses(true);
                setError(null);
                setAddressList([]); // Clear previous addresses
                try {
                    // First try without /api prefix
                    let response = await fetch(`http://localhost:5000/customers/${customer}/addresses`);
                    
                    if (!response.ok && response.status === 404) {
                        console.log(`Retrying with /api prefix...`);
                        response = await fetch(`http://localhost:5000/api/customers/${customer}/addresses`);
                    }
                    
                    if (!response.ok) {
                        if (response.status === 404) {
                            // Handle case where customer exists but has no addresses
                            console.log(`No addresses found for customer ${customer}`);
                        } else {
                           throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                         setAddressList([]); // Ensure list is empty
                    } else {
                        const data = await response.json();
                        // Ensure data is an array
                        const addresses = Array.isArray(data) ? data : data.addresses || [];
                        
                        // Map to { value: ID, label: streetAddress } format for the select
                        const formattedAddresses = addresses.map(addr => {
                            const maxLength = 30; // Max length for street address part
                            const truncatedStreet = addr.streetAddress && addr.streetAddress.length > maxLength
                                ? `${addr.streetAddress.substring(0, maxLength)}...`
                                : addr.streetAddress;
                            return {
                                 value: addr.ID, // Use the address ID as the value
                                 label: `${addr.addressType || 'Address'}: ${truncatedStreet || ''}, ${addr.City || ''}, ${addr.Country || ''}`
                            }
                         });
                        setAddressList(formattedAddresses || []);
                    }
                } catch (error) {
                    console.error(`Error fetching addresses for customer ${customer}:`, error);
                    setError("Adresler yüklenemedi."); // t.errorLoadingAddresses
                    setAddressList([]);
                }
                setIsLoadingAddresses(false);
            };
            fetchAddresses();
        } else {
            setAddressList([]); // Clear addresses if no customer is selected
        }
    }, [customer]); // Re-fetch addresses when customer changes

    // Effect to fetch order types when customer changes
    useEffect(() => {
        if (customer) {
            const fetchOrderTypes = async () => {
                setIsLoadingOrderTypes(true);
                setError(null);
                try {
                    // First try without /api prefix
                    let response = await fetch(`http://localhost:5000/customers/${customer}/order-types`);
                    
                    if (!response.ok && response.status === 404) {
                        console.log(`Retrying with /api prefix...`);
                        response = await fetch(`http://localhost:5000/api/customers/${customer}/order-types`);
                    }
                    
                    if (!response.ok) {
                        if (response.status === 404) {
                            console.log(`No order types found for customer ${customer}`);
                        } else {
                            throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                        setOrderTypeList([]);
                    } else {
                        const data = await response.json();
                        // Ensure data is an array
                        const orderTypes = Array.isArray(data) ? data : data.orderTypes || [];
                        
                        const formattedOrderTypes = orderTypes.map(type => ({
                            value: type.ID,
                            label: type.CustomerOrderType || `Order Type ${type.OrderType}`
                        }));
                        setOrderTypeList(formattedOrderTypes);
                    }
                } catch (error) {
                    console.error(`Error fetching order types for customer ${customer}:`, error);
                    setError("Sipariş tipleri yüklenemedi.");
                    setOrderTypeList([]);
                }
                setIsLoadingOrderTypes(false);
            };
            fetchOrderTypes();
        } else {
            setOrderTypeList([]);
            setOrderType(''); // Reset order type when customer changes
        }
    }, [customer]);

    // Handle customer change - also reset delivery address
    const handleCustomerChange = (e) => {
        setCustomer(e.target.value);
        setDeliveryAddress(''); // Reset address selection when customer changes
    };

    const handleAddRow = () => {
        const newRow = {
            id: Date.now(), // Simple unique ID for now
            // Add necessary fields, potentially pre-filled or based on context
            customerProductCode: '',
            libalProductCode: '',
            revision: '',
            deliveryDate: '', // Ensure this is in 'yyyy-MM-dd' format for date input
            quantity: '',
            price: '',
        };
        setOrderRows([...orderRows, newRow]);
    };

    // Function to search for product
    const searchProduct = async (customerProductCode, rowIndex) => {
        if (!customerProductCode) {
            // Clear product name if input is empty
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Don't clear Libal product code - it should remain as the Order No
            return;
        }

        try {
            // First try without /api prefix
            let response = await fetch(`http://localhost:5000/orders/products/search?customerProductCode=${encodeURIComponent(customerProductCode)}`);
            
            if (!response.ok && response.status === 404) {
                console.log('Retrying with /api prefix...');
                response = await fetch(`http://localhost:5000/api/orders/products/search?customerProductCode=${encodeURIComponent(customerProductCode)}`);
            }
            
            if (!response.ok) {
                if (response.status === 404) {
                    // Product not found, clear the name only
                    setProductNames(prev => {
                        const newNames = { ...prev };
                        delete newNames[rowIndex];
                        return newNames;
                    });
                    // Don't clear Libal product code
                } else {
                    throw new Error('Failed to search product');
                }
                return;
            }

            const data = await response.json();
            setProductNames(prev => ({
                ...prev,
                [rowIndex]: data.productName
            }));
            
            // Don't override libalProductCode - it should remain as the Order No
        } catch (error) {
            console.error('Error searching product:', error);
            // Clear product name only on error
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Don't clear Libal product code
        }
    };

    // Modify handleRowChange to include product search
    const handleRowChange = (index, field, value) => {
        const updatedRows = [...orderRows];
        updatedRows[index][field] = value;
        setOrderRows(updatedRows);

        // If customer product code changes, search for product
        if (field === 'customerProductCode') {
            searchProduct(value, index);
        }
    };

    const handleRemoveRow = (index) => {
        const updatedRows = orderRows.filter((_, i) => i !== index);
        setOrderRows(updatedRows);
    };

    // Clear might behave differently - maybe reset to original orderData?
    // For now, keeps the same clear logic as AddOrderModal
    const handleClear = () => {
        if (orderData) {
            // Option 1: Reset to original values
            setCustomer(orderData.customerID || '');
            setDeliveryAddress(orderData.deliveryAddressID || '');
            setOrderType(orderData.orderTypeID || '');
            setOrderNumber(orderData.customerOrderNo || '');
            setOrderRows(orderData.rows || []);
            setCustomerList([]);
            setAddressList([]);
            setOrderTypeList([]);
        } else {
             // Option 2: Clear completely (like Add modal)
            setCustomer('');
            setDeliveryAddress('');
            setOrderType('');
            setOrderNumber('');
            setOrderRows([]);
            setCustomerList([]);
            setAddressList([]);
            setOrderTypeList([]);
        }
        setValidationErrors({});
    };

    // Function to validate inputs
    const validateInputs = () => {
        const errors = {};
        
        // Validate required fields
        if (!customer) errors.customer = 'Müşteri seçimi zorunludur';
        if (!deliveryAddress) errors.deliveryAddress = 'Teslimat adresi seçimi zorunludur';
        if (!orderType) errors.orderType = 'Sipariş tipi seçimi zorunludur';
        if (!orderNumber) errors.orderNumber = 'Sipariş numarası zorunludur';
        
        // Validate order rows
        if (orderRows.length === 0) {
            errors.orderRows = 'En az bir sipariş satırı eklenmelidir';
        } else {
            orderRows.forEach((row, index) => {
                if (!row.customerProductCode) errors[`customerProductCode_${index}`] = 'Müşteri ürün kodu zorunludur';
                if (!row.libalProductCode) errors[`libalProductCode_${index}`] = 'Libal ürün kodu zorunludur';
                if (!row.revision) errors[`revision_${index}`] = 'Revizyon zorunludur';
                if (!row.deliveryDate) errors[`deliveryDate_${index}`] = 'Teslim tarihi zorunludur';
                if (!row.quantity || row.quantity <= 0) errors[`quantity_${index}`] = 'Geçerli bir adet girilmelidir';
                if (!row.price || row.price <= 0) errors[`price_${index}`] = 'Geçerli bir fiyat girilmelidir';
            });
        }
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = async () => {
        if (!validateInputs()) {
            return; // Stop if validation fails
        }

        try {
            // Prepare order data for update
            const updateData = {
                customerID: parseInt(customer),
                deliveryAddressID: parseInt(deliveryAddress),
                orderTypeID: parseInt(orderType),
                customerOrderNo: orderNumber,
                orderLineNo: orderData.orderLineNo || 1, // Include the existing orderLineNo
                customerProductCode: orderRows[0].customerProductCode,
                // Use the order number for libalProductCode instead of the field value
                libalProductCode: orderData.orderNo?.toString() || orderRows[0].libalProductCode,
                customerProductRevision: orderRows[0].revision,
                dueDate: orderRows[0].deliveryDate,
                orderQuantity: parseInt(orderRows[0].quantity),
                orderPrice: parseFloat(orderRows[0].price)
            };

            // First try without /api prefix
            let response = await fetch(`http://localhost:5000/orders/${orderData.ID}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updateData)
            });
            
            if (!response.ok && response.status === 404) {
                console.log("Retrying with /api prefix...");
                response = await fetch(`http://localhost:5000/api/orders/${orderData.ID}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updateData)
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Sipariş güncellenemedi');
            }

            // Close modal and indicate success to parent component
            onClose(true); // Pass true to indicate successful update
            alert('Sipariş başarıyla güncellendi');
        } catch (error) {
            console.error('Error updating order:', error);
            alert('Sipariş güncellenirken bir hata oluştu: ' + error.message);
        }
    };

    if (!isOpen) {
        return null;
    }

    // Helper function to format date for input type="date"
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        try {
            // Assuming dateString is in a format Date() can parse or already yyyy-MM-dd
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return ''; // Invalid date
            return date.toISOString().split('T')[0]; // Format as yyyy-MM-dd
        } catch (e) {
            console.error("Error formatting date:", dateString, e);
            return ''; // Return empty string on error
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                    {/* Change modal title */}
                    <h2>Sipariş Düzenle</h2> {/* Use t.editOrderTitle if using translations */}
                    <button onClick={onClose} className={styles.closeButton} title="Kapat">
                        <FiX />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.formGrid}>
                        {/* Row 1 */}
                        <div className={styles.formGroup}>
                            <label htmlFor="edit-customer">Müşteri</label> {/* t.customer */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="edit-customer" // Use unique ID
                                    value={customer}
                                    onChange={handleCustomerChange}
                                    className={`${styles.selectInput} ${validationErrors.customer ? styles.errorInput : ''}`}
                                    disabled={isLoadingCustomers}
                                >
                                    <option value="">Lütfen Seçiniz</option> {/* t.pleaseSelect */}
                                    {Array.isArray(customerList) && customerList.map(cust => (
                                        <option key={cust.ID} value={cust.ID}>{cust.customerTitle}</option>
                                    ))}
                                </select>
                            </div>
                            {validationErrors.customer && <span className={styles.errorText}>{validationErrors.customer}</span>}
                            {isLoadingCustomers && <span className={styles.loadingText}>Loading...</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="edit-deliveryAddress">Teslimat Adresi</label> {/* t.deliveryAddress */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="edit-deliveryAddress" // Use unique ID
                                    value={deliveryAddress}
                                    onChange={(e) => setDeliveryAddress(e.target.value)}
                                    className={`${styles.selectInput} ${validationErrors.deliveryAddress ? styles.errorInput : ''}`}
                                    disabled={!customer || isLoadingAddresses || addressList.length === 0}
                                >
                                    <option value="">Lütfen Seçiniz</option> {/* t.pleaseSelect */}
                                    {isLoadingAddresses ? (
                                        <option disabled>Loading addresses...</option>
                                    ) : (
                                        addressList.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))
                                    )}
                                    {customer && !isLoadingAddresses && addressList.length === 0 && <option disabled>Adres Yok</option> /* t.noAddresses */}
                                </select>
                            </div>
                            {validationErrors.deliveryAddress && <span className={styles.errorText}>{validationErrors.deliveryAddress}</span>}
                        </div>

                        {/* Row 2 */}
                        <div className={styles.formGroup}>
                            <label htmlFor="edit-orderType">Sipariş Tipi</label> {/* t.orderType */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="edit-orderType" // Use unique ID
                                    value={orderType}
                                    onChange={(e) => setOrderType(e.target.value)}
                                    className={`${styles.selectInput} ${validationErrors.orderType ? styles.errorInput : ''}`}
                                    disabled={!customer || isLoadingOrderTypes || orderTypeList.length === 0}
                                >
                                    <option value="">Lütfen Seçiniz</option> {/* t.pleaseSelect */}
                                    {isLoadingOrderTypes ? (
                                        <option disabled>Yükleniyor...</option>
                                    ) : (
                                        orderTypeList.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))
                                    )}
                                    {customer && !isLoadingOrderTypes && orderTypeList.length === 0 && <option disabled>Sipariş Tipi Yok</option>}
                                </select>
                            </div>
                            {validationErrors.orderType && <span className={styles.errorText}>{validationErrors.orderType}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="edit-orderNumber">Sipariş Numarası</label> {/* t.orderNumber */}
                            <input
                                type="text"
                                id="edit-orderNumber" // Use unique ID
                                value={orderNumber}
                                onChange={(e) => setOrderNumber(e.target.value)}
                                className={`${styles.textInput} ${validationErrors.orderNumber ? styles.errorInput : ''}`}
                                placeholder="Sipariş Numarası Giriniz..."
                                // Potentially disable if not editable
                                // disabled={!isOrderNumberEditable}
                            />
                            {validationErrors.orderNumber && <span className={styles.errorText}>{validationErrors.orderNumber}</span>}
                        </div>
                    </div>

                    <div className={styles.rowsSectionHeader}>
                        <h3>Satırlar</h3> {/* t.rows */}
                        <button className={styles.addRowButton} onClick={handleAddRow}>
                            <FiPlus /> Yeni Satır Ekle {/* t.addNewRow */}
                        </button>
                    </div>
                    {validationErrors.orderRows && <span className={styles.errorText}>{validationErrors.orderRows}</span>}

                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Satır No</th> {/* t.rowNo */}
                                    <th>Müşteri Ürün Kodu</th> {/* t.customerProductCode */}
                                    <th>Libal Ürün Kodu</th> {/* t.libalProductCode */}
                                    <th>Revizyon</th> {/* t.revision */}
                                    <th>Teslim Tarihi</th> {/* t.deliveryDate */}
                                    <th>Adet</th> {/* t.quantity */}
                                    <th>Fiyat</th> {/* t.price */}
                                    <th></th> {/* Actions column */}
                                </tr>
                            </thead>
                            <tbody>
                                {orderRows.length > 0 ? (
                                    orderRows.map((row, index) => (
                                        <tr key={row.id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                <input 
                                                    type="text" 
                                                    value={row.customerProductCode} 
                                                    onChange={(e) => handleRowChange(index, 'customerProductCode', e.target.value)} 
                                                    className={`${styles.tableInput} ${validationErrors[`customerProductCode_${index}`] ? styles.errorInput : ''}`}
                                                />
                                                {validationErrors[`customerProductCode_${index}`] && <span className={styles.errorText}>{validationErrors[`customerProductCode_${index}`]}</span>}
                                                {productNames[index] && (
                                                    <div className={styles.productName}>
                                                        {productNames[index]}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <input 
                                                    type="text" 
                                                    value={row.libalProductCode} 
                                                    className={`${styles.tableInput} ${styles.readOnlyInput} ${validationErrors[`libalProductCode_${index}`] ? styles.errorInput : ''}`}
                                                    readOnly
                                                    title="Sipariş Numarası otomatik olarak kullanılır"
                                                    placeholder="Sipariş No kullanılacak"
                                                />
                                                <div className={styles.inputNote}>
                                                    Sipariş No otomatik kullanılır
                                                </div>
                                                {validationErrors[`libalProductCode_${index}`] && <span className={styles.errorText}>{validationErrors[`libalProductCode_${index}`]}</span>}
                                            </td>
                                            <td>
                                                <input 
                                                    type="text" 
                                                    value={row.revision} 
                                                    onChange={(e) => handleRowChange(index, 'revision', e.target.value)} 
                                                    className={`${styles.tableInput} ${validationErrors[`revision_${index}`] ? styles.errorInput : ''}`}
                                                />
                                                {validationErrors[`revision_${index}`] && <span className={styles.errorText}>{validationErrors[`revision_${index}`]}</span>}
                                            </td>
                                            <td>
                                                <input 
                                                    type="date" 
                                                    value={formatDateForInput(row.deliveryDate)} 
                                                    onChange={(e) => handleRowChange(index, 'deliveryDate', e.target.value)} 
                                                    className={`${styles.tableInput} ${validationErrors[`deliveryDate_${index}`] ? styles.errorInput : ''}`}
                                                />
                                                {validationErrors[`deliveryDate_${index}`] && <span className={styles.errorText}>{validationErrors[`deliveryDate_${index}`]}</span>}
                                            </td>
                                            <td>
                                                <input 
                                                    type="number" 
                                                    value={row.quantity} 
                                                    onChange={(e) => handleRowChange(index, 'quantity', e.target.value)} 
                                                    className={`${styles.tableInput} ${validationErrors[`quantity_${index}`] ? styles.errorInput : ''}`}
                                                    min="0"
                                                />
                                                {validationErrors[`quantity_${index}`] && <span className={styles.errorText}>{validationErrors[`quantity_${index}`]}</span>}
                                            </td>
                                            <td>
                                                <input 
                                                    type="number" 
                                                    value={row.price} 
                                                    onChange={(e) => handleRowChange(index, 'price', e.target.value)} 
                                                    className={`${styles.tableInput} ${validationErrors[`price_${index}`] ? styles.errorInput : ''}`}
                                                    min="0" 
                                                    step="0.01"
                                                />
                                                {validationErrors[`price_${index}`] && <span className={styles.errorText}>{validationErrors[`price_${index}`]}</span>}
                                            </td>
                                            <td>
                                                <button onClick={() => handleRemoveRow(index)} className={styles.removeRowButton} title="Satırı Sil">
                                                    <FiTrash2 />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className={styles.noRows}>Gösterilecek Satır Yok</td> {/* t.noRowsToShow */}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button onClick={onClose} className={styles.secondaryButton}>
                        Kapat {/* t.close */}
                    </button>
                    <button onClick={handleClear} className={styles.tertiaryButton}>
                        Temizle {/* t.clear or t.reset */}
                    </button>
                     <button onClick={handleSave} className={styles.primaryButton}>
                        <FiSave /> Güncelle {/* t.update or t.save */}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditOrderModal; 