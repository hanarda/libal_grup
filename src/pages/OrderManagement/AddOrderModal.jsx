import React, { useState, useEffect } from 'react';
import styles from './AddOrderModal.module.css';
import { FiPlus, FiX, FiMaximize2, FiTrash2 } from 'react-icons/fi'; // Removed FiSave
// import { useLanguage } from '../../context/LanguageContext'; // Import if language context is needed

// Remove static customerOptions
// const customerOptions = [...];

// Remove static addressOptions - will fetch dynamically
// const addressOptions = {...};

const orderTypeOptions = [
    { value: 't1', label: 'Tip 1' },
    { value: 't2', label: 'Tip 2' },
];

const AddOrderModal = ({ isOpen, onClose }) => {
    // const { language } = useLanguage(); // Get language if needed
    // const t = translations[language]; // Use translations object if defined

    const [customer, setCustomer] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [orderType, setOrderType] = useState('');
    const [orderNumber, setOrderNumber] = useState('');
    const [orderRows, setOrderRows] = useState([]);
    const [availableAddresses, setAvailableAddresses] = useState([]);

    // State for dynamic options
    const [customerList, setCustomerList] = useState([]); // State for fetched customers
    const [addressList, setAddressList] = useState([]); // State for fetched addresses
    const [orderTypeList, setOrderTypeList] = useState([]); // State for fetched order types
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
    const [isLoadingOrderTypes, setIsLoadingOrderTypes] = useState(false);
    const [error, setError] = useState(null); // State for potential fetch errors

    // Add state for validation errors
    const [validationErrors, setValidationErrors] = useState({});

    // New state to store product names
    const [productNames, setProductNames] = useState({});
    const [productOptions, setProductOptions] = useState({}); // Store options for each product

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
                    setError("Müşteriler yüklenemedi.");
                    setCustomerList([]);
                }
                setIsLoadingCustomers(false);
            };
            fetchCustomers();
        }
    }, [isOpen]);

    // Effect to fetch addresses when customer changes
    useEffect(() => {
        if (customer) {
            const fetchAddresses = async () => {
                setIsLoadingAddresses(true);
                setError(null);
                setAddressList([]);
                try {
                    // First try without /api prefix
                    let response = await fetch(`http://localhost:5000/customers/${customer}/addresses`);
                    
                    if (!response.ok && response.status === 404) {
                        console.log(`Retrying with /api prefix...`);
                        response = await fetch(`http://localhost:5000/api/customers/${customer}/addresses`);
                    }
                    
                    if (!response.ok) {
                        if (response.status === 404) {
                            console.log(`No addresses found for customer ${customer}`);
                        } else {
                            throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                        setAddressList([]);
                    } else {
                        const data = await response.json();
                        // Ensure data is an array
                        const addresses = Array.isArray(data) ? data : data.addresses || [];
                        const formattedAddresses = addresses.map(addr => {
                            const maxLength = 30;
                            const truncatedStreet = addr.streetAddress && addr.streetAddress.length > maxLength
                                ? `${addr.streetAddress.substring(0, maxLength)}...`
                                : addr.streetAddress;
                            return {
                                value: addr.ID,
                                label: `${addr.addressType || 'Address'}: ${truncatedStreet || ''}, ${addr.City || ''}, ${addr.Country || ''}`
                            }
                        });
                        setAddressList(formattedAddresses || []);
                    }
                } catch (error) {
                    console.error(`Error fetching addresses for customer ${customer}:`, error);
                    setError("Adresler yüklenemedi.");
                    setAddressList([]);
                }
                setIsLoadingAddresses(false);
            };
            fetchAddresses();
        } else {
            setAddressList([]);
        }
    }, [customer]);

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
            customerProductCode: '',
            libalProductCode: '',
            revision: '',
            deliveryDate: '',
            quantity: '',
            price: '',
        };
        setOrderRows([...orderRows, newRow]);
    };

    // Function to fetch options for a product
    const fetchProductOptions = async (customerId, productId) => {
        if (!customerId || !productId) {
            console.log('Missing customerId or productId:', { customerId, productId });
            return null;
        }
        
        try {
            console.log('Fetching options for customer:', customerId, 'product:', productId);
            
            // First try without /api prefix
            let response = await fetch(`http://localhost:5000/orders/options/${customerId}/${productId}`);
            
            if (!response.ok && response.status === 404) {
                console.log('Retrying with /api prefix...');
                response = await fetch(`http://localhost:5000/api/orders/options/${customerId}/${productId}`);
            }
            
            if (!response.ok) {
                if (response.status === 404) {
                    console.log('No options found for this combination');
                    return null; // No options found is valid
                }
                throw new Error('Failed to fetch product options');
            }
            const options = await response.json();
            console.log('Received options:', options);
            return options;
        } catch (error) {
            console.error('Error fetching product options:', error);
            return null;
        }
    };

    // Update searchProduct function to also fetch options
    const searchProduct = async (customerProductCode, rowIndex) => {
        if (!customerProductCode) {
            // Clear product name and libal product code if input is empty
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Clear libal product code and options
            handleRowChange(rowIndex, 'libalProductCode', '');
            setProductOptions(prev => {
                const newOptions = { ...prev };
                delete newOptions[rowIndex];
                return newOptions;
            });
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
                    // Product not found, clear the name and libal product code
                    setProductNames(prev => {
                        const newNames = { ...prev };
                        delete newNames[rowIndex];
                        return newNames;
                    });
                    // Clear libal product code and options
                    handleRowChange(rowIndex, 'libalProductCode', '');
                    setProductOptions(prev => {
                        const newOptions = { ...prev };
                        delete newOptions[rowIndex];
                        return newOptions;
                    });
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
            
            // Set the libal product code if available
            if (data.libalProductID) {
                handleRowChange(rowIndex, 'libalProductCode', data.libalProductID.toString());
                
                // Fetch options for this product using the ProductList ID
                const options = await fetchProductOptions(customer, data.ID);
                setProductOptions(prev => ({
                    ...prev,
                    [rowIndex]: options
                }));
            }
        } catch (error) {
            console.error('Error searching product:', error);
            // Clear product name and libal product code on error
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Clear libal product code and options
            handleRowChange(rowIndex, 'libalProductCode', '');
            setProductOptions(prev => {
                const newOptions = { ...prev };
                delete newOptions[rowIndex];
                return newOptions;
            });
        }
    };

    // Modify handleRowChange to include real-time validation
    const handleRowChange = (index, field, value) => {
        const updatedRows = [...orderRows];
        updatedRows[index][field] = value;
        setOrderRows(updatedRows);

        // If customer product code changes, search for product
        if (field === 'customerProductCode') {
            searchProduct(value, index);
        }

        // Perform real-time validation for quantity and price
        const options = productOptions[index];
        const updatedErrors = { ...validationErrors };

        // Clear previous errors for this field
        delete updatedErrors[`${field}_${index}`];

        if (field === 'quantity' && options && options.minOrderQuantity) {
            const quantity = parseInt(value);
            if (!quantity || quantity < options.minOrderQuantity) {
                updatedErrors[`quantity_${index}`] = {
                    message: `Bu ürün için minimum sipariş miktarı ${options.minOrderQuantity} adettir.`,
                    isMinOrderError: true
                };
            }
        }

        if (field === 'price' && options && options.unitPrice !== null && options.unitPrice !== undefined) {
            const enteredPrice = parseFloat(value);
            if (!enteredPrice || enteredPrice <= 0) {
                updatedErrors[`price_${index}`] = 'Geçerli bir fiyat girilmelidir';
            // Only show warning if entered price is *less* than the unit price
            } else if (enteredPrice < options.unitPrice) { 
                updatedErrors[`price_${index}`] = {
                    message: `Birim fiyat ${options.unitPrice} TL'den düşük olamaz.`,
                    isPriceWarning: true // Keep classifying as warning for styling, but message indicates it's more strict
                };
            }
        }

        setValidationErrors(updatedErrors);
    };

    const handleRemoveRow = (index) => {
        const updatedRows = orderRows.filter((_, i) => i !== index);
        setOrderRows(updatedRows);
    };

    const handleClear = () => {
        setCustomer('');
        setDeliveryAddress('');
        setOrderType('');
        setOrderNumber('');
        setOrderRows([]);
    };

    // Update validateInputs function to only check for blank required fields
    const validateInputs = () => {
        const errors = {};
        
        // Validate required header fields
        if (!customer) errors.customer = 'Müşteri seçimi zorunludur';
        if (!deliveryAddress) errors.deliveryAddress = 'Teslimat adresi seçimi zorunludur';
        if (!orderType) errors.orderType = 'Sipariş tipi seçimi zorunludur';
        if (!orderNumber) errors.orderNumber = 'Sipariş numarası zorunludur';
        
        // Validate order rows
        if (orderRows.length === 0) {
            errors.orderRows = 'En az bir sipariş satırı eklenmelidir';
        } else {
            orderRows.forEach((row, index) => {
                // Validate required row fields
                if (!row.customerProductCode) errors[`customerProductCode_${index}`] = 'Müşteri ürün kodu zorunludur';
                if (!row.libalProductCode) errors[`libalProductCode_${index}`] = 'Libal ürün kodu zorunludur'; // Keep this as it's auto-filled
                if (!row.deliveryDate) {
                    errors[`deliveryDate_${index}`] = 'Teslim tarihi zorunludur';
                }
                 // Also check quantity and price are not completely blank
                if (row.quantity === '' || row.quantity === null || row.quantity === undefined) {
                    errors[`quantity_${index}`] = 'Adet alanı boş bırakılamaz';
                }
                 if (row.price === '' || row.price === null || row.price === undefined) {
                    errors[`price_${index}`] = 'Fiyat alanı boş bırakılamaz';
                }

                // NOTE: Real-time warnings for quantity/price validity (<=0, min qty, price mismatch) still exist
                // but they don't add blocking errors here anymore.
            });
        }
        
        setValidationErrors(errors); 
        // Only return false if there are *any* errors (meaning a required field is blank)
        return Object.keys(errors).length === 0;
    };

    // Function to handle adding a new order
    const handleAddOrder = async () => {
        // **Re-enable validation check before submitting**
        if (!validateInputs()) {
            console.log("Validation failed:", validationErrors);
            return; // Stop if validation fails
        }

        // Prepare order data
        const orderData = {
            customerID: parseInt(customer),
            deliveryAddressID: parseInt(deliveryAddress),
            orderTypeID: parseInt(orderType),
            customerOrderNo: orderNumber,
            orderDate: new Date().toISOString().split('T')[0], // Today's date
            Active: 1,
            orderRows: orderRows.map((row, index) => ({
                orderLineNo: index + 1,
                customerProductCode: row.customerProductCode,
                revision: row.revision,
                deliveryDate: row.deliveryDate,
                orderQuantity: parseInt(row.quantity),
                orderPrice: parseFloat(row.price)
            }))
        };

        try {
            // First try without /api prefix
            let response = await fetch('http://localhost:5000/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            if (!response.ok && response.status === 404) {
                console.log("Retrying with /api prefix...");
                response = await fetch('http://localhost:5000/api/orders', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(orderData)
                });
            }

            if (!response.ok) {
                throw new Error('Sipariş oluşturulamadı');
            }

            const result = await response.json();

            // Clear form and close modal on success
            handleClear();
            onClose();
            
            // Show success message with the new order number
            alert(`Sipariş başarıyla bekleyen siparişler tablosuna eklendi. Sipariş Numarası: ${result.orderNo}`);
        } catch (error) {
            console.error('Error creating order:', error);
            alert('Sipariş oluşturulurken bir hata oluştu: ' + error.message);
        }
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                    <h2>Sipariş Ekle</h2> {/* Use t.addOrderTitle if using translations */}
                    <button onClick={onClose} className={styles.closeButton} title="Kapat">
                        <FiX />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.formGrid}>
                        {/* Row 1 */}
                        <div className={styles.formGroup}>
                            <label htmlFor="customer">Müşteri</label> {/* t.customer */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="customer"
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
                            {error && <span className={styles.errorText}>{error}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="deliveryAddress">Teslimat Adresi</label> {/* t.deliveryAddress */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="deliveryAddress"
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
                                    {customer && !isLoadingAddresses && addressList.length === 0 && <option disabled>Adres Yok</option>}
                                </select>
                            </div>
                            {validationErrors.deliveryAddress && <span className={styles.errorText}>{validationErrors.deliveryAddress}</span>}
                        </div>

                        {/* Row 2 */}
                        <div className={styles.formGroup}>
                            <label htmlFor="orderType">Sipariş Tipi</label> {/* t.orderType */}
                            <div className={styles.selectWrapper}>
                                <select
                                    id="orderType"
                                    value={orderType}
                                    onChange={(e) => setOrderType(e.target.value)}
                                    className={`${styles.selectInput} ${validationErrors.orderType ? styles.errorInput : ''}`}
                                    disabled={!customer || isLoadingOrderTypes || orderTypeList.length === 0}
                                >
                                    <option value="">Lütfen Seçiniz</option>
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
                            <label htmlFor="orderNumber">Sipariş Numarası</label> {/* t.orderNumber */}
                            <input
                                type="text"
                                id="orderNumber"
                                value={orderNumber}
                                onChange={(e) => setOrderNumber(e.target.value)}
                                className={`${styles.textInput} ${validationErrors.orderNumber ? styles.errorInput : ''}`}
                                placeholder="Sipariş Numarası Giriniz..."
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
                                    <th>Satır No</th>
                                    <th>Müşteri Ürün Kodu</th>
                                    <th>Libal Ürün Kodu</th>
                                    <th>Revizyon</th>
                                    <th>Teslim Tarihi</th>
                                    <th>Adet</th>
                                    <th>Fiyat</th>
                                    <th></th>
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
                                                    onChange={(e) => handleRowChange(index, 'libalProductCode', e.target.value)} 
                                                    className={`${styles.tableInput} ${styles.readOnlyInput} ${validationErrors[`libalProductCode_${index}`] ? styles.errorInput : ''}`}
                                                    readOnly
                                                />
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
                                                    value={row.deliveryDate} 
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
                                                {validationErrors[`quantity_${index}`] && (
                                                    <span className={validationErrors[`quantity_${index}`].isMinOrderError ? styles.minOrderQuantityError : styles.errorText}>
                                                        {validationErrors[`quantity_${index}`].message || validationErrors[`quantity_${index}`]}
                                                    </span>
                                                )}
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
                                                {validationErrors[`price_${index}`] && (
                                                    <span className={
                                                        validationErrors[`price_${index}`].isPriceWarning ? 
                                                        styles.priceWarning : 
                                                        styles.errorText
                                                    }>
                                                        {validationErrors[`price_${index}`].message || validationErrors[`price_${index}`]}
                                                    </span>
                                                )}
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
                                        <td colSpan="8" className={styles.noRows}>No Rows To Show</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button onClick={onClose} className={styles.secondaryButton}>
                        Kapat
                    </button>
                    <button onClick={handleClear} className={styles.tertiaryButton}>
                        Temizle
                    </button>
                    <button onClick={handleAddOrder} className={styles.primaryButton}>
                        Sipariş Oluştur
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddOrderModal; 