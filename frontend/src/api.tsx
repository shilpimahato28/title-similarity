const API_BASE = "http://127.0.0.1:8000";


export async function verifyTitle(title: string) {
  const response = await fetch(`${API_BASE}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });
  return response.json();
}

export async function healthCheck() {
  const response = await fetch(`${API_BASE}/health`);
  return response.json();
}

export async function fetchConflictMap(title: string) {
  const response = await fetch(`${API_BASE}/conflict-map`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title })
  });
  return response.json();
}