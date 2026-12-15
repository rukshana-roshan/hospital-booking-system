package com.anaverse.healthcare.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * When app.frontend-dir is set (Render), serves the built React site from that folder.
 * Unknown non-API paths return index.html so React Router can handle them.
 * On the Hostinger VPS this is not set: Nginx serves the site instead.
 */
@Configuration
public class FrontendConfig implements WebMvcConfigurer {
    private final String dir;

    public FrontendConfig(@Value("${app.frontend-dir:}") String dir) { this.dir = dir; }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        if (dir == null || dir.isBlank()) return;
        String location = "file:" + (dir.endsWith("/") ? dir : dir + "/");
        registry.addResourceHandler("/assets/**")
                .addResourceLocations(location + "assets/")
                .setCacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable());
        registry.addResourceHandler("/**")
                .addResourceLocations(location)
                .setCacheControl(CacheControl.noCache())
                .resourceChain(false)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String path, Resource base) throws IOException {
                        Resource found = base.createRelative(path);
                        if (found.exists() && found.isReadable()) return found;
                        if (path.startsWith("api/") || path.startsWith("actuator/")) return null;
                        // Missing files with an extension (e.g. an old image) stay 404; routes get the app.
                        if (path.substring(path.lastIndexOf('/') + 1).contains(".")) return null;
                        return base.createRelative("index.html");
                    }
                });
    }
}
