import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Local development playground. Not part of the published library —
// it exists only so `npm run dev` boots an interactive sandbox.
const container = document.getElementById('root');
if (!container) throw new Error('Root element #root not found');

createRoot(container).render(
  <StrictMode>
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>bargeui dev playground</h1>
      <p>Components will be mounted here as they are built.</p>
    </main>
  </StrictMode>,
);
