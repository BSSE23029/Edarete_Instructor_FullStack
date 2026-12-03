// The web entry point. On the phone, index.js registered App with AppRegistry; in the
// browser, React DOM draws App into <div id="root"> (index.html).
import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
