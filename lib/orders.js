// Orders live in localStorage (same-device sync between the customer
// and captain tabs). Cross-device sync needs the Mongo/API backend.
import { BASE_DELIVERY_FEE } from "./delivery";

export const ORDER_STAGES = ["searching", "assigned", "picking", "onway", "delivered"];

export const stageLabel = (order) => {
  const venue = order?.venue || "the cafe";
  switch (order?.status) {
    case "searching": return "Searching for a captain nearby";
    case "assigned": return order.captain ? `Captain assigned — ${order.captain} is heading to ${venue}` : "Captain assigned";
    case "picking": return `Captain is picking up your order from ${venue}`;
    case "onway": return "Picked up — captain is on the way to you";
    case "delivered": return "Delivered. Enjoy!";
    default: return "Order placed";
  }
};

export const STEP_TEXT = [
  { status: "searching", title: "Searching for a captain", detail: "Request sent to student captains nearby" },
  { status: "assigned", title: "Captain assigned", detail: "Your captain accepted the order" },
  { status: "picking", title: "Captain reached the cafe", detail: "Picking up your order" },
  { status: "onway", title: "Picked up — on the way", detail: "Captain is coming to your drop location" },
  { status: "delivered", title: "Delivered", detail: "Order handed over. Enjoy!" },
];

export function getOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem("cd_orders") || "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders) {
  localStorage.setItem("cd_orders", JSON.stringify(orders));
}

// Stamp the time a step was reached, so the customer tracker can show
// exactly when the captain reached each step.
export function stampStatus(order, status) {
  return {
    ...order,
    status,
    statusAt: { ...(order.statusAt || {}), [status]: new Date().toISOString() },
  };
}

export function formatStepTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

// ---- Sample orders -------------------------------------------------
// Seeded once so the captain dashboard always has orders to act on.
// Clearly tagged sample:true and shown with a "Sample order" label;
// their earnings are counted separately from real earnings.
const SEED_KEY = "cd_sample_seed_v1";

function sampleOrder({ id, venue, customer, college, drop, items, boost = 0, status, captain = null, minutesAgo }) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const fee = BASE_DELIVERY_FEE + boost;
  const placed = Date.now() - minutesAgo * 60 * 1000;
  const statusAt = { searching: new Date(placed).toISOString() };
  const idx = ORDER_STAGES.indexOf(status);
  ORDER_STAGES.slice(1, idx + 1).forEach((s, i) => {
    statusAt[s] = new Date(placed + (i + 1) * 3 * 60 * 1000).toISOString();
  });
  return {
    id, sample: true, venue, customer, college, drop, items,
    subtotal, baseFee: BASE_DELIVERY_FEE, boost, fee,
    total: subtotal + fee, boostDue: 0, phone: "",
    status, captain, statusAt,
    at: new Date(placed).toLocaleString(),
    paymentMethod: "Sample order", paymentStatus: "Sample", paymentId: null,
  };
}

function buildSampleOrders() {
  return [
    sampleOrder({ id: "SAMPLE1", venue: "CANTEEN", customer: "Aarav (Sample)", college: "DTU",
      drop: "Hostel Block C, Room 214", boost: 20, status: "searching", minutesAgo: 4,
      items: [{ name: "Rajma Rice", qty: 1, price: 80 }, { name: "Cold Drink", qty: 1, price: 40 }] }),
    sampleOrder({ id: "SAMPLE2", venue: "NESCAFE", customer: "Priya (Sample)", college: "DTU",
      drop: "Library Gate, Main Building", status: "searching", minutesAgo: 9,
      items: [{ name: "Cold Coffee", qty: 2, price: 80 }, { name: "Masala Maggi", qty: 1, price: 60 }] }),
    sampleOrder({ id: "SAMPLE3", venue: "DOMINO'S", customer: "Kabir (Sample)", college: "DTU",
      drop: "ECE Block, Ground Floor Lobby", boost: 10, status: "searching", minutesAgo: 14,
      items: [{ name: "Margherita Pizza", qty: 1, price: 149 }, { name: "Pepsi", qty: 1, price: 60 }] }),
    sampleOrder({ id: "SAMPLE4", venue: "BISTRO", customer: "Sneha (Sample)", college: "DTU",
      drop: "Sports Complex Entrance", status: "assigned", captain: "Sample Captain", minutesAgo: 18,
      items: [{ name: "Alfredo Pasta", qty: 1, price: 180 }, { name: "Virgin Mojito", qty: 1, price: 99 }] }),
    sampleOrder({ id: "SAMPLE5", venue: "RAJ SOIN", customer: "Dev (Sample)", college: "DTU",
      drop: "Boys Hostel Gate 2", boost: 30, status: "onway", captain: "Sample Captain", minutesAgo: 26,
      items: [{ name: "Paneer Paratha", qty: 2, price: 80 }, { name: "Masala Tea", qty: 2, price: 20 }] }),
  ];
}

export function ensureSampleOrders() {
  try {
    if (localStorage.getItem(SEED_KEY)) return getOrders();
    const orders = [...getOrders(), ...buildSampleOrders()];
    saveOrders(orders);
    localStorage.setItem(SEED_KEY, "1");
    return orders;
  } catch {
    return getOrders();
  }
}

export function resetSampleOrders() {
  const orders = [...getOrders().filter((o) => !o.sample), ...buildSampleOrders()];
  saveOrders(orders);
  localStorage.setItem(SEED_KEY, "1");
  return orders;
}
