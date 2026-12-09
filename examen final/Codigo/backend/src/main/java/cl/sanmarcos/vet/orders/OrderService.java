package cl.sanmarcos.vet.orders;
import cl.sanmarcos.vet.auth.UserRepository;
import cl.sanmarcos.vet.model.Product;
import cl.sanmarcos.vet.repository.ProductRepository;
import cl.sanmarcos.vet.exception.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
// INTEGRACIÓN: la compra y el stock se actualizan dentro de una transacción.
// Si ocurre una excepción no controlada, se revierten los cambios de esa operación.
@Service @Transactional
public class OrderService {
    public record ItemInput(@NotBlank String id,@Min(1) @Max(1000) int quantity) {}
    public record Delivery(@NotBlank @Pattern(regexp="RETIRO|DOMICILIO") String deliveryMethod,
        @NotBlank @Size(max=150) String recipient, @Size(max=100) String region,
        @Size(max=100) String commune, @Size(max=300) String address) {}
    public record Create(@NotBlank @Pattern(regexp="[a-fA-F0-9-]{36}") String requestId,
        @NotEmpty @Size(max=100) List<@NotNull @Valid ItemInput> items, @NotNull @Valid Delivery delivery) {}
    public record ItemView(String id,String name,int quantity,BigDecimal price) {}
    public record View(String id,Instant createdAt,String customer,String status,BigDecimal total,List<ItemView> items, Delivery delivery) {}
    private final OrderRepository orders;
    private final ProductRepository products;
    private final UserRepository users;
    public OrderService(OrderRepository orders,ProductRepository products,UserRepository users) {
        this.orders=orders; this.products=products; this.users=users;
    }
    private View view(ShopOrder o) {
        return new View(o.id,o.createdAt,o.customer.getEmail(),o.status,o.total,
            o.items.stream().map(i -> new ItemView(i.product.getId(),i.name,i.quantity,i.price)).toList(),o.deliveryMethod==null?null:new Delivery(o.deliveryMethod,o.recipient,o.region,o.commune,o.address));
    }
    @Transactional(readOnly=true) public List<View> list(String user,boolean staff) {
        return (staff?orders.findAllByOrderByCreatedAtDesc():orders.findByCustomerIdOrderByCreatedAtDesc(user)).stream().map(this::view).toList();
    }
    @Transactional(readOnly=true) public View get(String id,String user,boolean staff) {
        var o=orders.findById(id).orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada."));
        if (!staff && !o.customer.getId().equals(user)) throw new ResourceNotFoundException("Orden no encontrada.");
        return view(o);
    }
    public View create(Create data,String userId) {
        // CONCURRENCIA: bloqueamos el usuario para procesar sus reintentos uno a la vez.
        // Más abajo bloqueamos cada producto para evitar vender el mismo stock simultáneamente.
        var user=users.lockById(userId).orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));
        Delivery d=data.delivery();
        if (d.deliveryMethod().equals("DOMICILIO")) {
            cl.sanmarcos.vet.validation.LocationRules.check(d.region(),d.commune());
            if (d.address()==null || d.address().isBlank()) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST,"Ingresa la dirección de entrega.");
        }
        String region=d.deliveryMethod().equals("DOMICILIO")?cl.sanmarcos.vet.validation.LocationRules.normalize(d.region()):"";
        String commune=d.deliveryMethod().equals("DOMICILIO")?d.commune():"";
        String address=d.deliveryMethod().equals("DOMICILIO")?d.address().trim():"";
        TreeMap<String,Integer> quantities=new TreeMap<>();
        for (var item : data.items()) {
            if (quantities.putIfAbsent(item.id(),item.quantity())!=null) throw new ConflictException("No repitas productos en la solicitud.");
        }
        // HUELLA: incluye productos, cantidades y entrega para detectar cambios en el intento.
        String fingerprint;
        try { fingerprint=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest((quantities.toString()+List.of(d.deliveryMethod(),d.recipient().trim(),region,commune,address)).getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
        // IDEMPOTENCIA: el mismo usuario y requestId recuperan la orden existente.
        // Si se reutiliza el identificador con otros datos, rechazamos la solicitud.
        String key=userId+":"+data.requestId();
        var previous=orders.findByRequestKey(key);
        if (previous.isPresent()) {
            if (!previous.get().requestHash.equals(fingerprint)) throw new ConflictException("La solicitud ya fue utilizada con otro carrito.");
            return view(previous.get());
        }
        ShopOrder order=new ShopOrder(); order.customer=user; order.requestKey=key; order.requestHash=fingerprint;
        // ENTREGA: copiamos los datos al pedido; cambios posteriores del perfil no los alteran.
        order.deliveryMethod=d.deliveryMethod(); order.recipient=d.recipient().trim(); order.region=region; order.commune=commune; order.address=address;
        for (var entry : quantities.entrySet()) {
            // STOCK: consultamos y bloqueamos el producto; precio y existencias vienen del servidor.
            Product p=products.lockById(entry.getKey()).orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado."));
            if (p.getStock()<entry.getValue()) throw new ConflictException("Stock insuficiente para "+p.getName()+".");
            p.setStock(p.getStock()-entry.getValue());
            OrderItem item=new OrderItem(); item.order=order; item.product=p; item.name=p.getName(); item.price=p.getPrice(); item.quantity=entry.getValue();
            order.items.add(item); order.total=order.total.add(item.price.multiply(BigDecimal.valueOf(item.quantity)));
        }
        return view(orders.saveAndFlush(order));
    }
    public View status(String id,String status) {
        ShopOrder o=orders.lockById(id).orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada."));
        if (o.status.equals(status)) return view(o);
        if (!o.status.equals("CONFIRMADA") || !Set.of("CANCELADA","ENTREGADA").contains(status))
            throw new ConflictException("Solo una orden confirmada puede cancelarse o entregarse.");
        // CANCELACIÓN: devolvemos las unidades al stock una sola vez, al cambiar el estado.
        if (status.equals("CANCELADA")) {
            for (var i : o.items.stream().sorted(Comparator.comparing(i -> i.product.getId())).toList()) {
                var p=products.lockById(i.product.getId()).orElseThrow();
                try { p.setStock(Math.addExact(p.getStock(),i.quantity)); }
                catch (ArithmeticException e) { throw new ConflictException("El stock excede el límite permitido."); }
            }
        }
        o.status=status; return view(o);
    }
    public void delete(String id) {
        var o=orders.lockById(id).orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada."));
        if (!o.status.equals("CANCELADA")) throw new ConflictException("Solo se pueden eliminar órdenes canceladas.");
        orders.delete(o);
    }
}
