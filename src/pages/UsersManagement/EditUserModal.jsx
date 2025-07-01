import React, { useState, useEffect } from 'react';
import styles from './EditUserModal.module.css';
import { FiX, FiSave, FiChevronDown, FiAlertCircle } from 'react-icons/fi';
import { useLanguage } from '../../context/LanguageContext';

// Translations object
const translations = {
  en: {
    modalTitle: "Edit User",
    save: "Save Changes",
    cancel: "Cancel",
    generalInfo: "General Information",
    accountInfo: "Account Information",
    contactInfo: "Contact Information",
    // Form fields
    userName: "Username",
    name: "First Name",
    surname: "Last Name",
    departman: "Department",
    email: "Email",
    phone: "Phone",
    isAdmin: "Admin Status",
    status: "Status",
    password: "Password",
    confirmPassword: "Confirm Password",
    birthday: "Birthday",
    // Placeholders
    userNamePlaceholder: "Enter username",
    namePlaceholder: "Enter first name",
    surnamePlaceholder: "Enter last name",
    departmanPlaceholder: "Enter department",
    emailPlaceholder: "Enter email address",
    phonePlaceholder: "Enter phone number",
    passwordPlaceholder: "Enter password",
    confirmPasswordPlaceholder: "Confirm password",
    birthdayPlaceholder: "Select birthday",
    // Option values - Legacy values kept for backward compatibility
    adminOptions: {
      1: "Yes",
      0: "No"
    },
    activeOptions: {
      1: "Active",
      0: "Inactive"
    },
    // Validation messages
    required: "This field is required",
    invalidFormat: "Invalid format",
    invalidEmail: "Invalid email format",
    invalidPhone: "Phone number should contain only digits",
    passwordMismatch: "Passwords do not match",
    changesSuccessful: "Changes saved successfully",
    saveError: "Failed to save changes. Please try again.",
    loadingAdminStatus: "Loading admin statuses..."
  },
  tr: {
    modalTitle: "Kullanıcı Düzenle",
    save: "Değişiklikleri Kaydet",
    cancel: "İptal",
    generalInfo: "Genel Bilgiler",
    accountInfo: "Hesap Bilgileri",
    contactInfo: "İletişim Bilgileri",
    // Form fields
    userName: "Kullanıcı Adı",
    name: "İsim",
    surname: "Soyisim",
    departman: "Departman",
    email: "E-posta",
    phone: "Telefon",
    isAdmin: "Yönetici Durumu",
    status: "Durum",
    password: "Şifre",
    confirmPassword: "Şifre Tekrar",
    birthday: "Doğum Günü",
    // Placeholders
    userNamePlaceholder: "Kullanıcı adı giriniz",
    namePlaceholder: "İsim giriniz",
    surnamePlaceholder: "Soyisim giriniz",
    departmanPlaceholder: "Departman giriniz",
    emailPlaceholder: "E-posta adresi giriniz",
    phonePlaceholder: "Telefon numarası giriniz",
    passwordPlaceholder: "Şifre giriniz",
    confirmPasswordPlaceholder: "Şifreyi tekrar giriniz",
    birthdayPlaceholder: "Doğum günü seçiniz",
    // Option values - Legacy values kept for backward compatibility
    adminOptions: {
      1: "Evet",
      0: "Hayır"
    },
    activeOptions: {
      1: "Aktif",
      0: "Pasif"
    },
    // Validation messages
    required: "Bu alan zorunludur",
    invalidFormat: "Geçersiz format",
    invalidEmail: "Geçersiz e-posta formatı",
    invalidPhone: "Telefon numarası sadece rakam içermelidir",
    passwordMismatch: "Şifreler eşleşmiyor",
    changesSuccessful: "Değişiklikler başarıyla kaydedildi",
    saveError: "Değişiklikler kaydedilemedi. Lütfen tekrar deneyin.",
    loadingAdminStatus: "Yönetici durumları yükleniyor..."
  }
};

