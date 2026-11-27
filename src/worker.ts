import 'reflect-metadata';
import 'dotenv/config';
import { createClient } from 'redis';
import { container } from './container/container';
import { NotificationService } from './services/NotificationService';
import { Order } from './domain/Order';
import logger from './lib/logger';

async function main() {
    const redis = createClient({ url: process.env.REDIS_URL });

    redis.on('error', (error) => {
        logger.error('Erro de conexão com Redis: ', error);
    })

    await redis.connect();

    const notifications = container.get(NotificationService);

    while (true) {
        const result = await redis.brPop('orders', 0);

        if (!result) {
            continue;
        }

        const order: Order = JSON.parse(result.element);
        const emailPreview = await notifications.orderConfirmed(order);
        
        logger.info(`Email enviado: ${emailPreview}`);
    }
}

main().catch((error) => {
    logger.error('Erro ao iniciar o worker: ', error)
    process.exit(1)
});