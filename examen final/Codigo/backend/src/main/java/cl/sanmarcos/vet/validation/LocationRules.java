package cl.sanmarcos.vet.validation;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
public final class LocationRules {
 private static final Map<String,List<String>> REGIONS=Map.ofEntries(Map.entry("Región Metropolitana de Santiago", List.of("Cerrillos","Cerro Navia","Conchalí","El Bosque","Estación Central","Huechuraba","Independencia","La Cisterna","La Florida","La Granja","La Pintana","La Reina","Las Condes","Lo Barnechea","Lo Espejo","Lo Prado","Macul","Maipú","Ñuñoa","Pedro Aguirre Cerda","Peñalolén","Providencia","Pudahuel","Quilicura","Quinta Normal","Recoleta","Renca","Santiago","San Joaquín","San Miguel","San Ramón","Vitacura","Puente Alto","Pirque","San José de Maipo","Colina","Lampa","Tiltil","San Bernardo","Buin","Calera de Tango","Paine","Melipilla","Alhué","Curacaví","María Pinto","San Pedro","Talagante","El Monte","Isla de Maipo","Padre Hurtado","Peñaflor")),
Map.entry("Tarapacá", List.of("Iquique","Alto Hospicio","Pozo Almonte","Camiña","Colchane","Huara","Pica")),
Map.entry("Antofagasta", List.of("Antofagasta","Mejillones","Sierra Gorda","Taltal","Calama","Ollagüe","San Pedro de Atacama","Tocopilla","María Elena")),
Map.entry("Atacama", List.of("Copiapó","Caldera","Tierra Amarilla","Chañaral","Diego de Almagro","Vallenar","Alto del Carmen","Freirina","Huasco")),
Map.entry("Coquimbo", List.of("La Serena","Coquimbo","Andacollo","La Higuera","Paiguano","Vicuña","Illapel","Canela","Los Vilos","Salamanca","Ovalle","Combarbalá","Monte Patria","Punitaqui","Río Hurtado")),
Map.entry("Valparaíso", List.of("Valparaíso","Casablanca","Concón","Juan Fernández","Puchuncaví","Quintero","Viña del Mar","Isla de Pascua","Los Andes","Calle Larga","Rinconada","San Esteban","La Ligua","Cabildo","Papudo","Petorca","Zapallar","Quillota","Calera","Hijuelas","La Cruz","Nogales","San Antonio","Algarrobo","Cartagena","El Quisco","El Tabo","Santo Domingo","San Felipe","Catemu","Llaillay","Panquehue","Putaendo","Santa María","Quilpué","Limache","Olmué","Villa Alemana")),
Map.entry("Región del Libertador Gral. Bernardo O’Higgins", List.of("Rancagua","Codegua","Coinco","Coltauco","Doñihue","Graneros","Las Cabras","Machalí","Malloa","San Francisco de Mostazal","Olivar","Peumo","Pichidegua","Quinta de Tilcoco","Rengo","Requínoa","San Vicente de Tagua Tagua","Pichilemu","La Estrella","Litueche","Marchihue","Navidad","Paredones","San Fernando","Chépica","Chimbarongo","Lolol","Nancagua","Palmilla","Peralillo","Placilla","Pumanque","Santa Cruz")),
Map.entry("Región del Maule", List.of("Talca","Constitución","Curepto","Empedrado","Maule","Pelarco","Pencahue","Río Claro","San Clemente","San Rafael","Cauquenes","Chanco","Pelluhue","Curicó","Hualañé","Licantén","Molina","Rauco","Romeral","Sagrada Familia","Teno","Vichuquén","Linares","Colbún","Longaví","Parral","Retiro","San Javier de Loncomilla","Villa Alegre","Yerbas Buenas")),
Map.entry("Región del Biobío", List.of("Concepción","Coronel","Chiguayante","Florida","Hualqui","Lota","Penco","San Pedro de la Paz","Santa Juana","Talcahuano","Tomé","Hualpén","Lebu","Arauco","Cañete","Contulmo","Curanilahue","Los Álamos","Tirúa","Los Ángeles","Antuco","Cabrero","Laja","Mulchén","Nacimiento","Negrete","Quilaco","Quilleco","San Rosendo","Santa Bárbara","Tucapel","Yumbel","Alto Biobío")),
Map.entry("Región de la Araucanía", List.of("Temuco","Carahue","Cunco","Curarrehue","Freire","Galvarino","Gorbea","Lautaro","Loncoche","Melipeuco","Nueva Imperial","Padre las Casas","Perquenco","Pitrufquén","Pucón","Saavedra","Teodoro Schmidt","Toltén","Vilcún","Villarrica","Cholchol","Angol","Collipulli","Curacautín","Ercilla","Lonquimay","Los Sauces","Lumaco","Purén","Renaico","Traiguén","Victoria")),
Map.entry("Región de Los Ríos", List.of("Valdivia","Corral","Lanco","Los Lagos","Máfil","Mariquina","Paillaco","Panguipulli","La Unión","Futrono","Lago Ranco","Río Bueno")),
Map.entry("Región de Los Lagos", List.of("Puerto Montt","Calbuco","Cochamó","Fresia","Frutillar","Los Muermos","Llanquihue","Maullín","Puerto Varas","Castro","Ancud","Chonchi","Curaco de Vélez","Dalcahue","Puqueldón","Queilén","Quellón","Quemchi","Quinchao","Osorno","Puerto Octay","Purranque","Puyehue","Río Negro","San Juan de la Costa","San Pablo","Chaitén","Futaleufú","Hualaihué","Palena")),
Map.entry("Región Aisén del Gral. Carlos Ibáñez del Campo", List.of("Coihaique","Lago Verde","Aisén","Cisnes","Guaitecas","Cochrane","O’Higgins","Tortel","Chile Chico","Río Ibáñez")),
Map.entry("Región de Magallanes y de la Antártica Chilena", List.of("Punta Arenas","Laguna Blanca","Río Verde","San Gregorio","Cabo de Hornos (Ex Navarino)","Antártica","Porvenir","Primavera","Timaukel","Natales","Torres del Paine")),
Map.entry("Arica y Parinacota", List.of("Arica","Camarones","Putre","General Lagos")),
Map.entry("Región de Ñuble", List.of("Cobquecura","Coelemu","Ninhue","Portezuelo","Quirihue","Ránquil","Treguaco","Bulnes","Chillán Viejo","Chillán","El Carmen","Pemuco","Pinto","Quillón","San Ignacio","Yungay","Coihueco","Ñiquén","San Carlos","San Fabián","San Nicolás")));
 public static String normalize(String region) {
  if (region==null) return "";
  return switch(region) {case "O’Higgins" -> "Región del Libertador Gral. Bernardo O’Higgins"; case "Región Metropolitana" -> "Región Metropolitana de Santiago"; case "Biobío" -> "Región del Biobío"; default -> region;};
 }
 public static void check(String region,String commune) {
  if (!REGIONS.getOrDefault(normalize(region),List.of()).contains(commune)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Selecciona una comuna de la región indicada.");
 }
 public static void birthDate(String value) {
  if (value==null || value.isBlank()) return;
  try { if (java.time.LocalDate.parse(value).isAfter(java.time.LocalDate.now())) throw new IllegalArgumentException(); }
  catch (Exception e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Fecha de nacimiento inválida."); }
 }
}
