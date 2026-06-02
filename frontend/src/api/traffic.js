const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}

export function getHealth() {
  return request('/api/health');
}

export function getTrafficRecords() {
  return request('/api/traffic');
}

export function getCountryTraffic() {
  return request('/api/traffic/countries');
}

export function getVehicleTypeTraffic() {
  return request('/api/traffic/vehicle-types');
}

export function createTrafficRecord(data) {
  return request('/api/traffic', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTrafficRecord(id, data) {
  return request(`/api/traffic/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTrafficRecord(id) {
  return request(`/api/traffic/${id}`, { method: 'DELETE' });
}
