import React, { useState } from 'react';
import styles from './Topbar.module.css';
import { FiSearch, FiBell, FiUser, FiMenu, FiX, FiGlobe, FiLogOut } from 'react-icons/fi';
import { 
  FiHome, 
  FiUsers, 
  FiShoppingBag, 
  FiPieChart, 
  FiSettings, 
  FiCreditCard, 
  FiHelpCircle
} from 'react-icons/fi';
import libalLogo from '../assets/liballogo.png';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';

const Topbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.mobileMenuBtn} onClick={toggleMobileMenu}>
            {mobileMenuOpen ? <FiX /> : <FiMenu />}
          </button>
          <img src={libalLogo} alt="Libal Logo" className={styles.brandLogo} />
        </div>
        <div className={styles.headerRight}>
          <div className={styles.search}>
            <FiSearch className={styles.searchIcon} />
            <input type="text" placeholder={language === 'en' ? "Search..." : "Ara..."} />
          </div>
          <div className={styles.language} onClick={toggleLanguage}>
            <FiGlobe className={styles.languageIcon} />
            <span className={styles.languageIndicator}>{language.toUpperCase()}</span>
          </div>
          <div className={styles.notifications}>
            <FiBell className={styles.notificationIcon} />
            <span className={styles.notificationBadge}>3</span>
          </div>
          <div className={styles.profile}>
            <Link to="/profile" className={styles.profileLink}>
              <div className={styles.profileAvatar}>
                <FiUser className={styles.profileIcon} />
              </div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{user ? `${user.name} ${user.surname || ''}` : 'Admin'}</span>
                <span className={styles.profileRole}>{user && user.isAdmin ? 'Admin' : 'User'}</span>
              </div>
            </Link>
            <Dropdown>
              <Dropdown.Toggle variant="link" className={styles.dropdownToggle}>
                <FiLogOut className={styles.logoutIcon} />
              </Dropdown.Toggle>
              <Dropdown.Menu align="end" className={styles.dropdownMenu}>
                <Dropdown.Item 
                  as={Link} 
                  to="/profile"
                  className={styles.dropdownItem}
                >
                  <FaUser className={styles.dropdownIcon} />
                  {language === 'en' ? 'Profile' : 'Profil'}
                </Dropdown.Item>
                <Dropdown.Item 
                  onClick={handleLogout}
                  className={styles.dropdownItem}
                >
                  <FaSignOutAlt className={styles.dropdownIcon} />
                  {language === 'en' ? 'Logout' : 'Çıkış'}
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      <div className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <nav className={styles.mobileNavigation}>
          <ul className={styles.mobileNavList}>
            <li className={`${styles.mobileNavItem} ${styles.active}`}>
              <Link to="/dashboard" className={styles.mobileNavLink}>
                <FiHome className={styles.mobileNavIcon} />
                <span>{language === 'en' ? 'Dashboard' : 'Gösterge Paneli'}</span>
              </Link>
            </li>
            <li className={styles.mobileNavItem}>
              <Link to="/user-management" className={styles.mobileNavLink}>
                <FiUsers className={styles.mobileNavIcon} />
                <span>{language === 'en' ? 'Users' : 'Kullanıcılar'}</span>
              </Link>
            </li>
            <li className={styles.mobileNavItem}>
              <Link to="/profile" className={styles.mobileNavLink}>
                <FiUser className={styles.mobileNavIcon} />
                <span>{language === 'en' ? 'Profile' : 'Profil'}</span>
              </Link>
            </li>
            <li className={styles.mobileNavItem}>
              <button onClick={handleLogout} className={styles.mobileNavLink}>
                <FiLogOut className={styles.mobileNavIcon} />
                <span>{language === 'en' ? 'Logout' : 'Çıkış'}</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
};

export default Topbar; 