const EditUserModal = ({ isOpen, onClose, user, onSave }) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // Form state
  const [formData, setFormData] = useState({
    id: '',
    userName: '',
    name: '',
    surname: '',
    departman: '',
    email: '',
    phone: '',
    isAdmin: 0,
    status: 1,
    password: '',
    confirmPassword: '',
    birthday: ''
  });
  
  // State for admin status options from ConstantDefinitions table
  const [adminStatusOptions, setAdminStatusOptions] = useState([]);
  const [loadingAdminStatus, setLoadingAdminStatus] = useState(false);
  
  // State for user status options from ConstantDefinitions table
  const [statusOptions, setStatusOptions] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState(false);
  
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form data when user prop changes
  useEffect(() => {
    if (user) {
      console.log('User data received for editing:', user);
      
      // Format the birthday date for the date input (if it exists)
      let formattedBirthday = '';
      
      // Handle Birthday coming from database (ISO format)
      if (user.Birthday) {
        try {
          // Handle ISO string format from API response
          const birthdayDate = new Date(user.Birthday);
          if (!isNaN(birthdayDate.getTime())) {
            formattedBirthday = birthdayDate.toISOString().split('T')[0];
            console.log('Parsed Birthday from ISO string:', formattedBirthday);
          }
        } catch (e) {
          console.error('Error parsing Birthday from database:', e);
        }
      } 
      // Handle birthday coming from frontend state (localized format)
      else if (user.birthday) {
        try {
          console.log('Parsing birthday from format:', user.birthday);
          // If it's already in YYYY-MM-DD format
          if (user.birthday.match(/^\d{4}-\d{2}-\d{2}$/)) {
            formattedBirthday = user.birthday;
            console.log('Birthday already in correct format:', formattedBirthday);
          }
          // If it's in DD.MM.YYYY format (european style)
          else if (user.birthday.match(/^\d{2}\.\d{2}\.\d{4}$/)) {
            const parts = user.birthday.split('.');
            if (parts.length === 3) {
              const day = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10) - 1; // 0-based month
              const year = parseInt(parts[2], 10);
              
              const birthdayDate = new Date(year, month, day);
              if (!isNaN(birthdayDate.getTime())) {
                formattedBirthday = birthdayDate.toISOString().split('T')[0];
                console.log('Birthday parsed from DD.MM.YYYY:', formattedBirthday);
              }
            }
          }
          // If it's in MM/DD/YYYY format (US style)
          else if (user.birthday.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
            const parts = user.birthday.split('/');
            if (parts.length === 3) {
              // US date format: MM/DD/YYYY
              const month = parseInt(parts[0], 10) - 1; // 0-based month
              const day = parseInt(parts[1], 10);
              const year = parseInt(parts[2], 10);
              
              const birthdayDate = new Date(year, month, day);
              if (!isNaN(birthdayDate.getTime())) {
                formattedBirthday = birthdayDate.toISOString().split('T')[0];
                console.log('Birthday parsed from MM/DD/YYYY:', formattedBirthday);
              }
            }
          }
          // If it's a date object
          else if (user.birthday instanceof Date && !isNaN(user.birthday)) {
            formattedBirthday = user.birthday.toISOString().split('T')[0];
            console.log('Birthday converted from Date object:', formattedBirthday);
          }
        } catch (e) {
          console.error('Error parsing birthday from frontend state:', e);
        }
      }

      // Keep the original isAdmin value without conversion since we now support multiple admin status options
      const isAdminValue = user.isAdmin !== undefined ? parseInt(user.isAdmin, 10) : 0;
      
      // Status value parsing (active/inactive)
      let statusValue = 1; // Default to active
      const activeField = user.Active !== undefined ? user.Active : user.active;
      if (activeField !== undefined) {
        const parsedValue = parseInt(activeField, 10);
        statusValue = !isNaN(parsedValue) ? parsedValue : (activeField === true ? 1 : 0);
      }

      console.log('Processing user data for edit form:', {
        id: user.ID || user.id,
        isAdmin: user.isAdmin,
        isAdminParsed: isAdminValue,
        active: user.Active || user.active,
        activeParsed: statusValue,
        birthday: user.Birthday || user.birthday,
        formattedBirthday
      });

      setFormData({
        id: user.ID || user.id,
        userName: user.userName,
        name: user.name || user.Name,
        surname: user.surname || user.Surname,
        departman: user.departman || user.Departman,
        email: user.email || user.eMail,
        phone: user.phone || user.Phone,
        isAdmin: isAdminValue,
        status: statusValue,
        password: '',
        confirmPassword: '',
        birthday: formattedBirthday
      });
      setErrors({});
    }
  }, [user]);

  // Fetch admin status and user status options from the API when modal is opened
  useEffect(() => {
    if (isOpen) {
      fetchDefinitions();
    }
  }, [isOpen]);

  const fetchDefinitions = async () => {
    setLoadingAdminStatus(true);
    setLoadingStatus(true);
    try {
      const response = await fetch('http://localhost:5000/api/customers/definitions');
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Check if adminStatus exists in the fetched data
      if (data.adminStatus && data.adminStatus.options) {
        setAdminStatusOptions(data.adminStatus.options);
      }
      
      // Check if status exists in the fetched data
      if (data.status && data.status.options) {
        setStatusOptions(data.status.options);
      }
    } catch (error) {
      console.error('Error fetching definitions:', error);
      // Fallback to default options if API call fails
    } finally {
      setLoadingAdminStatus(false);
      setLoadingStatus(false);
    }
  };
  
  // Generic input change handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    let processedValue;
    // Handle checkbox fields
    if (type === 'checkbox') {
      processedValue = checked ? 1 : 0;
    }
    // Handle select fields
    else if (name === 'isAdmin' || name === 'status') {
      processedValue = parseInt(value, 10);
    }
    // Handle name and surname fields - prevent numbers and special characters
    else if (name === 'name' || name === 'surname') {
      // Only allow letters, spaces, and some special characters like hyphen and apostrophe
      processedValue = value.replace(/[^a-zA-Z\s'-]/g, '');
    }
    // Handle phone field - only allow digits
    else if (name === 'phone') {
      processedValue = value.replace(/\D/g, ''); // Remove all non-digits
    }
    // Handle other fields
    else {
      processedValue = value;
    }

    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));

    // Clear validation error for the field when changed
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    // Required fields
    if (!formData.userName) newErrors.userName = t.required;
    if (!formData.name) newErrors.name = t.required;
    if (!formData.surname) newErrors.surname = t.required;
    if (!formData.departman) newErrors.departman = t.required;
    
    // Email validation with more robust regex
    if (!formData.email) {
      newErrors.email = t.required;
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.email)) {
      newErrors.email = t.invalidEmail;
    }

    // Phone validation - only digits allowed
    if (!formData.phone) {
      newErrors.phone = t.required;
    } else if (!/^\d+$/.test(formData.phone)) {
      newErrors.phone = t.invalidPhone;
    }
    
    // Password validation
    if (formData.password || formData.confirmPassword) {
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = t.passwordMismatch;
      }
    }

    return newErrors;
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Clear any previous display errors
    setErrors({});
    
    setIsSubmitting(true);
    
    // Prepare data for API
    const userData = {
      userName: formData.userName,
      Name: formData.name,
      Surname: formData.surname,
      Departman: formData.departman,
      eMail: formData.email,
      Phone: formData.phone,
      isAdmin: formData.isAdmin,
      Active: formData.status,
      Birthday: formData.birthday || null
    };

    // Only include password if it was changed
    if (formData.password) {
      userData.Password = formData.password;
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/users/${formData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        let errorMessage = t.saveError;
        
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || t.saveError;
        } catch (e) {
          console.error('Error parsing error response:', e);
        }
        
        throw new Error(errorMessage);
      }
      
      // Success
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onSave(); // Trigger data refresh in parent component
        onClose(); // Close the modal
      }, 1500);
      
    } catch (error) {
      console.error('Error updating user:', error);
      setSubmitError(error.message || t.saveError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContainer}>
        <div className={styles.modalHeader}>
          <h2>{t.modalTitle}</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {showSuccess && (
          <div className={styles.successMessage}>
            {t.changesSuccessful}
          </div>
        )}

        {submitError && (
          <div className={styles.errorMessage}>
            <FiAlertCircle /> {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formScrollArea}>
            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.generalInfo}</h3>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="name">{t.name} *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t.namePlaceholder}
                    className={errors.name ? styles.inputError : ''}
                  />
                  {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="surname">{t.surname} *</label>
                  <input
                    type="text"
                    id="surname"
                    name="surname"
                    value={formData.surname}
                    onChange={handleChange}
                    placeholder={t.surnamePlaceholder}
                    className={errors.surname ? styles.inputError : ''}
                  />
                  {errors.surname && <span className={styles.errorText}>{errors.surname}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="departman">{t.departman} *</label>
                  <input
                    type="text"
                    id="departman"
                    name="departman"
                    value={formData.departman}
                    onChange={handleChange}
                    placeholder={t.departmanPlaceholder}
                    className={errors.departman ? styles.inputError : ''}
                  />
                  {errors.departman && <span className={styles.errorText}>{errors.departman}</span>}
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="birthday">{t.birthday}</label>
                  <input
                    type="date"
                    id="birthday"
                    name="birthday"
                    value={formData.birthday || ''}
                    onChange={handleChange}
                    placeholder={t.birthdayPlaceholder}
                    className={errors.birthday ? styles.inputError : ''}
                  />
                  {errors.birthday && <span className={styles.errorText}>{errors.birthday}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="status">{t.status}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      {loadingStatus ? (
                        <option value="">{t.loadingAdminStatus}</option>
                      ) : statusOptions.length > 0 ? (
                        // Use dynamic status options from database
                        statusOptions.map(option => (
                          <option key={option.id} value={option.id}>
                            {language === 'en' ? option.valueEn : option.value}
                          </option>
                        ))
                      ) : (
                        // Fallback to legacy options if no dynamic options available
                        Object.entries(t.activeOptions).map(([key, value]) => (
                          <option key={key} value={key}>
                            {value}
                          </option>
                        ))
                      )}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="isAdmin">{t.isAdmin}</label>
                  <div className={styles.selectWrapper}>
                    <select
                      id="isAdmin"
                      name="isAdmin"
                      value={formData.isAdmin}
                      onChange={handleChange}
                    >
                      {loadingAdminStatus ? (
                        <option value="">{t.loadingAdminStatus}</option>
                      ) : adminStatusOptions.length > 0 ? (
                        // Use dynamic admin status options from database
                        adminStatusOptions.map(option => (
                          <option key={option.id} value={option.id}>
                            {language === 'en' ? option.valueEn : option.value}
                          </option>
                        ))
                      ) : (
                        // Fallback to legacy options if no dynamic options available
                        Object.entries(t.adminOptions).map(([key, value]) => (
                          <option key={key} value={key}>
                            {value}
                          </option>
                        ))
                      )}
                    </select>
                    <FiChevronDown className={styles.selectIcon} />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.contactInfo}</h3>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="email">{t.email} *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t.emailPlaceholder}
                    className={errors.email ? styles.inputError : ''}
                  />
                  {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="phone">{t.phone} *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={t.phonePlaceholder}
                    className={errors.phone ? styles.inputError : ''}
                  />
                  {errors.phone && <span className={styles.errorText}>{errors.phone}</span>}
                </div>
                
                <div className={styles.formGroup}></div>
              </div>
            </div>

            <div className={styles.formSection}>
              <h3 className={styles.sectionTitle}>{t.accountInfo}</h3>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="userName">{t.userName} *</label>
                  <input
                    type="text"
                    id="userName"
                    name="userName"
                    value={formData.userName}
                    onChange={handleChange}
                    placeholder={t.userNamePlaceholder}
                    className={errors.userName ? styles.inputError : ''}
                  />
                  {errors.userName && <span className={styles.errorText}>{errors.userName}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="password">{t.password}</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t.passwordPlaceholder}
                    className={errors.password ? styles.inputError : ''}
                  />
                  {errors.password && <span className={styles.errorText}>{errors.password}</span>}
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="confirmPassword">{t.confirmPassword}</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder={t.confirmPasswordPlaceholder}
                    className={errors.confirmPassword ? styles.inputError : ''}
                  />
                  {errors.confirmPassword && <span className={styles.errorText}>{errors.confirmPassword}</span>}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.modalFooter}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isSubmitting}>
              {t.cancel}
            </button>
            <button type="submit" className={styles.saveButton} disabled={isSubmitting}>
              {isSubmitting ? <div className={styles.spinner}></div> : <FiSave />}
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;