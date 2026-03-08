# 📦 Outbox Relay Service

Welcome to the **Outbox Relay Service**! If you are new here, don't worry—this guide will explain what this project is, why it's important, and how it works under the hood.

## 🎯 What is the Problem?

Imagine you are building an online store (the "Order Service"). 
When a customer buys something, two things need to happen:
1. **Save to Database**: Save the order details in your persistent database.
2. **Notify Others**: Send an event (like `ORDER_CREATED`) to other services (e.g., Shipping Service, Payment Service) so they can do their jobs.

**The Naive Approach (What goes wrong):**
Usually, you might save the order to the database, and then immediately run code to send the event to a message broker (like RabbitMQ) or directly to another service via HTTP. 
But what if your server crashes *right after* saving the database, but *before* you can send the event? 
- You have an order in the database.
- The Shipping Service never gets notified.
- This creates **silent data inconsistency**—a massive headache in production!

## 🦸‍♂️ The Solution: The Transactional Outbox Pattern

To fix this, we use the **Transactional Outbox Pattern**. Here is the new flow:
1. Your Order Service saves the `Order` **AND** a new `OutboxEvent` (a record saying "I need to send this event") into the database at the **exact same time** using a database transaction.
   - If the database write succeeds, both the order and the intention to send the event are securely saved.
   - If the server crashes here, nothing is saved, which is safe.
2. In the background, **this project (The Outbox Relay)** watches the database for any new `OutboxEvents`.
3. When it sees a new event, it securely and reliably delivers it to the registered services (consumers).

## 🏗️ Architecture: How Does This App Work?

This project is built with **NestJS** and relies on two main pieces of infrastructure:

1. **MongoDB (Database)**: We use a feature called **Change Streams**. Think of a Change Stream like a live news ticker that watches the database. Whenever a new `OutboxEvent` is inserted, MongoDB instantly notifies our app without us having to constantly ask "Are there new events?".
2. **Redis & BullMQ (Job Queue)**: Once our app learns about a new event, it pushes it into a "Job Queue." If a service fails to receive the event (e.g., their API is down), BullMQ will automatically **retry** sending it later (with delays of 1s, 2s, 4s, 8s, 16s). If it completely fails after 5 tries, we mark it as `DEAD_LETTER` (a permanent failure we can review later) so we don't clog up the system.

## 🚀 Getting Started Locally

You need [Docker Desktop](https://docs.docker.com/get-docker/) installed.

1. **Start the Infrastructure (MongoDB & Redis)**
   Open a terminal and run:
   ```bash
   docker-compose up -d
   ```
   This downloads and starts the required databases behind the scenes. Wait about 10 seconds for them to fully initialize.

2. **Run the Application**
   Leave Docker running, and run this command to start the NestJS server:
   ```bash
   npm install
   npm run start:dev
   ```

3. **Check the API Documentation**
   Open your browser and go to: `http://localhost:3000/api`
   You'll see a Swagger interface where you can easily test the endpoints!
