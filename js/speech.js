let run = 0,
  pending,
  guard;
export function stopSpeech() {
  run++;
  clearTimeout(guard);
  pending = null;
  try {
    window.speechSynthesis?.cancel();
  } catch {}
}
// 按设备已有的英语语音朗读。分段播放，防止长文本在部分移动设备中途停止。
export function speak(
  lines,
  { rate = 0.94, dialogue = false, onStart = () => {}, onEnd = () => {}, onError = () => {} } = {},
) {
  stopSpeech();
  const id = run;
  let failed = false;
  function fail() {
    if (id !== run || failed) return;
    failed = true;
    stopSpeech();
    onError();
  }
  try {
    const synth = window.speechSynthesis;
    if (!synth || !window.SpeechSynthesisUtterance) return fail();
    const voices = synth
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith('en'))
      .sort((a, b) => Number(b.localService) - Number(a.localService));
    const segments = lines.flatMap((line, i) =>
      (line.match(/[^.?!]+[.?!]+(?:["’”])?|[^.?!]+$/g) || [line]).map((t) => [t.trim(), i]),
    );
    function play(n) {
      if (id !== run) return;
      if (n === segments.length) {
        pending = null;
        onEnd();
        return;
      }
      const [text, i] = segments[n];
      const u = (pending = new SpeechSynthesisUtterance(text));
      const voice = voices[dialogue ? i % 2 : 0] || voices[0];
      u.lang = voice?.lang || 'en-US';
      if (voice) u.voice = voice;
      if (dialogue && i % 2) u.pitch = 1.1;
      u.rate = rate;
      u.onstart = () => {
        if (id === run) onStart();
      };
      u.onend = () => {
        if (id !== run) return;
        clearTimeout(guard);
        play(n + 1);
      };
      u.onerror = fail;
      guard = setTimeout(fail, Math.max(18000, (text.length * 180) / rate));
      synth.speak(u);
    }
    play(0);
  } catch {
    fail();
  }
}
window.addEventListener('pagehide', stopSpeech);
