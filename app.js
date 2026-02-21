const deviceConfig = {
  earbuds: {
    stats: {
      Battery: '78%',
      Case: '64%',
      Firmware: '2.4.1',
      Connection: 'Bluetooth 5.3'
    },
    settings: [
      { type: 'toggle', key: 'anc', label: 'Active Noise Cancellation', defaultValue: true },
      { type: 'toggle', key: 'spatialAudio', label: 'Spatial Audio', defaultValue: false },
      { type: 'range', key: 'touchSensitivity', label: 'Touch Sensitivity', defaultValue: 70 },
      {
        type: 'select',
        key: 'eq',
        label: 'EQ Preset',
        options: ['Balanced', 'Bass Boost', 'Vocal', 'Treble'],
        defaultValue: 'Balanced'
      }
    ],
    actions: ['Find my earbuds', 'Start fit test', 'Switch to transparency mode']
  },
  headphones: {
    stats: {
      Battery: '91%',
      Firmware: '5.0.0',
      Connection: 'USB-C / Bluetooth',
      Multipoint: 'Enabled'
    },
    settings: [
      { type: 'toggle', key: 'autoPause', label: 'Auto Pause', defaultValue: true },
      { type: 'toggle', key: 'windReduction', label: 'Wind Noise Reduction', defaultValue: true },
      { type: 'range', key: 'ambientMix', label: 'Ambient Mix', defaultValue: 40 },
      {
        type: 'select',
        key: 'buttonMode',
        label: 'Custom Button',
        options: ['ANC Toggle', 'Voice Assistant', 'Mute Mic'],
        defaultValue: 'ANC Toggle'
      }
    ],
    actions: ['Run cable mode diagnostics', 'Enable low-latency mode', 'Start hearing protection mode']
  }
};

const picker = document.getElementById('devicePicker');
const statsContainer = document.getElementById('deviceStats');
const form = document.getElementById('settingsForm');
const quickActions = document.getElementById('quickActions');
const saveButton = document.getElementById('saveButton');
const resetButton = document.getElementById('resetButton');

let selectedDevice = 'earbuds';
let state = {};

const cloneTemplate = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);

const initializeState = () => {
  state = Object.fromEntries(
    Object.entries(deviceConfig).map(([device, config]) => [
      device,
      Object.fromEntries(config.settings.map((setting) => [setting.key, setting.defaultValue]))
    ])
  );
};

const renderStats = () => {
  const stats = deviceConfig[selectedDevice].stats;
  statsContainer.innerHTML = '';
  Object.entries(stats).forEach(([label, value]) => {
    const item = document.createElement('div');
    item.className = 'stat-item';
    item.innerHTML = `<div class="stat-label">${label}</div><div class="stat-value">${value}</div>`;
    statsContainer.appendChild(item);
  });
};

const renderSettings = () => {
  form.innerHTML = '';
  const settings = deviceConfig[selectedDevice].settings;

  settings.forEach((setting) => {
    let field;

    if (setting.type === 'toggle') {
      field = cloneTemplate('toggleTemplate');
      field.querySelector('.field-title').textContent = setting.label;
      const input = field.querySelector('input');
      input.checked = state[selectedDevice][setting.key];
      input.addEventListener('change', () => {
        state[selectedDevice][setting.key] = input.checked;
      });
    }

    if (setting.type === 'range') {
      field = cloneTemplate('rangeTemplate');
      field.querySelector('.field-title').textContent = setting.label;
      const input = field.querySelector('input');
      const output = field.querySelector('.field-value');
      input.value = state[selectedDevice][setting.key];
      output.textContent = `${input.value}%`;
      input.addEventListener('input', () => {
        state[selectedDevice][setting.key] = Number(input.value);
        output.textContent = `${input.value}%`;
      });
    }

    if (setting.type === 'select') {
      field = cloneTemplate('selectTemplate');
      field.querySelector('.field-title').textContent = setting.label;
      const select = field.querySelector('select');
      setting.options.forEach((option) => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        optionElement.selected = option === state[selectedDevice][setting.key];
        select.appendChild(optionElement);
      });
      select.addEventListener('change', () => {
        state[selectedDevice][setting.key] = select.value;
      });
    }

    form.appendChild(field);
  });
};

const renderQuickActions = () => {
  quickActions.innerHTML = '';
  deviceConfig[selectedDevice].actions.forEach((action) => {
    const card = document.createElement('article');
    card.className = 'quick-action';
    card.innerHTML = `<strong>${action}</strong><button type="button">Run</button>`;
    card.querySelector('button').addEventListener('click', () => showToast(`Running: ${action}`));
    quickActions.appendChild(card);
  });
};

const showToast = (message) => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 1600);
};

picker.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-device]');
  if (!button || button.dataset.device === selectedDevice) {
    return;
  }

  selectedDevice = button.dataset.device;
  picker.querySelectorAll('button').forEach((node) => {
    const isActive = node.dataset.device === selectedDevice;
    node.classList.toggle('active', isActive);
    node.setAttribute('aria-selected', isActive.toString());
  });

  renderStats();
  renderSettings();
  renderQuickActions();
});

saveButton.addEventListener('click', () => {
  showToast(`Saved ${selectedDevice} profile`);
  localStorage.setItem('audio-control-state', JSON.stringify(state));
});

resetButton.addEventListener('click', () => {
  deviceConfig[selectedDevice].settings.forEach((setting) => {
    state[selectedDevice][setting.key] = setting.defaultValue;
  });
  renderSettings();
  showToast('Settings reset to defaults');
});

const loadPersistedState = () => {
  const saved = localStorage.getItem('audio-control-state');
  if (!saved) {
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    Object.keys(deviceConfig).forEach((device) => {
      if (parsed[device]) {
        state[device] = { ...state[device], ...parsed[device] };
      }
    });
  } catch {
    // ignore invalid localStorage value
  }
};

initializeState();
loadPersistedState();
renderStats();
renderSettings();
renderQuickActions();
