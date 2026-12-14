import React from 'react';

import { createRoot } from 'react-dom/client';
import './index.css';
import { Provider } from 'react-redux';
import configureStore from './redux/store';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={configureStore()}>
      <App />
    </Provider>
  </React.StrictMode>,
);


