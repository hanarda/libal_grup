import React from 'react';
import { FiTool } from 'react-icons/fi';
import './DevelopmentPage.css';

const DevelopmentPage = () => {
  return (
    <div className="development-page">
      <div className="development-content">
        <FiTool className="dev-icon" />
        <h2>This page is under development</h2>
        <p>We're working on this feature. Please check back later.</p>
      </div>
    </div>
  );
};

export default DevelopmentPage; 