import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { useContainer } from 'class-validator';
import * as bodyParser from 'body-parser';

import { AppModule } from './app.module';
import { CONFIG } from './Config';

const { MAX_PAYLOAD_SIZE } = CONFIG;

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log']
  });

  if (process.env.API_DOCUMENTATION === 'true') {
    const config = new DocumentBuilder()
      .setTitle('API Documentation')
      .setVersion('1.0')
      .addBearerAuth(
        {
          description: `Please enter token in following format: Bearer <JWT>`,
          name: 'Authorization',
          bearerFormat: 'Bearer',
          scheme: 'Bearer',
          type: 'http',
          in: 'Header'
        },
        'access-token'
      )
      .build();
    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup('api', app, document, {
      swaggerOptions: {
        docExpansion: 'list',
        defaultModelsExpandDepth: -1,
        defaultModelExpandDepth: 1,
        displayRequestDuration: true,
        filter: true,
        tryItOutEnabled: true,
        showCommonExtensions: true
      }
    });
    SwaggerModule.setup('api', app, document);
  }

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.use(bodyParser.json({ limit: MAX_PAYLOAD_SIZE }));
  app.use(bodyParser.urlencoded({ limit: MAX_PAYLOAD_SIZE, extended: true }));
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
  }));
  app.enableCors();
  await app.listen(process.env.PORT || 9000);
}

bootstrap();
