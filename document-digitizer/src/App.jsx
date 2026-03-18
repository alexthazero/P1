import { useState } from 'react';
import Uploader from './components/Uploader';
import TemplateBuilder from './components/TemplateBuilder';
import DigitalForm from './components/DigitalForm';

function App() {
  const [phase, setPhase] = useState('upload');
  const [documentImage, setDocumentImage] = useState(null);
  const [templateData, setTemplateData] = useState(null);

  const handleUpload = (fileDataUrl) => {
    setDocumentImage(fileDataUrl);
    setPhase('template');
  };

  const handleTemplateComplete = (data) => {
    setTemplateData(data);
    setPhase('digitize');
  };

  const handleRestart = () => {
    setPhase('upload');
    setDocumentImage(null);
    setTemplateData(null);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Digitalizer <span className="highlight">Pro</span></h1>
        
        <div className="stepper">
          <span className={`step ${phase === 'upload' ? 'active' : phase !== 'upload' ? 'completed' : ''}`}>1. Subir</span>
          <span className="step-sep"></span>
          <span className={`step ${phase === 'template' ? 'active' : phase === 'digitize' ? 'completed' : ''}`}>2. Plantilla</span>
          <span className="step-sep"></span>
          <span className={`step ${phase === 'digitize' ? 'active' : ''}`}>3. Digitalizar</span>
        </div>
      </header>
      
      <main className="app-main" style={{ padding: phase === 'digitize' || phase === 'template' ? '2rem' : '2rem' }}>
        {phase === 'upload' && (
          <Uploader onUpload={handleUpload} />
        )}
        
        {phase === 'template' && (
          <TemplateBuilder 
            imageUrl={documentImage} 
            onComplete={handleTemplateComplete} 
          />
        )}
        
        {phase === 'digitize' && templateData && (
          <DigitalForm 
            templateData={templateData} 
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}

export default App;
