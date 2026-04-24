import { 
  type AppEvent, 
  type CreateEventDTO, 
  type UpdateEventDTO, 
  type GroupedEventsMap, 
  type EventType, 
  type EventByType
} from './models';

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find(item => item.id === id);
}

export class EventManager {
  private events: AppEvent[] = [];

  public addEvent<T extends AppEvent>(data: CreateEventDTO<T>): T {
    if (!data.title || data.title.trim() === '') {
      throw new Error("Validation Error: Title is required and cannot be empty.");
    }

    const newEvent = {
      ...data,
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      createdAt: new Date(),
    } as unknown as T;

    this.events.push(newEvent);
    return newEvent;
  }

  public removeEvent(id: string): void {
    const index = this.events.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error(`Delete Error: Event with ID ${id} not found.`);
    }
    this.events.splice(index, 1);
  }

  public updateEvent<T extends AppEvent>(id: string, updateData: UpdateEventDTO<T>): T {
    const index = this.events.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error(`Update Error: Event with ID ${id} not found.`);
    }

    const updatedEvent = {
      ...this.events[index],
      ...updateData,
    } as unknown as T;

    this.events[index] = updatedEvent;
    return updatedEvent;
  }

  public getAllEvents(): ReadonlyArray<AppEvent> {
    return this.events;
  }

  public getEventsByType<K extends EventType>(type: K): EventByType<K>[] {
    return this.events.filter((event): event is EventByType<K> => event.type === type);
  }

  public filterEvents(predicate: (event: AppEvent) => boolean): AppEvent[] {
    return this.events.filter(predicate);
  }

  public getGroupedEvents(): GroupedEventsMap {
    return {
      meeting: this.getEventsByType('meeting'),
      task: this.getEventsByType('task'),
      reminder: this.getEventsByType('reminder')
    };
  }
}