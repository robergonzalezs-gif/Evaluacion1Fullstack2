import { regions, normalizeRegion } from '../data/regions.js';
export const allowedDomains = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];

export function isAllowedEmail(email = '') {
  const normalized = email.trim().toLowerCase();
  return normalized.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    && allowedDomains.some((domain) => normalized.endsWith(domain));
}

export function isValidRun(value = '') {
  const run = value.trim().toUpperCase();
  if (!/^\d{6,8}[0-9K]$/.test(run)) return false;
  const body = run.slice(0, -1);
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const verifier = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return verifier === run.at(-1);
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isAllowedEmail(email)) errors.email = 'Usa @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  // Admit existing accounts created before the exam's 4–10 registration rule.
  if (!password || password.length < 4 || password.length > 64) errors.password = 'Ingresa una contraseña válida.';
  return errors;
}

export function validateRegistration(form, editing = false) {
  const errors = {};
  if (!isValidRun(form.run)) errors.run = 'RUN inválido; revisa formato y dígito verificador.';
  if (!form.name?.trim() || form.name.length > 50) errors.name = 'Ingresa un nombre de hasta 50 caracteres.';
  if (!form.lastName?.trim() || form.lastName.length > 100) errors.lastName = 'Ingresa apellidos de hasta 100 caracteres.';
  if (!isAllowedEmail(form.email)) errors.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.';
  if ((!editing || form.password) && (!form.password || form.password.length < 4 || form.password.length > 10)) errors.password = 'Usa entre 4 y 10 caracteres, según el anexo.';
  if (!regions[normalizeRegion(form.region)]) errors.region = 'Selecciona una región.';
  if (!regions[normalizeRegion(form.region)]?.includes(form.commune)) errors.commune = 'Selecciona una comuna de esa región.';
  if (form.birthDate && (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate) || !Number.isFinite(Date.parse(form.birthDate)) || form.birthDate > new Date().toISOString().slice(0, 10))) errors.birthDate = 'Ingresa una fecha de nacimiento válida.';
  if (!form.address?.trim() || form.address.length > 300) errors.address = 'Ingresa una dirección de hasta 300 caracteres.';
  return errors;
}

export function validateProduct(product, products = []) {
  const errors = {};
  if (!product.code?.trim() || product.code.trim().length < 3) errors.code = 'El código debe tener al menos 3 caracteres.';
  if (!product.name?.trim() || product.name.length > 100) errors.name = 'El nombre es obligatorio (máximo 100 caracteres).';
  if (!product.category) errors.category = 'Selecciona una categoría.';
  if (product.description?.length > 500) errors.description = 'Máximo 500 caracteres.';
  if (product.price === '' || product.price == null || !Number.isFinite(Number(product.price)) || Number(product.price) < 0) errors.price = 'El precio es obligatorio y debe ser 0 o mayor.';
  if (product.stock === '' || product.stock == null || !Number.isInteger(Number(product.stock)) || Number(product.stock) < 0) errors.stock = 'El stock es obligatorio y debe ser un entero igual o mayor a 0.';
  if (product.image && !/^https?:\/\/\S+$/.test(product.image)) errors.image = 'Ingresa una URL HTTP o HTTPS.';
  if (product.previousPrice !== '' && product.previousPrice != null && (!Number.isFinite(Number(product.previousPrice)) || Number(product.previousPrice) <= Number(product.price))) errors.previousPrice = 'El precio anterior debe ser mayor al precio de venta.';
  if (product.critical !== '' && product.critical != null && (!Number.isInteger(Number(product.critical)) || Number(product.critical) < 0)) errors.critical = 'El stock crítico debe ser entero e igual o mayor a 0.';
  if (products.some((item) => item.code.toLowerCase() === product.code?.trim().toLowerCase() && item.id !== product.id)) errors.code = 'Ya existe un producto con ese código.';
  return errors;
}

export function formatPrice(value) {
  return Number(value) === 0 ? 'FREE' : new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export function validateDelivery(form) {
  const errors = {};
  if (!['RETIRO', 'DOMICILIO'].includes(form.deliveryMethod)) errors.deliveryMethod = 'Selecciona una forma de entrega.';
  if (!form.recipient?.trim() || form.recipient.length > 150) errors.recipient = 'Ingresa el nombre de quien recibe (máximo 150 caracteres).';
  if (form.deliveryMethod === 'DOMICILIO') {
    if (!regions[normalizeRegion(form.region)]) errors.region = 'Selecciona una región.';
    if (!regions[normalizeRegion(form.region)]?.includes(form.commune)) errors.commune = 'Selecciona una comuna de esa región.';
    if (!form.address?.trim() || form.address.length > 300) errors.address = 'Ingresa una dirección de hasta 300 caracteres.';
  }
  return errors;
}

