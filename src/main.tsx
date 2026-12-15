import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource-variable/space-grotesk/wght.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './styles.css';
import './components/MobileControls.css';
import { App } from './App';
import { previewProvider } from './data/catalog';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App provider={previewProvider} /></React.StrictMode>
);
