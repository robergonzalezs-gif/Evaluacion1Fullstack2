package cl.sanmarcos.vet.contact;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.*;
import io.swagger.v3.oas.annotations.tags.Tag;
@RestController @RequestMapping("/api/v1/contact")
@Tag(name="Contacto",description="Consultas de la tienda; lectura exclusiva para administradores")
public class ContactController {
    private final ContactRepository repository;
    public ContactController(ContactRepository repository) { this.repository=repository; }
    public record Input(@NotBlank @Size(max=100) String name,
        @NotBlank @Email @Size(max=100) @Pattern(regexp="(?i)[^@]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)") String email,
        @NotBlank @Size(max=500) String comment) {}
    // CONTACTO: @Valid revisa los datos recibidos antes de persistirlos con JPA.
    // Respondemos 201 con el identificador; este flujo no envía correos electrónicos.
    @PostMapping public ResponseEntity<?> create(@Valid @RequestBody Input input) {
        var m=new ContactMessage(); m.name=input.name().trim(); m.email=input.email().trim().toLowerCase(Locale.ROOT); m.comment=input.comment().trim();
        repository.saveAndFlush(m); return ResponseEntity.status(201).body(Map.of("id",m.id));
    }
    // BANDEJA: devuelve consultas recientes; SecurityConfig restringe la lectura al administrador.
    @GetMapping public List<ContactMessage> list() { return repository.findAllByOrderByCreatedAtDesc(); }
}
