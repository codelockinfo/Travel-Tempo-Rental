import { useEffect, useState } from 'react';
import { fetchApiHealth } from '../services/healthService';

export function useApiStatus() {
  const [status, setStatus] = useState({ loading: true, ok: false, data: null, error: null });

  useEffect(() => {
    let active = true;

    fetchApiHealth()
      .then((res) => {
        if (active) {
          setStatus({ loading: false, ok: true, data: res.data, error: null });
        }
      })
      .catch((err) => {
        if (active) {
          setStatus({ loading: false, ok: false, data: null, error: err.message });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return status;
}
