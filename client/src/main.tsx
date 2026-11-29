// Starts the React app: loads fonts, styles and text, then renders <App /> into #root.
import '@fontsource-variable/inter';
import '@fontsource-variable/fraunces';
import './index.css';
import './lib/i18n';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element in index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
