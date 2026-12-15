package com.anaverse.healthcare.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Lets you configure the database with ONE value, DATABASE_URL, exactly as Render or Supabase show it:
 *   postgresql://user:password@host:5432/dbname
 * It is turned into spring.datasource.url/username/password. Tables go into the schema named by
 * DB_SCHEMA (default "anaverse"), so the database can safely be shared with another app.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication app) {
        String raw = env.getProperty("DATABASE_URL");
        if (raw == null || raw.isBlank()) return;
        String url = raw.trim();
        if (url.startsWith("jdbc:")) url = url.substring(5);
        if (!url.startsWith("postgres://") && !url.startsWith("postgresql://")) return;

        URI uri = URI.create(url.replaceFirst("^postgres(ql)?://", "http://"));
        String schema = env.getProperty("DB_SCHEMA", "anaverse");
        String db = uri.getPath() == null ? "" : uri.getPath().replaceFirst("^/", "");
        int port = uri.getPort() > 0 ? uri.getPort() : 5432;

        Map<String, Object> props = new HashMap<>();
        props.put("spring.datasource.url", "jdbc:postgresql://" + uri.getHost() + ":" + port + "/" + db
                + "?currentSchema=" + schema + "&sslmode=prefer");
        String userInfo = uri.getRawUserInfo();
        if (userInfo != null) {
            int i = userInfo.indexOf(':');
            String user = i >= 0 ? userInfo.substring(0, i) : userInfo;
            props.put("spring.datasource.username", URLDecoder.decode(user, StandardCharsets.UTF_8));
            if (i >= 0) {
                props.put("spring.datasource.password",
                        URLDecoder.decode(userInfo.substring(i + 1), StandardCharsets.UTF_8));
            }
        }
        props.put("spring.flyway.schemas", schema);
        props.put("spring.flyway.default-schema", schema);
        props.put("spring.jpa.properties.hibernate.default_schema", schema);
        env.getPropertySources().addFirst(new MapPropertySource("databaseUrl", props));
    }
}
