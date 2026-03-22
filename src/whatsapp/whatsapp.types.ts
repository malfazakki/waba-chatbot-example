/**
 * WhatsApp Message Types
 */
export type WhatsAppMessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'sticker'
  | 'reaction'
  | 'order'
  | 'interactive'
  | 'button'
  | 'list';

/**
 * WhatsApp Webhook Message Interface
 */
export interface WhatsAppMessage {
  readonly from: string;
  readonly id: string;
  readonly timestamp?: string;
  text?: {
    body: string;
  };
  image?: {
    id: string;
    mime_type: string;
    sha256: string;
  };
  readonly type: WhatsAppMessageType;
}

/**
 * WhatsApp Webhook Value Interface
 */
export interface WhatsAppValue {
  readonly messaging_product: string;
  readonly messages?: WhatsAppMessage[];
  readonly metadata?: {
    readonly display_phone_number: string;
    readonly phone_number_id: string;
  };
}

/**
 * WhatsApp Webhook Change Interface
 */
export interface WhatsAppChange {
  readonly value?: WhatsAppValue;
  readonly field: string;
}

/**
 * WhatsApp Webhook Entry Interface
 */
export interface WhatsAppEntry {
  readonly id: string;
  readonly changes: WhatsAppChange[];
}

/**
 * WhatsApp Webhook Payload Interface
 */
export interface WhatsAppWebhookPayload {
  readonly object: string;
  readonly entry?: WhatsAppEntry[];
}
