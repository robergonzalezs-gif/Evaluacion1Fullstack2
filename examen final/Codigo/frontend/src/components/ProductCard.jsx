import { storeImage } from '../data/storeIllustrations.js';
import { formatPrice } from '../utils/validation.js';
import OfferBadge from './OfferBadge.jsx';

export default function ProductCard({ product, onAdd }) {
  const soldOut = Number(product.stock) < 1;
  return (
    <article className="card product-card h-100 shadow-sm border-0">
      <a className="product-visual" href={`#/producto/${product.id}`} aria-label={`Ver ${product.name}`}><img src={product.image || storeImage} alt={product.name} loading="lazy" /></a>
      <div className="card-body d-flex flex-column">
        <OfferBadge product={product} />
        <span className="badge rounded-pill text-bg-light align-self-start mb-2">{product.category}</span>
        <h3 className="h5 card-title"><a className="text-success text-decoration-none" href={`#/producto/${product.id}`}>{product.name}</a></h3>
        <p className="card-text text-secondary flex-grow-1">{product.description}</p>
        <div className="d-flex justify-content-between align-items-center">
          <span>{Number(product.previousPrice) > Number(product.price) && <del className="small d-block">{formatPrice(product.previousPrice)}</del>}<strong className="fs-5">{formatPrice(product.price)}</strong></span>
          <small className={soldOut ? 'text-danger' : 'text-secondary'}>{soldOut ? 'Agotado' : `Stock: ${product.stock}`}</small>
        </div>
        <button className="btn btn-success mt-3" disabled={soldOut} onClick={() => onAdd(product)}>Añadir al carrito</button>
      </div>
    </article>
  );
}
