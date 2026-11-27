import { createClient } from 'redis';
import { Order } from "../domain/Order";
import { IOrderQueue } from "./IOrderQueue";

export class RedisOrderQueue implements IOrderQueue {
    private client = createClient({ url: process.env.REDIS_URL });
    private connection = this.client.connect();

    constructor() {
        this.client.on('error', (error) => {
            console.log('Erro de conexão com Redis:', error);
        });
    }

    async publish(order: Order): Promise<void> {
        await this.connection;
        await this.client.lPush('orders', JSON.stringify(order));
    }
}