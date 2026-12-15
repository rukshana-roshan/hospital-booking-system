package com.anaverse.healthcare.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

/** Expected values computed independently from PayHere's documented formulas. */
class PayHereSignerTest {

    @Test
    void formatsAmountWithTwoDecimalsAndNoGrouping() {
        assertEquals("6500.00", PayHereSigner.formatAmount(new BigDecimal("6500")));
        assertEquals("1234567.50", PayHereSigner.formatAmount(new BigDecimal("1234567.5")));
    }

    @Test
    void checkoutHashMatchesDocumentedFormula() {
        assertEquals("FC79D83A59ACCDC62C8DFB0734D812E7",
                PayHereSigner.checkoutHash("1211149", "AV-ABC234", "6500.00", "LKR", "MySecret123"));
    }

    @Test
    void notifySignatureMatchesDocumentedFormula() {
        String sig = PayHereSigner.notifySignature("1211149", "AV-ABC234", "6500.00", "LKR", "2", "MySecret123");
        assertEquals("659B3B78AE8B1A649F441B25A27714E6", sig);
        assertTrue(PayHereSigner.safeEquals(sig, "659B3B78AE8B1A649F441B25A27714E6"));
        assertFalse(PayHereSigner.safeEquals(sig, sig.toLowerCase()));
        assertFalse(PayHereSigner.safeEquals(sig, null));
    }
}
