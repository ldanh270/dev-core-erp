import type { IChatStreamEvent } from "@/types/chat.types.ts"
import type { ICreateNotificationDto, INotification } from "@/types/notification.types.ts"

import { EventEmitter } from "events"

/**
 * Maps domain event names to their payload types.
 * Provides compile-time payload checking for event publishers and subscribers.
 */
export interface IDomainEvents {
  "notification:create": ICreateNotificationDto
  "notification:broadcast": INotification
  /** Recipient-targeted chat event forwarded by the WebSocket gateway. */
  "chat:message": { recipientEmployeeId: string; event: IChatStreamEvent }
}

/**
 * Shared event bus implementing the Observer pattern.
 * Decouples event publishers from subscribers across application modules.
 */
class AppEventBus extends EventEmitter {
  /**
   * Initializes the event emitter with a warning threshold of 200 listeners.
   * The threshold warns about unusually high fan-out but does not limit subscriptions.
   */
  constructor() {
    super()
    this.setMaxListeners(200)
  }

  /**
   * Publishes a domain event with its corresponding payload type.
   */
  emitTyped<K extends keyof IDomainEvents>(event: K, payload: IDomainEvents[K]): boolean {
    return this.emit(event, payload)
  }

  /**
   * Registers a type-safe listener for a domain event.
   */
  onTyped<K extends keyof IDomainEvents>(
    event: K,
    listener: (payload: IDomainEvents[K]) => void,
  ): this {
    return this.on(event, listener)
  }

  /**
   * Removes a previously registered domain event listener.
   */
  offTyped<K extends keyof IDomainEvents>(
    event: K,
    listener: (payload: IDomainEvents[K]) => void,
  ): this {
    return this.off(event, listener)
  }

  /**
   * Publishes a notification to the channel of a specific employee.
   */
  emitNotification(employeeId: string, notification: INotification): boolean {
    return this.emit(`notification:${employeeId}`, notification)
  }

  /**
   * Registers a notification listener on an employee-specific channel.
   */
  onNotification(employeeId: string, listener: (notification: INotification) => void): this {
    return this.on(`notification:${employeeId}`, listener)
  }

  /**
   * Removes a notification listener from an employee-specific channel.
   */
  offNotification(employeeId: string, listener: (notification: INotification) => void): this {
    return this.off(`notification:${employeeId}`, listener)
  }

  /**
   * Publishes one recipient-targeted chat event to the Socket.IO gateway.
   * Callers emit once per participant; this bus is not a cross-process broker.
   */
  emitChatMessage(recipientEmployeeId: string, event: IChatStreamEvent): boolean {
    return this.emitTyped("chat:message", { recipientEmployeeId, event })
  }
}

/**
 * Shared instance used by application modules to publish and subscribe on the same event bus.
 */
export const eventBus = new AppEventBus()
