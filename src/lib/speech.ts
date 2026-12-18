export function speakText(text: string, rate = 1, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) {
    throw new Error("Text-to-speech is not available in this Windows WebView environment.");
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = Math.min(2.5, Math.max(0.5, rate));
  utterance.onend = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return utterance;
}
export function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}