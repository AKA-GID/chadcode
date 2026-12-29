import React from 'react';
import ReactDOM from 'react-dom/client';
// RU / EN localization
import { LanguageProvider } from './language';
import { App } from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LanguageProvider><App /></LanguageProvider>
  </React.StrictMode>
);
