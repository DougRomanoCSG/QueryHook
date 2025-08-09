import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { SlackIntegration } from "./slack";
import { getPendingOrders } from "./queries/order_queries";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db, false);

  // Check for pending orders over 3 days and send Slack alert
  const slackToken = process.env.SLACK_BOT_TOKEN;
  if (slackToken) {
    try {
      const pendingOrders = await getPendingOrders(db, 3);
      
      if (pendingOrders.length > 0) {
        const slack = new SlackIntegration(slackToken, '#order-alerts');
        
        // Transform the data to match the expected format
        const ordersForAlert = pendingOrders.map(order => ({
          order_id: order.order_id,
          customer_name: order.customer_name,
          phone: order.phone,
          created_at: order.order_date,
          total_amount: order.total_amount,
          days_pending: order.days_since_created
        }));
        
        await slack.sendPendingOrderAlert(ordersForAlert);
        console.log(`Found ${pendingOrders.length} orders pending for more than 3 days`);
      } else {
        console.log('No orders pending for more than 3 days');
      }
    } catch (error) {
      console.error('Error checking pending orders:', error);
    }
  } else {
    console.log('SLACK_BOT_TOKEN not configured, skipping Slack alerts');
  }

  await db.close();
}

main();
