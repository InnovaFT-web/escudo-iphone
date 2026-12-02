# 🛡️ Escudo iPhone — Suite Familiar de Ciberseguridad iOS

Aplicación Web Progresiva (PWA) offline-first y generador de perfiles oficiales de configuración de Apple (`.mobileconfig`) para proteger dispositivos iPhone contra malware, spyware, enlaces de phishing bancario, suplantación de identidad y robo físico.

🌐 **Acceso directo (Safari en iOS):** [https://innovaft-web.github.io/escudo-iphone/](https://innovaft-web.github.io/escudo-iphone/)

## Capacidades Principales

1. **Escudo DNS Cifrado 24/7 (`.mobileconfig` — `com.apple.dnsSettings.managed`)**
   - Instala protección nativa de nivel sistema en Wi‑Fi y Datos Móviles usando **Quad9 (`9.9.9.9`)**, **Cloudflare Security (`1.1.1.2`)** o **Cloudflare Familiar (`1.1.1.3`)** mediante DNS-over-HTTPS (RFC 8484).
   - Código XML 100% auditable antes de instalar y desinstalable libremente en cualquier momento.

2. **6 Escudos Permanentes de Endurecimiento iOS**
   - Configuración única contra robo físico (`Protección en caso de robo del dispositivo`), bloqueo de Centro de Control y USB con pantalla bloqueada, PIN de SIM / eSIM anti-SIM-Swapping y blindaje 2FA de WhatsApp/Apple Account.

3. **Auditoría Forense Semanal de 12 Puntos (Modo Lista y Modo Guiado 1 a 1)**
   - Revisión estructurada de Perfiles MDM, Certificados Raíz de confianza, *Safety Check* de Apple, dispositivos conectados en iCloud, sesiones vinculadas en WhatsApp/Telegram, contraseñas filtradas, reglas ocultas de reenvío en correo electrónico, parches de iOS, purga semanal de memoria RAM (reinicio completo), apps de acceso remoto (`AnyDesk`/`TeamViewer`), extensiones de Safari e Informe de Privacidad de Apps.

4. **Laboratorio Activo Anti-Hackers (100% Local en tu iPhone)**
   - **Analizador Forense de Enlaces y SMS:** Extrae URLs de mensajes sospechosos de WhatsApp/SMS, detecta ataques homográficos/Punycode, suplantación de marcas/bancos y consulta en vivo la lista negra DNS `1.1.1.2`.
   - **Auditor Anónimo de Contraseñas Filtradas (k-Anonymity SHA-1):** Verifica exposición en brechas reales enviando únicamente los primeros 5 caracteres del hash SHA-1 (la contraseña jamás sale del teléfono) + generador criptográfico WebCrypto (`crypto.getRandomValues`).
   - **Diagnóstico de Red, TLS/ECH y Fugas WebRTC.**

5. **Protocolos SOS de Contención de Incidentes Offline**
   - Gracias al Service Worker (`sw.js`), toda la aplicación funciona incluso con el iPhone en **Modo Avión**.

## Privacidad y Arquitectura Cero-Conocimiento
- **0 servidores propios, 0 analíticas, 0 rastreadores.**
- Todo el progreso semanal e historial se guarda exclusivamente en el `localStorage` local de cada iPhone.
