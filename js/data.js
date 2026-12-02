/* ==========================================================================
   Escudo iPhone — Structured Security Baseline, 12 Weekly Controls & Playbooks
   ========================================================================== */

window.ESCUDO_DATA = {
  hardeningShields: [
    {
      id: 'h_dns',
      title: 'Escudo DNS Cifrado Anti-Malware 24/7 activo',
      route: 'Ajustes > General > Gestión de dispositivos y VPN > DNS',
      desc: 'Perfil DNS-over-HTTPS (Quad9 9.9.9.9 o Cloudflare 1.1.1.2) instalado para bloquear dominios de malware, spyware y phishing bancario en Wi-Fi y datos móviles.'
    },
    {
      id: 'h_stolen',
      title: 'Protección en caso de robo del dispositivo ("Siempre")',
      route: 'Ajustes > Privacidad y seguridad > Protección en caso de robo del dispositivo',
      desc: 'Exige Face ID / Touch ID (sin permitir código numérico de respaldo) para acceder a contraseñas o cambiar Apple ID, y aplica espera de seguridad de 1 hora.'
    },
    {
      id: 'h_lockscreen',
      title: 'Centro de Control y USB bloqueados con pantalla bloqueada',
      route: 'Ajustes > Face ID y código > Permitir acceso al estar bloqueado',
      desc: 'Desactiva "Centro de control" y "Accesorios" cuando el iPhone está bloqueado. Así un ladrón no puede activar Modo Avión para apagar Encontrar ni conectar herramientas USB.'
    },
    {
      id: 'h_sim',
      title: 'PIN de tarjeta SIM activo o línea migrada a eSIM',
      route: 'Ajustes > Datos móviles > PIN de la SIM',
      desc: 'Impide que extraigan tu chip físico y lo inserten en otro teléfono para interceptar códigos SMS de recuperación bancaria o WhatsApp.'
    },
    {
      id: 'h_wa2fa',
      title: 'Verificación en dos pasos + Correo en WhatsApp',
      route: 'WhatsApp > Ajustes > Cuenta > Verificación en dos pasos',
      desc: 'Protege tu número con un PIN de 6 dígitos y correo de respaldo para impedir el robo o registro fraudulento de tu cuenta de WhatsApp.'
    },
    {
      id: 'h_pwa',
      title: 'Escudo iPhone fijado en Pantalla de Inicio + Alarma semanal',
      route: 'Safari > Compartir (↑) > Añadir a pantalla de inicio',
      desc: 'Deja esta suite instalada como aplicación nativa offline en ambos iPhones junto con el recordatorio semanal en Calendario.'
    }
  ],

  weeklyChecks: [
    {
      id: 'w01_profiles',
      category: 'sistema',
      catLabel: 'Integridad del Sistema',
      severity: 'crit',
      sevLabel: 'Crítico · Malware / MDM',
      title: '1. Perfiles de Configuración, MDM y VPNs Ocultas',
      route: 'Ajustes > General > Gestión de dispositivos y VPN',
      why: 'Es la vía #1 usada por spyware comercial y atacantes para redirigir tu tráfico, espiar navegación o controlar políticas del iPhone.',
      redFlag: 'Existe algún perfil de configuración o "Administración remota (MDM)" que tú no instalaste (distinto a nuestro Escudo DNS Quad9/Cloudflare), o alguna app de VPN gratuita sospechosa.',
      remediation: 'Toca el perfil desconocido, pulsa "Eliminar perfil" con tu código y desinstala cualquier app VPN que no sea de confianza.'
    },
    {
      id: 'w02_certs',
      category: 'sistema',
      catLabel: 'Integridad del Sistema',
      severity: 'crit',
      sevLabel: 'Crítico · Intercepción HTTPS',
      title: '2. Certificados Raíz de Confianza (Anti-Espionaje de Red)',
      route: 'Ajustes > General > Información > Ajustes de confianza de certificados',
      why: 'Un certificado raíz malicioso permite a un hacker descifrar tus conexiones bancarias y contraseñas HTTPS sin que Safari muestre error.',
      redFlag: 'Debajo de "Activar confianza total en certificados raíz" aparece algún certificado con el interruptor encendido.',
      remediation: 'Apaga de inmediato el interruptor de cualquier certificado raíz desconocido y elimina el perfil asociado.'
    },
    {
      id: 'w03_safety_check',
      category: 'identidad',
      catLabel: 'Cuentas e Identidad',
      severity: 'crit',
      sevLabel: 'Crítico · Anti-Acoso y Sensores',
      title: '3. Comprobación de Seguridad de Apple (Safety Check)',
      route: 'Ajustes > Privacidad y seguridad > Comprobación de seguridad',
      why: 'Auditor oficial de Apple que revela de un vistazo quién recibe tu ubicación, álbumes o notas, y qué apps acceden a micrófono, cámara o ubicación.',
      redFlag: 'Una persona desconocida ve tu ubicación en Encontrar, o una app innecesaria mantiene permiso permanente de micrófono, cámara, fotos o Bluetooth.',
      remediation: 'Usa "Gestionar acceso y contenido compartido" para revocar permisos uno a uno, o "Restablecimiento de emergencia" si sospechas intrusión activa.'
    },
    {
      id: 'w04_apple_id',
      category: 'identidad',
      catLabel: 'Cuentas e Identidad',
      severity: 'crit',
      sevLabel: 'Crítico · Robo de iCloud',
      title: '4. Dispositivos en tu Cuenta de Apple y Teléfonos 2FA',
      route: 'Ajustes > [Tu Nombre arriba] + Inicio de sesión y seguridad',
      why: 'Si alguien robó tu sesión de iCloud o clonó credenciales, su dispositivo aparecerá aquí con acceso a tus copias de seguridad, fotos y llavero.',
      redFlag: 'Aparece un iPhone, iPad, Mac o PC Windows que no reconoces, o un número telefónico ajeno dentro de "Autenticación de dos factores".',
      remediation: 'Toca el dispositivo intruso > "Eliminar de la cuenta", borra números 2FA desconocidos y cambia al instante la contraseña de tu Cuenta de Apple.'
    },
    {
      id: 'w05_whatsapp',
      category: 'identidad',
      catLabel: 'Cuentas e Identidad',
      severity: 'crit',
      sevLabel: 'Crítico · Secuestro de Mensajería',
      title: '5. Dispositivos Vinculados en WhatsApp y Telegram',
      route: 'WhatsApp > Ajustes > Dispositivos vinculados (+ Telegram > Dispositivos)',
      why: 'Los atacantes enlazan navegadores ocultos mediante códigos QR falsos para leer tus chats en tiempo real y pedir dinero a tus contactos suplantándote.',
      redFlag: 'Ves sesiones activas en Google Chrome, Windows, Linux, Mac o navegadores con horarios que no coinciden con tu uso.',
      remediation: 'Toca cada sesión desconocida > "Cerrar sesión" y verifica que tu PIN de Verificación en dos pasos siga activo.'
    },
    {
      id: 'w06_passwords',
      category: 'identidad',
      catLabel: 'Cuentas e Identidad',
      severity: 'high',
      sevLabel: 'Alto · Credenciales Filtradas',
      title: '6. Contraseñas Expuestas en Brechas de Datos (Dark Web)',
      route: 'App Contraseñas (Apple) > Seguridad',
      why: 'Los hackers compran bases de datos filtradas y prueban automáticamente tu mismo correo y clave en bancos, tiendas y redes sociales (Credential Stuffing).',
      redFlag: 'Cuentas importantes (correo principal, bancos, Apple, Amazon, redes) aparecen con aviso de "Apareció en una filtración de datos" o clave reutilizada.',
      remediation: 'Cambia primero las filtradas usando claves únicas generadas o Llaves de acceso (Passkeys), empezando siempre por tu correo principal.'
    },
    {
      id: 'w07_email_rules',
      category: 'identidad',
      catLabel: 'Cuentas e Identidad',
      severity: 'high',
      sevLabel: 'Alto · Fraude Bancario Silencioso',
      title: '7. Reglas de Reenvío y Sesiones en tu Correo Principal',
      route: 'Gmail / Outlook / iCloud Web > Configuración > Reenvío y Filtros',
      why: 'Cuando un hacker entra a tu correo, crea un filtro silencioso que envía a la Papelera o reenvía los avisos de tu banco para vaciar cuentas sin que veas alertas.',
      redFlag: 'Existen direcciones de reenvío automático o filtros que archivan/eliminan correos con palabras como "Banco", "Transferencia", "Código" o "Apple".',
      remediation: 'Elimina cualquier filtro o reenvío no autorizado, cierra todas las sesiones abiertas del correo y cambia contraseña + 2FA.'
    },
    {
      id: 'w08_updates',
      category: 'sistema',
      catLabel: 'Integridad del Sistema',
      severity: 'high',
      sevLabel: 'Alto · Parches Zero-Day',
      title: '8. Actualizaciones de iOS y Respuestas de Seguridad',
      route: 'Ajustes > General > Actualización de software',
      why: 'El malware real para iPhone explota fallos recién descubiertos en Safari/WebKit e iMessage que Apple corrige mediante actualizaciones rápidas.',
      redFlag: 'Tu iPhone tiene una actualización de iOS pendiente o tiene desactivadas las "Respuestas de seguridad y archivos del sistema".',
      remediation: 'Instala la última versión de iOS disponible hoy mismo y deja activas las actualizaciones de seguridad automáticas.'
    },
    {
      id: 'w09_reboot',
      category: 'sistema',
      catLabel: 'Integridad del Sistema',
      severity: 'high',
      sevLabel: 'Alto · Purga de Spyware en RAM',
      title: '9. Reinicio Completo Semanal (Apagar y Encender)',
      route: 'Mantén pulsado Subir Volumen + Botón Lateral > Deslizar para apagar (espera 60s)',
      why: 'En iOS moderno la partición del sistema es de solo lectura; por eso el spyware avanzado suele residir solo en memoria RAM y se destruye al apagar el iPhone.',
      redFlag: 'El iPhone lleva más de 7 días encendido de forma continua sin haberse apagado por completo.',
      remediation: 'Apaga el iPhone completamente, espera 1 minuto y vuelve a encenderlo al finalizar esta revisión semanal.'
    },
    {
      id: 'w10_apps_remote',
      category: 'red_apps',
      catLabel: 'Red, Apps y Bancos',
      severity: 'med',
      sevLabel: 'Preventivo · Troyanos / Estafas',
      title: '10. Biblioteca de Apps y Herramientas de Control Remoto',
      route: 'Desliza hasta la última pantalla derecha (Biblioteca de apps)',
      why: 'Estafadores telefónicos convencen a las víctimas de instalar apps legítimas de soporte remoto para ver su pantalla mientras abren la app del banco.',
      redFlag: 'Encuentras apps que no recuerdas instalar o apps de control remoto como AnyDesk, TeamViewer, RustDesk o SupRemo.',
      remediation: 'Mantén presionada cualquier app desconocida o de acceso remoto > "Eliminar app" inmediatamente.'
    },
    {
      id: 'w11_safari_cal',
      category: 'red_apps',
      catLabel: 'Red, Apps y Bancos',
      severity: 'med',
      sevLabel: 'Preventivo · Adware y Phishing',
      title: '11. Extensiones de Safari, Calendarios Spam y Alertas Web',
      route: 'Ajustes > Apps > Safari > Extensiones + App Calendario > Calendarios',
      why: 'Muchos supuestos "virus" en iPhone son en realidad extensiones que leen páginas web o calendarios suscritos que inyectan alertas falsas con enlaces de robo.',
      redFlag: 'Extensiones de Safari que no uses, calendarios suscritos raros o permisos extraños en Ajustes > Notificaciones.',
      remediation: 'Desinstala extensiones innecesarias, borra calendarios suscritos spam y verifica que "Aviso de sitio web fraudulento" esté activo en Ajustes > Safari.'
    },
    {
      id: 'w12_privacy_report',
      category: 'red_apps',
      catLabel: 'Red, Apps y Bancos',
      severity: 'med',
      sevLabel: 'Preventivo · Telemetría Forense',
      title: '12. Batería en Madrugada e Informe de Privacidad de Apps',
      route: 'Ajustes > Privacidad y seguridad > Informe de privacidad de las apps (+ Batería)',
      why: 'Revela si alguna aplicación activó cámara, micrófono o contactos mientras dormías o si se conectó a dominios sospechosos.',
      redFlag: 'Consumo elevado "En segundo plano" entre las 02:00 y 05:00 AM por una app que no debería trabajar de noche, o accesos inexplicables al micrófono.',
      remediation: 'Quita permisos o elimina la app sospechosa en Ajustes > Privacidad y seguridad.'
    }
  ],

  dnsProfiles: {
    quad9: {
      id: 'quad9',
      name: 'Quad9 Malware Blocking (9.9.9.9)',
      badge: 'Recomendado · Fundación Suiza Sin Fines de Lucro',
      file: './profiles/Escudo-DNS-Quad9-AntiMalware.mobileconfig',
      filename: 'Escudo-DNS-Quad9-AntiMalware.mobileconfig',
      dohUrl: 'https://dns.quad9.net/dns-query',
      ips: ['9.9.9.9', '149.112.112.112', '2620:fe::fe', '2620:fe::9'],
      outerUuid: 'A4E918B2-7C3D-4F1A-9B8E-2D5C6A7F8E91',
      innerUuid: '3B8E4F12-9A6C-4D21-8E5F-7C1A2B3D4E5F',
      summary: 'Bloquea dominios de malware, spyware C2, ransomware y phishing bancario usando más de 20 fuentes globales de inteligencia de amenazas. No guarda tu dirección IP.'
    },
    cloudflare: {
      id: 'cloudflare',
      name: 'Cloudflare Security (1.1.1.2)',
      badge: 'Ultrarrápido · Anti-Malware y Phishing',
      file: './profiles/Escudo-DNS-Cloudflare-AntiMalware.mobileconfig',
      filename: 'Escudo-DNS-Cloudflare-AntiMalware.mobileconfig',
      dohUrl: 'https://security.cloudflare-dns.com/dns-query',
      ips: ['1.1.1.2', '1.0.0.2', '2606:4700:4700::1112', '2606:4700:4700::1002'],
      outerUuid: 'C7F129D4-3E6B-4A8C-B2D1-9E4F5A6B7C8D',
      innerUuid: '6D2C9E41-5F8A-4B3C-9D1E-8A7F6E5D4C3B',
      summary: 'Resolución DNS cifrada de mínima latencia operada por Cloudflare que filtra automáticamente sitios de malware y robo de identidad.'
    },
    cloudflare_family: {
      id: 'cloudflare_family',
      name: 'Cloudflare Familiar Completo (1.1.1.3)',
      badge: 'Anti-Malware + Bloqueo Contenido Adulto',
      file: './profiles/Escudo-DNS-Cloudflare-Familiar.mobileconfig',
      filename: 'Escudo-DNS-Cloudflare-Familiar.mobileconfig',
      dohUrl: 'https://family.cloudflare-dns.com/dns-query',
      ips: ['1.1.1.3', '1.0.0.3', '2606:4700:4700::1113', '2606:4700:4700::1003'],
      outerUuid: 'D9B24E61-7A3C-4F1E-8C5B-2A9D4E7F1B3C',
      innerUuid: '8F3A1D52-4E9B-4C7A-9B2D-1F6E8A3C5D7B',
      summary: 'Añade bloqueo de sitios para adultos y ventanas emergentes engañosas además del escudo completo contra malware y phishing.'
    }
  },

  emergencyPlaybooks: [
    {
      id: 'phishing_click',
      title: 'Abrí un enlace sospechoso o ingresé datos / código SMS',
      severity: 'Urgencia Inmediata',
      steps: [
        'Si escribiste datos de tarjeta o banco: entra a tu app bancaria oficial (no desde enlaces), apaga/congela tus tarjetas temporalmente y llama al número al reverso de tu plástico.',
        'Si entregaste un código de 6 dígitos: abre de inmediato WhatsApp > Ajustes > Dispositivos vinculados y cierra cualquier sesión; haz lo mismo en Ajustes > [Tu Nombre] de Apple.',
        'Cambia la contraseña de la cuenta afectada desde otro dispositivo limpio o desde la app oficial y activa Autenticación de Dos Factores (2FA).',
        'Borra datos de navegación en Ajustes > Apps > Safari > Borrar historial y datos de sitios web (elimina cookies de sesión activas en el navegador).',
        'Apaga el iPhone durante 2 minutos y vuelve a encenderlo.'
      ]
    },
    {
      id: 'account_hijack',
      title: 'Sospecho que leen mi WhatsApp, iCloud o mi ubicación',
      severity: 'Contención de Intrusión',
      steps: [
        'Ejecuta de inmediato Ajustes > Privacidad y seguridad > Comprobación de seguridad > Restablecimiento de emergencia: corta al instante ubicación compartida y permisos de todas las apps.',
        'Ve a Ajustes > [Tu Nombre] y revisa la lista inferior de equipos. Elimina cualquier dispositivo que no tengas físicamente contigo.',
        'Cambia la contraseña de tu Cuenta de Apple y elige la opción "Cerrar sesión en otros dispositivos y sitios web".',
        'En WhatsApp > Ajustes > Dispositivos vinculados cierra todas las sesiones y cambia tu PIN en Cuenta > Verificación en dos pasos.',
        'Revisa en la web de tu correo (Gmail/Outlook) que no exista un reenvío automático ni dispositivos desconocidos conectados.'
      ]
    },
    {
      id: 'sim_swap',
      title: 'Mi iPhone quedó "Sin Servicio / SOS" de golpe sin razón (Posible SIM Swap)',
      severity: 'Alerta Crítica Bancaria',
      steps: [
        'Conéctate de inmediato a una red Wi-Fi confiable: cuando clonan tu chip (SIM Swapping), tu línea pierde señal celular mientras el atacante recibe tus SMS bancarios.',
        'Entra por Wi-Fi a tus apps bancarias y correo principal para verificar movimientos y cambiar el método de verificación de SMS a App Autenticadora o Token.',
        'Llama de inmediato a tu operador móvil desde otro teléfono para bloquear la portabilidad o reposición de SIM no autorizada y solicita migrar a eSIM con contraseña de cuenta.',
        'Avisa por grupo o llamada a familiares cercanos para que ignoren mensajes en caso de que intenten registrar tu WhatsApp.'
      ]
    },
    {
      id: 'spyware_alert',
      title: 'Sobrecalentamiento anormal, perfiles raros o Alerta de Amenaza de Apple',
      severity: 'Blindaje Máximo (Lockdown)',
      steps: [
        'Activa Modo Avión temporalmente mientras inspeccionas Ajustes > General > Gestión de dispositivos y VPN y borras cualquier perfil MDM desconocido.',
        'Apaga completamente el iPhone (Subir Volumen + Botón Lateral), espera 2 minutos y enciéndelo para purgar posibles implantes residentes en memoria RAM.',
        'Actualiza iOS a la última versión en Ajustes > General > Actualización de software.',
        'Si recibiste una notificación oficial de amenaza de Apple o eres objetivo de espionaje avanzado, activa Ajustes > Privacidad y seguridad > Modo de aislamiento (Lockdown Mode): bloquea adjuntos explotables en Mensajes, llamadas FaceTime de desconocidos y compiladores JIT en Safari.'
      ]
    }
  ]
};
