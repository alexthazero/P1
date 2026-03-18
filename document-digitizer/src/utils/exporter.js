export const exportToJson = (data, filename = 'document-data.json') => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCsv = (data, filename = 'document-data.csv') => {
  // Convertir a CSV (consideramos que data es un objeto de pares clave-valor)
  const keys = Object.keys(data);
  const values = Object.values(data);
  
  // Escapar comillas dobles en valores
  const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;
  
  const csvContent = 
    keys.map(escapeCsv).join(',') + '\n' +
    values.map(escapeCsv).join(',');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
