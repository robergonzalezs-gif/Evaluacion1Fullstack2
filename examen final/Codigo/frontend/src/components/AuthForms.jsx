import { useState } from 'react';
import { loginUser, request } from '../services/productService.js';
import { isAllowedEmail, validateLogin, validateRegistration } from '../utils/validation.js';

import { regions, normalizeRegion } from '../data/regions.js';

export function LoginForm({ onLogin }) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateLogin(form);
    if (busy) return;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setMessage('Revisa los datos e inténtalo nuevamente.'); return; }
    setBusy(true); setMessage('');
    try {
      onLogin(await loginUser(form.email, form.password));
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  return (
    <section className="container auth-container py-5"><div className="card border-0 shadow-sm p-4 p-md-5"><p className="eyebrow">Bienvenido/a</p><h1 className="h2 fw-bold">Iniciar sesión</h1><p className="small text-secondary">Ingresa con tu cuenta registrada.</p>
      <form onSubmit={submit} noValidate onBlur={event => { const name = event.target.name; if (name) setErrors(previous => ({ ...previous, [name]: validateLogin(form)[name] })); }}><label className="form-label w-100">Correo<input className={`form-control ${errors.email ? 'is-invalid' : ''}`} name="email" type="email" autoComplete="username" maxLength="100" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />{errors.email && <span className="invalid-feedback">{errors.email}</span>}</label>
        <label className="form-label w-100 mt-2">Contraseña<input className={`form-control ${errors.password ? 'is-invalid' : ''}`} name="password" type="password" autoComplete="current-password" minLength="4" maxLength="64" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />{errors.password && <span className="invalid-feedback">{errors.password}</span>}</label>
        {message && <p className="text-danger" role="alert">{message}</p>}<button disabled={busy} className="btn btn-success mt-2">{busy ? "Conectando…" : "Ingresar"}</button>
      </form><p className="mt-3 mb-0">¿No tienes cuenta? <a href="#/registro">Regístrate</a></p>
    </div></section>
  );
}

