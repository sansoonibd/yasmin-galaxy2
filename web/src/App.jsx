import { useState, useEffect } from 'react';
import GalaxyScene from './components/GalaxyScene';
import './App.css';

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load data from the public folder (we will move generate_mock output there or import it)
    // For local dev, we can just fetch the JSON if it's in public/data, or import it if in src.
    // Let's assume we copy data/galaxy_data.json to web/public/galaxy_data.json

    // For now, let's try to fetch it from the relative path if served, 
    // or we might need to change how we load it. 
    // Best practice for this setup: Put galaxy_data.json in 'public' folder.

    fetch('/galaxy_data.json')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load data", err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      {loading ? (
        <div style={{ color: 'white', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
          Loading Universe...
        </div>
      ) : (
        <GalaxyScene data={data} />
      )}

      <div style={{ position: 'absolute', bottom: 20, left: 20, color: 'rgba(255,255,255,0.5)', pointerEvents: 'none' }}>
        <h1>The Spiral of Us</h1>
        <p>A data visualization of our love.</p>
      </div>
    </div>
  );
}

export default App;
