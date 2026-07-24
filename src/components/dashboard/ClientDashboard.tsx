'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatsGrid } from './StatsGrid';
import { BudgetAllocation } from './BudgetAllocation';
import { BudgetRuleProgress } from './BudgetRuleProgress';
import { DebtOverview } from './DebtOverview';
import { LoanDistribution } from './LoanDistribution';
import { MonthlyPaymentChart } from './MonthlyPaymentChart';
import { CostTrendChart } from './CostTrendChart';
import { SavingsGoals } from './SavingsGoals';
import { RecentActivity } from './RecentActivity';
import { Plus } from 'lucide-react';

export function ClientDashboard() {
  const t = useTranslations('dashboard');
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <PageHeader
        title={t('title')}
        actions={[
          {
            label: t('addAction'),
            onClick: () => {},
            icon: Plus,
            menuItems: [
              {
                label: t('addLoan'),
                onClick: () => router.push('/loans?add=true'),
              },
              {
                label: t('addSavings'),
                onClick: () => router.push('/savings?add=true'),
              },
              {
                label: t('addObligation'),
                onClick: () => router.push('/obligations?add=true'),
              },
            ],
          },
        ]}
        showBack={false}
      />

      <motion.div variants={itemVariants} className="mb-6">
        <StatsGrid />
      </motion.div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5 lg:col-span-2"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('monthlyProjection')}
          </h2>
          <MonthlyPaymentChart />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('upcomingPayments')}
          </h2>
          <RecentActivity />
        </motion.div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('costTrend')}
          </h2>
          <CostTrendChart />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('savingsGoalsTitle')}
          </h2>
          <SavingsGoals />
        </motion.div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('debtOverview')}
          </h2>
          <DebtOverview />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('byBank')}
          </h2>
          <LoanDistribution />
        </motion.div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('budgetAllocation')}
          </h2>
          <BudgetAllocation />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            {t('budgetRuleTitle')}
          </h2>
          <BudgetRuleProgress />
        </motion.div>
      </div>

    </motion.div>
  );
}
