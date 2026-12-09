import OfferBadge from './OfferBadge.jsx';
import ProductCatalog from './ProductCatalog.jsx';
import { formatPrice } from '../utils/validation.js';

import { illustration, storeImage } from '../data/storeIllustrations.js';
const articles = [
  { id: 'organizar-compras', title: 'Organiza las compras de tu mascota', image: illustration('Una lista antes de comprar', '#e8f1ed'), summary: 'Una guía para revisar lo que tienes en casa y preparar tu próxima compra.', paragraphs: [
    'Antes de abrir el catálogo, reúne los productos que ya tienes y anota cuáles necesitas reponer. Separar tu lista por alimentos, higiene y accesorios ayuda a encontrar cada artículo dentro de la tienda.',
    'Lee el nombre y la descripción del producto y comprueba su presentación. Si tienes dudas sobre una característica que no aparece en la ficha, utiliza el formulario de contacto antes de confirmar la orden. Para decisiones sobre salud o alimentación, consulta con tu veterinario.',
    'En el carrito puedes aumentar o reducir cantidades y eliminar artículos. El total cambia con tus elecciones y las unidades disponibles limitan la cantidad que puedes solicitar. Revisa el resumen completo antes de pasar a la entrega.',
    'Después de confirmar, conserva el número de orden. La sección Mis órdenes muestra su detalle y estado, de modo que puedes volver a consultar lo solicitado sin tener que reconstruir tu lista.'
  ] },
  { id: 'recibir-pedido', title: 'Prepara la recepción de tu pedido', image: illustration('Tu pedido, paso a paso', '#f5e8d5'), summary: 'Cómo revisar los datos de entrega y consultar tu orden después de comprar.', paragraphs: [
    'La compra comienza con una revisión del carrito. Comprueba los nombres, las cantidades y el total, y selecciona la forma de entrega que corresponda: retiro en tienda o despacho a domicilio.',
    'Para el despacho, indica quién recibirá la compra y revisa la región, comuna y dirección. El formulario puede recuperar datos de tu cuenta, pero siempre conviene comprobarlos antes de confirmar. Si eliges retiro, no se necesita una dirección de despacho.',
    'Una compra confirmada muestra su número y el resumen de productos. Puedes consultar esta información desde Mis órdenes cuando vuelvas a iniciar sesión. Si aparece un error de conexión, revisa el estado del pedido antes de intentar nuevamente.',
    'Este proyecto académico registra pedidos y sus cambios de estado, pero no procesa pagos ni contrata transportistas. La demostración permite practicar el flujo completo de selección, confirmación y seguimiento sin efectuar un cobro real.'
  ] }
];

// DETALLE: presenta un producto individual y permite agregarlo al carrito.
export function ProductDetail({ product, onAdd, loading }) {
  if (!product) return <main className="container py-5"><h1>{loading ? 'Cargando producto…' : 'Producto no encontrado'}</h1><a href="#/productos">Volver al catálogo</a></main>;
  return <main className="container py-5"><a href="#/productos">← Volver al catálogo</a><article className="row g-4 mt-2"><div className="col-md-6"><img className="img-fluid rounded-4 w-100" src={product.image || storeImage} alt={product.name} /></div><div className="col-md-6"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><OfferBadge product={product} /><p>Código: {product.code}</p><p>{product.description || 'Consulta con la tienda para más información sobre este producto.'}</p>{Number(product.previousPrice) > Number(product.price) && <p>Antes: <del>{formatPrice(product.previousPrice)}</del></p>}<p className="fs-3 fw-bold">{formatPrice(product.price)}</p><p>{product.stock > 0 ? `${product.stock} unidades disponibles` : 'Agotado'}</p><button className="btn btn-success" disabled={product.stock < 1} onClick={() => onAdd(product)}>Añadir al carrito</button></div></article></main>;
}
// CATEGORÍAS: organiza y filtra el catálogo por categoría.
export function CategoriesPage({ products, onAdd }) {
  return <main className="container py-5"><h1>Categorías</h1><p>Selecciona una categoría para explorar los productos disponibles.</p><ProductCatalog products={products} onAdd={onAdd} /></main>;
}
// OFERTAS: presenta los productos cuyo precio anterior supera al precio actual.
export function OffersPage({ products, onAdd }) {
  const offers = products.filter(p => Number(p.previousPrice) > Number(p.price));
  return <main className="container py-5"><h1>Ofertas</h1><p>El precio de venta ya incluye la rebaja indicada.</p>{offers.length ? <ProductCatalog products={offers} onAdd={onAdd} /> : <p>No hay ofertas activas por el momento. <a href="#/productos">Explora el catálogo</a>.</p>}</main>;
}
// BLOG: muestra el listado de artículos o el contenido del artículo seleccionado.
export function BlogPage({ articleId }) {
  const article = articles.find(a => a.id === articleId);
  if (articleId) return <main className="container narrow py-5"><a href="#/consejos">← Todos los artículos</a>{article ? <article><h1 className="mt-3">{article.title}</h1><img className="img-fluid rounded-4 mb-4" src={article.image} alt={article.title} />{article.paragraphs.map(p => <p key={p}>{p}</p>)}</article> : <h1>Artículo no encontrado</h1>}</main>;
  return <main className="container py-5"><h1>Consejos y novedades</h1><div className="row g-4 mt-2">{articles.map(a => <div className="col-md-6" key={a.id}><article className="card h-100"><img className="card-img-top" src={a.image} alt={a.title} /><div className="card-body"><h2 className="h4">{a.title}</h2><p>{a.summary}</p><a className="btn btn-outline-success" href={`#/consejos/${a.id}`}>Leer artículo</a></div></article></div>)}</div></main>;
}
export function AboutPage() {
  return <main className="container narrow py-5"><h1>Veterinaria San Marcos</h1><img className="img-fluid rounded-4 mb-4" src={storeImage} alt="Identidad de la tienda San Marcos" /><section><h2>Nuestra tienda</h2><p>Una tienda de productos para mascotas vinculada a la atención veterinaria en Rancagua. Nuestro propósito es acercar el catálogo a las familias y facilitar la organización de sus pedidos.</p><h2>Equipo de desarrollo</h2><p>El equipo de estudiantes de Desarrollo Fullstack II de Duoc UC desarrolla y mantiene esta tienda como proyecto semestral: interfaz, servicios, base de datos y pruebas.</p><p>Este sitio es una demostración académica y no procesa pagos.</p></section></main>;
}
