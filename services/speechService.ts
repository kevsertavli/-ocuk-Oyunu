export const speak = (text: string, onStart?: () => void, onEnd?: () => void) => {
  if (!('speechSynthesis' in window)) return;

  // Cancel any existing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.9; // Slightly slower for kids
  utterance.pitch = 1.1; // Slightly higher pitch for friendliness

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;

  // Try to find a Turkish voice
  const voices = window.speechSynthesis.getVoices();
  const turkishVoice = voices.find(v => v.lang.includes('tr'));
  if (turkishVoice) {
    utterance.voice = turkishVoice;
  }

  window.speechSynthesis.speak(utterance);
};

export const startListening = (onResult: (text: string) => void) => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    console.warn("Speech recognition not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'tr-TR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event: any) => {
    const text = event.results[0][0].transcript;
    console.log("Duyulan metin:", text);
    onResult(text);
  };

  recognition.onerror = (event: any) => {
    console.error("Speech recognition error", event.error);
  };

  recognition.start();
};