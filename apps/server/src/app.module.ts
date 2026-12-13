import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { createTypeOrmConfig } from './database/config/typeorm.config';
import { FileManagementModule } from './file-management/file-management.module';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { SellerModule } from './seller/seller.module';
import { CommissionModule } from './commission/commission.module';
import { ContentModule } from './content/content.module';
import { StorefrontModule } from './storefront/storefront.module';
import { PaymentModule } from './payment/payment.module';
import { SettingsModule } from './settings/settings.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { ProposalModule } from './proposal/proposal.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { HelpModule } from './help/help.module';
import { PushModule } from './push/push.module';
import { ReturnsModule } from './returns/returns.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PaymentClaimModule } from './payment-claim/payment-claim.module';
import { QuestionModule } from './question/question.module';
import { ReportModule } from './report/report.module';
import { ReviewModule } from './review/review.module';
import { AdminModule } from './admin/admin.module';
import { RequestLoggingMiddleware } from './shared/middleware/request-logging.middleware';
import { GlobalExceptionFilter } from './shared/filters/http-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createTypeOrmConfig,
    }),
    DatabaseModule,
    FileManagementModule,
    AuthModule,
    CatalogModule,
    SellerModule,
    CommissionModule,
    ContentModule,
    StorefrontModule,
    PaymentModule,
    SettingsModule,
    CartModule,
    OrderModule,
    WishlistModule,
    HelpModule,
    PushModule,
    ProposalModule,
    ReturnsModule,
    DashboardModule,
    PaymentClaimModule,
    QuestionModule,
    ReportModule,
    ReviewModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggingMiddleware).forRoutes('*');
  }
}
