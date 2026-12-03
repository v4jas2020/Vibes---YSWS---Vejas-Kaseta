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

    robotics: () => {
        const lab = document.querySelector('#robotics-lab');

        if (lab.hidden) {
            document.querySelector('#robotics-toggle').click();
        }

        terminal.hidden = true;

        lab.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    },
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
(() => {
    const lab = document.querySelector('#robotics-lab');
    const canvas = document.querySelector('#robot-arena');
    const toggle = document.querySelector('#robotics-toggle');
    if (!lab || !canvas || !toggle) return;
    const card = lab.closest('.robotics-card');
    const ctx = canvas.getContext('2d');
    const status = document.querySelector('#robot-status');
    const rpm = document.querySelector('#robot-rpm');
    const distance = document.querySelector('#robot-distance');
    const edge = document.querySelector('#robot-edge');
    const speed = document.querySelector('#robot-speed');
    const arena = {
        x: 300,
        y: 180,
        radius: 150
    };
    let mode = 'stop';
    let motorRPM = 0;
    let lastTime = 0;
    let escapeTime = 0;
    let frame = null;
    let robot, enemy;
    function reset() {
        robot = { x: 230, y: 180, angle: -1 };
        enemy = { x: 370, y: 200, angle: 0 };
        mode = 'stop';
        motorRPM = 0;
        escapeTime = 0;
        status.textContent = 'STANDBY';
    }
    reset();
    function move(body, velocity, dt) {
        body.x += Math.cos(body.angle) * velocity * dt;
        body.y += Math.sin(body.angle) * velocity * dt;
    }
    function targetDistance() {
        return Math.hypot(
            enemy.x - robot.x,
            enemy.y - robot.y
        );
    }
    function targetAngle() {
        return Math.atan2(
            enemy.y - robot.y,
            enemy.x - robot.x
        );
    }
    function angleDifference(a, b) {
        return Math.atan2(
            Math.sin(a - b),
            Math.cos(a - b)
        );
    }
    function nearEdge() {
        return Math.hypot(
            robot.x - arena.x,
            robot.y - arena.y
        ) > arena.radius - 25;
    }
    function update(dt) {
        const power = Number(speed.value) / 100;
        motorRPM = 0;
        if (mode === 'stop' || mode === 'victory') return;
        if (nearEdge() && escapeTime <= 0) {
            escapeTime = 0.8;
        }
        if (escapeTime > 0) {
            escapeTime -= dt;
            status.textContent = 'EDGE DETECTED';
            motorRPM = 80 * power;
            robot.angle = Math.atan2(
                arena.y - robot.y,
                arena.x - robot.x
            );
            move(robot, 65 * power, dt);
            return;
        }
        const angle = targetAngle();
        const detected =
            targetDistance() < 180 &&
            Math.abs(angleDifference(
                angle, robot.angle
            )) < 0.4;
        const attacking =
            mode === 'attack' ||
            (mode === 'auto' && detected);
        if (attacking) {
            status.textContent = 'ATTACKING';
            robot.angle = angle;
            motorRPM = 200 * power;
            move(robot, 130 * power, dt);
            const gap = targetDistance();
            if (gap < 35) {
                enemy.x = robot.x +
                    Math.cos(angle) * 35;

                enemy.y = robot.y +
                    Math.sin(angle) * 35;
            }
        } else {
            status.textContent = 'SEARCHING';

            motorRPM = 80 * power;
            robot.angle += dt * 2.5 * power;
        }
        const enemyEdge = Math.hypot(
            enemy.x - arena.x,
            enemy.y - arena.y
        );
        if (enemyEdge > arena.radius) {
            mode = 'victory';
            motorRPM = 0;
            status.textContent = 'VICTORY!';
        }
    }
    function drawGrid() {
        ctx.strokeStyle = '#182a40';
        ctx.lineWidth = 1;

        for (let x = 0; x < canvas.width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    function drawArena() {
        ctx.beginPath();
        ctx.arc(
            arena.x,
            arena.y,
            arena.radius,
            0,
            Math.PI * 2
        );
        ctx.fillStyle = '#19283c';
        ctx.fill();
        ctx.strokeStyle = '#dce7f3';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#8299b2';
        ctx.fillRect(250, 160, 4, 40);
        ctx.fillRect(350, 160, 4, 40);
    }
    function drawRobot(body, color, sensor) {
        ctx.save();
        ctx.translate(body.x, body.y);
        ctx.rotate(body.angle);
        if (sensor) {
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.arc(18, 0, 180, -0.4, 0.4);
            ctx.closePath();
            ctx.fillStyle = 'rgba(90, 180, 255, 0.08)';
            ctx.fill();
            ctx.strokeStyle =
                'rgba(90, 180, 255, 0.18)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        ctx.fillStyle = '#080d16';
        ctx.fillRect(-13, -20, 26, 7);
        ctx.fillRect(-13, 13, 26, 7);
        ctx.fillStyle = color;
        ctx.fillRect(-17, -14, 34, 28);
        ctx.fillStyle = '#b7c8db';
        ctx.fillRect(13, -14, 7, 28);
        ctx.fillStyle = '#162d45';
        ctx.fillRect(-8, -8, 15, 16);
        ctx.fillStyle = '#d8eaff';
        ctx.fillRect(8, -6, 5, 5);
        ctx.fillRect(8, 2, 5, 5);
        ctx.restore();
    }
    function draw() {
        ctx.clearRect(
            0, 0, canvas.width, canvas.height
        );
        drawGrid();
        drawArena();
        drawRobot(enemy, '#bd6262', false);
        drawRobot(robot, '#589dec', true);
        rpm.textContent = Math.round(motorRPM);
        distance.textContent =
            (targetDistance() / 4).toFixed(1);
        edge.textContent =
            nearEdge() ? 'DETECTED' : 'CLEAR';
    }
    function animate(time) {
        if (lab.hidden) {
            frame = null;
            return;
        }
        const dt = lastTime
            ? Math.min((time - lastTime) / 1000, 0.05)
            : 0;
        lastTime = time;
        update(dt);
        draw();
        frame = requestAnimationFrame(animate);
    }
    function toggleLab() {
        lab.hidden = !lab.hidden;
        card.classList.toggle(
            'lab-open', !lab.hidden
        );
        toggle.textContent = lab.hidden
            ? 'Open Robotics Lab'
            : 'Close Robotics Lab';
        if (!lab.hidden) {
            lastTime = 0;
            if (frame === null) {
                frame = requestAnimationFrame(animate);
            }
        } else {
            cancelAnimationFrame(frame);
            frame = null;
        }
    }
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      toggleLab();
      console.log("Robotics Lab opened:", !lab.hidden);
    });
    lab.querySelectorAll('[data-robot-mode]')
        .forEach(button => {
            button.addEventListener('click', () => {
                const selected = button.dataset.robotMode;
                if (selected === 'reset') {
                    reset();
                    return;
                }
                mode = selected;
                if (mode === 'stop') {
                    status.textContent = 'STANDBY';
                    motorRPM = 0;
                    escapeTime = 0;
                }
            });
        });

})();


