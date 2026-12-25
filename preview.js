const menu = document.querySelector('.menu');
const navigation = document.querySelector('nav');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
navigation.onclick = () => menu.setAttribute('aria-expanded', 'false');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const { topics, modules } = window.COURSE_DATA;
document.querySelector('#total').textContent = topics.length;
function updateStart() {
  let last;
  try {
    last = JSON.parse(localStorage.getItem('ml-atlas-progress-v1'))?.lastTopic;
  } catch {
    // Browsers may restrict local storage for local files.
  }
  const resume = topics.find(topic => topic.id === last);
  const start = document.querySelector('#start');
  start.textContent = resume ? '继续学习' : '开始学习';
  start.href = 'index.html#/topic/' + (resume || topics[0]).id;
}
window.addEventListener('pageshow', updateStart);

const logo = document.querySelector('.brand canvas').getContext('2d');
logo.lineWidth = 4.5;
logo.strokeStyle = '#23221c';
for (let i = 0; i < 12; i++) {
  logo.beginPath();
  logo.ellipse(64, 64, 59, 21, i * Math.PI / 12, 0, 2 * Math.PI);
  logo.stroke();
}

// Draw small mathematical plates for the six stages.
function drawPlate(canvas, stage) {
  const pen = canvas.getContext('2d');
  pen.scale(3, 3);
  pen.translate(70, 45);
  pen.strokeStyle = '#34352e';
  pen.lineWidth = .8;
  const tau = 2 * Math.PI;
  function line(points) {
    pen.beginPath();
    for (const [x, y] of points) pen.lineTo(x, y);
    pen.stroke();
  }
  function dot(x, y) {
    pen.fillStyle = '#bf4d2c';
    pen.beginPath();
    pen.arc(x, y, 3, 0, tau);
    pen.fill();
  }
  switch (stage) {
    case 'prep':
      for (let i = -6; i <= 6; i++) {
        for (const sign of [-1, 1]) {
          const points = [];
          for (let j = -12; j <= 12; j++) {
            points.push([sign * (5 * i + 2.5 * j), 13 + 1.8 * j - 3.6 * i - j * j / 6]);
          }
          line(points);
        }
      }
      dot(0, 13);
      break;
    case 'foundations':
      for (let i = 1; i <= 9; i++) {
        const points = [];
        for (let x = -60; x <= 60; x++) {
          points.push([x, 31 - i * 7.8 * Math.exp(-x * x / (5200 - 520 * i))]);
        }
        line(points);
      }
      dot(0, -39);
      break;
    case 'classic':
      for (let i = 0; i < 11; i++) {
        pen.beginPath();
        pen.ellipse(-20 + i * 4, 0, 40, 14, -.95 + i * .19, 0, tau);
        pen.stroke();
      }
      dot(36, 23);
      break;
    case 'deep':
      for (let x = -50; x < 50; x += 50) {
        for (let y = -32; y <= 32; y += 16) {
          for (let z = -32; z <= 32; z += 16) line([[x, y], [x + 50, z]]);
        }
      }
      dot(0, 0);
      break;
    case 'rl':
      for (let i = 1; i <= 9; i++) {
        pen.beginPath();
        pen.ellipse(0, 0, 6 * i, 4 * i, -.3, 0, tau);
        pen.stroke();
      }
      line([[-52, -28], [27, 11], [-12, -4], [0, 0]]);
      dot(-52, -28);
      break;
    case 'engineering':
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 6;
        line([[x, -36], [x + 22, -20], [x - 22, 20], [x, 36], [x + 22, -20]]);
      }
      dot(22, -20);
  }
}

for (const stage of modules) {
  const chapters = topics.filter(topic => topic.module === stage.id);
  const details = document.createElement('details');
  details.innerHTML = `<summary>
    <div><small>STAGE ${stage.number}</small><strong>${stage.label}</strong></div>
    <canvas width="420" height="270" aria-hidden="true"></canvas>
  </summary>
  <div class="chapters">${chapters.map(topic =>
    `<a href="index.html#/topic/${topic.id}"><span>${topic.number}</span>${topic.title}</a>`
  ).join('')}</div>`;
  document.querySelector('#modules').append(details);
  drawPlate(details.querySelector('canvas'), stage.id);
}
