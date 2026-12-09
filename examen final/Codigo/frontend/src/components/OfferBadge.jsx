// OFERTAS: calculamos la rebaja desde los precios guardados, sin modificar el precio de venta.
export default function OfferBadge({ product }) {
  const previous = Number(product.previousPrice);
  const current = Number(product.price);
  if (!Number.isFinite(previous) || !Number.isFinite(current) || previous <= 0 || current < 0 || previous <= current) return null;
  const percent = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 }).format((previous - current) / previous * 100);
  return <span className="badge text-bg-danger align-self-start mb-2">Oferta · {percent}% de descuento</span>;
}
