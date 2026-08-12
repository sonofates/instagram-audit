import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import plusJakartaLatinExt from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2?inline';
import plusJakartaLatin from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?inline';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import styles from './styles/index.css?inline';

const fontStyles = `
  @font-face {
    font-family: 'Plus Jakarta Sans Variable';
    font-style: normal;
    font-display: swap;
    font-weight: 200 800;
    src: url('${plusJakartaLatinExt}') format('woff2-variations');
    unicode-range: U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;
  }

  @font-face {
    font-family: 'Plus Jakarta Sans Variable';
    font-style: normal;
    font-display: swap;
    font-weight: 200 800;
    src: url('${plusJakartaLatin}') format('woff2-variations');
    unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
  }
`;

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
style.textContent = `${fontStyles}\n${styles}`;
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
