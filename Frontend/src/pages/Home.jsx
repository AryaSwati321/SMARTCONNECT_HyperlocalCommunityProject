import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export function Home()  {
  const [services, setServices] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        // public listing: backend will filter visible+approved by default if unauthenticated
        const res = await apiFetch('/api/services'); // do NOT send token here (or it's OK; backend handles optionalAuth)
        setServices(res.services || []);
      } catch (err) {
        console.error('load services', err);
      }
    }
    load();
  }, []);

  // map services into your UI
}
