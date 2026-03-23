import { Injectable, Logger } from '@nestjs/common';
import { WhatsAppMessage, WhatsAppWebhookPayload } from './whatsapp.types';

// WhatsApp Business API endpoint
const WHATSAPP_API_URL = 'https://graph.facebook.com/v18.0';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  /**
   * Handles the incoming payload from WhatsApp.
   * We primarily care about 'messages' right now.
   */
  async handleIncomingMessage(payload: WhatsAppWebhookPayload) {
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
                await this.processMessage(message);
              }
            }
          }
        }
      }
    }
  }

  private async processMessage(message: WhatsAppMessage) {
    const phoneNumber = message.from; // The WhatsApp ID of the sender
    const messageContent = message.text?.body; // The text content of the message
    const messageId = message.id;

    this.logger.log(
      `Received message from ${phoneNumber} (ID: ${messageId}): ${messageContent ?? '(non-text message)'}`,
    );

    // Send greeting message back to the sender
    await this.sendMessage(
      phoneNumber,
      'Hello! Thank you for your message. How can I help you today?',
    );
  }

  /**
   * Sends a text message to a WhatsApp user.
   */
  private async sendMessage(to: string, body: string): Promise<void> {
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

    if (!phoneNumberId || !accessToken) {
      this.logger.error(
        'WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN is not set',
      );
      return;
    }

    try {
      const response = await fetch(
        `${WHATSAPP_API_URL}/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: to,
            type: 'text',
            text: { body: body },
          }),
        },
      );

      const result = (await response.json()) as Record<string, unknown>;

      if (!response.ok) {
        this.logger.error(`Failed to send message: ${JSON.stringify(result)}`);
        return;
      }

      this.logger.log(`Greeting message sent to ${to}: ${body}`);
    } catch (error) {
      this.logger.error('Error sending message', error);
    }
  }
}
