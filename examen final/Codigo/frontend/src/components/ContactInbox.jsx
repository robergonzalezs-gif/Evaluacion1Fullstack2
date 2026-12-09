import { useEffect, useState } from 'react';
import { request } from '../services/productService.js';
export default function ContactInbox() {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  async function load() {
    setBusy(true); setError('');
    try { setMessages(await request('/api/v1/contact')); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { load(); }, []);
  return <section><h2>Consultas recibidas</h2><button className="btn btn-outline-success mb-3" disabled={busy} onClick={load}>Actualizar consultas</button>{error && <p role="alert">{error}</p>}{busy ? <p role="status">Cargando consultas…</p> : !messages.length ? <p>No hay consultas registradas.</p> : messages.map(m => <article className="card card-body mb-3" key={m.id}><h3 className="h5">{m.name}</h3><p>{m.email} · {new Date(m.createdAt).toLocaleString('es-CL')}</p><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.comment}</p></article>)}</section>;
}
