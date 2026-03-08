/**
 * SSL Certificate Pinning Configuration (SEC-P2-01)
 *
 * This module defines the certificate pins for the API server.
 * Pinning prevents MITM attacks even when a malicious CA is trusted
 * by the device.
 *
 * ## How to obtain pin hashes
 *
 * Run this against your production API domain:
 * ```bash
 * openssl s_client -connect api.microcollab.com:443 -servername api.microcollab.com \
 *   < /dev/null 2>/dev/null | \
 *   openssl x509 -pubkey -noout | \
 *   openssl pkey -pubin -outform der | \
 *   openssl dgst -sha256 -binary | \
 *   openssl enc -base64
 * ```
 *
 * ## Rotation strategy
 *
 * Always pin at least 2 certificates (current + backup) so the app
 * doesn't brick when certs are rotated. Update the backup pin BEFORE
 * the current cert expires, and ship an app update.
 *
 * ## Setup (Expo with custom native code)
 *
 * ### iOS (via Info.plist or TrustKit)
 * Add to `ios/MicroCollab/Info.plist`:
 * ```xml
 * <key>TSKConfiguration</key>
 * <dict>
 *   <key>TSKPinnedDomains</key>
 *   <dict>
 *     <key>api.microcollab.com</key>
 *     <dict>
 *       <key>TSKPublicKeyHashes</key>
 *       <array>
 *         <string>CURRENT_PIN_BASE64_HERE</string>
 *         <string>BACKUP_PIN_BASE64_HERE</string>
 *       </array>
 *       <key>TSKEnforcePinning</key>
 *       <true/>
 *       <key>TSKIncludeSubdomains</key>
 *       <true/>
 *     </dict>
 *   </dict>
 * </dict>
 * ```
 *
 * ### Android (via network_security_config.xml)
 * Create `android/app/src/main/res/xml/network_security_config.xml`:
 * ```xml
 * <?xml version="1.0" encoding="utf-8"?>
 * <network-security-config>
 *   <domain-config>
 *     <domain includeSubdomains="true">api.microcollab.com</domain>
 *     <pin-set expiration="2027-01-01">
 *       <pin digest="SHA-256">CURRENT_PIN_BASE64_HERE</pin>
 *       <pin digest="SHA-256">BACKUP_PIN_BASE64_HERE</pin>
 *     </pin-set>
 *   </domain-config>
 * </network-security-config>
 * ```
 *
 * Then reference it in `AndroidManifest.xml`:
 * ```xml
 * <application android:networkSecurityConfig="@xml/network_security_config" ...>
 * ```
 */

export interface CertificatePin {
  /** SHA-256 hash of the certificate's Subject Public Key Info (SPKI), base64-encoded. */
  sha256: string;
  /** Human-readable label for this pin (e.g. "primary-2026", "backup-2027"). */
  label: string;
}

export interface PinningConfig {
  /** Domain to pin (without protocol). */
  domain: string;
  /** Include subdomains in the pinning rule. */
  includeSubdomains: boolean;
  /** At least 2 pins: current certificate + backup. */
  pins: CertificatePin[];
  /** Whether to enforce pinning (set to false for initial rollout/testing). */
  enforced: boolean;
}

/**
 * Certificate pinning configuration for the MicroCollab API.
 *
 * TODO: Replace placeholder pins with actual certificate SPKI hashes
 * from your production API server before enabling enforcement.
 */
export const SSL_PINNING_CONFIG: PinningConfig = {
  domain: 'api.microcollab.com',
  includeSubdomains: true,
  enforced: !__DEV__, // Only enforce in production builds
  pins: [
    {
      sha256: 'REPLACE_WITH_CURRENT_CERT_PIN_BASE64',
      label: 'primary-2026',
    },
    {
      sha256: 'REPLACE_WITH_BACKUP_CERT_PIN_BASE64',
      label: 'backup-2027',
    },
  ],
};

/**
 * Validate that pinning is properly configured before use.
 * Call this at app startup in production.
 */
export function validatePinningConfig(config: PinningConfig): void {
  if (!config.enforced) return;

  if (config.pins.length < 2) {
    throw new Error(
      '[SSL_PINNING] At least 2 pins required (current + backup) to prevent app lockout on cert rotation',
    );
  }

  for (const pin of config.pins) {
    if (pin.sha256.startsWith('REPLACE_WITH_')) {
      throw new Error(
        `[SSL_PINNING] Pin "${pin.label}" has a placeholder value. Generate real SPKI hashes before production.`,
      );
    }
  }
}
