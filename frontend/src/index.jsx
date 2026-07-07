import { createRoot } from 'react-dom/client';
import './styles/os.css';
import App from './App.jsx';

// NOTE: no StrictMode — it double-mounts the WebGL <Canvas> (two contexts, two
// render loops), which doubles GPU cost for no benefit on a graphics-heavy app.
createRoot(document.getElementById('root')).render(<App />);
