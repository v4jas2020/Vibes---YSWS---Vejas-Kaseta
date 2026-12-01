const DEFAULT_THEME = 'light';
const THEME_STORAGE_KEY = 'snapshot-theme';
const themeButton = document.querySelector('.theme-toggle');
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === 'dark';
  themeButton.textContent = isDark ? '\u263c' : '\u263e';
  themeButton.setAttribute(
    'aria-label',
    `Switch to ${isDark ? 'light' : 'dark'} mode`
  );
}
let initialTheme = DEFAULT_THEME;
try {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    initialTheme = savedTheme;
  }
} catch {
}
setTheme(initialTheme);
themeButton.addEventListener('click', () => {
  const currentTheme = document.documentElement.dataset.theme;
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
  }
});
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  navigation.classList.toggle('open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});
navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMenu();
  }
});
const desktopScreen = window.matchMedia('(min-width: 701px)');
desktopScreen.addEventListener('change', (event) => {
  if (event.matches) {
    closeMenu();
  }
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08
  });
  document.querySelectorAll('.reveal').forEach((section) => {
    observer.observe(section);
  });
  document.body.classList.add('js-ready');
}
document.querySelector('#year').textContent = new Date().getFullYear();

(() => {
  const card = document.querySelector('.pcb-card');
  const canvas = card?.querySelector('.pcb-background');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const mouse = { x: -1000, y: -1000 };
  let width, height, traces = [];
  function resize() {
    width = card.clientWidth;
    height = card.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    traces = [];
    for (let i = 0; i < 35; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const direction = Math.random() > 0.5 ? 1 : -1;
      const length = 20 + Math.random() * 70;
      traces.push({
        points: [
          [x, y],
          [x + length * direction, y],
          [x + (length + 20) * direction, y + 20],
          [x + (length + 20) * direction, y + 50]
        ],
        phase: Math.random() * Math.PI * 2
      });
    }
  }
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  card.addEventListener('pointerleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });
  function animate(time) {
    ctx.clearRect(0, 0, width, height);
    const dark =
      document.documentElement.dataset.theme === 'dark';
    const color = dark ? '90, 180, 255' : '20, 100, 220';
    for (const trace of traces) {
      const [x, y] = trace.points[0];
      const distance = Math.hypot(
        mouse.x - x,
        mouse.y - y
      );
      const proximity = Math.max(0, 1 - distance / 140);
      const pulse = (Math.sin(time / 700 + trace.phase) + 1) / 2;
      const alpha = 0.08 + pulse * 0.07 + proximity * 0.65;
      ctx.strokeStyle = `rgba(${color}, ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = `rgba(${color}, ${proximity})`;
      ctx.shadowBlur = proximity * 15;
      ctx.beginPath();
      trace.points.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      for (const point of [
        trace.points[0],
        trace.points[trace.points.length - 1]
      ]) {
        ctx.beginPath();
        ctx.arc(point[0], point[1], 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(animate);
  }
  new ResizeObserver(resize).observe(card);
  resize();
  requestAnimationFrame(animate);
})();

/* What is this secret code for something secret? sudo apt install opsec shh  */
(() => {
  const terminal = document.querySelector('#secret-terminal');
  const input = document.querySelector('#terminal-input');
  const output = document.querySelector('#terminal-output');

  function print(text) {
    const line = document.createElement('div');
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }
  function toggle() {
    terminal.hidden = !terminal.hidden;
    if (!terminal.hidden) input.focus();
  }
  document.addEventListener('keydown', e => {
    if (e.key === '`' || e.key === '~') {
      e.preventDefault();
      toggle();
    }
    if (e.key === 'Escape') {
      terminal.hidden = true;
    }
  });
  document.querySelector('#terminal-close')
    .addEventListener('click', toggle);
  const commands = {
    help: () => print(
      'Available commands:\n' +
      'help      - Show commands\n' +
      'about     - About me\n' +
      'skills    - My skills\n' +
      'github    - Open GitHub\n' +
      'theme     - Switch theme\n' +
      'clear     - Clear terminal\n' +
      'whoami    - Current user\n' +
      'exit      - Close terminal'
    ),
    about: () => print(
      "I'm Vejas, a developer and creator from Lithuania."
    ),
    skills: () => print(
      'HTML, CSS, JS, Python, Java, C++, PCB Design'
    ),
    github: () => window.open(
      'https://github.com/v4jas2020',
      '_blank',
      'noopener,noreferrer'
    ),
    theme: () => {
      document.querySelector('.theme-toggle').click();
      print('Theme changed.');
    },
    whoami: () => print('guest'), /* Who are u? */
    clear: () => output.replaceChildren(),
    exit: () => terminal.hidden = true,
    sudo: () => print('Permission denied. Nice try :3'),
    hackclub: () => print('Hack Club forever <3'),
    secret: () => print(
      'Achievement unlocked: Curious Developer.'
    ),
    'rm -rf /': () => print(
      'You cannot destroy my portfolio :3. Are you trying to delete french language pack?'
    )
  };
  const history = [];
  let historyIndex = 0;
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const cmd = input.value.trim().toLowerCase();
      if (!cmd) return;
      history.push(cmd);
      historyIndex = history.length;

      print('guest@vejas:~$ ' + cmd);
      input.value = '';

      if (Object.hasOwn(commands, cmd)) {
        commands[cmd]();
      } else {
        print('Command not found: ' + cmd);
      }
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] || '';
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || '';
    }
  });
})();


