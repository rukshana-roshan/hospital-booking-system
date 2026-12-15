package com.anaverse.healthcare.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, Cookie cookie, Cors cors, Seed seed, Payment payment) {
    public record Jwt(String secret, int expiryHours) {}
    public record Cookie(String name, boolean secure) {}
    public record Cors(String allowedOrigins) {}
    public record Seed(boolean demoData, String adminEmail, String adminPassword) {}
    /**
     * @param provider      "payhere" for real card payments, "test" for the labelled development mode
     * @param publicUrl     the site's public address, e.g. https://anaverse.lk (used for return / notify URLs)
     * @param holdMinutes   how long a slot is held while the patient pays
     */
    public record Payment(String provider, String merchantId, String merchantSecret, boolean sandbox,
                          String publicUrl, int holdMinutes, String currency) {
        public boolean isTestMode() { return !"payhere".equalsIgnoreCase(provider); }
        public String checkoutUrl() {
            return sandbox ? "https://sandbox.payhere.lk/pay/checkout" : "https://www.payhere.lk/pay/checkout";
        }
    }
}
