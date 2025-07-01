import React, { useState, useEffect } from 'react';
import styles from './EditOrderModal.module.css'; // Reuse the same CSS module
import { FiPlus, FiX, FiSave, FiTrash2, FiInfo } from 'react-icons/fi';

const IncreaseOrderDetailsModal = ({ isOpen, onClose, orderData, orderType }) => {
    // State for form fields
    const [customer, setCustomer] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [selectedOrderType, setSelectedOrderType] = useState('');
    const [orderNumber, setOrderNumber] = useState('');
    const [orderRows, setOrderRows] = useState([]);
    const [existingBondedOrders, setExistingBondedOrders] = useState([]);
    const [isLoadingBondedOrders, setIsLoadingBondedOrders] = useState(false);
    const [isTableVisible, setIsTableVisible] = useState(false);
    const [newQuantity, setNewQuantity] = useState('');

    // State for dynamic options
    const [customerList, setCustomerList] = useState([]);
    const [addressList, setAddressList] = useState([]);
    const [orderTypeList, setOrderTypeList] = useState([]);
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
    const [isLoadingOrderTypes, setIsLoadingOrderTypes] = useState(false);
    const [error, setError] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [productNames, setProductNames] = useState({}); // Add state for product names

    // Function to search for product
    const searchProduct = async (customerProductCode, rowIndex) => {
        console.log('searchProduct called with:', { customerProductCode, rowIndex });
        console.log('Current orderRows:', orderRows);
        
        if (!customerProductCode) {
            console.log('No customer product code provided, clearing fields');
            // Clear product name and libal product code if input is empty
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Clear libal product code
            handleRowChange(rowIndex, 'libalProductCode', '');
            return;
        }

        try {
            console.log('Making API call to search product');
            const response = await fetch(`http://localhost:5000/api/orders/products/search?customerProductCode=${encodeURIComponent(customerProductCode)}`);
            if (!response.ok) {
                if (response.status === 404) {
                    console.log('Product not found in API response');
                    // Product not found, clear the name and libal product code
                    setProductNames(prev => {
                        const newNames = { ...prev };
                        delete newNames[rowIndex];
                        return newNames;
                    });
                    // Clear libal product code
                    handleRowChange(rowIndex, 'libalProductCode', '');
                } else {
                    throw new Error('Failed to search product');
                }
                return;
            }

            const data = await response.json();
            console.log('API response data:', data);
            
            setProductNames(prev => ({
                ...prev,
                [rowIndex]: data.productName
            }));
            
            // Set the libal product code if available
            if (data.libalProductID) {
                console.log('Setting libal product code:', data.libalProductID);
                // Get the current state of orderRows
                setOrderRows(prevRows => {
                    if (!prevRows || !prevRows[rowIndex]) {
                        console.error('Cannot update libalProductCode: row does not exist');
                        return prevRows;
                    }
                    
                    const updatedRows = [...prevRows];
                    updatedRows[rowIndex] = {
                        ...updatedRows[rowIndex],
                        libalProductCode: data.libalProductID.toString()
                    };
                    console.log('Updated rows with libal product code:', updatedRows);
                    return updatedRows;
                });
            } else {
                console.log('No libal product ID in response');
            }
        } catch (error) {
            console.error('Error searching product:', error);
            // Clear product name and libal product code on error
            setProductNames(prev => {
                const newNames = { ...prev };
                delete newNames[rowIndex];
                return newNames;
            });
            // Clear libal product code
            handleRowChange(rowIndex, 'libalProductCode', '');
        }
    };

    // Initialize form with order data when modal opens
    useEffect(() => {
        if (isOpen && orderData) {
            console.log('Modal opened with orderData:', orderData);
            
            setCustomer(orderData.customerID || '');
            setDeliveryAddress(orderData.deliveryAddressID || '');
            setSelectedOrderType(orderData.orderTypeID || '');
            setOrderNumber(orderData.customerOrderNo || '');
            
            // Format order rows data to match the expected structure
            const formattedRow = {
                id: Date.now(), // New ID for the increase order
                customerProductCode: orderData.customerProductCode || '',
                libalProductCode: orderData.libalProductCode || '', // Fixed to use libalProductCode
                revision: orderData.customerProductRevision || '',
                deliveryDate: orderData.dueDate || '',
                quantity: orderData.orderQuantity || '',
                price: orderData.orderPrice || '',
                isNew: false, // Original row is not editable
                isMainOrder: true // Mark as main order
            };
            
            console.log('Setting initial order row:', formattedRow);
            setOrderRows([formattedRow]);

            // Use a small timeout to ensure state is updated before searching
            setTimeout(() => {
                // Fetch product name and libal product code for the existing row if there's a customer product code
                if (orderData.customerProductCode) {
                    console.log('Initial customer product code found, triggering search');
                    searchProduct(orderData.customerProductCode, 0);
                } else {
                    console.log('No initial customer product code found');
                }
            }, 0);

            // Fetch existing bonded orders
            fetchBondedOrders(orderData.ID);
        }
    }, [isOpen, orderData]);

    // Function to fetch existing bonded orders
    const fetchBondedOrders = async (mainOrderId) => {
        if (!mainOrderId) return;
        
        setIsLoadingBondedOrders(true);
        try {
            const response = await fetch(`http://localhost:5000/api/orders/bonded/${mainOrderId}`);
            if (!response.ok) {
                if (response.status !== 404) { // 404 just means no bonded orders yet
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                setExistingBondedOrders([]);
            } else {
                const data = await response.json();
                setExistingBondedOrders(data || []);
                
                // Add existing bonded orders to the orderRows
                if (data && data.length > 0) {
                    const bondedRows = data.map(order => ({
                        id: order.ID,
                        customerProductCode: order.customerProductCode || '',
                        libalProductCode: order.libalProductCode || '', // Fixed to use libalProductCode
                        revision: order.customerProductRevision || '',
                        deliveryDate: order.dueDate || '',
                        quantity: order.orderQuantity || '',
                        price: order.orderPrice || '',
                        isNew: false,
                        isExisting: true,
                        orderType: order.orderTypeID === 1 ? 'Fireden Kaynaklanan' : 'Ek Stok Sipariş'
                    }));
                    
                    // Combine main order row with bonded order rows
                    setOrderRows(prevRows => {
                        // Keep only the main order row
                        const mainRow = prevRows.find(row => row.isMainOrder) || prevRows[0];
                        return [mainRow, ...bondedRows];
                    });

                    // Fetch product names and libal product codes for all rows
                    const allRows = [mainRow, ...bondedRows];
                    allRows.forEach((row, index) => {
                        if (row.customerProductCode) {
                            // Use setTimeout to ensure state updates are processed
                            setTimeout(() => {
                                searchProduct(row.customerProductCode, index);
                            }, 0);
                        }
                    });
                }
            }
        } catch (error) {
            console.error("Error fetching bonded orders:", error);
            setError("Bağlı siparişler yüklenemedi.");
        }
        setIsLoadingBondedOrders(false);
    };

    // Effect to fetch customers when modal opens
    useEffect(() => {
        if (isOpen) {
            const fetchCustomers = async () => {
                setIsLoadingCustomers(true);
                setError(null);
                try {
                    const response = await fetch('http://localhost:5000/api/customers');
                    if (!response.ok) {
                        throw new Error(`HTTP error! Status: ${response.status}`);
                    }
                    const data = await response.json();
                    setCustomerList(data || []);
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
                    const response = await fetch(`http://localhost:5000/api/customers/${customer}/addresses`);
                    if (!response.ok) {
                        if (response.status === 404) {
                            console.log(`No addresses found for customer ${customer}`);
                        } else {
                           throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                        setAddressList([]);
                    } else {
                        const data = await response.json();
                        const formattedAddresses = data.map(addr => {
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
                    const response = await fetch(`http://localhost:5000/api/customers/${customer}/order-types`);
                    if (!response.ok) {
                        if (response.status === 404) {
                            console.log(`No order types found for customer ${customer}`);
                        } else {
                            throw new Error(`HTTP error! Status: ${response.status}`);
                        }
                        setOrderTypeList([]);
                    } else {
                        const data = await response.json();
                        const formattedOrderTypes = data.map(type => ({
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
            setSelectedOrderType('');
        }
    }, [customer]);

    // Handle customer change - also reset delivery address
    const handleCustomerChange = (e) => {
        setCustomer(e.target.value);
        setDeliveryAddress('');
    };

    const handleAddRow = () => {
        // Get the original row values
        const originalRow = orderRows[0];
        const newRow = {
            id: Date.now(),
            customerProductCode: originalRow.customerProductCode,
            libalProductCode: originalRow.libalProductCode,
            revision: originalRow.revision,
            deliveryDate: originalRow.deliveryDate,
            quantity: '',
            price: originalRow.price,
            isNew: true
        };
        setOrderRows([...orderRows, newRow]);
    };

    const handleRowChange = (index, field, value) => {
        console.log('handleRowChange called with:', { index, field, value });
        console.log('Current orderRows:', orderRows);
        
        // Ensure we have a valid array and the index exists
        if (!Array.isArray(orderRows) || !orderRows[index]) {
            console.error('Invalid state: orderRows is not properly initialized');
            return;
        }

        const updatedRows = [...orderRows];
        updatedRows[index] = { ...updatedRows[index], [field]: value };
        console.log('Updated rows:', updatedRows);
        setOrderRows(updatedRows);

        // If customer product code changes, search for product
        if (field === 'customerProductCode') {
            // Use a small timeout to ensure state is updated before searching
            setTimeout(() => {
                searchProduct(value, index);
            }, 0);
        }
    };

    const handleRemoveRow = (index) => {
        // Prevent removing the main order row or existing bonded order rows
        if (orderRows[index].isMainOrder || orderRows[index].isExisting) {
            alert('Bu satır silinemez.');
            return;
        }
        
        const updatedRows = orderRows.filter((_, i) => i !== index);
        setOrderRows(updatedRows);
    };

    const handleClear = () => {
        if (orderData) {
            // Reset to original values but with empty quantity
            setCustomer(orderData.customerID || '');
            setDeliveryAddress(orderData.deliveryAddressID || '');
            setSelectedOrderType(orderData.orderTypeID || '');
            setOrderNumber(orderData.customerOrderNo || '');
            
            // Keep only the main order row and existing bonded orders
            const mainOrderRow = orderRows.find(row => row.isMainOrder);
            const existingRows = orderRows.filter(row => row.isExisting);
            
            if (mainOrderRow) {
                setOrderRows([mainOrderRow, ...existingRows]);
            } else {
                // If main order row is somehow missing, recreate it
                const formattedRow = {
                    id: Date.now(),
                    customerProductCode: orderData.customerProductCode || '',
                    libalProductCode: orderData.customerProductCode || '',
                    revision: orderData.customerProductRevision || '',
                    deliveryDate: orderData.dueDate || '',
                    quantity: orderData.orderQuantity || '',
                    price: orderData.orderPrice || '',
                    isNew: false,
                    isMainOrder: true
                };
                setOrderRows([formattedRow, ...existingRows]);
            }
        }
        setValidationErrors({});
    };

    // Function to validate inputs
    const validateInputs = () => {
        const errors = {};
        
        // Validate required fields
        if (!customer) errors.customer = 'Müşteri seçimi zorunludur';
        if (!deliveryAddress) errors.deliveryAddress = 'Teslimat adresi seçimi zorunludur';
        if (!selectedOrderType) errors.orderType = 'Sipariş tipi seçimi zorunludur';
        if (!orderNumber) errors.orderNumber = 'Sipariş numarası zorunludur';
        
        // Validate new quantity
        if (!newQuantity || parseInt(newQuantity) <= 0) {
            errors.newQuantity = 'Geçerli bir adet girilmelidir';
        }
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSave = async () => {
        if (!validateInputs()) {
            return;
        }

        try {
            // Map the orderType ('fire' or 'stock') to the corresponding orderTypeID (1 or 2)
            const bondedOrderTypeID = orderType === 'fire' ? 1 : 2;
            
            // Start with the main bondedOrderData structure
            const baseOrderData = {
                parentOrderID: orderData.ID,
                increaseType: orderType,
                customerID: parseInt(customer),
                deliveryAddressID: parseInt(deliveryAddress),
                orderTypeID: parseInt(selectedOrderType), // Original order type
                bondedOrderTypeID: bondedOrderTypeID, // Special type for bonded order (1 for fire, 2 for stock)
                customerOrderNo: orderNumber,
                mainOrderID: orderData.ID
            };

            // Create a single bonded order with the new quantity
            const bondedOrderData = {
                ...baseOrderData,
                orderLineNo: 1,
                customerProductCode: orderRows[0].customerProductCode,
                libalProductCode: orderRows[0].libalProductCode,
                customerProductRevision: orderRows[0].revision,
                dueDate: orderRows[0].deliveryDate,
                orderQuantity: parseInt(newQuantity),
                orderPrice: parseFloat(orderRows[0].price),
                orderTypeID: bondedOrderTypeID
            };

            // Send create request for the bonded order
            const response = await fetch('http://localhost:5000/api/orders/bonded', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bondedOrderData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Bağlı sipariş oluşturulamadı');
            }

            const result = await response.json();

            // Update the parent order's bondedOrderID
            const updateParentResponse = await fetch(`http://localhost:5000/api/orders/${orderData.ID}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    bondedOrderID: result.bondedOrderID
                })
            });

            if (!updateParentResponse.ok) {
                const errorData = await updateParentResponse.json();
                throw new Error(errorData.error || 'Ana sipariş güncellenemedi');
            }

            // Close modal and show success message
            onClose();
            alert('Bağlı sipariş başarıyla oluşturuldu');
        } catch (error) {
            console.error('Error creating bonded order:', error);
            alert('Bağlı sipariş oluşturulurken bir hata oluştu: ' + error.message);
        }
    };

    if (!isOpen) {
        return null;
    }

    // Helper function to format date for input type="date"
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '';
            return date.toISOString().split('T')[0];
        } catch (e) {
            console.error("Error formatting date:", dateString, e);
            return '';
        }
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <div className={styles.modalHeader}>
                    <h2>Bağlı Sipariş Ekle</h2>
                    <button onClick={onClose} className={styles.closeButton} title="Kapat">
                        <FiX />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.formGrid}>
                        {/* Row 1 */}
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-customer">Müşteri</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="increase-customer"
                                    value={customer}
                                    disabled={true}
                                    className={`${styles.selectInput} ${validationErrors.customer ? styles.errorInput : ''}`}
                                >
                                    <option value="">Lütfen Seçiniz</option>
                                    {customerList.map(cust => (
                                        <option key={cust.ID} value={cust.ID}>{cust.customerTitle}</option>
                                    ))}
                                </select>
                            </div>
                            {validationErrors.customer && <span className={styles.errorText}>{validationErrors.customer}</span>}
                            {isLoadingCustomers && <span className={styles.loadingText}>Loading...</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-deliveryAddress">Teslimat Adresi</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="increase-deliveryAddress"
                                    value={deliveryAddress}
                                    disabled={true}
                                    className={`${styles.selectInput} ${validationErrors.deliveryAddress ? styles.errorInput : ''}`}
                                >
                                    <option value="">Lütfen Seçiniz</option>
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
                            <label htmlFor="increase-orderType">Sipariş Tipi</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="increase-orderType"
                                    value={selectedOrderType}
                                    disabled={true}
                                    className={`${styles.selectInput} ${validationErrors.orderType ? styles.errorInput : ''}`}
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
                            <label htmlFor="increase-orderNumber">Sipariş Numarası</label>
                            <input
                                type="text"
                                id="increase-orderNumber"
                                value={orderNumber}
                                disabled={true}
                                className={`${styles.textInput} ${validationErrors.orderNumber ? styles.errorInput : ''}`}
                            />
                            {validationErrors.orderNumber && <span className={styles.errorText}>{validationErrors.orderNumber}</span>}
                        </div>

                        {/* Row 3 - Product Details */}
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-customerProductCode">Müşteri Ürün Kodu</label>
                            <input
                                type="text"
                                id="increase-customerProductCode"
                                value={orderRows[0]?.customerProductCode || ''}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-libalProductCode">Libal Ürün Kodu</label>
                            <input
                                type="text"
                                id="increase-libalProductCode"
                                value={orderRows[0]?.libalProductCode || ''}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>

                        {/* Row 4 - More Product Details */}
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-revision">Revizyon</label>
                            <input
                                type="text"
                                id="increase-revision"
                                value={orderRows[0]?.revision || ''}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-deliveryDate">Teslim Tarihi</label>
                            <input
                                type="date"
                                id="increase-deliveryDate"
                                value={formatDateForInput(orderRows[0]?.deliveryDate)}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>

                        {/* Row 5 - Quantity and Price */}
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-quantity">Mevcut Adet</label>
                            <input
                                type="number"
                                id="increase-quantity"
                                value={orderRows[0]?.quantity || ''}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label htmlFor="increase-price">Fiyat</label>
                            <input
                                type="number"
                                id="increase-price"
                                value={orderRows[0]?.price || ''}
                                disabled={true}
                                className={styles.textInput}
                            />
                        </div>
                    </div>

                    {/* New Quantity Input Section */}
                    <div className={styles.newQuantitySection}>
                        <div className={styles.newQuantityInput}>
                            <label htmlFor="new-quantity">Yeni Bağlı Sipariş Adedi</label>
                            <input
                                type="number"
                                id="new-quantity"
                                value={newQuantity}
                                onChange={(e) => setNewQuantity(e.target.value)}
                                className={`${styles.textInput} ${validationErrors.newQuantity ? styles.errorInput : ''}`}
                                min="1"
                            />
                            {validationErrors.newQuantity && <span className={styles.errorText}>{validationErrors.newQuantity}</span>}
                        </div>
                    </div>

                    <div className={styles.rowsSectionHeader}>
                        <div className={styles.rowsSectionTitle}>
                            <h3>Geçmiş Sipariş Artırımları</h3>
                            <button 
                                className={styles.toggleButton} 
                                onClick={() => setIsTableVisible(!isTableVisible)}
                                title={isTableVisible ? "Tabloyu Gizle" : "Tabloyu Göster"}
                            >
                                {isTableVisible ? "▼" : "▶"}
                            </button>
                        </div>
                    </div>

                    {validationErrors.orderRows && <span className={styles.errorText}>{validationErrors.orderRows}</span>}

                    {isTableVisible && (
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
                                        <th>Durum</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orderRows.length > 0 ? (
                                        orderRows.map((row, index) => (
                                            <tr key={row.id} className={row.isMainOrder ? styles.mainOrderRow : (row.isExisting ? styles.existingBondedRow : '')}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <input 
                                                        type="text" 
                                                        value={row.customerProductCode} 
                                                        onChange={(e) => handleRowChange(index, 'customerProductCode', e.target.value)} 
                                                        className={`${styles.tableInput} ${validationErrors[`customerProductCode_${index}`] ? styles.errorInput : ''}`}
                                                        disabled={!row.isNew} // Only allow editing for new rows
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
                                                        disabled={!row.isNew} // Only allow editing for new rows
                                                    />
                                                    {validationErrors[`libalProductCode_${index}`] && <span className={styles.errorText}>{validationErrors[`libalProductCode_${index}`]}</span>}
                                                </td>
                                                <td>
                                                    <input 
                                                        type="text" 
                                                        value={row.revision} 
                                                        className={`${styles.tableInput} ${validationErrors[`revision_${index}`] ? styles.errorInput : ''}`}
                                                        disabled={true}
                                                    />
                                                    {validationErrors[`revision_${index}`] && <span className={styles.errorText}>{validationErrors[`revision_${index}`]}</span>}
                                                </td>
                                                <td>
                                                    <input 
                                                        type="date" 
                                                        value={formatDateForInput(row.deliveryDate)} 
                                                        className={`${styles.tableInput} ${validationErrors[`deliveryDate_${index}`] ? styles.errorInput : ''}`}
                                                        disabled={true}
                                                    />
                                                    {validationErrors[`deliveryDate_${index}`] && <span className={styles.errorText}>{validationErrors[`deliveryDate_${index}`]}</span>}
                                                </td>
                                                <td>
                                                    <input 
                                                        type="number" 
                                                        value={row.quantity} 
                                                        onChange={(e) => handleRowChange(index, 'quantity', e.target.value)} 
                                                        className={`${styles.tableInput} ${validationErrors[`quantity_${index}`] ? styles.errorInput : ''}`}
                                                        disabled={row.isMainOrder || row.isExisting}
                                                        min="0"
                                                    />
                                                    {validationErrors[`quantity_${index}`] && <span className={styles.errorText}>{validationErrors[`quantity_${index}`]}</span>}
                                                </td>
                                                <td>
                                                    <input 
                                                        type="number" 
                                                        value={row.price} 
                                                        className={`${styles.tableInput} ${validationErrors[`price_${index}`] ? styles.errorInput : ''}`}
                                                        disabled={true}
                                                    />
                                                    {validationErrors[`price_${index}`] && <span className={styles.errorText}>{validationErrors[`price_${index}`]}</span>}
                                                </td>
                                                <td>
                                                    {row.isMainOrder && (
                                                        <span className={styles.orderBadge} title="Ana Sipariş">
                                                            <FiInfo /> Ana Sipariş
                                                        </span>
                                                    )}
                                                    {row.isExisting && (
                                                        <span className={styles.orderBadge} title={`Mevcut Bağlı Sipariş - ${row.orderType}`}>
                                                            <FiInfo /> {row.orderType}
                                                        </span>
                                                    )}
                                                    {!row.isMainOrder && !row.isExisting && (
                                                        <span className={styles.orderBadge} title="Yeni Bağlı Sipariş">
                                                            <FiInfo /> Yeni
                                                        </span>
                                                    )}
                                                </td>
                                                <td>
                                                    {!row.isMainOrder && !row.isExisting && (
                                                        <button onClick={() => handleRemoveRow(index)} className={styles.removeRowButton} title="Satırı Sil">
                                                            <FiTrash2 />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className={styles.noRows}>Gösterilecek Satır Yok</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className={styles.modalFooter}>
                    <button onClick={onClose} className={styles.secondaryButton}>
                        Kapat
                    </button>
                    <button onClick={handleClear} className={styles.tertiaryButton}>
                        Temizle
                    </button>
                    <button onClick={handleSave} className={styles.primaryButton}>
                        <FiSave /> Bağlı Sipariş Oluştur
                    </button>
                </div>
            </div>
        </div>
    );
};

export default IncreaseOrderDetailsModal; 