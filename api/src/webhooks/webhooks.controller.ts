import {
  Controller,
  Post,
  Body,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { WebhooksService } from './webhooks.service';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('posts')
  async handlePostWebhook(
    @Body() payload: any,
    @Headers('x-webhook-secret') secret: string,
  ) {
    // Verify webhook secret for security
    const expectedSecret = process.env.WEBHOOK_SECRET || 'your-webhook-secret';

    if (secret !== expectedSecret) {
      throw new UnauthorizedException('Invalid webhook secret');
    }

    return this.webhooksService.handlePostWebhook(payload);
  }
}
