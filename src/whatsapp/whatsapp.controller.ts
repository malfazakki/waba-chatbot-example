import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import type { WhatsAppWebhookPayload } from './whatsapp.types';

function getVerifyToken(): string {
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!token) {
    throw new Error('WHATSAPP_VERIFY_TOKEN environment variable is not set');
  }
  return token;
}

@Controller('webhook/whatsapp')
export class WhatsappController {
  private readonly logger = new Logger(WhatsappController.name);

  constructor(private readonly whatsappService: WhatsappService) {}

  /**
   * GET /webhook/whatsapp
   * Used by Meta to verify the webhook URL.
   */
  @Get()
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    // Validate required query parameters
    if (!mode || !token || !challenge) {
      throw new BadRequestException(
        'Missing required query parameters: hub.mode, hub.verify_token, hub.challenge',
      );
    }

    if (mode === 'subscribe' && token === getVerifyToken()) {
      this.logger.log('Webhook verified successfully');
      return challenge; // Respond with the challenge to verify
    } else {
      throw new BadRequestException('Failed verification');
    }
  }

  /**
   * POST /webhook/whatsapp
   * Receives incoming messages and status updates from WhatsApp.
   */
  @Post()
  receiveMessage(@Body() payload: WhatsAppWebhookPayload): void {
    // Meta sends a 200 OK immediately even if processing takes time.
    // NestJS returns 200 by default if the method executes without error.

    // Pass the payload to the service for processing
    try {
      this.whatsappService.handleIncomingMessage(payload);
    } catch (error) {
      this.logger.error('Failed to process incoming message', error);
      // Don't re-throw - Meta expects 200 OK
    }
  }
}
