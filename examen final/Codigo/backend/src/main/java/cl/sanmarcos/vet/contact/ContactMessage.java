package cl.sanmarcos.vet.contact;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="contact_messages")
public class ContactMessage {
    @Id public String id=UUID.randomUUID().toString();
    @Column(nullable=false,length=100) public String name;
    @Column(nullable=false,length=100) public String email;
    @Column(nullable=false,length=500) public String comment;
    @Column(nullable=false) public Instant createdAt=Instant.now();
}
