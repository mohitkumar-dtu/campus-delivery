// Delivery fee rules (Rapido-style priority boost).
// Every order pays at least the base fee; the customer may add a
// priority boost, which goes entirely to the delivery captain.
export const BASE_DELIVERY_FEE = 20;
export const BOOST_OPTIONS = [10, 20, 30, 50];
export const MAX_BOOST = 100;

export const orderBoost = (order) => Math.max(0, Number(order?.boost) || 0);
export const orderFee = (order) =>
  Math.max(BASE_DELIVERY_FEE, Number(order?.fee) || BASE_DELIVERY_FEE + orderBoost(order));
