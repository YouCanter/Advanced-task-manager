import { EventManager, findById } from './manager';
import type { MeetingEvent, TaskEvent, ReminderEvent, AppEvent } from './models';
const manager = new EventManager();

console.log("=== 1. Додавання подій (9 шт.) ===");

manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Daily Sync', location: 'Zoom', attendees: ['Alice', 'Bob'] });
manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Quarterly Planning', location: 'Room 404', attendees: ['CEO', 'CTO'] });
manager.addEvent<MeetingEvent>({ type: 'meeting', title: 'Client Pitch', location: 'Google Meet', attendees: ['Sales Team'] });

const task1 = manager.addEvent<TaskEvent>({ type: 'task', title: 'Setup CI/CD', status: 'todo', assignee: 'DevOps Team' });
manager.addEvent<TaskEvent>({ type: 'task', title: 'Refactor Auth', status: 'in-progress', assignee: 'Backend Dev' });
manager.addEvent<TaskEvent>({ type: 'task', title: 'Write Tests', status: 'done', assignee: 'QA Engineer' });

const reminder1 = manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Drink Water', triggerAt: new Date(Date.now() + 3600000) });
manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Take a break', triggerAt: new Date(Date.now() + 7200000) });
manager.addEvent<ReminderEvent>({ type: 'reminder', title: 'Send Report', triggerAt: new Date(Date.now() + 86400000) });

console.log(`Всього подій створено: ${manager.getAllEvents().length}`);

console.log("\n=== 2. Демонстрація Generic функції (Пошук за ID) ===");
const foundTask = findById(manager.getAllEvents(), task1.id);
console.log("Знайдено таску:", foundTask?.title);

console.log("\n=== 3. Фільтрація подій ===");
const inProgressTasks = manager.filterEvents(e => e.type === 'task' && e.status === 'in-progress');
console.log("Таски в процесі:", inProgressTasks.map(t => t.title));

console.log("\n=== 4. Отримання подій конкретного типу ===");
const allMeetings = manager.getEventsByType('meeting');
console.log("Всі мітинги:", allMeetings.map(m => m.location));

console.log("\n=== 5. Оновлення події ===");
manager.updateEvent<TaskEvent>(task1.id, { status: 'in-progress' });

const found = findById(manager.getAllEvents(), task1.id);
if (found && found.type === 'task') {
    console.log("Оновлений статус таски:", found.status); 
} else {
    console.log("Таску не знайдено або це не таска");
}

console.log("\n=== 6. Видалення події ===");
manager.removeEvent(reminder1.id);
console.log(`Подій після видалення: ${manager.getAllEvents().length}`);

console.log("\n=== 7. Словник подій (Згруповані) ===");
const grouped = manager.getGroupedEvents();
console.log(`Meetings: ${grouped.meeting.length}, Tasks: ${grouped.task.length}, Reminders: ${grouped.reminder.length}`);

console.log("\n=== 8. Обробка помилок ===");

try {
  manager.addEvent<TaskEvent>({ type: 'task', title: '', status: 'todo', assignee: 'Nobody' });
} catch (e: any) {
  console.log("Очікувана помилка при створенні:", e.message);
}

try {
  manager.updateEvent('invalid-id', { title: 'New Title' });
} catch (e: any) {
  console.log("Очікувана помилка при оновленні:", e.message);
}

try {
  manager.removeEvent('another-invalid-id');
} catch (e: any) {
  console.log("Очікувана помилка при видаленні:", e.message);
}