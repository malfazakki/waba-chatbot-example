// src/whatsapp/whatsapp.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { WhatsAppMessage, WhatsAppWebhookPayload } from './whatsapp.types';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  /**
   * Handles the incoming payload from WhatsApp.
   * We primarily care about 'messages' right now.
   */
  handleIncomingMessage(payload: WhatsAppWebhookPayload) {
    this.logger.log('Webhook payload received');

    // Check if the payload contains entries
    if (payload.entry) {
      for (const entry of payload.entry) {
        // Check if the entry contains changes
        if (entry.changes) {
          for (const change of entry.changes) {
            // Check if the change contains a value and messages
            if (change.value && change.value.messages) {
              for (const message of change.value.messages) {
                this.processMessage(message);
              }
            }
          }
        }
      }
    }
  }

  private processMessage(message: WhatsAppMessage) {
    const phoneNumber = message.from; // The WhatsApp ID of the sender
    const messageContent = message.text?.body; // The text content of the message
    const messageId = message.id;

    this.logger.log(
      `Received message from ${phoneNumber} (ID: ${messageId}): ${messageContent ?? '(non-text message)'}`,
    );

    // TODO: Add your business logic here (e.g., reply to user, save to DB)
  }
}
