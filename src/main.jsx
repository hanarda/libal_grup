import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";

const msalConfig = {
  auth: {
    clientId: "60adc736-29ee-4c08-8db5-7cd0d3350414",
    authority: "https://login.microsoftonline.com/c157b656-e7f1-44e0-873e-8355c4789818",
    redirectUri: "http://localhost:5173/order-mail-management",
  },
};
const msalInstance = new PublicClientApplication(msalConfig);

ReactDOM.createRoot(document.getElementById('root')).render(
  <MsalProvider instance={msalInstance}>
    <App />
  </MsalProvider>
)
