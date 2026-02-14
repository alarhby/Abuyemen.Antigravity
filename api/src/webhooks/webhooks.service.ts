import { Injectable } from '@nestjs/common';
import { PostsService } from '../posts/posts.service';

interface WebhookPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  record: any;
  old_record?: any;
}

@Injectable()
export class WebhooksService {
  constructor(private readonly postsService: PostsService) {}

  async handlePostWebhook(payload: WebhookPayload) {
    console.log('Received webhook:', payload);

    if (payload.type === 'INSERT' && payload.table === 'posts') {
      const post = payload.record;
      
      // Send push notification to all users
      await this.sendPostNotification(post);
    }

    return { success: true };
  }

  private async sendPostNotification(post: any) {
    try {
      // TODO: Implement FCM push notification
      // This would integrate with Firebase Cloud Messaging
      console.log('Sending notification for new post:', post.title);
      
      // Example FCM payload structure:
      const notification = {
        title: 'محتوى جديد في أبو يمن',
        body: post.title,
        data: {
          type: 'post',
          slug: post.internal_slug,
          category: post.category,
        },
      };

      console.log('Notification payload:', notification);
      
      // Here you would send to FCM:
      // await this.fcmService.sendToAll(notification);
      
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }
}
