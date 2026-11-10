/**
 * Inventory Costing Engine
 * Implements Moving Weighted Average Costing Formula
 */

export class CostingService {
  /**
   * Recalculates product unit cost upon receiving new stock shipment
   * Formula: ((Current Stock * Old Cost) + (Incoming Qty * Purchase Price)) / (Total New Stock)
   */
  public static calculateMovingAverageCost(params: {
    currentStock: number;
    currentCostPrice: number;
    incomingQuantity: number;
    incomingUnitPrice: number;
  }): number {
    const { currentStock, currentCostPrice, incomingQuantity, incomingUnitPrice } = params;
    const newTotalStock = currentStock + incomingQuantity;

    if (newTotalStock <= 0) {
      return incomingUnitPrice;
    }

    const currentInventoryValuation = Math.max(0, currentStock) * currentCostPrice;
    const incomingShipmentValuation = incomingQuantity * incomingUnitPrice;
    const totalValuation = currentInventoryValuation + incomingShipmentValuation;

    return Math.round(totalValuation / newTotalStock);
  }

  /**
   * Calculates COGS (Cost of Goods Sold) for an itemized sale
   */
  public static calculateCOGS(items: { quantity: number; unitCostPrice: number }[]): number {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitCostPrice), 0);
  }
}
