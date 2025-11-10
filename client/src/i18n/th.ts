// Thai (ไทย) translations for Vox Chat Assistant
export default {
  // Common UI elements
  common: {
    loading: "กำลังโหลด...",
    error: "ข้อผิดพลาด",
    success: "สำเร็จ",
    cancel: "ยกเลิก",
    confirm: "ยืนยัน",
    save: "บันทึก",
    delete: "ลบ",
    edit: "แก้ไข",
    close: "ปิด",
    back: "กลับ",
    next: "ถัดไป",
    previous: "ก่อนหน้า",
    submit: "ส่ง",
    or: "หรือ",
  },

  // Authentication
  auth: {
    login: "เข้าสู่ระบบ",
    logout: "ออกจากระบบ",
    register: "ลงทะเบียน",
    username: "ชื่อผู้ใช้",
    password: "รหัสผ่าน",
    email: "อีเมล",
    forgotPassword: "ลืมรหัสผ่าน?",
    rememberMe: "จดจำฉัน",
    loginSuccess: "เข้าสู่ระบบสำเร็จ",
    loginError: "เข้าสู่ระบบล้มเหลว",
    logoutSuccess: "ออกจากระบบสำเร็จ",
  },

  // Chat interface
  chat: {
    title: "แชทกับ AI",
    placeholder: "พิมพ์ข้อความของคุณ...",
    send: "ส่ง",
    typing: "กำลังพิมพ์...",
    thinking: "กำลังคิด...",
    processing: "กำลังประมวลผล...",
    newChat: "แชทใหม่",
    clearChat: "ล้างแชท",
    clearChatConfirm: "คุณแน่ใจหรือไม่ว่าต้องการล้างประวัติการแชททั้งหมด?",
    chatCleared: "ล้างแชทแล้ว",
    noMessages: "ยังไม่มีข้อความ",
    startConversation: "เริ่มการสนทนา",
    welcomeMessage: "สวัสดี! ฉันคือผู้ช่วย Vox คุณสามารถพิมพ์หรือพูดกับฉันได้ มีอะไรให้ช่วยไหม?",
  },

  // Voice features
  voice: {
    enable: "เปิดใช้งานเสียง",
    disable: "ปิดใช้งานเสียง",
    listening: "กำลังฟัง...",
    speaking: "กำลังพูด...",
    recording: "กำลังบันทึก...",
    tapToSpeak: "แตะเพื่อพูด",
    stopRecording: "หยุดบันทึก",
    voiceMode: "โหมดเสียง",
    textMode: "โหมดข้อความ",
    switchToVoice: "สลับไปโหมดเสียง",
    switchToText: "สลับไปโหมดข้อความ",
    microphonePermission: "จำเป็นต้องมีสิทธิ์ใช้งานไมโครโฟน",
    grantPermission: "กรุณาอนุญาตการใช้งานไมโครโฟนในการตั้งค่าเบราว์เซอร์ของคุณ",
    notSupported: "เบราว์เซอร์ของคุณไม่รองรับการรู้จำเสียงพูด",
    voiceError: "เกิดข้อผิดพลาดในการรู้จำเสียงพูด",
    tryAgain: "ลองอีกครั้ง",
    voiceOnly: "เสียงเท่านั้น",
    interrupted: "ถูกขัดจังหวะ",
    voiceConversation: "การสนทนาด้วยเสียง",
  },

  // Real-time voice features
  realtime: {
    title: "แชทเสียงแบบเรียลไทม์",
    connecting: "กำลังเชื่อมต่อ...",
    connected: "เชื่อมต่อแล้ว",
    disconnected: "ตัดการเชื่อมต่อแล้ว",
    idle: "พร้อมรับฟัง",
    processing: "กำลังประมวลผล...",
    responding: "AI กำลังตอบกลับ...",
    error: "เกิดข้อผิดพลาด",
    interruptAndSpeak: "ขัดจังหวะและพูด",
    ultraLowLatency: "ความหน่วงต่ำมาก",
    standardMode: "โหมดมาตรฐาน",
    resetInterface: "รีเซ็ตอินเตอร์เฟซ",
    audioLevel: "ระดับเสียง",
    avgResponse: "การตอบกลับเฉลี่ย",
    conversations: "การสนทนา",
    readyToTalk: "พร้อมพูดคุย",
    youAreSpeaking: "คุณกำลังพูด...",
    aiIsSpeaking: "AI กำลังพูด...",
  },

  // Stream Video mode
  stream: {
    title: "โหมด Stream Video",
    description: "การสนทนาด้วย AI ที่มีความหน่วงต่ำมาก",
    connecting: "กำลังเชื่อมต่อกับ AI เอเจนต์...",
    connected: "เชื่อมต่อการโทรเสียงแล้ว",
    callDuration: "ระยะเวลาการโทร",
    participants: "ผู้เข้าร่วม",
    endCall: "จบการโทร",
    callEnded: "จบการโทรแล้ว",
    toggleMicrophone: "เปิด/ปิดไมโครโฟน",
  },

  // Settings
  settings: {
    title: "การตั้งค่า",
    language: "ภาษา",
    theme: "ธีม",
    lightMode: "โหมดสว่าง",
    darkMode: "โหมดมืด",
    systemTheme: "ธีมของระบบ",
    notifications: "การแจ้งเตือน",
    sound: "เสียง",
    voice: "เสียง",
    voiceSettings: "การตั้งค่าเสียง",
    speechRate: "ความเร็วการพูด",
    speechPitch: "ระดับเสียง",
    speechVolume: "ระดับความดัง",
    preferences: "การตั้งค่า",
    account: "บัญชี",
    privacy: "ความเป็นส่วนตัว",
    about: "เกี่ยวกับ",
  },

  // Errors
  errors: {
    generic: "มีบางอย่างผิดพลาด",
    network: "ข้อผิดพลาดของเครือข่าย กรุณาตรวจสอบการเชื่อมต่อของคุณ",
    server: "ข้อผิดพลาดของเซิร์ฟเวอร์ กรุณาลองอีกครั้งในภายหลัง",
    timeout: "หมดเวลาคำขอ กรุณาลองอีกครั้ง",
    unauthorized: "ไม่ได้รับอนุญาต กรุณาเข้าสู่ระบบ",
    forbidden: "ไม่อนุญาตให้เข้าถึง",
    notFound: "ไม่พบ",
    validation: "ข้อผิดพลาดในการตรวจสอบความถูกต้อง",
    tryAgain: "ลองอีกครั้ง",
    contactSupport: "ติดต่อฝ่ายสนับสนุน",
  },

  // Success messages
  success: {
    saved: "บันทึกเรียบร้อยแล้ว",
    deleted: "ลบเรียบร้อยแล้ว",
    updated: "อัปเดตเรียบร้อยแล้ว",
    sent: "ส่งเรียบร้อยแล้ว",
    copied: "คัดลอกเรียบร้อยแล้ว",
    connected: "เชื่อมต่อเรียบร้อยแล้ว",
    disconnected: "ตัดการเชื่อมต่อเรียบร้อยแล้ว",
  },

  // Time and dates
  time: {
    now: "ตอนนี้",
    today: "วันนี้",
    yesterday: "เมื่อวาน",
    tomorrow: "พรุ่งนี้",
    thisWeek: "สัปดาห์นี้",
    lastWeek: "สัปดาห์ที่แล้ว",
    thisMonth: "เดือนนี้",
    lastMonth: "เดือนที่แล้ว",
    morning: "ตอนเช้า",
    afternoon: "ตอนบ่าย",
    evening: "ตอนเย็น",
    night: "ตอนกลางคืน",
  },

  // Navigation
  nav: {
    home: "หน้าแรก",
    chat: "แชท",
    history: "ประวัติ",
    settings: "การตั้งค่า",
    help: "ช่วยเหลือ",
    about: "เกี่ยวกับ",
    feedback: "ข้อเสนอแนะ",
  },

  // Help and support
  help: {
    title: "ช่วยเหลือ",
    howToUse: "วิธีใช้งาน",
    faq: "คำถามที่พบบ่อย",
    tutorial: "บทเรียน",
    contactUs: "ติดต่อเรา",
    documentation: "เอกสารประกอบ",
    community: "ชุมชน",
    support: "การสนับสนุน",
  },

  // Features
  features: {
    title: "คุณสมบัติ",
    voiceChat: "แชทด้วยเสียง",
    textChat: "แชทด้วยข้อความ",
    realtime: "เรียลไทม์",
    ai: "ปัญญาประดิษฐ์",
    multiLanguage: "หลายภาษา",
    secure: "ปลอดภัย",
    fast: "รวดเร็ว",
    reliable: "เชื่อถือได้",
  },

  // Toast messages
  toast: {
    welcome: "ยินดีต้อนรับ!",
    goodbye: "ลาก่อน!",
    error: "เกิดข้อผิดพลาด",
    warning: "คำเตือน",
    info: "ข้อมูล",
    success: "สำเร็จ",
  },

  // Placeholders
  placeholders: {
    search: "ค้นหา...",
    typeMessage: "พิมพ์ข้อความ...",
    enterText: "ป้อนข้อความ...",
    optional: "ไม่บังคับ",
    required: "จำเป็น",
  },

  // Actions
  actions: {
    retry: "ลองใหม่",
    undo: "เลิกทำ",
    redo: "ทำซ้ำ",
    copy: "คัดลอก",
    paste: "วาง",
    cut: "ตัด",
    selectAll: "เลือกทั้งหมด",
    clear: "ล้าง",
    reset: "รีเซ็ต",
    refresh: "รีเฟรช",
    download: "ดาวน์โหลด",
    upload: "อัปโหลด",
    share: "แชร์",
    export: "ส่งออก",
    import: "นำเข้า",
  },

  // Status
  status: {
    online: "ออนไลน์",
    offline: "ออฟไลน์",
    away: "ไม่อยู่",
    busy: "ไม่ว่าง",
    active: "ใช้งานอยู่",
    inactive: "ไม่ได้ใช้งาน",
    available: "พร้อมใช้งาน",
    unavailable: "ไม่พร้อมใช้งาน",
  },

  // Accessibility
  accessibility: {
    menu: "เมนู",
    skipToContent: "ข้ามไปยังเนื้อหา",
    openMenu: "เปิดเมนู",
    closeMenu: "ปิดเมนู",
    toggleMenu: "สลับเมนู",
    loading: "กำลังโหลด",
    error: "ข้อผิดพลาด",
    closeDialog: "ปิดไดอะล็อก",
    previousPage: "หน้าก่อนหน้า",
    nextPage: "หน้าถัดไป",
  },

  // Privacy and data
  privacy: {
    title: "ความเป็นส่วนตัวและข้อมูล",
    dataCollection: "การเก็บรวบรวมข้อมูล",
    dataCollectionInfo: "เราเก็บรวบรวมเฉพาะข้อมูลที่จำเป็นเพื่อให้บริการของเรา",
    dataStorage: "การจัดเก็บข้อมูล",
    dataStorageInfo: "การสนทนาของคุณถูกจัดเก็บอย่างปลอดภัย",
    dataDeletion: "การลบข้อมูล",
    dataDeletionInfo: "คุณสามารถลบข้อมูลของคุณได้ทุกเมื่อ",
    privacyPolicy: "นโยบายความเป็นส่วนตัว",
    termsOfService: "เงื่อนไขการให้บริการ",
  },

  // Empty States
  empty: {
    noMessages: "ยังไม่มีข้อความ",
    noConversations: "ไม่พบการสนทนา",
    noResults: "ไม่พบผลลัพธ์",
    noNotifications: "ไม่มีการแจ้งเตือน",
    noHistory: "ไม่มีประวัติ",
  },

  // Voice-Enabled Chatbot Specific Features
  voiceChatbot: {
    // Introduction
    welcomeVoice: "ยินดีต้อนรับสู่แชทที่เปิดใช้งานเสียง! คุณสามารถพูดหรือพิมพ์ได้",
    firstTimeVoice: "ใช้เสียงครั้งแรก? แตะไมโครโฟนเพื่อเริ่มต้น",
    tryVoice: "ลองแชทด้วยเสียงเพื่อประสบการณ์การสนทนาที่เป็นธรรมชาติ",

    // Instructions
    howToUseVoice: "วิธีใช้งานแชทด้วยเสียง",
    step1Voice: "1. แตะปุ่มไมโครโฟน",
    step2Voice: "2. พูดข้อความของคุณอย่างชัดเจน",
    step3Voice: "3. ฉันจะตอบกลับด้วยเสียงและข้อความ",

    // Voice Features
    voiceFeatures: "คุณสมบัติด้านเสียง",
    handsFree: "การสนทนาแบบแฮนด์ฟรี",
    naturalSpeech: "การรู้จำเสียงพูดแบบธรรมชาติ",
    expressiveVoice: "เสียง AI ที่แสดงออก",
    multiLanguage: "รองรับหลายภาษา",
    realTimeTranscription: "การถอดความเรียลไทม์",

    // Voice Modes
    voiceModeStandard: "โหมดเสียงมาตรฐาน",
    voiceModeUltraFast: "โหมดเสียงเร็วมาก (Pipecat)",
    voiceModeOffline: "โหมดเสียงออฟไลน์",
    voiceModeStreaming: "โหมดเสียงสตรีมมิ่ง",

    // Interaction Types
    voiceOnly: "เสียงเท่านั้น",
    textOnly: "ข้อความเท่านั้น",
    voiceAndText: "เสียง + ข้อความ",
    multimodal: "แชทหลายรูปแบบ",

    // Voice Personality
    voicePersonality: "บุคลิกภาพเสียง",
    friendly: "เป็นมิตรและสบายๆ",
    professional: "เป็นมืออาชีพและชัดเจน",
    enthusiastic: "กระตือรือร้นและมีพลัง",
    calm: "สงบและผ่อนคลาย",

    // Advanced Features
    voiceInterruption: "ขัดจังหวะโดยการพูด",
    voiceContext: "การรับรู้บริบทเสียง",
    emotionDetection: "การตรวจจับอารมณ์",
    sentimentAnalysis: "การวิเคราะห์ความรู้สึก",
    conversationMemory: "ความจำการสนทนา",

    // Voice Analytics
    voiceUsage: "สถิติการใช้งานเสียง",
    voiceTime: "เวลาการสนทนาด้วยเสียงทั้งหมด",
    voiceMessages: "ข้อความเสียงที่ส่ง",
    speechAccuracy: "ความแม่นยำในการรู้จำเสียง",
    responseTime: "เวลาตอบกลับเฉลี่ย",

    // Voice Privacy
    voicePrivacy: "ความเป็นส่วนตัวและความปลอดภัยด้านเสียง",
    voiceDataInfo: "ข้อมูลเสียงของคุณถูกประมวลผลอย่างปลอดภัย",
    noRecordingStorage: "การบันทึกเสียงไม่ได้ถูกจัดเก็บถาวร",
    privacyMode: "โหมดความเป็นส่วนตัว: การประมวลผลเสียงบนอุปกรณ์",

    // Voice Quality Indicators
    excellentQuality: "คุณภาพเสียงยอดเยี่ยม",
    goodQuality: "คุณภาพเสียงดี",
    fairQuality: "คุณภาพเสียงพอใช้",
    poorQuality: "คุณภาพเสียงแย่ - ตรวจสอบไมโครโฟน",

    // Troubleshooting
    voiceTroubleshooting: "การแก้ไขปัญหาเสียง",
    cantHearMe: "ได้ยินฉันไหม?",
    checkMicrophone: "ตรวจสอบการตั้งค่าไมโครโฟนของคุณ",
    cantHearYou: "ไม่ได้ยิน AI?",
    checkSpeakers: "ตรวจสอบการตั้งค่าลำโพงของคุณ",
    backgroundNoise: "เสียงรบกวนมากเกินไป",
    moveToQuiet: "ย้ายไปยังสถานที่เงียบกว่า",

    // Voice Feedback
    goodVoiceInput: "ดีมาก! ฉันได้ยินคุณชัดเจน",
    unclearVoiceInput: "ขออภัย ฉันไม่เข้าใจ คุณช่วยพูดอีกครั้งได้ไหม?",
    partialRecognition: "ฉันได้ยินบางส่วน: '{text}'",
    confirmVoiceInput: "คุณพูดว่า: '{text}'?",

    // Conversation Management
    saveVoiceConversation: "บันทึกการสนทนาด้วยเสียง",
    exportVoiceChat: "ส่งออกแชทด้วยเสียง",
    shareVoiceChat: "แชร์แชทด้วยเสียง",
    deleteVoiceHistory: "ลบประวัติเสียง",

    // Voice Shortcuts
    voiceShortcuts: "ทางลัดเสียง",
    sayStop: "พูด 'หยุด' เพื่อหยุดการพูด",
    sayRepeat: "พูด 'ซ้ำ' เพื่อฟังอีกครั้ง",
    sayHelp: "พูด 'ช่วยเหลือ' สำหรับความช่วยเหลือ",
    sayClear: "พูด 'ล้าง' เพื่อเริ่มใหม่",

    // Browser Support
    voiceBrowserSupport: "การรองรับเบราว์เซอร์สำหรับเสียง",
    fullySupported: "รองรับอย่างสมบูรณ์ใน Chrome, Edge, Safari",
    partialSupport: "รองรับบางส่วนใน Firefox",
    notSupported: "ไม่รองรับในเบราว์เซอร์นี้",
    updateBrowser: "อัปเดตเบราว์เซอร์ของคุณสำหรับคุณสมบัติเสียง",

    // Performance
    voicePerformance: "ประสิทธิภาพเสียง",
    optimized: "ปรับให้เหมาะสมสำหรับเสียงเรียลไทม์",
    lowLatency: "ความหน่วงต่ำ: การตอบกลับ <500ms",
    streaming: "การตอบกลับเสียงแบบสตรีมมิ่ง",
    instantFeedback: "การตอบรับทันที",
  },
} as const;
