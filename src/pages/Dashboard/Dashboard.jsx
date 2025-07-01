import React, { useState, useEffect } from 'react';
import styles from './Dashboard.module.css';
import { FiCalendar, FiTrendingUp, FiActivity, FiClock, FiPieChart } from 'react-icons/fi';
import { BsGearFill, BsTools, BsArrowUpShort, BsArrowDownShort, BsExclamationTriangle } from 'react-icons/bs';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const { language } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Translations object
  const translations = {
    en: {
      welcome: "Welcome back, Production Manager",
      subheading: "Here's what's happening on your production floor today.",
      oeeScore: "OEE Score",
      machineUptime: "Machine Uptime",
      productionOutput: "Production Output",
      qualityDefects: "Quality Defects",
      units: "units",
      comparedToLastWeek: "Compared to last week",
      equipmentAlerts: "Equipment Alerts",
      viewAll: "View All",
      productionEfficiency: "Production Efficiency",
      day: "Day",
      week: "Week",
      month: "Month",
      productionIncreased: "Production output increased by 12% today",
      machineUtilization: "Machine Utilization",
      firstPassYield: "First Pass Yield",
      maintenanceRequired: "CNC Machine #3 Maintenance Required",
      temperatureFluctuation: "Injection Mold B Temperature Fluctuation",
      productionRunComplete: "Assembly Line #2 Production Run Complete",
      scheduledMaintenance: "Scheduled Maintenance for Robot Arm #5",
      minutesAgo: "minutes ago",
      hoursAgo: "hours ago",
      critical: "Critical",
      warning: "Warning",
      completed: "Completed",
      scheduled: "Scheduled"
    },
    tr: {
      welcome: "Hoş geldiniz, Üretim Müdürü",
      subheading: "Üretim alanınızda bugün neler olduğuna dair bilgiler.",
      oeeScore: "OEE Puanı",
      machineUptime: "Makine Çalışma Süresi",
      productionOutput: "Üretim Çıktısı",
      qualityDefects: "Kalite Kusurları",
      units: "birim",
      comparedToLastWeek: "Geçen haftaya göre",
      equipmentAlerts: "Ekipman Uyarıları",
      viewAll: "Tümünü Gör",
      productionEfficiency: "Üretim Verimliliği",
      day: "Gün",
      week: "Hafta",
      month: "Ay",
      productionIncreased: "Üretim çıktısı bugün %12 arttı",
      machineUtilization: "Makine Kullanımı",
      firstPassYield: "İlk Geçiş Verimi",
      maintenanceRequired: "CNC Makinesi #3 Bakım Gerekiyor",
      temperatureFluctuation: "Enjeksiyon Kalıbı B Sıcaklık Dalgalanması",
      productionRunComplete: "Montaj Hattı #2 Üretim Çalışması Tamamlandı",
      scheduledMaintenance: "Robot Kolu #5 için Planlı Bakım",
      minutesAgo: "dakika önce",
      hoursAgo: "saat önce",
      critical: "Kritik",
      warning: "Uyarı",
      completed: "Tamamlandı",
      scheduled: "Planlandı"
    }
  };

  // Select current language translations
  const t = translations[language];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getFormattedDate = () => {
    const date = new Date();
    if (isMobile) {
      return date.toLocaleDateString(language === 'en' ? 'en-US' : 'tr-TR', { month: 'numeric', day: 'numeric', year: '2-digit' });
    } else {
      return date.toLocaleDateString(language === 'en' ? 'en-US' : 'tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.dashboard}>
      <div className={styles.content}>
        <div className={styles.greeting}>
          <div>
            <h1>{t.welcome}</h1>
            <p>{t.subheading}</p>
          </div>
          <div className={styles.dateCard}>
            <FiCalendar className={styles.calendarIcon} />
            <span>{getFormattedDate()}</span>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon} style={{ backgroundColor: 'rgba(0, 194, 146, 0.15)', color: '#00c292' }}>
                <FiActivity />
              </div>
              <div className={styles.trendIndicator} style={{ color: '#00c292' }}>
                <BsArrowUpShort /> 5%
              </div>
            </div>
            <div className={styles.statInfo}>
              <h3>{t.oeeScore}</h3>
              <p>87.4%</p>
              <span className={styles.statPeriod}>{t.comparedToLastWeek}</span>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon} style={{ backgroundColor: 'rgba(25, 118, 210, 0.15)', color: '#1976d2' }}>
                <FiClock />
              </div>
              <div className={styles.trendIndicator} style={{ color: '#00c292' }}>
                <BsArrowUpShort /> 3%
              </div>
            </div>
            <div className={styles.statInfo}>
              <h3>{t.machineUptime}</h3>
              <p>95.2%</p>
              <span className={styles.statPeriod}>{t.comparedToLastWeek}</span>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon} style={{ backgroundColor: 'rgba(255, 152, 0, 0.15)', color: '#ff9800' }}>
                <BsGearFill />
              </div>
              <div className={styles.trendIndicator} style={{ color: '#00c292' }}>
                <BsArrowUpShort /> 8%
              </div>
            </div>
            <div className={styles.statInfo}>
              <h3>{t.productionOutput}</h3>
              <p>12,567 {t.units}</p>
              <span className={styles.statPeriod}>{t.comparedToLastWeek}</span>
            </div>
          </div>
          
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon} style={{ backgroundColor: 'rgba(244, 67, 54, 0.15)', color: '#f44336' }}>
                <BsExclamationTriangle />
              </div>
              <div className={styles.trendIndicator} style={{ color: '#f44336' }}>
                <BsArrowDownShort /> 15%
              </div>
            </div>
            <div className={styles.statInfo}>
              <h3>{t.qualityDefects}</h3>
              <p>1.8%</p>
              <span className={styles.statPeriod}>{t.comparedToLastWeek}</span>
            </div>
          </div>
        </div>

        {/* Main Dashboard Sections */}
        <div className={styles.dashboardSections}>
          {/* Recent Activity */}
          <div className={styles.activitySection}>
            <div className={styles.sectionHeader}>
              <h2>{t.equipmentAlerts}</h2>
              <button className={styles.viewAllBtn}>{t.viewAll}</button>
            </div>
            <div className={styles.activityList}>
              <div className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ backgroundColor: 'rgba(244, 67, 54, 0.15)', color: '#f44336' }}>
                  <BsExclamationTriangle />
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityDetails}>
                    <p>{t.maintenanceRequired}</p>
                    <span className={styles.activityTime}>10 {t.minutesAgo}</span>
                  </div>
                  <div className={styles.activityStatus} style={{ backgroundColor: 'rgba(244, 67, 54, 0.15)', color: '#f44336' }}>{t.critical}</div>
                </div>
              </div>
              <div className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ backgroundColor: 'rgba(255, 152, 0, 0.15)', color: '#ff9800' }}>
                  <BsTools />
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityDetails}>
                    <p>{t.temperatureFluctuation}</p>
                    <span className={styles.activityTime}>45 {t.minutesAgo}</span>
                  </div>
                  <div className={styles.activityStatus} style={{ backgroundColor: 'rgba(255, 152, 0, 0.15)', color: '#ff9800' }}>{t.warning}</div>
                </div>
              </div>
              <div className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ backgroundColor: 'rgba(0, 194, 146, 0.15)', color: '#00c292' }}>
                  <BsGearFill />
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityDetails}>
                    <p>{t.productionRunComplete}</p>
                    <span className={styles.activityTime}>2 {t.hoursAgo}</span>
                  </div>
                  <div className={styles.activityStatus} style={{ backgroundColor: 'rgba(0, 194, 146, 0.15)', color: '#00c292' }}>{t.completed}</div>
                </div>
              </div>
              <div className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ backgroundColor: 'rgba(25, 118, 210, 0.15)', color: '#1976d2' }}>
                  <BsTools />
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityDetails}>
                    <p>{t.scheduledMaintenance}</p>
                    <span className={styles.activityTime}>4 {t.hoursAgo}</span>
                  </div>
                  <div className={styles.activityStatus} style={{ backgroundColor: 'rgba(25, 118, 210, 0.15)', color: '#1976d2' }}>{t.scheduled}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Summary */}
          <div className={styles.performanceSection}>
            <div className={styles.sectionHeader}>
              <h2>{t.productionEfficiency}</h2>
              <div className={styles.periodSelector}>
                <button className={styles.periodActive}>{t.day}</button>
                <button>{t.week}</button>
                <button>{t.month}</button>
              </div>
            </div>
            <div className={styles.performanceChart}>
              <div className={styles.chartPlaceholder}>
                <FiTrendingUp className={styles.chartIcon} />
                <p>{t.productionIncreased}</p>
              </div>
            </div>
            <div className={styles.performanceStats}>
              <div className={styles.performanceItem}>
                <h4>{t.machineUtilization}</h4>
                <p>83%</p>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: '83%', backgroundColor: '#1976d2' }}></div>
                </div>
              </div>
              <div className={styles.performanceItem}>
                <h4>{t.firstPassYield}</h4>
                <p>96.5%</p>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: '96.5%', backgroundColor: '#00c292' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 