import {Event} from "./Event.ts";

export interface EventHandler<EventType extends Event> {

    shouldHandle(event: EventType): boolean

    handle(event: EventType): Promise<void>
}