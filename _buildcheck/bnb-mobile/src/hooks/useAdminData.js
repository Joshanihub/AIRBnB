import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from './useAuth';

export const useAdminData = () => {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadAdminData = async () => {
    try {
      const [dashboardRes, propertiesRes, bookingsRes, usersRes] = await Promise.all([
        adminAPI.getDashboard(token),
        adminAPI.getProperties(token),
        adminAPI.getBookings(token),
        adminAPI.getUsers(token)
      ]);

      setDashboard(dashboardRes.data);
      setProperties(propertiesRes.data || []);
      setBookings(bookingsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    setLoading(true);
    loadAdminData();
  };

  return {
    dashboard,
    properties,
    bookings,
    users,
    loading,
    refreshData
  };
};
