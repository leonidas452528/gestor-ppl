import React, { useState } from 'react';

/**
 * Componente que representa una fila de personal y permite cambiar su estado.
 * @param {object} props - Propiedades del componente.
 * @param {object} props.personal - El objeto de personal con datos como id_usuario, nombre, apellido, estado, etc.
 * @param {function} props.onStatusUpdate - Callback que se ejecuta cuando el estado se actualiza exitosamente.
 */
const PersonalRow = ({ personal, onStatusUpdate }) => {
  // Lista de estados válidos. Podría venir de una configuración global.
  const ESTADOS_VALIDOS = [
    'ACTIVO',
    'DE PERMISO',
    'CUMPLEAÑOS',
    'INCAPACITADO',
    'TRASLADADO',
    'VACACIONES',
  ];

  // Estado local para manejar el valor del dropdown y la carga/errores.
  const [selectedStatus, setSelectedStatus] = useState(personal.estado);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Maneja el cambio de estado en el dropdown y llama a la API.
   * @param {React.ChangeEvent<HTMLSelectElement>} event - El evento del cambio.
   */
  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;
    
    // Actualiza el estado visualmente de inmediato para una mejor UX.
    setSelectedStatus(newStatus);
    setIsLoading(true);
    setError(null);

    try {
      // Asumimos que la API está en el mismo dominio o configurada con un proxy.
      const response = await fetch(`/usuarios/${personal.id_usuario}/estado`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          // Aquí deberías incluir tus headers de autenticación (ej. un token JWT).
          // 'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al actualizar el estado.');
      }

      // Si la actualización fue exitosa, llama al callback del padre.
      if (onStatusUpdate) {
        onStatusUpdate(personal.id_usuario, newStatus);
      }

    } catch (err) {
      setError(err.message);
      // Si falla, revierte el cambio visual al estado original.
      setSelectedStatus(personal.estado);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <tr>
      <td>{personal.nombre} {personal.apellido}</td>
      <td>{personal.rango}</td>
      <td>{personal.nombre_turno || 'N/A'}</td>
      <td>
        <select
          value={selectedStatus} 
          onChange={handleStatusChange} 
          disabled={isLoading}
          style={{ borderColor: error ? 'red' : '' }}
        >
          {ESTADOS_VALIDOS.map((estado) => (
            <option key={estado} value={estado}>
              {estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {isLoading && <span style={{ marginLeft: '8px' }}>Guardando...</span>}
        {error && <div style={{ color: 'red', fontSize: '12px' }}>{error}</div>}
      </td>
    </tr>
  );
};

export default PersonalRow;