import { act } from 'react';
import { createRoot } from 'react-dom/client';
import Checkout, { CheckoutResult } from '../src/components/Checkout.jsx';
import { ProductDetail, OffersPage, BlogPage } from '../src/components/StorePages.jsx';
import { RegisterForm, ContactForm } from '../src/components/AuthForms.jsx';
import AdminPanel from '../src/components/AdminPanel.jsx';
import { validateDelivery, validateProduct, validateRegistration } from '../src/utils/validation.js';
import { regions } from '../src/data/regions.js';

describe('EFT: tienda, entrega y permisos', () => {
  let host, root;
  const product = { id: 'p1', code: 'ABC', name: 'Correa', category: 'Accesorios', price: 1000, stock: 3 };
  const user = { id: 'u1', role: 'Cliente', name: 'Ana', lastName: 'Pérez', run: '190110222', email: 'ana@gmail.com', region: 'O’Higgins', commune: 'Rancagua', address: 'Calle 1' };
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); });
  const render = async node => act(async () => root.render(node));
  const submit = async () => act(async () => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  it('incluye las 16 regiones y valida la relación región/comuna', () => {
    expect(Object.keys(regions).length).toBe(16);
    expect(validateDelivery({ deliveryMethod: 'DOMICILIO', recipient: 'Ana', region: 'O’Higgins', commune: 'Santiago', address: 'Calle 1' }).commune).toBeDefined();
    expect(validateDelivery({ deliveryMethod: 'RETIRO', recipient: 'Ana' })).toEqual({});
    expect(validateRegistration({ ...user, password: '1234' })).toEqual({});
    expect(validateRegistration({ ...user, password: '12345678901' }).password).toBeDefined();
    expect(validateProduct({ ...product, price: '', stock: '' }).price).toBeDefined();
    expect(validateProduct({ ...product, price: '', stock: '' }).stock).toBeDefined();
  });
  it('precarga la dirección del usuario y envía la entrega seleccionada', async () => {
    const confirm = jasmine.createSpy('confirm');
    await render(<Checkout user={user} cart={[{id:'p1',quantity:1}]} products={[product]} onConfirm={confirm} />);
    await act(async () => { const select = host.querySelector('select'); select.value = 'DOMICILIO'; select.dispatchEvent(new Event('change', { bubbles:true })); });
    expect(host.querySelector('[autocomplete="street-address"]').value).toBe('Calle 1');
    await submit();
    expect(confirm).toHaveBeenCalledWith(jasmine.objectContaining({ deliveryMethod: 'DOMICILIO', commune: 'Rancagua', address: 'Calle 1' }));
  });
  it('no confirma una compra sin stock y muestra el resultado sin fingir éxito', async () => {
    const confirm = jasmine.createSpy('confirm');
    await render(<Checkout user={user} cart={[{id:'p1',quantity:4}]} products={[product]} onConfirm={confirm} />);
    await submit(); expect(confirm).not.toHaveBeenCalled();
    await render(<CheckoutResult error="Stock insuficiente" />);
    expect(host.querySelector('[role="alert"]').textContent).toContain('Stock insuficiente');
    expect(host.querySelector('a').getAttribute('href')).toBe('#/comprar');
  });
  it('muestra detalle con compra y ofertas reales, sin inventar descuentos', async () => {
    const add = jasmine.createSpy('add');
    await render(<ProductDetail product={product} onAdd={add} />);
    await act(async () => host.querySelector('button').click()); expect(add).toHaveBeenCalledWith(product);
    await render(<OffersPage products={[product]} />); expect(host.textContent).toContain('No hay ofertas activas');
    await render(<OffersPage products={[{...product,previousPrice:1500}]} />); expect(host.querySelector('del').textContent).toContain('1.500');
  });
  it('enlaza dos artículos completos con imagen y texto', async () => {
    await render(<BlogPage />); const links = [...host.querySelectorAll('a')].map(a => a.getAttribute('href'));
    expect(links.length).toBe(2);
    for (const link of links) { await render(<BlogPage articleId={link.split('/').pop()} />); expect(host.querySelectorAll('article p').length).toBeGreaterThan(2); expect(host.querySelector('article img')).not.toBeNull(); }
  });
  it('edita una ficha sin exigir cambiar la contraseña', async () => {
    const save = jasmine.createSpy('save').and.resolveTo();
    await render(<RegisterForm initialUser={user} adminMode onRegister={save} />); await submit();
    expect(save).toHaveBeenCalledWith(jasmine.objectContaining({ email: user.email, password: '' }), true);
  });
  it('el vendedor solo consulta productos y órdenes; el cliente no entra al panel', async () => {
    await render(<AdminPanel user={{...user,role:'Vendedor'}} products={[product]} users={[user]} />);
    expect(host.textContent).not.toContain('Agregar producto'); expect(host.textContent).not.toContain('Usuarios'); expect(host.textContent).not.toContain('Consultas');
    await render(<AdminPanel user={user} products={[product]} users={[user]} />); expect(host.textContent).toContain('Acceso restringido');
  });
  it('conserva el formulario de contacto cuando el servidor falla', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = jasmine.createSpy('fetch').and.rejectWith(new Error('offline'));
    try {
      await render(<ContactForm />);
      host.querySelector('[name="name"]').value='Ana'; host.querySelector('[name="email"]').value='ana@gmail.com'; host.querySelector('textarea').value='Consulta del pedido';
      await submit(); expect(host.querySelector('[role="alert"]')).not.toBeNull(); expect(host.querySelector('textarea').value).toBe('Consulta del pedido');
    } finally { globalThis.fetch=original; }
  });
});
