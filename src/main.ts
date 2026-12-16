import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';


async function bootstrap() {
  const app = await NestFactory.create(AppModule,
    {
      bodyParser: false,  // Required for Better Auth
    }
  );

  // Enable Validation
  app.useGlobalPipes(new ValidationPipe({ 
    transform: true 
  }))
  // Enable Cors
  app.enableCors({
    origin: ["http://localhost:3001" , "https://delivery-app-frontend-with-next-js.vercel.app"],
   
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      'Cookie',
    ]
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
