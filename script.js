const verse = 'Sobre todas las cosas cuida tu corazón, porque este determina el rumbo de tu vida.';
const scenes = [...document.querySelectorAll('.scene')];
const poster = document.querySelector('#poster');
const progressBar = document.querySelector('#progressBar');
const timer = document.querySelector('#timer');
const typedVerse = document.querySelector('#typedVerse');
const replayBtn = document.querySelector('#replayBtn');
const copyBtn = document.querySelector('#copyBtn');
const toast = document.querySelector('#toast');

const sceneDurations = [2400, 2300, 2600, 2400, 2300, 4200];
const totalDuration = sceneDurations.reduce((sum, duration) => sum + duration, 0);

let sceneTimeout;
let typingTimeout;
let animationFrame;
let startedAt = 0;
let currentScene = 0;
let sparkInterval;

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `00:${String(seconds).padStart(2, '0')}`;
}

function setScene(index) {
  scenes.forEach((scene, sceneIndex) => {
    scene.classList.toggle('is-active', sceneIndex === index);
    scene.classList.toggle('is-exiting', sceneIndex < index && sceneIndex !== scenes.length - 1);
  });

  currentScene = index;

  if (index === scenes.length - 1) {
    typeVerse();
  } else {
    clearTimeout(typingTimeout);
    typedVerse.textContent = '';
  }
}

function scheduleScenes(index = 0) {
  clearTimeout(sceneTimeout);
  setScene(index);

  if (index < scenes.length - 1) {
    sceneTimeout = setTimeout(() => scheduleScenes(index + 1), sceneDurations[index]);
  }
}

function updateProgress() {
  const elapsed = Math.min(Date.now() - startedAt, totalDuration);
  const percentage = (elapsed / totalDuration) * 100;

  progressBar.style.width = `${percentage}%`;
  timer.textContent = formatTime(elapsed);

  if (elapsed < totalDuration) {
    animationFrame = requestAnimationFrame(updateProgress);
  }
}

function typeVerse(characterIndex = 0) {
  clearTimeout(typingTimeout);

  if (characterIndex === 0) {
    typedVerse.textContent = '';
  }

  if (characterIndex <= verse.length) {
    typedVerse.textContent = verse.slice(0, characterIndex);
    typingTimeout = setTimeout(() => typeVerse(characterIndex + 1), 34);
  }
}

function createSpark() {
  const spark = document.createElement('span');
  const size = Math.random() * 4 + 2;
  const x = Math.random() * 100;
  const y = Math.random() * 100;
  const dx = (Math.random() - 0.5) * 120;
  const dy = (Math.random() - 0.5) * 120;
  const life = Math.random() * 2 + 1.6;

  spark.className = 'spark';
  spark.style.setProperty('--size', `${size}px`);
  spark.style.setProperty('--x', `${x}%`);
  spark.style.setProperty('--y', `${y}%`);
  spark.style.setProperty('--dx', `${dx}px`);
  spark.style.setProperty('--dy', `${dy}px`);
  spark.style.setProperty('--life', `${life}s`);

  poster.appendChild(spark);
  setTimeout(() => spark.remove(), life * 1000);
}

function startSparks() {
  clearInterval(sparkInterval);
  sparkInterval = setInterval(() => {
    createSpark();
    if (Math.random() > 0.55) createSpark();
  }, 380);
}

function restartExperience() {
  clearTimeout(sceneTimeout);
  clearTimeout(typingTimeout);
  cancelAnimationFrame(animationFrame);

  startedAt = Date.now();
  progressBar.style.width = '0%';
  timer.textContent = '00:00';
  typedVerse.textContent = '';

  scenes.forEach((scene) => scene.classList.remove('is-active', 'is-exiting'));
  scheduleScenes(0);
  updateProgress();
  startSparks();
}

async function copyVerse() {
  const text = `Proverbios 4:23 NTV — “${verse}”`;

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    const temporaryTextArea = document.createElement('textarea');
    temporaryTextArea.value = text;
    temporaryTextArea.setAttribute('readonly', '');
    temporaryTextArea.style.position = 'fixed';
    temporaryTextArea.style.opacity = '0';
    document.body.appendChild(temporaryTextArea);
    temporaryTextArea.select();
    document.execCommand('copy');
    temporaryTextArea.remove();
  }

  toast.classList.add('is-visible');
  setTimeout(() => toast.classList.remove('is-visible'), 1700);
}

replayBtn.addEventListener('click', restartExperience);
copyBtn.addEventListener('click', copyVerse);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && currentScene === scenes.length - 1) {
    typeVerse();
  }
});

restartExperience();
