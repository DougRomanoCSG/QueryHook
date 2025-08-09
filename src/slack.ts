import { WebClient } from '@slack/web-api';
import { Block, KnownBlock } from '@slack/types';

export class SlackIntegration {
  private client: WebClient;
  private channel: string;

  constructor(token: string, channel: string = '#order-alerts') {
    this.client = new WebClient(token);
    this.channel = channel;
  }

  async sendPendingOrderAlert(orders: Array<{
    order_id: number;
    customer_name: string;
    phone: string;
    created_at: string;
    total_amount: number;
    days_pending: number;
  }>): Promise<void> {
    if (orders.length === 0) {
      return;
    }

    const blocks: (KnownBlock | Block)[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `⚠️ ${orders.length} Order${orders.length > 1 ? 's' : ''} Pending > 3 Days`,
          emoji: true
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: 'The following orders require immediate attention:'
        }
      }
    ];

    for (const order of orders) {
      blocks.push({
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Order ID:* ${order.order_id}`
          },
          {
            type: 'mrkdwn',
            text: `*Customer:* ${order.customer_name}`
          },
          {
            type: 'mrkdwn',
            text: `*Phone:* ${order.phone}`
          },
          {
            type: 'mrkdwn',
            text: `*Days Pending:* ${order.days_pending}`
          },
          {
            type: 'mrkdwn',
            text: `*Order Date:* ${new Date(order.created_at).toLocaleDateString()}`
          },
          {
            type: 'mrkdwn',
            text: `*Total:* $${order.total_amount.toFixed(2)}`
          }
        ]
      });

      blocks.push({
        type: 'divider'
      });
    }

    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '_Please contact these customers immediately to resolve their pending orders._'
      }
    });

    try {
      await this.client.chat.postMessage({
        channel: this.channel,
        blocks: blocks,
        text: `Alert: ${orders.length} orders pending for more than 3 days`
      });
      console.log(`Successfully sent alert for ${orders.length} pending orders`);
    } catch (error) {
      console.error('Failed to send Slack alert:', error);
      throw error;
    }
  }
}