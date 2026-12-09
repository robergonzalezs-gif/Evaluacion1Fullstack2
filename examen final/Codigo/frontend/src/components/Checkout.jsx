import { useState } from 'react';
import { regions, normalizeRegion } from '../data/regions.js';
import { validateDelivery, formatPrice } from '../utils/validation.js';
import { cartSummary } from '../utils/cart.js';

export function DeliverySummary({ delivery }) {
  if (!delivery) return <p>Orden anterior al registro de datos de entrega.</p>;
  return <dl className="row"><dt className="col-sm-4">Entrega</dt><dd className="col-sm-8">{delivery.deliveryMethod === 'RETIRO' ? 'Retiro en tienda' : 'Despacho a domicilio'}</dd><dt className="col-sm-4">Recibe</dt><dd className="col-sm-8">{delivery.recipient}</dd>{delivery.deliveryMethod === 'DOMICILIO' && <><dt className="col-sm-4">Dirección</dt><dd className="col-sm-8">{delivery.address}, {delivery.commune}, {delivery.region}</dd></>}</dl>;
}

// COMPRA: precarga los datos del perfil o recupera la entrega del intento anterior.
// La validación visual ayuda al usuario; el backend vuelve a validar al confirmar.
export default function Checkout({ user, cart, products, busy, onConfirm, initialDelivery }) {
  const [form, setForm] = useState(initialDelivery || { deliveryMethod: 'RETIRO', recipient: `${user.name || ''} ${user.lastName || ''}`.trim(), region: normalizeRegion(user.region), commune: user.commune || '', address: user.address || '' });
  const [errors, setErrors] = useState({});
  const unavailable = cart.some(item => !products.find(p => p.id === item.id && p.stock >= item.quantity));
  const update = (name, value) => setForm(previous => ({ ...previous, [name]: value, ...(name === 'region' ? { commune: '' } : {}) }));
  function submit(event) {
    event.preventDefault();
    const next = validateDelivery(form); setErrors(next);
    if (!busy && cart.length && !unavailable && !Object.keys(next).length) onConfirm(form);
  }
  return <main className="container narrow py-5"><h1>Finalizar compra</h1><p>Revisa tu pedido y confirma la entrega. Esta tienda académica no realiza cobros.</p>
    {!cart.length ? <p>Tu carrito está vacío. <a href="#/productos">Volver al catálogo</a></p> : <>
      <section className="card card-body mb-4"><h2 className="h4">Resumen del pedido</h2><ul>{cart.map(item => { const p = products.find(p => p.id === item.id); return <li key={item.id}>{p?.name || 'Producto no disponible'} · {item.quantity} × {formatPrice(p?.price)}</li>; })}</ul><strong>Total: {formatPrice(cartSummary(cart, products).total)}</strong><p className="small mb-0">Entrega sin costo en esta demostración.</p></section>
      {unavailable && <p className="alert alert-danger" role="alert">Revisa el carrito: hay productos no disponibles o cantidades superiores al stock.</p>}
      <form className="card card-body" onSubmit={submit} noValidate><fieldset disabled={busy}><legend className="h4">Datos de entrega</legend>
        <label className="form-label w-100">Forma de entrega<select className="form-select" value={form.deliveryMethod} onChange={e => update('deliveryMethod', e.target.value)}><option value="RETIRO">Retiro en tienda</option><option value="DOMICILIO">Despacho a domicilio</option></select></label>
        <label className="form-label w-100">Nombre de quien recibe<input autoComplete="name" className="form-control" required maxLength={150} value={form.recipient} onChange={e => update('recipient', e.target.value)} />{errors.recipient && <span className="invalid-feedback">{errors.recipient}</span>}</label>
        {form.deliveryMethod === 'DOMICILIO' && <><label className="form-label w-100">Región<select autoComplete="address-level1" className="form-select" value={form.region} onChange={e => update('region', e.target.value)}><option value="">Selecciona</option>{Object.keys(regions).map(r => <option key={r}>{r}</option>)}</select>{errors.region && <span className="invalid-feedback">{errors.region}</span>}</label><label className="form-label w-100">Comuna<select autoComplete="address-level2" className="form-select" disabled={!form.region} value={form.commune} onChange={e => update('commune', e.target.value)}><option value="">Selecciona</option>{(regions[form.region] || []).map(c => <option key={c}>{c}</option>)}</select>{errors.commune && <span className="invalid-feedback">{errors.commune}</span>}</label><label className="form-label w-100">Dirección<input className="form-control" autoComplete="street-address" maxLength={300} required value={form.address} onChange={e => update('address', e.target.value)} />{errors.address && <span className="invalid-feedback">{errors.address}</span>}</label></>}
        <button className="btn btn-success mt-3" disabled={unavailable}>{busy ? 'Confirmando…' : 'Confirmar pedido'}</button><a className="btn btn-link" href="#/productos">Seguir comprando</a>
      </fieldset></form></>}
  </main>;
}

// RESULTADO: muestra la orden confirmada o permite reintentar conservando el carrito.
export function CheckoutResult({ order, error }) {
  return <main className="container narrow py-5"><h1>{error ? 'No se pudo confirmar la compra' : order ? 'Compra confirmada' : 'Consulta tus pedidos'}</h1>{error ? <><p className="alert alert-danger" role="alert">{error}</p><p>Conservamos el carrito. Si se perdió la conexión, revisa tus órdenes antes de reintentar; el mismo intento no descontará stock dos veces.</p><a className="btn btn-success" href="#/comprar">Revisar y reintentar</a></> : order ? <section className="card card-body"><p className="text-break">Número: <strong>{order.id}</strong></p><ul>{order.items.map(i => <li key={i.id}>{i.name} · {i.quantity} × {formatPrice(i.price)}</li>)}</ul><p><strong>Total: {formatPrice(order.total)}</strong></p><DeliverySummary delivery={order.delivery} /><p>No se realizó ningún cobro.</p></section> : <p>El resumen de la compra está disponible en tus órdenes.</p>}<a className="btn btn-outline-success mt-3 me-2" href="#/mis-ordenes">Ver mis órdenes</a><a className="btn btn-link mt-3" href="#/productos">Volver a la tienda</a></main>;
}
