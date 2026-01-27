// Configuração Supabase
const SUPABASE_URL = 'https://cpqslzaxjqauicswvvno.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwcXNsemF4anFhdWljc3d2dm5vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyNTE2NzgsImV4cCI6MjA4NDgyNzY3OH0.smgMsdH-WDFPZ3VlcCM1vxAQBF9PGoDV0VpUCDAGTP4';

const supabase = {
  fetch: async function(endpoint, options = {}) {
    const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;
    const headers = {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...options.headers
    };

    console.log('🔵 Supabase Request:', url, options.method || 'GET');

    const response = await fetch(url, { ...options, headers });

    console.log('🔵 Supabase Response Status:', response.status);

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ Supabase Error:', error);
      throw new Error(error);
    }

    const data = await response.json();
    console.log('✅ Supabase Data:', data);
    return data;
  },

  select: async function(table, query = '') {
    return this.fetch(`${table}?${query}`);
  },

  insert: async function(table, data) {
    return this.fetch(table, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  update: async function(table, id, data) {
    return this.fetch(`${table}?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  delete: async function(table, id) {
    return this.fetch(`${table}?id=eq.${id}`, {
      method: 'DELETE'
    });
  }
};

export default supabase;