export function RegisterForm({ onRegister, adminMode = false, initialUser = null }) {
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ run: '', name: '', lastName: '', email: '', password: '', birthDate: '', region: '', commune: '', address: '', role: 'Cliente', ...initialUser, region: normalizeRegion(initialUser?.region), password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  function update(field, value) { setForm((previous) => ({ ...previous, [field]: value, ...(field === 'region' ? { commune: '' } : {}) })); }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validateRegistration(form, Boolean(initialUser));
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { setMessage('Revisa los campos indicados.'); return; }
    setBusy(true); setMessage('');
    try {
      await onRegister({ ...form, role: adminMode ? form.role : 'Cliente' }, adminMode);
      setMessage(initialUser ? 'Usuario actualizado correctamente.' : adminMode ? 'Usuario creado correctamente.' : 'Cuenta creada. Ya puedes iniciar sesión.');
      if (!initialUser) setForm({ run: '', name: '', lastName: '', email: '', password: '', birthDate: '', region: '', commune: '', address: '', role: 'Cliente' });
    } catch (error) { setMessage(error.message); setErrors(error.fields || { server: error.message }); }
    finally { setBusy(false); }
  }
  const field = (id, label, props = {}) => <label className="form-label w-100" key={id}>{label}<input name={id} onBlur={() => setErrors(previous => ({ ...previous, [id]: validateRegistration(form, Boolean(initialUser))[id] }))} className={`form-control ${errors[id] ? 'is-invalid' : ''}`} autoComplete={({ name: "given-name", lastName: "family-name", email: "email", address: "street-address", birthDate: "bday" })[id] || "off"} value={form[id] || ""} onChange={(event) => update(id, event.target.value)} {...props} />{errors[id] && <span className="invalid-feedback">{errors[id]}</span>}</label>;
  return (
    <section className="container auth-container py-5"><div className="card border-0 shadow-sm p-4 p-md-5"><p className="eyebrow">{adminMode ? 'Administración' : 'Cuenta de cliente'}</p><h1 className="h2 fw-bold">{initialUser ? 'Editar usuario' : adminMode ? 'Crear usuario' : 'Crear cuenta'}</h1>
      <form onSubmit={submit} noValidate><div className="row g-2">
        <div className="col-md-6">{field('run', 'RUN sin puntos ni guion', { required: true, minLength: 7, maxLength: 9, placeholder: '190110222' })}</div>
        <div className="col-md-6">{field('name', 'Nombre', { required: true, maxLength: 50 })}</div>
        <div className="col-md-6">{field('lastName', 'Apellidos', { required: true, maxLength: 100 })}</div>
        <div className="col-md-6">{field('email', 'Correo', { type: 'email', required: true, maxLength: 100, placeholder: 'nombre@gmail.com' })}</div>
        <div className="col-md-6">{field('password', initialUser ? 'Nueva contraseña (opcional)' : 'Contraseña (4 a 10 caracteres)', { type: 'password', required: !initialUser, minLength: 4, maxLength: 10, autoComplete: 'new-password' })}</div>
        <div className="col-md-6">{field('birthDate', 'Fecha de nacimiento (opcional)', { type: 'date' })}</div>
        <div className="col-md-6"><label className="form-label w-100">Región<select className={`form-select ${errors.region ? 'is-invalid' : ''}`} value={form.region} onChange={(event) => update('region', event.target.value)} required><option value="">Selecciona</option>{Object.keys(regions).map((region) => <option key={region}>{region}</option>)}</select>{errors.region && <span className="invalid-feedback">{errors.region}</span>}</label></div>
        <div className="col-md-6"><label className="form-label w-100">Comuna<select className={`form-select ${errors.commune ? 'is-invalid' : ''}`} value={form.commune} disabled={!form.region} onChange={(event) => update('commune', event.target.value)} required><option value="">Selecciona</option>{(regions[form.region] || []).map((commune) => <option key={commune}>{commune}</option>)}</select>{errors.commune && <span className="invalid-feedback">{errors.commune}</span>}</label></div>
        <div className="col-12">{field('address', 'Dirección', { required: true, maxLength: 300 })}</div>
        {adminMode && <div className="col-md-6"><label className="form-label w-100">Tipo de usuario<select className="form-select" value={form.role} onChange={(event) => update('role', event.target.value)}><option>Administrador</option><option>Cliente</option><option>Vendedor</option></select></label></div>}
      </div>{message && <p className={Object.keys(errors).length ? 'text-danger' : 'text-success'} role="status">{message}</p>}<button disabled={busy} className="btn btn-success">{initialUser ? 'Guardar usuario' : adminMode ? 'Crear usuario' : 'Registrarme'}</button>{adminMode && <a className="btn btn-link ms-2" href="#/admin">Volver al panel</a>}</form>
    </div></section>
  );
}

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  function checkField(name, value) {
    if (name === 'name') return !value.trim() || value.length > 100 ? 'Ingresa un nombre de hasta 100 caracteres.' : '';
    if (name === 'email') return !isAllowedEmail(value) ? 'Usa un correo permitido de hasta 100 caracteres.' : '';
    return !value.trim() || value.length > 500 ? 'Escribe un comentario de hasta 500 caracteres.' : '';
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const element = event.currentTarget;
    setMessage('');
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const comment = String(data.get('comment') || '').trim();
    setFieldErrors({ name: checkField('name', name), email: checkField('email', email), comment: checkField('comment', comment) });
    if (!name || name.length > 100 || !isAllowedEmail(email) || !comment || comment.length > 500) { setError('Completa nombre y comentario e ingresa un correo permitido (@duoc.cl, @profesor.duoc.cl o @gmail.com).'); return; }
    setError(''); setBusy(true);
    try { await request('/api/v1/contact', { method: 'POST', body: { name, email, comment }, auth: null }); setMessage('Consulta enviada. La administración podrá revisarla.'); element.reset(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <section className="container auth-container py-5"><div className="card border-0 shadow-sm p-4 p-md-5"><p className="eyebrow">Estamos para ayudarte</p><h1 className="h2 fw-bold">Contacto</h1><form onSubmit={submit} noValidate onBlur={event => { if (event.target.name) setFieldErrors(previous => ({ ...previous, [event.target.name]: checkField(event.target.name, event.target.value) })); }}><label className="form-label w-100">Nombre<input autoComplete="name" name="name" className="form-control" required maxLength="100" />{fieldErrors.name && <span className="invalid-feedback">{fieldErrors.name}</span>}</label><label className="form-label w-100">Correo<input name="email" autoComplete="email" className="form-control" type="email" required maxLength="100" />{fieldErrors.email && <span className="invalid-feedback">{fieldErrors.email}</span>}</label><label className="form-label w-100">Comentario<textarea name="comment" className="form-control" rows="5" required maxLength="500" />{fieldErrors.comment && <span className="invalid-feedback">{fieldErrors.comment}</span>}</label>{error && <p className="text-danger" role="alert">{error}</p>}{message && <p className="text-success" role="status">{message}</p>}<button disabled={busy} className="btn btn-success">{busy ? "Enviando…" : "Enviar consulta"}</button></form></div></section>;
}

