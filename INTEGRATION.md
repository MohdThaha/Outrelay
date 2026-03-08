# 🤝 Integration Guide for Developers

If you are a developer working on another microservice (e.g., the Shipping Service or Order Service), this guide explains how you interact with the Outbox Relay.

There are two sides to integration: **Emitting Events** (Creating an event for others) and **Consuming Events** (Receiving an event from others).

---

## 1. Emitting Events (How to send data)

You **do not** send an HTTP request to the Outbox Relay to emit an event!

Instead, your service must be connected to the same MongoDB database as this relay (or share the same logical database layer). When your service does some business logic (like creating a user), you save your data AND an Outbox Event to the database in a single transaction.

### Example in Node.js (Mongoose)

```javascript
async function createUser(userData) {
  // Start a transaction. If anything fails inside, the entire operation is rolled back!
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Save your business data (The User)
    const user = await UserModel.create([userData], { session });

    // 2. Save the Outbox Event (The Notification)
    await OutboxEventModel.create([{
      aggregateId: user[0]._id.toString(), // The ID of the thing changed
      eventType: 'USER_CREATED',           // The type of event
      payload: user[0],                    // The data you want to send
      status: 'PENDING',                   // MUST ALWAYS BE PENDING!
      retries: 0                           // Starts at 0
    }], { session });

    // Commit saves BOTH permanently!
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction(); // Undo if something broke
    throw error;
  } finally {
    session.endSession();
  }
}
```

Once this code runs, our **Outbox Relay** automatically detects the `PENDING` event in the database and takes care of delivering it securely!

---

## 2. Consuming Events (How to receive data)

If you want your service to be notified when `USER_CREATED` happens, you need to tell the Outbox Relay where to send it. You do this by registering a **Webhook** (an API URL on your server).

### Registering your Webhook
Send an HTTP POST request to the relay describing your webhook:

**POST `http://localhost:3000/consumers`**
```json
{
  "eventType": "USER_CREATED",
  "webhookUrl": "https://your-service.com/api/webhooks/users",
  "secret": "your_secure_random_string_here"
}
```

### Verifying Security (Crucial!)

When the Outbox Relay sends an HTTP POST to your `webhookUrl`, how do you know it's actually us and not a hacker sending fake data?
We securely "sign" the request using the `secret` you provided when registering your consumer.

When you receive the request, you must look at the HTTP Headers we send you:
- `X-Outbox-Delivery-Id`: A unique identifier. If you receive this ID twice, ignore the second one! (This prevents duplicate processing).
- `X-Outbox-Timestamp`: When the request was sent (unix seconds).
- `X-Outbox-Signature`: A cryptographic hash proving the data came from us.

**Node.js Example to Verify the Signature:**
```javascript
const crypto = require('crypto');

function isRequestValid(payloadBuffer, signatureHeader, timestamp, yourSecret) {
  // 1. Is the request too old? (Prevent bad actors from resending old requests)
  const currentUnix = Math.floor(Date.now() / 1000);
  if (Math.abs(currentUnix - parseInt(timestamp)) > 300) { // Older than 5 minutes? Reject!
    return false;
  }

  // 2. Mix the timestamp and payload with your secret to create a test hash
  const computedHash = crypto
    .createHmac('sha256', yourSecret)
    .update(`${timestamp}.${payloadBuffer.toString('utf8')}`)
    .digest('hex');

  // 3. Remove "sha256=" from our header
  const providedHash = signatureHeader.replace('sha256=', '');

  // 4. Do the hashes match? If yes, it's authentic!
  return crypto.timingSafeEqual(Buffer.from(computedHash), Buffer.from(providedHash));
}
```
If `isRequestValid` returns true, process the data and respond with a `200 OK` status code quickly!
