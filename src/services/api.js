
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getUsers = async () => {
  try {
    const response = await apiClient.get('/usuarios');
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

export const getMinutas = async () => {
  try {
    const response = await apiClient.get('/minutas');
    return response.data;
  } catch (error) {
    console.error('Error fetching minutas:', error);
    const errorMessage = error.response?.data?.error || error.message || 'Error al obtener las minutas.';
    return { ok: false, error: errorMessage };
  }
};

export default apiClient;
