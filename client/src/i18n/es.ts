// Spanish translations for Vox Chat Assistant
export default {
  // Common
  common: {
    loading: "Cargando...",
    error: "Error",
    success: "Éxito",
    cancel: "Cancelar",
    confirm: "Confirmar",
    save: "Guardar",
    delete: "Eliminar",
    edit: "Editar",
    close: "Cerrar",
    back: "Atrás",
    next: "Siguiente",
    send: "Enviar",
    retry: "Reintentar",
    or: "o",
  },

  // Chat Widget
  chat: {
    title: "Asistente Vox",
    subtitle: "Siempre aquí para ayudar",
    statusOnline: "En línea",
    statusOffline: "Desconectado",
    statusSpeaking: "Hablando...",
    statusListening: "Escuchando...",
    statusThinking: "Pensando...",
    welcomeMessage: "¡Hola! Soy tu Asistente Vox. Puedes escribir o hablarme. ¿Cómo puedo ayudarte hoy?",
    placeholder: "Escribe tu mensaje...",
    emptyChat: "Aún no hay mensajes. ¡Inicia una conversación!",
  },

  // Voice Mode
  voice: {
    tapToSpeak: "Toca para Hablar",
    stopRecording: "Detener Grabación",
    switchToVoice: "Cambiar a Modo Voz",
    switchToText: "Cambiar a Modo Texto",
    voiceMode: "Modo Voz",
    textMode: "Modo Texto",
    voiceModeActivated: "Modo Voz Activado",
    voiceModeDescription: "¡Habla tu mensaje y te responderé con voz!",
    limitedVoiceSupport: "Soporte de Voz Limitado",
    limitedVoiceSupportDescription: "Entrada de voz disponible, pero texto a voz no es compatible con tu navegador.",
    voiceConversationMode: "🎤 Modo conversación por voz - Te responderé con voz",
    voiceInputOnly: "🎤 Solo entrada de voz - texto a voz no disponible",
    speaking: "Hablando respuesta...",
    listening: "Escuchando tu voz...",
    stopSpeaking: "Detener Habla",
  },

  // Pipecat Voice
  pipecat: {
    title: "Modo Voz Pipecat (Ultra-Rápido)",
    description: "IA de voz en tiempo real con latencia <500ms",
    voiceStyle: "Estilo de Voz",
    conversational: "Conversacional",
    professional: "Profesional",
    casual: "Casual y Divertido",
    startCall: "Iniciar Llamada de Voz",
    endCall: "Finalizar Llamada",
    connecting: "Conectando...",
    mute: "Silenciar",
    unmute: "Activar Sonido",
    aiSpeaking: "La IA está hablando...",
    poweredBy: "Impulsado por Pipecat + Daily.co",
  },

  // Messages
  messages: {
    user: "Tú",
    assistant: "Asistente",
    voiceMessage: "Mensaje de Voz",
    textMessage: "Mensaje de Texto",
    copyMessage: "Copiar mensaje",
    deleteMessage: "Eliminar mensaje",
    messageCopied: "Mensaje copiado al portapapeles",
    messageFailed: "Error al enviar mensaje",
    streamingMessage: "Recibiendo respuesta...",
  },

  // Errors
  errors: {
    // Voice Recognition Errors
    noSpeech: "No se detectó habla. Por favor, inténtalo de nuevo.",
    audioCapture: "Micrófono no accesible. Verifica la configuración de tu dispositivo.",
    notAllowed: "Permiso de micrófono denegado. Por favor, permite el acceso al micrófono.",
    network: "Error de red. Verifica tu conexión a internet.",
    aborted: "Reconocimiento de voz abortado.",
    voiceRecognitionError: "Error de Reconocimiento de Voz",
    couldNotRecognize: "No se pudo reconocer el habla. Por favor, inténtalo de nuevo.",

    // Speech Synthesis Errors
    speechError: "Error de Habla",
    couldNotSpeak: "No se pudo hablar la respuesta",
    ttsNotSupported: "Texto a voz no compatible con tu navegador",

    // Browser Support
    notSupported: "No Compatible",
    voiceNotSupportedBrowser: "El reconocimiento de voz no es compatible con tu navegador. Por favor, usa Chrome, Edge o Safari.",

    // API Errors
    setupRequired: "Configuración Requerida",
    tokenNotConfigured: "Las respuestas de IA requieren un token de GitHub. Por favor, configura GITHUB_TOKEN en tu entorno.",
    aiServiceNotConfigured: "Servicio de IA no configurado. Por favor, configura tu token de GitHub para habilitar respuestas de IA.",
    failedToSendMessage: "Error al enviar mensaje",
    failedToGetResponse: "Error al obtener respuesta de IA. Por favor, inténtalo de nuevo.",

    // Connection Errors
    connectionError: "Error de Conexión",
    failedToConnect: "Error al conectar con el servicio de voz",
    connectionLost: "Conexión perdida. Por favor, inténtalo de nuevo.",

    // Permission Errors
    microphoneAccessRequired: "Acceso al Micrófono Requerido",
    allowMicrophoneAccess: "Por favor, permite el acceso al micrófono en la configuración de tu navegador para usar entrada de voz.",
    permissionDenied: "Permiso denegado. Por favor, verifica la configuración de tu navegador.",

    // Rate Limiting
    tooManyRequests: "Demasiadas Solicitudes",
    rateLimitExceeded: "Límite de tasa excedido. Por favor, inténtalo de nuevo en un momento.",

    // Streaming Errors
    streamingError: "Error de Transmisión",
    streamingFailed: "Error al transmitir respuesta",

    // General
    somethingWentWrong: "Algo salió mal",
    unknownError: "Ocurrió un error desconocido",
    tryAgainLater: "Por favor, inténtalo de nuevo más tarde",
  },

  // Success Messages
  success: {
    messageSent: "Mensaje enviado exitosamente",
    sessionCreated: "Sesión creada",
    loggedOut: "Sesión cerrada exitosamente",
    settingsSaved: "Configuración guardada",
    conversationCleared: "Conversación limpiada",
  },

  // Authentication
  auth: {
    login: "Iniciar Sesión",
    logout: "Cerrar Sesión",
    signUp: "Registrarse",
    guestMode: "Continuar como Invitado",
    username: "Nombre de Usuario",
    password: "Contraseña",
    email: "Correo Electrónico",
    loginSuccess: "Inicio de sesión exitoso",
    logoutSuccess: "Sesión cerrada exitosamente",
    sessionExpired: "Sesión expirada. Por favor, inicia sesión de nuevo.",
    unauthorized: "No autorizado. Por favor, inicia sesión.",
    guestUser: "Invitado",
  },

  // Settings
  settings: {
    title: "Configuración",
    language: "Idioma",
    theme: "Tema",
    themeLight: "Claro",
    themeDark: "Oscuro",
    themeSystem: "Sistema",
    voice: "Configuración de Voz",
    voiceSpeed: "Velocidad de Voz",
    voicePitch: "Tono de Voz",
    voiceVolume: "Volumen de Voz",
    autoSpeak: "Hablar respuestas automáticamente",
    notifications: "Notificaciones",
    enableNotifications: "Habilitar notificaciones",
    soundEffects: "Efectos de sonido",
    vibration: "Vibración",
    privacy: "Privacidad",
    clearHistory: "Limpiar historial de conversación",
    exportData: "Exportar datos de conversación",
    deleteAccount: "Eliminar cuenta",
    about: "Acerca de",
    version: "Versión",
    support: "Soporte",
    documentation: "Documentación",
  },

  // Themes
  themes: {
    light: "Modo Claro",
    dark: "Modo Oscuro",
    toggleTheme: "Cambiar tema",
  },

  // Navigation
  nav: {
    home: "Inicio",
    chat: "Chat",
    history: "Historial",
    settings: "Configuración",
    help: "Ayuda",
  },

  // Landing Page
  landing: {
    heroTitle: "Asistente de Chat IA con Voz",
    heroSubtitle: "Experimenta conversaciones naturales con IA a través de voz y texto",
    getStarted: "Comenzar",
    learnMore: "Aprender Más",
    features: "Características",
    featureVoiceTitle: "Conversaciones por Voz",
    featureVoiceDescription: "Interacciones de voz naturales con reconocimiento de voz y texto a voz en tiempo real",
    featureAiTitle: "Respuestas Inteligentes",
    featureAiDescription: "Impulsado por modelos de IA avanzados para respuestas útiles y precisas",
    featureStreamingTitle: "Transmisión en Tiempo Real",
    featureStreamingDescription: "Ve y escucha las respuestas mientras se generan para interacciones más rápidas",
    featureModeTitle: "Modos Flexibles",
    featureModeDescription: "Cambia entre modo voz y texto según tu preferencia",
    howItWorks: "Cómo Funciona",
    step1: "Haz clic en el widget de chat",
    step2: "Elige modo voz o texto",
    step3: "Inicia tu conversación",
    step4: "Obtén respuestas de IA instantáneas",
  },

  // Help & Documentation
  help: {
    title: "Ayuda y Soporte",
    gettingStarted: "Comenzando",
    voiceCommands: "Comandos de Voz",
    troubleshooting: "Solución de Problemas",
    faq: "Preguntas Frecuentes",
    contactSupport: "Contactar Soporte",
    userGuide: "Guía del Usuario",
    shortcuts: "Atajos de Teclado",
    tips: "Consejos y Trucos",
  },

  // Keyboard Shortcuts
  shortcuts: {
    sendMessage: "Enviar mensaje",
    newLine: "Nueva línea",
    toggleVoice: "Cambiar modo voz",
    focusInput: "Enfocar campo de entrada",
    openSettings: "Abrir configuración",
    closeWidget: "Cerrar widget",
  },

  // Time & Date
  time: {
    now: "Ahora",
    today: "Hoy",
    yesterday: "Ayer",
    justNow: "Justo ahora",
    minutesAgo: "hace {count} minutos",
    hoursAgo: "hace {count} horas",
    daysAgo: "hace {count} días",
    weeksAgo: "hace {count} semanas",
    monthsAgo: "hace {count} meses",
  },

  // Metrics & Monitoring
  metrics: {
    health: "Estado de Salud",
    healthy: "Saludable",
    degraded: "Degradado",
    unhealthy: "No Saludable",
    uptime: "Tiempo Activo",
    requests: "Solicitudes",
    responseTime: "Tiempo de Respuesta",
    errorRate: "Tasa de Error",
    voiceUsage: "Uso de Voz",
    systemStatus: "Estado del Sistema",
  },

  // Notifications
  notifications: {
    newMessage: "Nuevo mensaje",
    voiceReady: "Modo voz listo",
    connected: "Conectado",
    disconnected: "Desconectado",
    recordingStarted: "Grabación iniciada",
    recordingStopped: "Grabación detenida",
    speakingStarted: "Habla iniciada",
    speakingEnded: "Habla finalizada",
  },

  // Accessibility
  a11y: {
    chatWidget: "Widget de chat",
    openChat: "Abrir chat",
    closeChat: "Cerrar chat",
    messageInput: "Campo de entrada de mensaje",
    sendButton: "Botón enviar mensaje",
    voiceButton: "Botón entrada de voz",
    stopSpeakingButton: "Botón detener habla",
    userMessage: "Mensaje del usuario",
    assistantMessage: "Mensaje del asistente",
    voiceIndicator: "Indicador de entrada de voz",
    speakingIndicator: "Indicador de habla",
    themeToggle: "Botón cambiar tema",
    languageSelector: "Selector de idioma",
    settingsMenu: "Menú de configuración",
  },

  // Voice Status
  voiceStatus: {
    initializing: "Inicializando voz...",
    ready: "Voz lista",
    recording: "Grabando...",
    processing: "Procesando habla...",
    speaking: "Hablando...",
    error: "Error de voz",
    noMicrophone: "No se detectó micrófono",
    microphoneBlocked: "Acceso al micrófono bloqueado",
    loadingVoices: "Cargando voces...",
    voicesReady: "Voces listas",
  },

  // Connection Status
  connection: {
    connecting: "Conectando...",
    connected: "Conectado",
    disconnected: "Desconectado",
    reconnecting: "Reconectando...",
    connectionLost: "Conexión perdida",
    offline: "Fuera de línea",
    online: "En línea",
  },

  // Tooltips
  tooltips: {
    sendMessage: "Enviar mensaje (Enter)",
    voiceInput: "Usar entrada de voz",
    switchMode: "Cambiar entre modo voz y texto",
    clearChat: "Limpiar conversación",
    settings: "Abrir configuración",
    theme: "Cambiar tema",
    language: "Cambiar idioma",
    minimize: "Minimizar chat",
    maximize: "Maximizar chat",
    close: "Cerrar chat",
    copy: "Copiar al portapapeles",
    delete: "Eliminar mensaje",
    retry: "Reintentar envío",
    stopSpeaking: "Detener habla",
    mute: "Silenciar micrófono",
    unmute: "Activar micrófono",
  },

  // Placeholders
  placeholders: {
    typeMessage: "Escribe tu mensaje...",
    search: "Buscar...",
    username: "Ingresa nombre de usuario",
    email: "Ingresa correo electrónico",
    password: "Ingresa contraseña",
  },

  // Buttons
  buttons: {
    send: "Enviar",
    cancel: "Cancelar",
    confirm: "Confirmar",
    save: "Guardar",
    reset: "Restablecer",
    clear: "Limpiar",
    delete: "Eliminar",
    edit: "Editar",
    copy: "Copiar",
    close: "Cerrar",
    back: "Atrás",
    next: "Siguiente",
    finish: "Finalizar",
    skip: "Omitir",
    retry: "Reintentar",
    refresh: "Actualizar",
    load: "Cargar",
    upload: "Subir",
    download: "Descargar",
    export: "Exportar",
    import: "Importar",
    share: "Compartir",
    more: "Más",
    less: "Menos",
    showMore: "Mostrar más",
    showLess: "Mostrar menos",
  },

  // Validation
  validation: {
    required: "Este campo es obligatorio",
    invalidEmail: "Dirección de correo electrónico inválida",
    invalidPassword: "Contraseña inválida",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres",
    passwordsDoNotMatch: "Las contraseñas no coinciden",
    messageTooLong: "El mensaje es demasiado largo (máx. {max} caracteres)",
    messageEmpty: "El mensaje no puede estar vacío",
  },

  // Conversations
  conversations: {
    title: "Conversaciones",
    newConversation: "Nueva Conversación",
    deleteConversation: "Eliminar Conversación",
    exportConversation: "Exportar Conversación",
    searchConversations: "Buscar conversaciones",
    noConversations: "Aún no hay conversaciones",
    conversationDeleted: "Conversación eliminada",
    confirmDelete: "¿Estás seguro de que quieres eliminar esta conversación?",
  },

  // Modes
  modes: {
    voice: "Modo Voz",
    text: "Modo Texto",
    streaming: "Modo Transmisión",
    standard: "Modo Estándar",
    ultraFast: "Modo Ultra-Rápido",
    experimental: "Modo Experimental",
  },

  // Models
  models: {
    selectModel: "Seleccionar Modelo de IA",
    currentModel: "Modelo Actual",
    gpt4: "GPT-4 (Más capaz)",
    gpt4Mini: "GPT-4 Mini (Rápido y eficiente)",
    claude: "Claude (Respuestas reflexivas)",
    llama: "Llama (Código abierto)",
  },

  // Privacy
  privacy: {
    title: "Privacidad y Datos",
    dataCollection: "Recopilación de Datos",
    dataCollectionInfo: "Solo recopilamos los datos necesarios para proporcionar nuestro servicio",
    dataStorage: "Almacenamiento de Datos",
    dataStorageInfo: "Tus conversaciones se almacenan de forma segura",
    dataDeletion: "Eliminación de Datos",
    dataDeletionInfo: "Puedes eliminar tus datos en cualquier momento",
    privacyPolicy: "Política de Privacidad",
    termsOfService: "Términos de Servicio",
  },

  // Empty States
  empty: {
    noMessages: "Aún no hay mensajes",
    noConversations: "No se encontraron conversaciones",
    noResults: "No se encontraron resultados",
    noNotifications: "Sin notificaciones",
    noHistory: "No hay historial disponible",
  },
} as const;
