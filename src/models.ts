export type EventType = 'meeting' | 'task' | 'reminder';

export interface BaseEvent {
  readonly id: string;
  readonly type: EventType;
  readonly title: string;
  readonly createdAt: Date;
}

export interface MeetingEvent extends BaseEvent {
  readonly type: 'meeting';
  readonly location: string;
  readonly attendees: string[];
}

export interface TaskEvent extends BaseEvent {
  readonly type: 'task';
  readonly status: 'todo' | 'in-progress' | 'done';
  readonly assignee: string;
}

export interface ReminderEvent extends BaseEvent {
  readonly type: 'reminder';
  readonly triggerAt: Date;
}

export type AppEvent = MeetingEvent | TaskEvent | ReminderEvent;

export type EventByType<T extends EventType> = 
  T extends 'meeting' ? MeetingEvent :
  T extends 'task' ? TaskEvent :
  T extends 'reminder' ? ReminderEvent : never;

export const isMeetingEvent = (event: AppEvent): event is MeetingEvent => event.type === 'meeting';
export const isTaskEvent = (event: AppEvent): event is TaskEvent => event.type === 'task';
export const isReminderEvent = (event: AppEvent): event is ReminderEvent => event.type === 'reminder';

export type CreateEventDTO<T extends AppEvent> = Omit<T, 'id' | 'createdAt'>;

export type UpdateEventDTO<T extends AppEvent> = Partial<Omit<T, 'id' | 'type' | 'createdAt'>>;

export type GroupedEventsMap = {
  [K in EventType]: EventByType<K>[];
};