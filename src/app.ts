import { EventManager } from './manager';
import { 
  type TaskEvent, type MeetingEvent, type ReminderEvent, type AppEvent, type EventType,
  isTaskEvent, isMeetingEvent, isReminderEvent 
} from './models';

const manager = new EventManager();

manager.addEvent<TaskEvent>({ type: 'task', title: 'Налаштувати CI/CD', status: 'done', assignee: 'DevOps' });
manager.addEvent<TaskEvent>({ type: 'task', title: 'Оновити пакети npm', status: 'in-progress', assignee: 'Frontend' });
manager.addEvent<TaskEvent>({ type: 'task', title: 'Написати Unit-тести', status: 'todo', assignee: 'QA' });

manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Рев\'ю архітектури', location: 'Discord', attendees: ['Lead', 'Middle'] });
manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Планування спринту', location: 'Офіс (Кімната 404)', attendees: ['Команда'] });
manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Зустріч з інвесторами', location: 'Zoom', attendees: ['CEO', 'CFO'] });

manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Оплатити хостинг', triggerAt: new Date(Date.now() + 86400000) });
manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Зробити бекап БД', triggerAt: new Date(Date.now() + 172800000) });
manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Дедлайн лабораторної TS', triggerAt: new Date('2026-05-01T23:59:00') });

const form = document.getElementById('event-form') as HTMLFormElement;
const typeSelect = document.getElementById('event-type') as HTMLSelectElement;
const titleInput = document.getElementById('event-title') as HTMLInputElement;
const addDynamicFields = document.getElementById('add-dynamic-fields') as HTMLDivElement;

const eventsList = document.getElementById('events-list') as HTMLDivElement;
const filterSelect = document.getElementById('filter-select') as HTMLSelectElement;

const editModal = document.getElementById('edit-modal') as HTMLDialogElement;
const editForm = document.getElementById('edit-form') as HTMLFormElement;
const editId = document.getElementById('edit-id') as HTMLInputElement;
const editType = document.getElementById('edit-type') as HTMLInputElement;
const editTitle = document.getElementById('edit-title') as HTMLInputElement;
const editDynamicFields = document.getElementById('edit-dynamic-fields') as HTMLDivElement;
const btnCloseModal = document.getElementById('btn-close-modal') as HTMLButtonElement;

let currentFilterType: 'all' | EventType = 'all';

function renderAddDynamicFields() {
  const type = typeSelect.value as EventType;
  
  if (type === 'task') {
    addDynamicFields.innerHTML = `
      <div class="form-group">
        <label>Статус</label>
        <select id="add-task-status" required>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      <div class="form-group">
        <label>Виконавець</label>
        <input type="text" id="add-task-assignee" placeholder="Ім'я виконавця" required />
      </div>
    `;
  } else if (type === 'meeting') {
    addDynamicFields.innerHTML = `
      <div class="form-group">
        <label>Локація</label>
        <input type="text" id="add-meeting-location" placeholder="Де проходить?" required />
      </div>
      <div class="form-group">
        <label>Учасники (через кому)</label>
        <input type="text" id="add-meeting-attendees" placeholder="Олег, Марія, Іван" />
      </div>
    `;
  } else if (type === 'reminder') {
    addDynamicFields.innerHTML = `
      <div class="form-group" style="grid-column: 1 / -1;">
        <label>Дата та час нагадування</label>
        <input type="datetime-local" id="add-reminder-date" required />
      </div>
    `;
  }
}

typeSelect.addEventListener('change', renderAddDynamicFields);
renderAddDynamicFields(); 

