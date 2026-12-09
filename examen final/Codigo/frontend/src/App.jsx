import { useEffect, useMemo, useState } from 'react';
import { addItem, cartSummary } from './utils/cart.js';
import { ProductService, UserService, OrderService, clearApiSession, restoreSession, logoutUser } from './services/productService.js';
import OrdersPanel from './components/OrdersPanel.jsx';
import Dinobox from './components/Dinobox.jsx';
import ProductCatalog from './components/ProductCatalog.jsx';
import Checkout, { CheckoutResult } from './components/Checkout.jsx';
import { ProductDetail, CategoriesPage, OffersPage, BlogPage, AboutPage } from './components/StorePages.jsx';
import { storeImage } from './data/storeIllustrations.js';
import CartPanel from './components/CartPanel.jsx';
import SiteHeader from './components/SiteHeader.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import { ContactForm, LoginForm, RegisterForm } from './components/AuthForms.jsx';

const keys = { products: 'vet_products_v2', users: 'vet_users_v2', cart: 'vet_cart_v2', orders: 'vet_orders_v2', session: 'vet_session_v2' };
function load(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; }
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/');
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [cart, setCartState] = useState(() => load(keys.cart, []));
  const [orders, setOrders] = useState([]);
  const [orderError, setOrderError] = useState('');
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutKey, setCheckoutKey] = useState(() => load('vet_checkout_attempt', null));
  const [delivery, setDelivery] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [user, setUser] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');
  async function recoverSession() {
    setSessionLoading(true); setSessionError('');
    try { setUser(await restoreSession()); }
    catch (error) { if (error.status !== 401 && error.status !== 403) setSessionError(error.message); }
    finally { setSessionLoading(false); }
  }
  useEffect(() => {
    // Remove legacy demo credentials instead of silently migrating plaintext passwords.
    localStorage.removeItem(keys.users); localStorage.removeItem(keys.session);
    const changed = (event) => { setUser(event.detail); setUsers([]); if (!event.detail) { setCartOpen(false); setOrders([]); setLastOrder(null); setDelivery(null); } };
    window.addEventListener('vet:session', changed);
    const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('vet-session') : null;
    if (channel) channel.onmessage = () => { clearApiSession(); setUser(null); setUsers([]); };
    recoverSession();
    return () => { window.removeEventListener('vet:session', changed); channel?.close(); };
  }, []);
  useEffect(() => {
    if (!user) return;
    const verify = () => restoreSession().catch(() => {});
    const timer = setInterval(verify, 10 * 60 * 1000);
    window.addEventListener('focus', verify);
    return () => { clearInterval(timer); window.removeEventListener('focus', verify); };
  }, [user?.id]);
  useEffect(() => {
    let active = true;
    if (user?.role === 'Administrador') UserService.list().then(list => { if (active) setUsers(list); }).catch(error => { if (active) setNotice(error.message); });
    else setUsers([]);
    return () => { active = false; };
  }, [user]);
  useEffect(() => {
    let active = true;
    setOrders([]); setOrderError('');
    if (user) OrderService.list().then(list => { if (active) setOrders(list); }).catch(error => { if (active) setOrderError(error.message); });
    return () => { active = false; };
  }, [user, route]);
  async function reloadOrders() {
    setOrderError('');
    try { setOrders(await OrderService.list()); } catch (error) { setOrderError(error.message); }
  }
  async function changeOrder(id, status) {
    await OrderService.update(id, status); await reloadOrders(); await loadProducts();
  }
  async function deleteOrder(id) { await OrderService.remove(id); await reloadOrders(); }
  const cartCount = useMemo(() => cartSummary(cart, products).count, [cart, products]);

  useEffect(() => {
    const onRoute = () => setRoute(window.location.hash.slice(1) || '/');
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  async function loadProducts() {
    setLoading(true);
    try { setProducts(await ProductService.getAll()); setApiError(''); }
    catch (error) { setApiError(error.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadProducts(); }, []);
  async function saveProduct(product, editing) {
    const saved = editing ? await ProductService.update(product.id, product) : await ProductService.create(product);
    setProducts(previous => editing ? previous.map(p => p.id === saved.id ? saved : p) : [...previous, saved]);
    await loadProducts();
  }
  async function deleteProduct(product) {
    await ProductService.remove(product.id);
    setProducts(previous => previous.filter(p => p.id !== product.id));
    setCartState(previous => previous.filter(p => p.id !== product.id));
    await loadProducts();
  }
  useEffect(() => { localStorage.setItem(keys.cart, JSON.stringify(cart)); }, [cart]);
  // Legacy local orders remain untouched but are never used as server records.
  useEffect(() => { localStorage.removeItem(keys.session); }, []);

  function addProduct(product) {
    const next = addItem(cart, product, product.stock);
    if (next === cart) setNotice(product.stock < 1 ? 'Este producto está agotado.' : 'No hay más unidades disponibles.');
    else updateCart(next);
  }
  async function register(newUser, adminMode) {
    if (adminMode) { await UserService.create(newUser); setUsers(await UserService.list()); }
    else await UserService.register(newUser);
  }
  async function changeUserRole(id, role) {
    await UserService.changeRole(id, role); setUsers(await UserService.list());
  }
  async function deleteUser(id) {
    await UserService.remove(id); setUsers(await UserService.list());
  }
  function login(selectedUser) { setUser(selectedUser); window.location.hash = selectedUser.role === 'Cliente' ? (cart.length ? '/comprar' : '/') : '/admin'; }
  async function updateUser(id, data) {
    const saved = await UserService.update(id, data);
    if (id === user?.id) {
      if (data.password || data.email.trim().toLowerCase() !== user.email) {
        clearApiSession(); setUser(null); setUsers([]); setLastOrder(null); setDelivery(null);
        window.location.hash = '/login'; setNotice('Datos guardados. Inicia sesión nuevamente con tus credenciales actualizadas.');
        return saved;
      }
      setUser(saved);
    }
    setUsers(await UserService.list());
    return saved;
  }
  async function logout() {
    try { await logoutUser(); setUser(null); setUsers([]); window.location.hash = '/'; }
    catch (error) { setNotice(`No se pudo cerrar la sesión. ${error.message}`); }
  }
  function updateCart(next) {
    setCartState(next); setCheckoutKey(null); localStorage.removeItem('vet_checkout_attempt'); setCheckoutError('');
  }
  async function placeOrder(deliveryData) {
    if (checkoutBusy || !cart.length) return;
    if (!user) { setCartOpen(false); window.location.hash='/login'; return; }
    setCheckoutBusy(true); setCheckoutError('');
    setDelivery(deliveryData);
    const signature=JSON.stringify({ user: user.id, cart, delivery: deliveryData });
    // IDEMPOTENCIA: reutilizamos el UUID si usuario, carrito y entrega siguen iguales.
    // El intento se conserva en localStorage para poder reintentar después de recargar.
    const key=checkoutKey?.signature === signature ? checkoutKey.key : crypto.randomUUID();
    const attempt={ key, signature };
    setCheckoutKey(attempt); localStorage.setItem('vet_checkout_attempt',JSON.stringify(attempt));
    try {
      const order=await OrderService.create({ requestId:key, items:cart.map(({ id,quantity }) => ({ id,quantity })), delivery: deliveryData });
      setOrders(previous => [order,...previous.filter(o => o.id!==order.id)]);
      updateCart([]); setCartOpen(false);
      setLastOrder(order); window.location.hash='/compra-exitosa';
      await loadProducts();
    } catch (error) { setCheckoutError(error.message); window.location.hash='/compra-error'; }
    finally { setCheckoutBusy(false); }
  }

  let attemptedDelivery = null;
  try { const attempt = JSON.parse(checkoutKey?.signature || 'null'); if (attempt?.user === user?.id) attemptedDelivery = attempt.delivery; } catch { /* Ignore an obsolete attempt. */ }
  let page;
  if (sessionLoading) page = <main className="container py-5" role="status">Comprobando sesión…</main>;
  else if (sessionError) page = <main className="container py-5"><p role="alert">{sessionError}</p><button className="btn btn-success" onClick={recoverSession}>Reintentar conexión</button></main>;
  else if (user?.role === 'Vendedor' && route !== '/admin') page = <main className="container py-5"><h1 className="h3">Acceso restringido</h1><a href="#/admin">Ir a productos y órdenes</a></main>;
  else if (route === '/comprar') page = user ? <Checkout key={user.id} user={user} cart={cart} products={products} busy={checkoutBusy} onConfirm={placeOrder} initialDelivery={delivery || attemptedDelivery} /> : <LoginForm onLogin={login} />;
  else if (route === '/compra-exitosa' || route === '/compra-error') page = <CheckoutResult order={lastOrder} error={route === '/compra-error' ? checkoutError || 'Revisa tus órdenes y vuelve a intentar la compra.' : ''} />;
  else if (route === '/productos') page = <main className="container py-5"><h1>Productos</h1><ProductCatalog products={products} onAdd={addProduct} /></main>;
  else if (route.startsWith('/producto/')) page = <ProductDetail product={products.find(p => p.id === route.slice('/producto/'.length))} onAdd={addProduct} loading={loading} />;
  else if (route === '/categorias') page = <CategoriesPage products={products} onAdd={addProduct} />;
  else if (route === '/ofertas') page = <OffersPage products={products} onAdd={addProduct} />;
  else if (route === '/mis-ordenes') page = user ? <main className="container py-5"><OrdersPanel orders={orders} error={orderError} onReload={reloadOrders} /></main> : <LoginForm onLogin={login} />;
  else if (route === '/dinobox') page = <Dinobox key={user?.id || 'public'} user={user} />;
  else if (route === '/login') page = <LoginForm users={users} onLogin={login} />;
  else if (route === '/registro') page = <RegisterForm users={users} onRegister={register} />;
  else if (route === '/registro-admin') page = user?.role === 'Administrador' ? <RegisterForm users={users} onRegister={register} adminMode /> : <AdminPanel key={user?.id || 'guest'} user={user} products={products} onSaveProduct={saveProduct} onDeleteProduct={deleteProduct} users={users} onChangeUserRole={changeUserRole} onDeleteUser={deleteUser} onUpdateUser={updateUser} orders={orders} orderError={orderError} onReloadOrders={reloadOrders} onUpdateOrder={changeOrder} onDeleteOrder={deleteOrder} />;
  else if (route === '/contacto') page = <ContactForm />;
  else if (route === '/admin') page = <AdminPanel key={user?.id || 'guest'} user={user} products={products} onSaveProduct={saveProduct} onDeleteProduct={deleteProduct} users={users} onChangeUserRole={changeUserRole} onDeleteUser={deleteUser} onUpdateUser={updateUser} orders={orders} orderError={orderError} onReloadOrders={reloadOrders} onUpdateOrder={changeOrder} onDeleteOrder={deleteOrder} />;
  else if (route === '/nosotros') page = <AboutPage />;
  else if (route === '/consejos' || route.startsWith('/consejos/')) page = <BlogPage articleId={route.startsWith('/consejos/') ? route.slice('/consejos/'.length) : null} />;
  else page = <main className="container"><section className="hero-section row align-items-center g-4"><div className="col-lg-7"><p className="eyebrow">Cuidado para cada etapa</p><h1 className="display-3 fw-bold">Todo para una vida más sana y feliz.</h1><p className="lead text-secondary">Productos seleccionados por nuestro equipo veterinario para perros, gatos y más.</p><a className="btn btn-success btn-lg" href="#/productos">Explorar productos</a></div><div className="col-lg-5 text-center"><img className="img-fluid rounded-4" src={storeImage} alt="Veterinaria San Marcos, tienda para mascotas" /></div></section><ProductCatalog products={products} onAdd={addProduct} /><section className="promo-section p-4 p-md-5 rounded-4 my-5 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"><div><p className="eyebrow mb-1">¿Aún no tienes cuenta?</p><h2 className="h3 fw-bold">Crea tu perfil para una experiencia más simple</h2><p className="mb-0">Crea tu cuenta para acceder a la tienda.</p></div><a className="btn btn-light text-success fw-semibold" href="#/registro">Crear cuenta</a></section></main>;

  return <><SiteHeader route={route} user={user} cartCount={cartCount} onOpenCart={() => setCartOpen(true)} onLogout={logout} />{loading && <p className="container mt-3" role="status">Cargando catálogo del servidor…</p>}{apiError && <div className="container mt-3"><div className="alert alert-danger" role="alert">{apiError} <button className="btn btn-outline-danger btn-sm" onClick={loadProducts} disabled={loading}>Reintentar</button></div></div>}{page}<SiteFooter /><CartPanel open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} setCart={updateCart} busy={checkoutBusy} error={checkoutError} user={user} products={products} onCheckout={() => { setCartOpen(false); window.location.hash = user ? "/comprar" : "/login"; }} />{notice && <div className="notice-backdrop" role="presentation" onClick={() => setNotice('')}><div className="alert alert-info notice-card shadow" role="alertdialog" aria-modal="true"><button type="button" className="btn-close float-end" aria-label="Cerrar" onClick={() => setNotice('')} /><h2 className="h5">Aviso</h2><p className="mb-0">{notice}</p></div></div>}</>;
}


