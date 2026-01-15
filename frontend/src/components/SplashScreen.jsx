import React, { useEffect } from 'react';
import './SplashScreen.css';

const SplashScreen = ({ finishLoading }) => {
  useEffect(() => {
    // This timer removes the splash screen after 3 seconds
    const timer = setTimeout(() => {
      finishLoading();
    }, 3000);
    return () => clearTimeout(timer);
  }, [finishLoading]);

  return (
    <div className="splash-container">
      <div className="logo-wrapper">
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" 
          alt="WhatsApp Logo" 
          className="whatsapp-logo"
        />
        <h1 className="welcome-text">Welcome to WhatsApp Clone</h1>
      </div>
      
      <div className="splash-footer">
        <p>from</p>
        <h3 className="meta-text">META</h3>
      </div>
    </div>
  );
};

export default SplashScreen;