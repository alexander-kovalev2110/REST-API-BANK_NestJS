import { TransactionView } from "../DTO/TransactionView";

export interface TransactionQuery {
  getById(id: number, customerId: number): Promise<TransactionView>;
}
