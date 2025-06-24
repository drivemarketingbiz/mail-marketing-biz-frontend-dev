'use client';

import { Button } from '@/components/ui/button';
import { ArrowRightIcon } from '@radix-ui/react-icons';
import { useState } from 'react';
import { motion } from 'framer-motion';

export type PlanPeriod = 'monthly' | 'yearly';

export enum PlanType {
  FREE = 'free',
  BASIC = 'basic',
  GROWTH = 'growth',
  BUSINESS = 'business',
}

export interface PlanFeatures {
  maxEmails: number;
  maxVerifications: number;
  maxEmailsSent: number;
  maxContactLists: number;
  maxDomains: number;
  maxInboxWarming: number;
  hasApiAccess: boolean;
  hasPremiumSupport: boolean;
  maxCommunications: number;
}

export interface IPricingPlan {
  name: string;
  type: PlanType;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  monthlyPriceId: string;
  yearlyPriceId: string;
  features: PlanFeatures;
  popular?: boolean;
}

const plans = {
  monthly: [
    {
      name: 'Starter',
      description: 'For individuals and small projects',
      price: 0,
      priceId: 'free',
      features: [
        '100 Email Verifications',
        '1,000 Email Sent Monthly',
        '1,000 SMS Monthly',
        '1000 Contact List',
        '1 Domain Attach',
        'Basic Support',
      ],
      color: 'bg-accent',
      gradient: 'from-accent/50 to-transparent',
    },
    {
      name: 'Growth',
      description: 'Perfect for growing businesses',
      price: 99,
      priceId: 'price_growth_monthly',
      popular: true,
      features: [
        '3000 Email Verifications',
        '15000 Email Sent Monthly',
        '6000 Contact List',
        '3 Domain Attach',
        'No charge for duplicates',
        'Export Contacts to CSV',
        'Premium Support',
        'API Access',
      ],
      color: 'bg-primary',
      gradient: 'from-primary/50 to-transparent',
    },
    {
      name: 'Scale',
      description: 'For large-scale operations',
      price: 299,
      priceId: 'price_enterprise_monthly',
      features: [
        'Unlimited Email Verifications',
        'Unlimited Email Sent',
        'Unlimited Contact List',
        'Unlimited Domain Attach',
        'Advanced Analytics',
        'Dedicated Account Manager',
        'Custom Integration',
        '24/7 Priority Support',
        'API Access',
      ],
      color: 'bg-accent',
      gradient: 'from-accent/50 to-transparent',
    },
  ],
  yearly: [
    {
      name: 'Starter',
      description: 'For individuals and small projects',
      price: 0,
      priceId: 'free',
      features: [
        '100 Email Verifications',
        '1,000 Email Sent Monthly',
        '1,000 SMS Monthly',
        '1000 Contact List',
        '1 Domain Attach',
        'Basic Support',
      ],
      color: 'bg-accent',
      gradient: 'from-accent/50 to-transparent',
    },
    {
      name: 'Growth',
      description: 'Perfect for growing businesses',
      price: 79,
      priceId: 'price_growth_yearly',
      popular: true,
      features: [
        '3000 Email Verifications',
        '15000 Email Sent Monthly',
        '6000 Contact List',
        '3 Domain Attach',
        'No charge for duplicates',
        'Export Contacts to CSV',
        'Premium Support',
        'API Access',
      ],
      color: 'bg-primary',
      gradient: 'from-primary/50 to-transparent',
    },
    {
      name: 'Scale',
      description: 'For large-scale operations',
      price: 249,
      priceId: 'price_enterprise_yearly',
      features: [
        'Unlimited Email Verifications',
        'Unlimited Email Sent',
        'Unlimited Contact List',
        'Unlimited Domain Attach',
        'Advanced Analytics',
        'Dedicated Account Manager',
        'Custom Integration',
        '24/7 Priority Support',
        'API Access',
      ],
      color: 'bg-accent',
      gradient: 'from-accent/50 to-transparent',
    },
  ],
};

const Pricing = () => {
  const [period, setPeriod] = useState<PlanPeriod>('monthly');
  const [hoveredPlan, setHoveredPlan] = useState<number | null>(null);

  return (
    <section className="w-full mx-auto relative overflow-hidden" id="pricing">
      <div className="relative">
        <div className="text-center space-y-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl md:text-5xl font-bold leading-tight">
              Choose the perfect plan for
              <br />
              your business
            </h2>
          </motion.div>

          <div className="flex items-center justify-center gap-3 mt-8 bg-accent w-fit mx-auto rounded-full p-1">
            <Button
              variant="ghost"
              onClick={() => setPeriod('monthly')}
              className={`rounded-full ${period === 'monthly' ? 'bg-background shadow-sm' : ''}`}
            >
              Monthly
            </Button>
            <Button
              variant="ghost"
              onClick={() => setPeriod('yearly')}
              className={`rounded-full ${period === 'yearly' ? 'bg-background shadow-sm' : ''}`}
            >
              Yearly
              <span className="ml-2 text-xs font-bold text-primary">-20%</span>
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 relative">
          {plans[period].map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onHoverStart={() => setHoveredPlan(index)}
              onHoverEnd={() => setHoveredPlan(null)}
              className="relative"
            >
              <motion.div
                className={`absolute inset-0 rounded-3xl ${plan.gradient} opacity-0`}
                animate={{ opacity: hoveredPlan === index ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
              <div
                className={`relative h-full rounded-3xl ${
                  plan.popular ? 'ring-4 ring-primary ring-offset-2' : ''
                }`}
              >
                <div
                  className={`h-full rounded-3xl ${plan.color} ${
                    plan.popular ? 'text-primary-foreground' : ''
                  } p-8 flex flex-col gap-6`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                    <p className="text-sm opacity-90">{plan.description}</p>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="opacity-80">/{period === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>

                  <ul className="space-y-4 flex-grow">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <svg
                          className="w-5 h-5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${
                      plan.popular
                        ? 'bg-background text-primary hover:bg-background/90'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90'
                    }`}
                  >
                    Get Started
                    <ArrowRightIcon className="ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 md:mt-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-block"
          >
            <div className="flex items-center gap-4 bg-accent rounded-full p-4">
              <div className="bg-primary rounded-full p-3">
                <svg
                  className="w-6 h-6 text-primary-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium">Need a custom plan?</p>
                <p className="text-sm text-muted-foreground">
                  Contact our sales team for a tailored solution
                </p>
              </div>
              <Button variant="default">Contact Sales</Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;

export const PricingPlanSkeleton = () => {
  return (
    <div className="w-full flex flex-col items-start gap-6">
      <div className="flex flex-col items-start gap-4 p-5 border rounded-lg w-full min-h-[350px] bg-card animate-pulse">
        <div className="w-10 h-10 rounded-md bg-muted"></div>
        <div className="h-6 w-24 bg-muted rounded"></div>
        <div className="flex items-center gap-2">
          <div className="h-12 w-32 bg-muted rounded"></div>
          <div className="h-6 w-20 bg-muted rounded"></div>
        </div>
        <div className="h-16 w-full bg-muted rounded"></div>
        <div className="w-full h-10 bg-muted rounded-full mt-auto"></div>
      </div>
      <div className="flex flex-col gap-3 w-full">
        <div className="h-6 w-32 bg-muted rounded"></div>
        <div className="flex flex-col gap-2 w-full">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-muted"></div>
              <div className="h-4 w-full max-w-[200px] bg-muted rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