function renderEvents() {
  eventsList.innerHTML = '';
  const events = currentFilterType === 'all' ? manager.getAllEvents() : manager.getEventsByType(currentFilterType);

  if (events.length === 0) {
    eventsList.innerHTML = '<p style="grid-column: 1 / -1; color: #a0a0a0;">Подій не знайдено.</p>';
    return;
  }

  events.forEach(event => {
    const card = document.createElement('div');
    card.className = 'event-card';
    
    let extraInfo = '';
    if (isMeetingEvent(event)) {
      extraInfo = `<p><strong>Локація:</strong> ${event.location}</p><p><strong>Учасники:</strong> ${event.attendees.length ? event.attendees.join(', ') : 'Немає'}</p>`;
    } else if (isTaskEvent(event)) {
      const statusIcon = event.status === 'done' ? '✅' : event.status === 'in-progress' ? '⏳' : '📋';
      extraInfo = `<p>${statusIcon} <strong>Статус:</strong> ${event.status}</p><p><strong>Виконавець:</strong> ${event.assignee}</p>`;
    } else if (isReminderEvent(event)) {
      extraInfo = `<p><strong>Спрацює:</strong> ${event.triggerAt.toLocaleDateString('uk-UA')} ${event.triggerAt.toLocaleTimeString('uk-UA')}</p>`;
    }

    card.innerHTML = `
      <div>
        <div class="card-header">
          <h3 class="card-title">${event.title}</h3>
          <span class="badge ${event.type}">${event.type}</span>
        </div>
        <div class="card-body">
          <p style="font-size: 0.8rem; margin-bottom: 1rem;">ID: ${event.id.substring(0, 8)}...</p>
          ${extraInfo}
        </div>
      </div>
      <div class="card-actions">
        <button class="btn-secondary btn-edit" data-id="${event.id}">Редагувати</button>
        <button class="btn-danger btn-delete" data-id="${event.id}">Видалити</button>
      </div>
    `;
    eventsList.appendChild(card);
  });

  attachCardListeners();
}

function attachCardListeners() {
  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.target as HTMLButtonElement).getAttribute('data-id')!;
      manager.removeEvent(id);
      renderEvents();
    });
  });

  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.target as HTMLButtonElement).getAttribute('data-id')!;
      const event = manager.getAllEvents().find(ev => ev.id === id);
      if (event) openEditModal(event);
    });
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const type = typeSelect.value as EventType;
  const title = titleInput.value;

  try {
    if (type === 'task') {
      const status = (document.getElementById('add-task-status') as HTMLSelectElement).value as TaskEvent['status'];
      const assignee = (document.getElementById('add-task-assignee') as HTMLInputElement).value;
      manager.addEvent<TaskEvent>({ type: 'task', title, status, assignee });
      
    } else if (type === 'meeting') {
      const location = (document.getElementById('add-meeting-location') as HTMLInputElement).value;
      const attendeesStr = (document.getElementById('add-meeting-attendees') as HTMLInputElement).value;
      const attendees = attendeesStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
      manager.addEvent<MeetingEvent>({ type: 'meeting', title, location, attendees });
      
    } else if (type === 'reminder') {
      const dateValue = (document.getElementById('add-reminder-date') as HTMLInputElement).value;
      manager.addEvent<ReminderEvent>({ type: 'reminder', title, triggerAt: new Date(dateValue) });
    }

    form.reset();
    renderAddDynamicFields();
    renderEvents();
  } catch (error: unknown) {
    if (error instanceof Error) alert(error.message);
  }
});

function openEditModal(event: AppEvent) {
  editId.value = event.id;
  editType.value = event.type;
  editTitle.value = event.title;
  editDynamicFields.innerHTML = '';

  if (isTaskEvent(event)) {
    editDynamicFields.innerHTML = `
      <div class="form-group">
        <label>Статус завдання</label>
        <select id="edit-task-status">
          <option value="todo" ${event.status === 'todo' ? 'selected' : ''}>To Do</option>
          <option value="in-progress" ${event.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
          <option value="done" ${event.status === 'done' ? 'selected' : ''}>Done</option>
        </select>
      </div>
    `;
  } else if (isMeetingEvent(event)) {
    editDynamicFields.innerHTML = `
      <div class="form-group">
        <label>Локація</label>
        <input type="text" id="edit-meeting-location" value="${event.location}" required />
      </div>
    `;
  }
  editModal.showModal();
}

btnCloseModal.addEventListener('click', () => editModal.close());

editForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = editId.value;
  const type = editType.value as EventType;
  const newTitle = editTitle.value;

  try {
    if (type === 'task') {
      const newStatus = (document.getElementById('edit-task-status') as HTMLSelectElement).value as TaskEvent['status'];
      manager.updateEvent<TaskEvent>(id, { title: newTitle, status: newStatus });
    } else if (type === 'meeting') {
      const newLocation = (document.getElementById('edit-meeting-location') as HTMLInputElement).value;
      manager.updateEvent<MeetingEvent>(id, { title: newTitle, location: newLocation });
    } else if (type === 'reminder') {
      manager.updateEvent<ReminderEvent>(id, { title: newTitle });
    }

    editModal.close();
    renderEvents();
  } catch (error: unknown) {
    if (error instanceof Error) alert(error.message);
  }
});

filterSelect.addEventListener('change', (e) => {
  currentFilterType = (e.target as HTMLSelectElement).value as 'all' | EventType;
  renderEvents();
});

renderEvents();