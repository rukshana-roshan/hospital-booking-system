package com.anaverse.healthcare.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/** Hash rules from PayHere's Checkout API documentation. Pure functions, unit-testable. */
public final class PayHereSigner {
    private PayHereSigner() {}

    /** Amount exactly as PayHere expects it: two decimals, dot separator, no grouping. */
    public static String formatAmount(BigDecimal amount) {
        return amount.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }

    /** hash = UPPER(MD5(merchant_id + order_id + amount + currency + UPPER(MD5(merchant_secret)))) */
    public static String checkoutHash(String merchantId, String orderId, String amount, String currency, String secret) {
        return md5Upper(merchantId + orderId + amount + currency + md5Upper(secret));
    }

    /** md5sig = UPPER(MD5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + UPPER(MD5(secret)))) */
    public static String notifySignature(String merchantId, String orderId, String amount, String currency,
                                         String statusCode, String secret) {
        return md5Upper(merchantId + orderId + amount + currency + statusCode + md5Upper(secret));
    }

    static String md5Upper(String s) {
        try {
            byte[] d = MessageDigest.getInstance("MD5").digest(s.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().withUpperCase().formatHex(d);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Constant-time comparison so the signature cannot be guessed byte by byte. */
    public static boolean safeEquals(String a, String b) {
        if (a == null || b == null) return false;
        return MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}
