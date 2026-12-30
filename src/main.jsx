import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const webApp = window.Telegram?.WebApp;
webApp?.ready();
webApp?.expand();
webApp?.setHeaderColor?.('#09090b');
webApp?.setBackgroundColor?.('#09090b');

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);