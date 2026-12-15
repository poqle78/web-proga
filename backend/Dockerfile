FROM maven:3.9-ibm-semeru-21-jammy AS builder

WORKDIR /build

COPY pom.xml .
RUN mvn dependency:go-offline

COPY src ./src

RUN mvn clean package liberty:package -DskipTests


FROM icr.io/appcafe/open-liberty:full-java21-openj9-ubi-minimal


COPY --from=builder /build/src/main/liberty/config/server.xml /config/server.xml
COPY --from=builder /build/target/student-service.war /config/apps/
COPY --from=builder /build/target/liberty/wlp/usr/shared/resources /opt/ol/wlp/usr/shared/resources/
