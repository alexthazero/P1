import { useState, useRef, useEffect } from 'react';

function TemplateBuilder({ imageUrl, onComplete }) {
  const containerRef = useRef(null);
  const imageRef = useRef(null);
  const [fields, setFields] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentBox, setCurrentBox] = useState(null);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [labelText, setLabelText] = useState('');

  // Calcula las coordenadas relativas al contenedor de la imagen
  const getMousePos = (e) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseDown = (e) => {
    if (editingFieldId !== null) return; // Si estamos editando un label, no dibujar

    // Evitar dibujo si hacemos click en un botón de eliminar
    if (e.target.closest('.field-box-actions')) return;

    const pos = getMousePos(e);
    setIsDrawing(true);
    setStartPos(pos);
    setCurrentBox({
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0
    });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);
    
    // Calcular el rectángulo (permitir arrastrar en cualquier dirección)
    const newX = Math.min(startPos.x, pos.x);
    const newY = Math.min(startPos.y, pos.y);
    const newWidth = Math.abs(pos.x - startPos.x);
    const newHeight = Math.abs(pos.y - startPos.y);

    setCurrentBox({
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    });
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Solo guardar si la caja tiene un tamaño mínimo
    if (currentBox && currentBox.width > 20 && currentBox.height > 10) {
      const newFieldId = Date.now().toString();
      const newField = {
        id: newFieldId,
        ...currentBox,
        label: `Campo ${fields.length + 1}`
      };
      setFields([...fields, newField]);
      setEditingFieldId(newFieldId);
      setLabelText(newField.label);
    }
    setCurrentBox(null);
  };

  const deleteField = (id) => {
    setFields(fields.filter(f => f.id !== id));
    if (editingFieldId === id) setEditingFieldId(null);
  };

  const saveLabel = (id) => {
    setFields(fields.map(f => f.id === id ? { ...f, label: labelText } : f));
    setEditingFieldId(null);
  };

  const finishTemplate = () => {
    if (fields.length === 0) {
      alert("Por favor, dibuja al menos un campo arrastrando el ratón sobre la imagen.");
      return;
    }
    
    // Normalizar porcentajes en vez de pixeles absolutos para responsividad
    const rect = imageRef.current.getBoundingClientRect();
    
    const normalizedFields = fields.map(f => ({
      ...f,
      percentX: (f.x / rect.width) * 100,
      percentY: (f.y / rect.height) * 100,
      percentWidth: (f.width / rect.width) * 100,
      percentHeight: (f.height / rect.height) * 100,
    }));

    onComplete({
      imageUrl,
      fields: normalizedFields
    });
  };

  return (
    <div className="template-builder-layout">
      <div className="sidebar">
        <h3>Campos Identificados ({fields.length})</h3>
        <p className="hint">Haz click y arrastra sobre la imagen para crear un campo nuevo.</p>
        
        <ul className="fields-list">
          {fields.map(field => (
            <li key={field.id} className="field-list-item">
              {editingFieldId === field.id ? (
                <div className="field-edit">
                  <input 
                    type="text" 
                    value={labelText} 
                    onChange={(e) => setLabelText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveLabel(field.id)}
                    autoFocus
                  />
                  <button onClick={() => saveLabel(field.id)} className="btn-small success">✓</button>
                </div>
              ) : (
                <div className="field-view">
                  <span className="field-name">{field.label}</span>
                  <div className="field-actions">
                    <button onClick={() => { setEditingFieldId(field.id); setLabelText(field.label); }} className="btn-icon">✏️</button>
                    <button onClick={() => deleteField(field.id)} className="btn-icon danger">🗑️</button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {fields.length === 0 && <li className="empty-state">No hay campos. Dibuja uno.</li>}
        </ul>

        <button className="btn btn-full" onClick={finishTemplate}>
          Finalizar y Digitalizar
        </button>
      </div>

      <div className="canvas-wrapper">
        <div 
          className="canvas-container"
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img src={imageUrl} alt="Documento" ref={imageRef} className="document-img" draggable="false" />
          
          {/* Cajas dibujadas */}
          {fields.map(field => (
            <div 
              key={field.id}
              className={`field-box ${editingFieldId === field.id ? 'active' : ''}`}
              style={{
                left: `${field.x}px`,
                top: `${field.y}px`,
                width: `${field.width}px`,
                height: `${field.height}px`
              }}
            >
              <span className="field-box-label">{field.label}</span>
              <div className="field-box-actions">
                 <button onClick={(e) => { e.stopPropagation(); deleteField(field.id); }}>×</button>
              </div>
            </div>
          ))}

          {/* Caja en dibujo */}
          {currentBox && (
            <div 
              className="field-box drawing"
              style={{
                left: `${currentBox.x}px`,
                top: `${currentBox.y}px`,
                width: `${currentBox.width}px`,
                height: `${currentBox.height}px`
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default TemplateBuilder;
