import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppProviders } from '@app/service/AppProviders';
import { configureAppApi } from '@app/service/configure-app-api';
import App from '@app/ui/App';
import '@app/service/i18n';
import './index.css';

configureAppApi();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('The application root element was not found.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
);
