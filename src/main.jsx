import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import Root from './Root.jsx';
import './tailwind.css';  // Use the new Tailwind v4 CSS file
import './styles/fx.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
