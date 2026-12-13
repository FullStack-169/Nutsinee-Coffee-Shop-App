// เพลงบรรเลงเบา ๆ สร้างเสียงด้วย Web Audio ไม่ต้องใช้ไฟล์เพลง
const notes = [523, 659, 784, 659, 587, 698, 880, 698, 494, 587, 784, 587, 523, 659, 784, 1047];
let audio = null;
let timer = null;
let step = 0;

function playNote() {
  const osc = audio.createOscillator(); // ตัวสร้างเสียง
  const volume = audio.createGain(); // ตัวคุมความดัง
  osc.frequency.value = notes[step++ % notes.length];
  volume.gain.setValueAtTime(0.06, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 1.2); // ค่อย ๆ จางลง
  osc.connect(volume).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 1.2);
}

// เบราว์เซอร์ไม่ให้เล่นเสียงเอง จึงต้องให้ผู้ใช้กดปุ่มก่อน
document.getElementById('music').onclick = (event) => {
  if (timer) {
    clearInterval(timer);
    timer = null;
    event.target.textContent = '🎵 เปิดเพลง';
    return;
  }
  audio = audio || new AudioContext();
  audio.resume();
  timer = setInterval(playNote, 500);
  event.target.textContent = '🔇 ปิดเพลง';
};
