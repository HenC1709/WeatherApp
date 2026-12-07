import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app.jsx';
import '../css/base.css';
import '../css/header.css';
import '../css/dashboard.css';
import '../css/current.css';
import '../css/forecast.css';
import '../css/hourly.css';
import '../css/details.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
