import { CreateTransactionCommand } from './command/CreateTransactionCommand';
import { CreateTransactionHandler } from './command/CreateTransactionHandler';
import { UpdateTransactionCommand } from './command/UpdateTransactionCommand';
import { UpdateTransactionHandler } from './command/UpdateTransactionHandler';
import { DeleteTransactionCommand } from './command/DeleteTransactionCommand';
import { DeleteTransactionHandler } from './command/DeleteTransactionHandler';
import { GetTransactionQuery } from './query/GetTransactionQuery';
import { GetTransactionHandler } from './query/GetTransactionHandler';
import { GetTransactionListQuery } from './query/GetTransactionListQuery';
import { GetTransactionListHandler } from './query/GetTransactionListHandler';
import { Customer } from '../../domain/customer/Customer';
import { Transaction } from '../../domain/transaction/Transaction';
import { TransactionRepository } from '../../domain/transaction/TransactionRepository';
import { TransactionQuery } from './service/TransactionQuery';
import { TransactionListQuery } from './service/TransactionListQuery';
import { TransactionView } from './DTO/TransactionView';
import { TransactionListView } from './DTO/TransactionListView';
import { TransactionNotFoundException } from '../../domain/transaction/exceptions/TransactionNotFoundException';

describe('TransactionServiceTest', () => {
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let transactionQuery: jest.Mocked<TransactionQuery>;
  let transactionListQuery: jest.Mocked<TransactionListQuery>;

  let createHandler: CreateTransactionHandler;
  let updateHandler: UpdateTransactionHandler;
  let deleteHandler: DeleteTransactionHandler;
  let getHandler: GetTransactionHandler;
  let getListHandler: GetTransactionListHandler;

  const customer = new Customer('alex_k', 'hash', 1);

  beforeEach(() => {
    transactionRepo = {
      findById: jest.fn(),
      save: jest.fn(),
      updateOwned: jest.fn(),
      deleteOwned: jest.fn(),
    };

    transactionQuery = {
      getById: jest.fn(),
    };

    transactionListQuery = {
      getList: jest.fn(),
    };

    createHandler = new CreateTransactionHandler(transactionRepo);
    updateHandler = new UpdateTransactionHandler(transactionRepo);
    deleteHandler = new DeleteTransactionHandler(transactionRepo);
    getHandler = new GetTransactionHandler(transactionQuery);
    getListHandler = new GetTransactionListHandler(transactionListQuery);
  });

  test('CreateTransactionSuccess', async () => {
    const command = new CreateTransactionCommand(customer, 100.0);
    transactionRepo.save.mockImplementation(async (t: Transaction) => {
      return new Transaction(t.getCustomer(), t.getAmount(), t.getDate(), 42);
    });

    const result = await createHandler.execute(command);

    expect(result).toBeInstanceOf(TransactionListView);
    expect(result.total).toBe(1);
    expect(result.transactions[0].transactionId).toBe(42);
    expect(result.transactions[0].customerId).toBe(1);
    expect(result.transactions[0].amount).toBe(100.0);
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
  });

  test('UpdateTransactionSuccess', async () => {
    const existing = new Transaction(customer, 50.0, new Date(), 42);
    transactionRepo.findById.mockResolvedValue(existing);
    transactionRepo.updateOwned.mockImplementation(async (t: Transaction) => t);

    const command = new UpdateTransactionCommand(customer, 42, 120.0);
    const result = await updateHandler.execute(command);

    expect(result).toBeInstanceOf(TransactionListView);
    expect(result.total).toBe(1);
    expect(result.transactions[0].amount).toBe(120.0);
    expect(existing.getAmount()).toBe(120.0);
  });

  test('UpdateTransactionNotFound', async () => {
    transactionRepo.findById.mockResolvedValue(null);

    const command = new UpdateTransactionCommand(customer, 42, 120.0);
    await expect(updateHandler.execute(command)).rejects.toThrow(
      TransactionNotFoundException,
    );
  });

  test('UpdateTransactionOwnedByAnotherCustomerIsNotFound', async () => {
    const foreignCustomer = new Customer('other', 'hash', 2);
    const existing = new Transaction(foreignCustomer, 50.0, new Date(), 42);
    transactionRepo.findById.mockResolvedValue(existing);

    const command = new UpdateTransactionCommand(customer, 42, 120.0);
    await expect(updateHandler.execute(command)).rejects.toThrow(
      TransactionNotFoundException,
    );
  });

  test('DeleteTransactionSuccess', async () => {
    const existing = new Transaction(customer, 50.0, new Date(), 42);
    transactionRepo.findById.mockResolvedValue(existing);
    transactionRepo.deleteOwned.mockResolvedValue(true);

    const command = new DeleteTransactionCommand(customer, 42);
    const result = await deleteHandler.execute(command);

    expect(result).toBeInstanceOf(TransactionListView);
    expect(result.total).toBe(0);
    expect(result.transactions).toEqual([]);
    expect(transactionRepo.deleteOwned).toHaveBeenCalledWith(42, 1);
  });

  test('GetTransactionSuccess', async () => {
    const query = new GetTransactionQuery(customer, 42);
    const dateStr = new Date().toISOString();
    const view = new TransactionView(42, 1, 100.0, dateStr);
    const list = new TransactionListView([view], 1);
    transactionQuery.getById.mockResolvedValue(list);

    const result = await getHandler.execute(query);

    expect(result).toBe(list);
    expect(transactionQuery.getById).toHaveBeenCalledWith(42, 1);
  });

  test('GetTransactionList', async () => {
    const date = new Date();
    const query = new GetTransactionListQuery(customer, 100.0, date, 1, 10);
    const list = new TransactionListView(
      [new TransactionView(42, 1, 100.0, date.toISOString())],
      1,
    );
    transactionListQuery.getList.mockResolvedValue(list);

    const result = await getListHandler.execute(query);

    expect(result).toBe(list);
    expect(transactionListQuery.getList).toHaveBeenCalledWith(
      1,
      100.0,
      date,
      1,
      10,
    );
  });
});
