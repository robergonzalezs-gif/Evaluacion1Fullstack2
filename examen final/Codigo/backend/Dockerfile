FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml ./
COPY src ./src
RUN mvn -B package -DskipTests
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN groupadd --system vet && useradd --system --gid vet vet
COPY --from=build --chown=vet:vet /build/target/vet-api-3.0.0.jar app.jar
USER vet
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60.0", "-jar", "/app/app.jar"]
