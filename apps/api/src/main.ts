import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { accessSync } from 'node:fs';
import { resolve } from 'node:path';

import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const servirWeb = process.env.SERVIR_WEB === 'true';

    if (servirWeb) {
        const web = resolve(__dirname, '../../web/dist/web/browser');
        const index = resolve(web, 'index.html');
        accessSync(index);
        app.setGlobalPrefix('api');
        app.useStaticAssets(web);
        // Rotas do Angular voltam ao index; arquivos ausentes e rotas da API mantêm o 404.
        app.getHttpAdapter()
            .getInstance()
            .get(/^\/(?!api(?:\/|$))[^.]*$/, (_: Request, res: Response) => {
                res.sendFile(index);
            });
    }

    app.enableCors({
        origin: process.env.WEB_ORIGIN ?? 'http://localhost:4200',
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    const swaggerConfig = new DocumentBuilder()
        .setTitle('King Pet API')
        .setDescription('API REST do sistema King Pet')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('docs', app, document, { useGlobalPrefix: servirWeb });

    const port = Number(process.env.PORT ?? 3000);

    await app.listen(port);
}

void bootstrap();
