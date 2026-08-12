import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import styles from './styles/index.css?inline';

const existingHost = document.getElementById('instagram-audit-host');
existingHost?.remove();
const host = document.createElement('div');
host.id = 'instagram-audit-host';
host.style.position = window.location.hostname === 'www.instagram.com' ? 'fixed' : 'relative';
host.style.inset = window.location.hostname === 'www.instagram.com' ? '0' : 'auto';
host.style.zIndex = '2147483647';
host.style.display = 'block';
host.style.width = '100%';
host.style.height = window.location.hostname === 'www.instagram.com' ? '100dvh' : 'auto';
document.body.append(host);

const shadow = host.attachShadow({ mode: 'open' });
const style = document.createElement('style');
style.textContent = styles;
const mount = document.createElement('div');
mount.id = 'root';
shadow.append(style, mount);

const appRoot = createRoot(mount);
const closeApp = (): void => {
  appRoot.unmount();
  host.remove();
};

appRoot.render(
  <StrictMode>
    <ErrorBoundary>
      {window.location.hostname === 'www.instagram.com' ? <App onClose={closeApp} /> : <App />}
    </ErrorBoundary>
  </StrictMode>,
);
