import {
  userCreditsKey,
  billingKey,
  transactionsKey,
} from '../db/schema';
import { generateTransactionId } from '../utils/crypto';
import { PLAN_LIMITS } from '@shared/lib';
import type {
  CreditRecord,
  BillingRecord,
  TransactionRecord,
} from '@shared/lib';

export class BillingService {
  private kv: KVNamespace;

  constructor(kv: KVNamespace) {
    this.kv = kv;
  }

  async initializeCredits(userId: string): Promise<CreditRecord> {
    const now = new Date().toISOString();

    const credits: CreditRecord = {
      userId,
      balance: PLAN_LIMITS.free.signupCredits,
      totalUsed: 0,
      totalPurchased: PLAN_LIMITS.free.signupCredits,
      lastRefillAt: null,
      updatedAt: now,
    };

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));

    await this.addTransaction(userId, {
      type: 'bonus',
      amount: PLAN_LIMITS.free.signupCredits,
      balance: credits.balance,
      description: 'Welcome bonus — free signup credits',
    });

    return credits;
  }

  async getBalance(userId: string): Promise<CreditRecord> {
    const data = await this.kv.get(userCreditsKey(userId));
    if (!data) throw new Error('Credit record not found');
    return JSON.parse(data);
  }

  async checkBalance(userId: string, requiredAmount: number): Promise<boolean> {
    const credits = await this.getBalance(userId);
    return credits.balance >= requiredAmount;
  }

  async deductCredits(
    userId: string,
    amount: number,
    description: string
  ): Promise<CreditRecord> {
    const credits = await this.getBalance(userId);

    if (credits.balance < amount) {
      throw new Error(`Insufficient credits. Required: ${amount}, Available: ${credits.balance}`);
    }

    credits.balance -= amount;
    credits.totalUsed += amount;
    credits.updatedAt = new Date().toISOString();

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));

    await this.addTransaction(userId, {
      type: 'usage',
      amount: -amount,
      balance: credits.balance,
      description,
    });

    return credits;
  }

  async refundCredits(
    userId: string,
    amount: number,
    description: string
  ): Promise<CreditRecord> {
    const credits = await this.getBalance(userId);

    credits.balance += amount;
    credits.totalUsed -= amount;
    credits.updatedAt = new Date().toISOString();

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));

    await this.addTransaction(userId, {
      type: 'bonus',
      amount,
      balance: credits.balance,
      description,
    });

    return credits;
  }

  async dailyFreeRefill(userId: string): Promise<CreditRecord | null> {
    const credits = await this.getBalance(userId);

    if (credits.lastRefillAt) {
      const lastRefill = new Date(credits.lastRefillAt);
      const now = new Date();
      const hoursSinceRefill =
        (now.getTime() - lastRefill.getTime()) / (1000 * 60 * 60);

      if (hoursSinceRefill < 24) return null;
    }

    credits.balance += PLAN_LIMITS.free.dailyRefillAmount;
    credits.totalPurchased += PLAN_LIMITS.free.dailyRefillAmount;
    credits.lastRefillAt = new Date().toISOString();
    credits.updatedAt = new Date().toISOString();

    await this.kv.put(userCreditsKey(userId), JSON.stringify(credits));

    await this.addTransaction(userId, {
      type: 'refill',
      amount: PLAN_LIMITS.free.dailyRefillAmount,
      balance: credits.balance,
      description: 'Daily free credit refill',
    });

    return credits;
  }

  async getBillingRecord(userId: string): Promise<BillingRecord> {
    const data = await this.kv.get(billingKey(userId));
    if (data) return JSON.parse(data);

    const credits = await this.getBalance(userId);
    const billing: BillingRecord = {
      userId,
      plan: 'free',
      credits,
      planStartedAt: new Date().toISOString(),
      planExpiresAt: null,
    };

    await this.kv.put(billingKey(userId), JSON.stringify(billing));
    return billing;
  }

  async getTransactions(
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ transactions: TransactionRecord[]; total: number }> {
    const data = await this.kv.get(transactionsKey(userId));
    const allTransactions: TransactionRecord[] = data ? JSON.parse(data) : [];

    allTransactions.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const total = allTransactions.length;
    const start = (page - 1) * limit;
    const transactions = allTransactions.slice(start, start + limit);

    return { transactions, total };
  }

  private async addTransaction(
    userId: string,
    data: Omit<TransactionRecord, 'id' | 'userId' | 'createdAt'>
  ): Promise<void> {
    const existingData = await this.kv.get(transactionsKey(userId));
    const transactions: TransactionRecord[] = existingData
      ? JSON.parse(existingData)
      : [];

    transactions.push({
      id: generateTransactionId(),
      userId,
      createdAt: new Date().toISOString(),
      ...data,
    });

    if (transactions.length > 500) {
      transactions.splice(0, transactions.length - 500);
    }

    await this.kv.put(transactionsKey(userId), JSON.stringify(transactions));
  }
}
