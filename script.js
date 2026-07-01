// Timer state
let timer = null;
let startTime = null;
let currentRecord = null;

// DOM elements
const descriptionInput = document.getElementById('description');
const projectSelect = document.getElementById('project');
const timerButton = document.getElementById('timer-button');
const recordsContainer = document.getElementById('records-container');

// Initialize from localStorage
const records = JSON.parse(localStorage.getItem('timeRecords')) || [];

// Timer functions
function startTimer() {
  if (timer) return; // Already running
  
  startTime = new Date();
  timer = setInterval(updateTimerDisplay, 1000);
  
  currentRecord = {
    description: descriptionInput.value,
    project: projectSelect.value,
    startTime: startTime.toISOString(),
    endTime: null
  };
  
  timerButton.textContent = 'Stop';
  timerButton.classList.add('active');
}

function stopTimer() {
  if (!timer) return;
  
  clearInterval(timer);
  timer = null;
  
  currentRecord.endTime = new Date().toISOString();
  records.unshift(currentRecord);
  saveRecords();
  
  timerButton.textContent = 'Start';
  timerButton.classList.remove('active');
  renderRecords();
  
  currentRecord = null;
}

function updateTimerDisplay() {
  const elapsed = Math.floor((new Date() - startTime) / 1000);
  const hours = Math.floor(elapsed / 3600).toString().padStart(2, '0');
  const minutes = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0');
  const seconds = (elapsed % 60).toString().padStart(2, '0');
  
  document.getElementById('timer-display').textContent = `${hours}:${minutes}:${seconds}`;
}

// Record management
function saveRecords() {
  localStorage.setItem('timeRecords', JSON.stringify(records));
}

function renderRecords() {
  recordsContainer.innerHTML = '';
  
  // Group records by day
  const grouped = {};
  records.forEach(record => {
    const date = new Date(record.endTime || new Date());
    const dayKey = date.toDateString();
    
    if (!grouped[dayKey]) {
      grouped[dayKey] = {
        date: dayKey,
        totalSeconds: 0,
        records: []
      };
    }
    
    const duration = record.endTime ? 
      Math.floor((new Date(record.endTime) - new Date(record.startTime)) / 1000) : 0;
      
    grouped[dayKey].totalSeconds += duration;
    grouped[dayKey].records.push({...record, duration});
  });
  
  // Render groups
  Object.values(grouped).forEach(group => {
    const groupEl = document.createElement('div');
    groupEl.className = 'record-group';
    
    const header = document.createElement('div');
    header.className = 'group-header';
    
    const dayLabel = group.date === new Date().toDateString() ? 'Today' : 
                    group.date === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' : 
                    group.date;
    
    header.innerHTML = `
      <h3>${dayLabel}</h3>
      <span>Total: ${formatTime(group.totalSeconds)}</span>
    `;
    
    groupEl.appendChild(header);
    
    group.records.forEach(record => {
      const recordEl = document.createElement('div');
      recordEl.className = 'record';
      recordEl.innerHTML = `
        <div class="record-info">
          <span class="project-color" style="background:${getProjectColor(record.project)}"></span>
          <span class="description">${record.description}</span>
          <span class="project">${record.project}</span>
        </div>
        <div class="record-time">
          <span>${formatTime(record.duration)}</span>
          <button class="restart-btn" data-id="${record.startTime}">↻</button>
        </div>
      `;
      groupEl.appendChild(recordEl);
    });
    
    recordsContainer.appendChild(groupEl);
  });
}

// Helper functions
function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

function getProjectColor(project) {
  // Default colors - would normally come from project data
  const colors = {
    'Development': '#4caf50',
    'Design': '#2196f3',
    'Meeting': '#ff9800',
    'Research': '#9c27b0'
  };
  return colors[project] || '#607d8b';
}

// Event listeners
timerButton.addEventListener('click', () => {
  if (timer) stopTimer();
  else startTimer();
});

// Handle restart button clicks
recordsContainer.addEventListener('click', (e) => {
  if (e.target.classList.contains('restart-btn')) {
    const startTime = e.target.dataset.id;
    const record = records.find(r => r.startTime === startTime);
    
    if (record) {
      // Populate fields with task details
      descriptionInput.value = record.description;
      projectSelect.value = record.project;
      
      // Start timer for the task
      startTimer();
    }
  }
});

// Initialize
renderRecords();
