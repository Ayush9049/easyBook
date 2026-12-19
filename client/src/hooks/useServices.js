import { useCallback, useEffect, useState } from 'react';
import * as serviceApi from '../api/serviceApi.js';
import { useDemo } from '../context/DemoContext.jsx';

export function useServices() {
  const { demoMode, demoServices, setDemoServices } = useDemo();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError('');
    if (demoMode) {
      setServices(demoServices);
      setLoading(false);
      return;
    }

    try {
      const res = await serviceApi.getServices();
      setServices(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reach backend API. Start the server or switch to Preview Data.');
    } finally {
      setLoading(false);
    }
  }, [demoMode, demoServices]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const addService = async (payload) => {
    if (demoMode) {
      const newSvc = { ...payload, _id: `svc-${Date.now()}` };
      setDemoServices((prev) => [newSvc, ...prev]);
      return newSvc;
    }
    const res = await serviceApi.createService(payload);
    await fetchServices();
    return res.data?.data;
  };

  const editService = async (id, payload) => {
    if (demoMode) {
      setDemoServices((prev) => prev.map((s) => (s._id === id ? { ...s, ...payload } : s)));
      return;
    }
    await serviceApi.updateService(id, payload);
    await fetchServices();
  };

  const removeService = async (id) => {
    if (demoMode) {
      setDemoServices((prev) => prev.filter((s) => s._id !== id));
      return;
    }
    await serviceApi.deleteService(id);
    await fetchServices();
  };

  return {
    services,
    loading,
    error,
    setError,
    fetchServices,
    addService,
    editService,
    removeService,
  };
}
