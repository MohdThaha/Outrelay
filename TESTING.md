# 🧪 Step-by-Step Testing Guide

This guide will walk you through physically testing the Outbox Relay on your machine. You will act as both the "Creator" of an event, and the "Receiver" of an event!

## Prerequisites
1. Ensure Docker Desktop is running on your machine.
2. Ensure you ran `npm install` in this folder.

## Step 1: Start the Background Services
We need our Database (MongoDB) and our Job Queue (Redis). Open a terminal and run:
```bash
docker-compose up -d
```
Docker will boot these up in the background. Wait a few seconds for them to stabilize.

## Step 2: Start the NestJS Application
In the same terminal, start the relay application:
```bash
npm run start:dev
```
You should see logs indicating it connected to MongoDB and the "Change Stream Listener" has started successfully.

## Step 3: Register a "Receiver"
We need an endpoint that can catch our test event. We will use a free tool called `webhook.site` because it gives us a temporary URL that logs any HTTP requests it receives.

1. Go to [https://webhook.site](https://webhook.site).
2. Copy "Your unique URL".
3. Open a **new terminal window** (leave the NestJS app running!).
4. Tell the relay about your webhook by hitting the relay's API. (Replace `<YOUR_WEBHOOK_URL>` with the URL from webhook.site):

```bash
curl -X POST http://localhost:3000/consumers \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "TEST_EVENT",
    "webhookUrl": "<YOUR_WEBHOOK_URL>",
    "secret": "my_secret_password"
  }'
```

## Step 4: Trigger the Event (The "Creator")
Now we will simulate a service saving a `TEST_EVENT` in the database. 
We will do this by dropping straight into the database and adding a record.

Run this command in the terminal to open the MongoDB shell inside the docker container:
```bash
docker exec -it outbox-relay-mongodb mongosh outbox-relay
```

Once inside the `test>` or `outbox-relay>` prompt, paste this code and hit Enter:
```javascript
db.outbox_events.insertOne({
  aggregateId: "mock-1",
  eventType: "TEST_EVENT",
  payload: { message: "Hello from the test!" },
  status: "PENDING",
  retries: 0,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## Step 5: Watch the Magic Happen!
1. **Look at your NestJS terminal**: You should immediately see a log saying `New outbox event detected`, followed by `Extensively delivered event...`.
2. **Go back to webhook.site in your browser**: You should see a brand new HTTP POST request appear!
   - Click it. Look at the **Headers** on the right side. 
   - You will see the `X-Outbox-Delivery-Id` and `X-Outbox-Signature` headers attached for security.
   - Look at the **Raw Content / Body Data**: You will see your payload: `{"message": "Hello from the test!"}`!

## Step 6: Testing Failures (Exponential Backoff)
What happens if the receiver is broken or offline? Let's test it!

1. Go to your `webhook.site` browser tab and click **"Edit"** near the top right. 
2. Change the "Default status code" from 200 to **500** (Internal Server Error) and click Save.
3. Insert ANOTHER event using your MongoDB shell:
```javascript
db.outbox_events.insertOne({
  aggregateId: "mock-2",
  eventType: "TEST_EVENT",
  payload: { message: "This one will fail!" },
  status: "PENDING",
  retries: 0
})
```

**Watch your NestJS Terminal**:
- The relay will try to deliver it to webhook.site, but webhook.site will respond with a 500 Error!
- The relay logs will say `Failed to deliver event...`.
- **Wait a few seconds:** The relay will dynamically try again, 1 second later. Then 2 seconds later. Then 4, 8, and 16 seconds later!
- After 5 failed tries, it completely gives up and logs: `Job failed permanently. Marking as DEAD_LETTER.`

You can verify the dead letters by visiting `http://localhost:3000/api` in your browser, expanding the `GET /events` component, clicking "Try It Out", filling `status` with `DEAD_LETTER`, and clicking execute!

**Congratulations! You now understand exactly how the Outbox Relay protects our platform from data loss!**
