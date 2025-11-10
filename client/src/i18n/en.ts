// English translations for Vox Chat Assistant
export default {
  // Common
  common: {
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    close: "Close",
    back: "Back",
    next: "Next",
    send: "Send",
    retry: "Retry",
    or: "or",
  },

  // Chat Widget
  chat: {
    title: "Vox Assistant",
    subtitle: "Always here to help",
    statusOnline: "Online",
    statusOffline: "Offline",
    statusSpeaking: "Speaking...",
    statusListening: "Listening...",
    statusThinking: "Thinking...",
    welcomeMessage: "Hello! I'm your Vox Assistant. You can type or speak to me. How can I help you today?",
    placeholder: "Type your message...",
    emptyChat: "No messages yet. Start a conversation!",
  },

  // Voice Mode - Enhanced for Voice-Enabled Chatbot
  voice: {
    // Basic Voice Controls
    tapToSpeak: "Tap to Speak",
    stopRecording: "Stop Recording",
    switchToVoice: "Switch to Voice Mode",
    switchToText: "Switch to Text Mode",
    voiceMode: "Voice Mode",
    textMode: "Text Mode",
    voiceModeActivated: "Voice Mode Activated",
    voiceModeDescription: "Speak your message and I'll respond with voice!",
    limitedVoiceSupport: "Limited Voice Support",
    limitedVoiceSupportDescription: "Voice input available, but text-to-speech is not supported in your browser.",
    voiceConversationMode: "🎤 Voice conversation mode - I'll speak back to you",
    voiceInputOnly: "🎤 Voice input only - text-to-speech unavailable",
    speaking: "Speaking response...",
    listening: "Listening for your voice...",
    stopSpeaking: "Stop Speaking",

    // Voice Recognition States
    initializingVoice: "Initializing voice recognition...",
    voiceReady: "Voice is ready",
    startListening: "Start Listening",
    stopListening: "Stop Listening",
    processing: "Processing your speech...",
    recognizing: "Recognizing speech...",

    // Voice Feedback
    speakNow: "Speak now...",
    speakClearly: "Please speak clearly",
    listeningActive: "I'm listening...",
    voiceDetected: "Voice detected",
    speechRecognized: "Speech recognized",

    // TTS Controls
    speakingResponse: "Speaking response...",
    pauseSpeaking: "Pause Speaking",
    resumeSpeaking: "Resume Speaking",
    skipSpeaking: "Skip to End",
    speakingSpeed: "Speaking Speed",
    voiceVolume: "Voice Volume",
    voicePitch: "Voice Pitch",

    // Voice Settings
    selectVoice: "Select Voice",
    voicePreferences: "Voice Preferences",
    autoSpeak: "Auto-speak responses",
    voiceLanguage: "Voice Language",
    preferredVoice: "Preferred Voice",
    maleVoice: "Male Voice",
    femaleVoice: "Female Voice",
    naturalVoice: "Natural Voice",

    // Voice Quality
    voiceQuality: "Voice Quality",
    highQuality: "High Quality",
    standardQuality: "Standard Quality",
    lowLatency: "Low Latency Mode",

    // Microphone
    microphoneTest: "Test Microphone",
    microphoneLevel: "Microphone Level",
    adjustMicrophone: "Adjust Microphone",
    microphoneSettings: "Microphone Settings",
    selectMicrophone: "Select Microphone",

    // Voice Commands
    voiceCommands: "Voice Commands",
    sayHello: "Try saying 'Hello'",
    askQuestion: "Ask me anything",
    speakCommand: "Speak a command",
    voiceHelp: "Say 'Help' for voice commands",

    // Voice Interaction Tips
    tipsTitle: "Voice Interaction Tips",
    tip1: "Speak clearly and at a normal pace",
    tip2: "Reduce background noise for better recognition",
    tip3: "Say 'stop' to interrupt speaking",
    tip4: "Use short, clear phrases",

    // Voice Status Messages
    voiceActivated: "Voice mode activated",
    voiceDeactivated: "Voice mode deactivated",
    microphoneOn: "Microphone is on",
    microphoneOff: "Microphone is off",
    speakerOn: "Speaker is on",
    speakerOff: "Speaker is off",

    // Voice Notifications
    voiceNotification: "Voice notification",
    newVoiceMessage: "New voice message",
    voiceCallStarted: "Voice call started",
    voiceCallEnded: "Voice call ended",

    // Accessibility for Voice
    voiceA11y: "Voice accessibility enabled",
    screenReaderMode: "Screen reader mode",
    voiceGuidance: "Voice guidance",

    // Real-time Features
    realTimeVoice: "Real-time voice",
    instantResponse: "Instant voice response",
    ultraFastMode: "Ultra-fast voice mode",
    streamingVoice: "Streaming voice response",

    // Conversation Flow
    continueListening: "Continue listening",
    endConversation: "End voice conversation",
    newVoiceConversation: "Start new voice conversation",
    voiceHistory: "Voice history",

    // Voice Errors (Enhanced)
    voiceNotAvailable: "Voice is not available",
    voiceNotSupported: "Voice not supported in this browser",
    microphoneInUse: "Microphone is in use by another application",
    voiceServiceUnavailable: "Voice service temporarily unavailable",
  },

  // Pipecat Voice - Ultra-Fast Real-time Voice
  pipecat: {
    title: "Pipecat Voice Mode (Ultra-Fast)",
    description: "Real-time voice AI with <500ms latency",
    voiceStyle: "Voice Style",
    conversational: "Conversational",
    professional: "Professional",
    casual: "Casual & Fun",
    startCall: "Start Voice Call",
    endCall: "End Call",
    connecting: "Connecting...",
    mute: "Mute",
    unmute: "Unmute",
    aiSpeaking: "AI is speaking...",
    poweredBy: "Powered by Pipecat + Daily.co",

    // Enhanced Pipecat Features
    callQuality: "Call Quality",
    excellent: "Excellent",
    good: "Good",
    poor: "Poor",
    connectionStatus: "Connection Status",
    latency: "Latency",
    audioQuality: "Audio Quality",
    voiceActivity: "Voice Activity Detection",
    echoCancellation: "Echo Cancellation",
    noiseSuppression: "Noise Suppression",
    autoGainControl: "Auto Gain Control",

    // Call Controls
    holdCall: "Hold Call",
    resumeCall: "Resume Call",
    switchAudio: "Switch Audio Device",
    adjustVolume: "Adjust Volume",
    testConnection: "Test Connection",

    // Connection Issues
    poorConnection: "Poor connection detected",
    reconnecting: "Reconnecting...",
    connectionLost: "Connection lost",
    tryReconnect: "Trying to reconnect...",
  },

  // Messages
  messages: {
    user: "You",
    assistant: "Assistant",
    voiceMessage: "Voice Message",
    textMessage: "Text Message",
    copyMessage: "Copy message",
    deleteMessage: "Delete message",
    messageCopied: "Message copied to clipboard",
    messageFailed: "Failed to send message",
    streamingMessage: "Receiving response...",
  },

  // Errors
  errors: {
    // Voice Recognition Errors
    noSpeech: "No speech detected. Please try again.",
    audioCapture: "Microphone not accessible. Check your device settings.",
    notAllowed: "Microphone permission denied. Please allow microphone access.",
    network: "Network error. Check your internet connection.",
    aborted: "Speech recognition aborted.",
    voiceRecognitionError: "Voice Recognition Error",
    couldNotRecognize: "Could not recognize speech. Please try again.",

    // Speech Synthesis Errors
    speechError: "Speech Error",
    couldNotSpeak: "Could not speak response",
    ttsNotSupported: "Text-to-speech not supported in your browser",

    // Browser Support
    notSupported: "Not Supported",
    voiceNotSupportedBrowser: "Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.",

    // API Errors
    setupRequired: "Setup Required",
    tokenNotConfigured: "AI responses require a GitHub token. Please configure GITHUB_TOKEN in your environment.",
    aiServiceNotConfigured: "AI service not configured. Please set up your GitHub token to enable AI responses.",
    failedToSendMessage: "Failed to send message",
    failedToGetResponse: "Failed to get AI response. Please try again.",

    // Connection Errors
    connectionError: "Connection Error",
    failedToConnect: "Failed to connect to voice service",
    connectionLost: "Connection lost. Please try again.",

    // Permission Errors
    microphoneAccessRequired: "Microphone Access Required",
    allowMicrophoneAccess: "Please allow microphone access in your browser settings to use voice input.",
    permissionDenied: "Permission denied. Please check your browser settings.",

    // Rate Limiting
    tooManyRequests: "Too Many Requests",
    rateLimitExceeded: "Rate limit exceeded. Please try again in a moment.",

    // Streaming Errors
    streamingError: "Streaming Error",
    streamingFailed: "Failed to stream response",

    // General
    somethingWentWrong: "Something went wrong",
    unknownError: "An unknown error occurred",
    tryAgainLater: "Please try again later",
  },

  // Success Messages
  success: {
    messageSent: "Message sent successfully",
    sessionCreated: "Session created",
    loggedOut: "Logged out successfully",
    settingsSaved: "Settings saved",
    conversationCleared: "Conversation cleared",
  },

  // Authentication
  auth: {
    login: "Login",
    logout: "Logout",
    signUp: "Sign Up",
    guestMode: "Continue as Guest",
    username: "Username",
    password: "Password",
    email: "Email",
    loginSuccess: "Login successful",
    logoutSuccess: "Logged out successfully",
    sessionExpired: "Session expired. Please login again.",
    unauthorized: "Unauthorized. Please login.",
    guestUser: "Guest",
  },

  // Settings
  settings: {
    title: "Settings",
    language: "Language",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    voice: "Voice Settings",
    voiceSpeed: "Voice Speed",
    voicePitch: "Voice Pitch",
    voiceVolume: "Voice Volume",
    autoSpeak: "Auto-speak responses",
    notifications: "Notifications",
    enableNotifications: "Enable notifications",
    soundEffects: "Sound effects",
    vibration: "Vibration",
    privacy: "Privacy",
    clearHistory: "Clear conversation history",
    exportData: "Export conversation data",
    deleteAccount: "Delete account",
    about: "About",
    version: "Version",
    support: "Support",
    documentation: "Documentation",
  },

  // Themes
  themes: {
    light: "Light Mode",
    dark: "Dark Mode",
    toggleTheme: "Toggle theme",
  },

  // Navigation
  nav: {
    home: "Home",
    chat: "Chat",
    history: "History",
    settings: "Settings",
    help: "Help",
  },

  // Landing Page
  landing: {
    heroTitle: "Voice-Enabled AI Chat Assistant",
    heroSubtitle: "Experience natural conversations with AI through voice and text",
    getStarted: "Get Started",
    learnMore: "Learn More",
    features: "Features",
    featureVoiceTitle: "Voice Conversations",
    featureVoiceDescription: "Natural voice interactions with real-time speech recognition and text-to-speech",
    featureAiTitle: "Intelligent Responses",
    featureAiDescription: "Powered by advanced AI models for helpful and accurate responses",
    featureStreamingTitle: "Real-time Streaming",
    featureStreamingDescription: "See and hear responses as they're generated for faster interactions",
    featureModeTitle: "Flexible Modes",
    featureModeDescription: "Switch between voice and text mode based on your preference",
    howItWorks: "How It Works",
    step1: "Click the chat widget",
    step2: "Choose voice or text mode",
    step3: "Start your conversation",
    step4: "Get instant AI responses",
  },

  // Help & Documentation
  help: {
    title: "Help & Support",
    gettingStarted: "Getting Started",
    voiceCommands: "Voice Commands",
    troubleshooting: "Troubleshooting",
    faq: "Frequently Asked Questions",
    contactSupport: "Contact Support",
    userGuide: "User Guide",
    shortcuts: "Keyboard Shortcuts",
    tips: "Tips & Tricks",
  },

  // Keyboard Shortcuts
  shortcuts: {
    sendMessage: "Send message",
    newLine: "New line",
    toggleVoice: "Toggle voice mode",
    focusInput: "Focus input field",
    openSettings: "Open settings",
    closeWidget: "Close widget",
  },

  // Time & Date
  time: {
    now: "Now",
    today: "Today",
    yesterday: "Yesterday",
    justNow: "Just now",
    minutesAgo: "{count} minutes ago",
    hoursAgo: "{count} hours ago",
    daysAgo: "{count} days ago",
    weeksAgo: "{count} weeks ago",
    monthsAgo: "{count} months ago",
  },

  // Metrics & Monitoring
  metrics: {
    health: "Health Status",
    healthy: "Healthy",
    degraded: "Degraded",
    unhealthy: "Unhealthy",
    uptime: "Uptime",
    requests: "Requests",
    responseTime: "Response Time",
    errorRate: "Error Rate",
    voiceUsage: "Voice Usage",
    systemStatus: "System Status",
  },

  // Notifications
  notifications: {
    newMessage: "New message",
    voiceReady: "Voice mode ready",
    connected: "Connected",
    disconnected: "Disconnected",
    recordingStarted: "Recording started",
    recordingStopped: "Recording stopped",
    speakingStarted: "Speaking started",
    speakingEnded: "Speaking ended",
  },

  // Accessibility
  a11y: {
    chatWidget: "Chat widget",
    openChat: "Open chat",
    closeChat: "Close chat",
    messageInput: "Message input field",
    sendButton: "Send message button",
    voiceButton: "Voice input button",
    stopSpeakingButton: "Stop speaking button",
    userMessage: "User message",
    assistantMessage: "Assistant message",
    voiceIndicator: "Voice input indicator",
    speakingIndicator: "Speaking indicator",
    themeToggle: "Theme toggle button",
    languageSelector: "Language selector",
    settingsMenu: "Settings menu",
  },

  // Voice Status - Enhanced
  voiceStatus: {
    initializing: "Initializing voice...",
    ready: "Voice ready",
    recording: "Recording...",
    processing: "Processing speech...",
    speaking: "Speaking...",
    error: "Voice error",
    noMicrophone: "No microphone detected",
    microphoneBlocked: "Microphone access blocked",
    loadingVoices: "Loading voices...",
    voicesReady: "Voices ready",

    // Detailed Status
    waiting: "Waiting for voice input...",
    active: "Voice active",
    paused: "Voice paused",
    resuming: "Resuming...",
    stopping: "Stopping...",
    calibrating: "Calibrating microphone...",
    testing: "Testing voice...",

    // Recognition Status
    recognitionStarted: "Speech recognition started",
    recognitionStopped: "Speech recognition stopped",
    recognitionPaused: "Recognition paused",
    recognitionFailed: "Recognition failed",
    recognitionSuccess: "Recognition successful",

    // Synthesis Status
    synthesizing: "Synthesizing speech...",
    queueing: "Queueing speech...",
    synthesisComplete: "Speech synthesis complete",
    synthesisFailed: "Speech synthesis failed",

    // System Status
    systemReady: "Voice system ready",
    systemBusy: "Voice system busy",
    systemError: "Voice system error",
    updatingSystem: "Updating voice system...",
  },

  // Connection Status
  connection: {
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
    reconnecting: "Reconnecting...",
    connectionLost: "Connection lost",
    offline: "Offline",
    online: "Online",
  },

  // Tooltips
  tooltips: {
    sendMessage: "Send message (Enter)",
    voiceInput: "Use voice input",
    switchMode: "Switch between voice and text mode",
    clearChat: "Clear conversation",
    settings: "Open settings",
    theme: "Change theme",
    language: "Change language",
    minimize: "Minimize chat",
    maximize: "Maximize chat",
    close: "Close chat",
    copy: "Copy to clipboard",
    delete: "Delete message",
    retry: "Retry sending",
    stopSpeaking: "Stop speaking",
    mute: "Mute microphone",
    unmute: "Unmute microphone",
  },

  // Placeholders
  placeholders: {
    typeMessage: "Type your message...",
    search: "Search...",
    username: "Enter username",
    email: "Enter email",
    password: "Enter password",
  },

  // Buttons
  buttons: {
    send: "Send",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    reset: "Reset",
    clear: "Clear",
    delete: "Delete",
    edit: "Edit",
    copy: "Copy",
    close: "Close",
    back: "Back",
    next: "Next",
    finish: "Finish",
    skip: "Skip",
    retry: "Retry",
    refresh: "Refresh",
    load: "Load",
    upload: "Upload",
    download: "Download",
    export: "Export",
    import: "Import",
    share: "Share",
    more: "More",
    less: "Less",
    showMore: "Show more",
    showLess: "Show less",
  },

  // Validation
  validation: {
    required: "This field is required",
    invalidEmail: "Invalid email address",
    invalidPassword: "Invalid password",
    passwordTooShort: "Password must be at least 8 characters",
    passwordsDoNotMatch: "Passwords do not match",
    messageTooLong: "Message is too long (max {max} characters)",
    messageEmpty: "Message cannot be empty",
  },

  // Conversations
  conversations: {
    title: "Conversations",
    newConversation: "New Conversation",
    deleteConversation: "Delete Conversation",
    exportConversation: "Export Conversation",
    searchConversations: "Search conversations",
    noConversations: "No conversations yet",
    conversationDeleted: "Conversation deleted",
    confirmDelete: "Are you sure you want to delete this conversation?",
  },

  // Modes
  modes: {
    voice: "Voice Mode",
    text: "Text Mode",
    streaming: "Streaming Mode",
    standard: "Standard Mode",
    ultraFast: "Ultra-Fast Mode",
    experimental: "Experimental Mode",
  },

  // Models
  models: {
    selectModel: "Select AI Model",
    currentModel: "Current Model",
    gpt4: "GPT-4 (Most capable)",
    gpt4Mini: "GPT-4 Mini (Fast & efficient)",
    claude: "Claude (Thoughtful responses)",
    llama: "Llama (Open source)",
  },

  // Privacy
  privacy: {
    title: "Privacy & Data",
    dataCollection: "Data Collection",
    dataCollectionInfo: "We only collect necessary data to provide our service",
    dataStorage: "Data Storage",
    dataStorageInfo: "Your conversations are stored securely",
    dataDeletion: "Data Deletion",
    dataDeletionInfo: "You can delete your data at any time",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
  },

  // Empty States
  empty: {
    noMessages: "No messages yet",
    noConversations: "No conversations found",
    noResults: "No results found",
    noNotifications: "No notifications",
    noHistory: "No history available",
  },

  // Voice-Enabled Chatbot Specific Features
  voiceChatbot: {
    // Introduction
    welcomeVoice: "Welcome to voice-enabled chat! You can speak or type.",
    firstTimeVoice: "First time using voice? Tap the microphone to start.",
    tryVoice: "Try voice chat for a natural conversation experience",

    // Instructions
    howToUseVoice: "How to use voice chat",
    step1Voice: "1. Tap the microphone button",
    step2Voice: "2. Speak your message clearly",
    step3Voice: "3. I'll respond with voice and text",

    // Voice Features
    voiceFeatures: "Voice Features",
    handsFree: "Hands-free conversation",
    naturalSpeech: "Natural speech recognition",
    expressiveVoice: "Expressive AI voice",
    multiLanguage: "Multi-language support",
    realTimeTranscription: "Real-time transcription",

    // Voice Modes
    voiceModeStandard: "Standard Voice Mode",
    voiceModeUltraFast: "Ultra-Fast Voice Mode (Pipecat)",
    voiceModeOffline: "Offline Voice Mode",
    voiceModeStreaming: "Streaming Voice Mode",

    // Interaction Types
    voiceOnly: "Voice Only",
    textOnly: "Text Only",
    voiceAndText: "Voice + Text",
    multimodal: "Multimodal Chat",

    // Voice Personality
    voicePersonality: "Voice Personality",
    friendly: "Friendly & Casual",
    professional: "Professional & Clear",
    enthusiastic: "Enthusiastic & Energetic",
    calm: "Calm & Soothing",

    // Advanced Features
    voiceInterruption: "Interrupt by speaking",
    voiceContext: "Voice context awareness",
    emotionDetection: "Emotion detection",
    sentimentAnalysis: "Sentiment analysis",
    conversationMemory: "Conversation memory",

    // Voice Analytics
    voiceUsage: "Voice usage statistics",
    voiceTime: "Total voice conversation time",
    voiceMessages: "Voice messages sent",
    speechAccuracy: "Speech recognition accuracy",
    responseTime: "Average response time",

    // Voice Privacy
    voicePrivacy: "Voice Privacy & Security",
    voiceDataInfo: "Your voice data is processed securely",
    noRecordingStorage: "Voice recordings are not stored permanently",
    privacyMode: "Privacy mode: Voice processing on device",

    // Voice Quality Indicators
    excellentQuality: "Excellent voice quality",
    goodQuality: "Good voice quality",
    fairQuality: "Fair voice quality",
    poorQuality: "Poor voice quality - check microphone",

    // Troubleshooting
    voiceTroubleshooting: "Voice Troubleshooting",
    cantHearMe: "Can't hear me?",
    checkMicrophone: "Check your microphone settings",
    cantHearYou: "Can't hear the AI?",
    checkSpeakers: "Check your speaker settings",
    backgroundNoise: "Too much background noise",
    moveToQuiet: "Move to a quieter location",

    // Voice Feedback
    goodVoiceInput: "Great! I heard you clearly",
    unclearVoiceInput: "Sorry, I didn't catch that. Could you repeat?",
    partialRecognition: "I partially heard: '{text}'",
    confirmVoiceInput: "Did you say: '{text}'?",

    // Conversation Management
    saveVoiceConversation: "Save voice conversation",
    exportVoiceChat: "Export voice chat",
    shareVoiceChat: "Share voice chat",
    deleteVoiceHistory: "Delete voice history",

    // Voice Shortcuts
    voiceShortcuts: "Voice Shortcuts",
    sayStop: "Say 'Stop' to pause speaking",
    sayRepeat: "Say 'Repeat' to hear again",
    sayHelp: "Say 'Help' for assistance",
    sayClear: "Say 'Clear' to start over",

    // Browser Support
    voiceBrowserSupport: "Voice Browser Support",
    fullySupported: "Fully supported in Chrome, Edge, Safari",
    partialSupport: "Partial support in Firefox",
    notSupported: "Not supported in this browser",
    updateBrowser: "Update your browser for voice features",

    // Performance
    voicePerformance: "Voice Performance",
    optimized: "Optimized for real-time voice",
    lowLatency: "Low latency: <500ms response",
    streaming: "Streaming audio response",
    instantFeedback: "Instant feedback",
  },
} as const;
