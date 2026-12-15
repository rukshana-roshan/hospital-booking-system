# One container = website + API (used by Render). Build: docker build -t anaverse .
# ---------- 1. React website ----------
FROM node:20-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- 2. Spring Boot API ----------
FROM maven:3.9-eclipse-temurin-17 AS api
WORKDIR /api
COPY backend/pom.xml ./
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
RUN mvn -q -B -DskipTests package

# ---------- 3. Runtime ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --uid 10001 anaverse
COPY --from=api /api/target/anaverse-api.jar /app/anaverse-api.jar
COPY --from=web /web/dist /app/static
USER anaverse
ENV SPRING_PROFILES_ACTIVE=render \
    FRONTEND_DIR=/app/static \
    TZ=Asia/Colombo \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k -Duser.timezone=Asia/Colombo"
EXPOSE 10000
CMD ["java", "-jar", "/app/anaverse-api.jar"]
