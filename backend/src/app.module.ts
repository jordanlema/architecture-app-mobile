import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { validateEnvironment } from './common/config/validate-environment';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { BudgetModule } from './modules/budget/budget.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ProgressModule } from './modules/progress/progress.module';
import { ExpensesModule } from './modules/expenses/expenses.module';
import { ResidentsModule } from './modules/residents/residents.module';
import { User } from './modules/users/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('DATABASE_URL'),
        autoLoadEntities: true,
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    TypeOrmModule.forFeature([User]),
    AuthModule,
    BudgetModule,
    ProjectsModule,
    ProgressModule,
    ExpensesModule,
    ResidentsModule,
    HealthModule,
  ],
})
export class AppModule {}
