import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { useLanguage } from '@/hooks/useLanguage';
import { Mic, Volume2, RefreshCw } from 'lucide-react';

export default function TestVoice() {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [detectedLang, setDetectedLang] = useState('en');
  const [recognitionRef, setRecognitionRef] = useState<any>(null);
  const [testText, setTestText] = useState('');

  const {
    speak,
    stop,
    isSpeaking,
    voices,
    isSupported: isTTSSupported,
    isVoiceReady
  } = useSpeechSynthesis();

  const {
    currentLanguage,
    changeLanguage,
    getSpeechRecognitionLocale,
    findVoiceForLanguage,
    getLanguageDisplayName,
    getLanguageFlag
  } = useLanguage();

  // Test phrases for each language
  const testPhrases: Record<string, string> = {
    en: 'Hello! How are you today? This is a test of English speech synthesis.',
    th: 'สวัสดีครับ วันนี้เป็นอย่างไรบ้าง นี่คือการทดสอบเสียงพูดภาษาไทย',
    es: '¡Hola! ¿Cómo estás? Esta es una prueba de síntesis de voz en español.',
    fr: 'Bonjour! Comment allez-vous? Ceci est un test de synthèse vocale française.',
    de: 'Hallo! Wie geht es dir? Dies ist ein Test der deutschen Sprachsynthese.',
    zh: '你好！你今天怎么样？这是中文语音合成测试。',
    ja: 'こんにちは！お元気ですか？これは日本語音声合成のテストです。',
    ko: '안녕하세요! 오늘 어떠세요? 이것은 한국어 음성 합성 테스트입니다.',
    ar: 'مرحبا! كيف حالك اليوم؟ هذا اختبار لتوليف الكلام العربي.',
    pt: 'Olá! Como você está? Este é um teste de síntese de fala em português.',
    ru: 'Привет! Как дела? Это тест синтеза русской речи.',
    hi: 'नमस्ते! आज आप कैसे हैं? यह हिंदी वाक् संश्लेषण का परीक्षण है।',
    it: 'Ciao! Come stai? Questo è un test di sintesi vocale italiana.',
  };

  // Initialize speech recognition
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = getSpeechRecognitionLocale();

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);

      // Detect language
      const hasThaiCharacters = /[\u0E00-\u0E7F]/.test(text);
      const hasChineseCharacters = /[\u4E00-\u9FFF]/.test(text);
      const hasJapaneseCharacters = /[\u3040-\u309F\u30A0-\u30FF]/.test(text);
      const hasKoreanCharacters = /[\uAC00-\uD7AF]/.test(text);
      const hasArabicCharacters = /[\u0600-\u06FF]/.test(text);

      if (hasThaiCharacters) setDetectedLang('th');
      else if (hasChineseCharacters) setDetectedLang('zh');
      else if (hasJapaneseCharacters) setDetectedLang('ja');
      else if (hasKoreanCharacters) setDetectedLang('ko');
      else if (hasArabicCharacters) setDetectedLang('ar');
      else setDetectedLang('en');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    setRecognitionRef(recognition);
  }, [getSpeechRecognitionLocale]);

  // Update recognition language when currentLanguage changes
  useEffect(() => {
    if (recognitionRef) {
      recognitionRef.lang = getSpeechRecognitionLocale();
      console.log(`🔄 Recognition language updated to: ${recognitionRef.lang}`);
    }
  }, [currentLanguage, recognitionRef, getSpeechRecognitionLocale]);

  const handleStartListening = () => {
    if (recognitionRef && !isListening) {
      try {
        recognitionRef.start();
        setIsListening(true);
        setTranscript('');
        setDetectedLang('en');
      } catch (e) {
        console.error('Recognition start error:', e);
      }
    }
  };

  const handleStopListening = () => {
    if (recognitionRef && isListening) {
      recognitionRef.stop();
      setIsListening(false);
    }
  };

  const handleTestTTS = () => {
    const text = testText || testPhrases[currentLanguage] || testPhrases.en;
    speak(text);
  };

  const handleQuickTest = (lang: string) => {
    changeLanguage(lang as any);
    setTimeout(() => {
      speak(testPhrases[lang]);
    }, 100);
  };

  // Get voices for current language
  const currentLangVoices = voices.filter(v =>
    v.lang.startsWith(currentLanguage) ||
    v.name.toLowerCase().includes(currentLanguage)
  );

  const selectedVoice = findVoiceForLanguage(voices, currentLanguage as any);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">🎤 Voice & Language Detection Test</h1>
          <p className="text-muted-foreground">Debug page for testing speech recognition and synthesis</p>
        </div>

        {/* Language Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Language Selection</CardTitle>
            <CardDescription>Current language affects both recognition and synthesis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Select value={currentLanguage} onValueChange={(v) => changeLanguage(v as any)}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">🇺🇸 English</SelectItem>
                  <SelectItem value="th">🇹🇭 ไทย (Thai)</SelectItem>
                  <SelectItem value="es">🇪🇸 Español</SelectItem>
                  <SelectItem value="fr">🇫🇷 Français</SelectItem>
                  <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                  <SelectItem value="zh">🇨🇳 中文</SelectItem>
                  <SelectItem value="ja">🇯🇵 日本語</SelectItem>
                  <SelectItem value="ko">🇰🇷 한국어</SelectItem>
                  <SelectItem value="pt">🇵🇹 Português</SelectItem>
                  <SelectItem value="ru">🇷🇺 Русский</SelectItem>
                  <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                  <SelectItem value="hi">🇮🇳 हिन्दी</SelectItem>
                  <SelectItem value="it">🇮🇹 Italiano</SelectItem>
                </SelectContent>
              </Select>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {getLanguageFlag()} {getLanguageDisplayName()}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              Recognition Locale: <code className="bg-muted px-2 py-1 rounded">{getSpeechRecognitionLocale()}</code>
            </div>
          </CardContent>
        </Card>

        {/* Speech Recognition Test */}
        <Card>
          <CardHeader>
            <CardTitle>Speech Recognition Test</CardTitle>
            <CardDescription>Test speech-to-text in selected language</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button
                onClick={handleStartListening}
                disabled={isListening}
                className="flex-1"
              >
                <Mic className="mr-2 h-4 w-4" />
                Start Listening
              </Button>
              <Button
                onClick={handleStopListening}
                disabled={!isListening}
                variant="destructive"
                className="flex-1"
              >
                Stop
              </Button>
            </div>

            {isListening && (
              <div className="bg-destructive/10 text-destructive p-4 rounded-lg text-center animate-pulse">
                🎤 Listening... Speak now in {getLanguageDisplayName()}
              </div>
            )}

            {transcript && (
              <div className="space-y-2">
                <div className="font-semibold flex items-center gap-2">
                  Transcript:
                  <Badge>Detected: {detectedLang.toUpperCase()}</Badge>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  {transcript}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Text-to-Speech Test */}
        <Card>
          <CardHeader>
            <CardTitle>Text-to-Speech Test</CardTitle>
            <CardDescription>
              {isTTSSupported ? 'Test speech synthesis in selected language' : '❌ TTS not supported'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Test Text:</label>
              <textarea
                className="w-full h-24 p-3 border rounded-lg bg-background"
                placeholder={testPhrases[currentLanguage] || 'Enter text to speak...'}
                value={testText}
                onChange={(e) => setTestText(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleTestTTS}
                disabled={isSpeaking || !isTTSSupported}
                className="flex-1"
              >
                <Volume2 className="mr-2 h-4 w-4" />
                Speak Text
              </Button>
              <Button
                onClick={stop}
                disabled={!isSpeaking}
                variant="destructive"
                className="flex-1"
              >
                Stop Speaking
              </Button>
            </div>

            {isSpeaking && (
              <div className="bg-primary/10 text-primary p-4 rounded-lg text-center animate-pulse">
                🔊 Speaking in {getLanguageDisplayName()}...
              </div>
            )}

            <div className="space-y-2">
              <div className="font-semibold">Selected Voice:</div>
              <div className="bg-muted p-3 rounded-lg">
                {selectedVoice ? (
                  <div>
                    <div className="font-mono text-sm">{selectedVoice.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Language: {selectedVoice.lang} |
                      {selectedVoice.localService ? ' Local' : ' Remote'} |
                      {selectedVoice.default ? ' Default' : ''}
                    </div>
                  </div>
                ) : (
                  <div className="text-destructive">❌ No voice found for {currentLanguage}</div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold">Available Voices for {getLanguageDisplayName()} ({currentLangVoices.length}):</div>
              {currentLangVoices.length > 0 ? (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {currentLangVoices.map((voice, i) => (
                    <div key={i} className="text-xs bg-muted p-2 rounded font-mono">
                      {voice.name} ({voice.lang})
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded">
                  No specific voices found for {currentLanguage}. Using browser default.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Test Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Language Tests</CardTitle>
            <CardDescription>Click to test TTS in different languages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <Button onClick={() => handleQuickTest('en')} variant="outline" size="sm">
                🇺🇸 English
              </Button>
              <Button onClick={() => handleQuickTest('th')} variant="outline" size="sm">
                🇹🇭 Thai
              </Button>
              <Button onClick={() => handleQuickTest('es')} variant="outline" size="sm">
                🇪🇸 Spanish
              </Button>
              <Button onClick={() => handleQuickTest('fr')} variant="outline" size="sm">
                🇫🇷 French
              </Button>
              <Button onClick={() => handleQuickTest('de')} variant="outline" size="sm">
                🇩🇪 German
              </Button>
              <Button onClick={() => handleQuickTest('zh')} variant="outline" size="sm">
                🇨🇳 Chinese
              </Button>
              <Button onClick={() => handleQuickTest('ja')} variant="outline" size="sm">
                🇯🇵 Japanese
              </Button>
              <Button onClick={() => handleQuickTest('ko')} variant="outline" size="sm">
                🇰🇷 Korean
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-semibold">TTS Supported:</div>
                <div>{isTTSSupported ? '✅ Yes' : '❌ No'}</div>
              </div>
              <div>
                <div className="font-semibold">Voices Loaded:</div>
                <div>{isVoiceReady ? `✅ ${voices.length} voices` : '⏳ Loading...'}</div>
              </div>
              <div>
                <div className="font-semibold">STT Supported:</div>
                <div>{recognitionRef ? '✅ Yes' : '❌ No'}</div>
              </div>
              <div>
                <div className="font-semibold">Current Language:</div>
                <div>{currentLanguage.toUpperCase()}</div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="font-semibold mb-2">Browser:</div>
              <div className="font-mono text-xs">{navigator.userAgent}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
