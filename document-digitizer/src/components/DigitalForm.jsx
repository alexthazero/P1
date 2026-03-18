import { useState } from 'react';
import { exportToJson, exportToCsv } from '../utils/exporter';

function DigitalForm({ templateData, onRestart }) {
  const { imageUrl, fields } = templateData;
  const [formData, setFormData] = useState({});
  const [activeFieldId, setActiveFieldId] = useState(null);

  const handleInputChange = (id, label, value) => {
    setFormData({
      ...formData,
      [label]: value
    });
  };

  const handleExportJson = () => {
    exportToJson(formData);
  };

  const handleExportCsv = () => {
    exportToCsv(formData);
  };

  return (
    <div className="digitize-layout">
      {/* Vista del documento */}
      <div className="doc-viewer">
        <div className="doc-container">
          <img src={imageUrl} alt="Documento para digitalizar" className="document-img" />
          
          {/* Cajas resaltadas (Solo la activa brilla) */}
          {fields.map(field => {
            const isActive = activeFieldId === field.id;
            return (
              <div 
                key={field.id}
                className={`highlight-box ${isActive ? 'active' : ''}`}
                style={{
                  left: `${field.percentX}%`,
                  top: `${field.percentY}%`,
                  width: `${field.percentWidth}%`,
                  height: `${field.percentHeight}%`
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Formulario Dinámico */}
      <div className="form-sidebar">
        <div className="form-header">
          <h2>Digitalización de Datos</h2>
          <p>Llena los campos basándote en el documento a la izquierda.</p>
        </div>

        <div className="form-fields">
          {fields.map(field => (
            <div 
              key={field.id} 
              className={`form-group ${activeFieldId === field.id ? 'active' : ''}`}
              onMouseEnter={() => setActiveFieldId(field.id)}
              onFocus={() => setActiveFieldId(field.id)}
            >
              <label>{field.label}</label>
              <input 
                type="text" 
                placeholder={`Valor para ${field.label}`}
                value={formData[field.label] || ''}
                onChange={(e) => handleInputChange(field.id, field.label, e.target.value)}
              />
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button className="btn btn-full" onClick={handleExportJson}>📥 Exportar JSON</button>
          <button className="btn btn-full" style={{background: '#238636', marginTop: '0.8rem'}} onClick={handleExportCsv}>📊 Exportar CSV</button>
          
          <button className="btn btn-outline" style={{width: '100%', marginTop: '2rem'}} onClick={onRestart}>
            Crear nueva plantilla
          </button>
        </div>
      </div>
    </div>
  );
}

export default DigitalForm;
