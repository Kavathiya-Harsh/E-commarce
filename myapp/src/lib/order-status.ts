export const orderStatuses = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export type ActorRole = "USER" | "ADMIN";

const transitions: Record<OrderStatus, Partial<Record<ActorRole, OrderStatus[]>>> = {
  PENDING: { USER: ["CANCELLED"], ADMIN: ["CONFIRMED", "REJECTED", "CANCELLED"] },
  CONFIRMED: { USER: ["CANCELLED"], ADMIN: ["SHIPPED", "REJECTED", "CANCELLED"] },
  SHIPPED: { ADMIN: ["DELIVERED"] },
  DELIVERED: { USER: ["RETURN_REQUESTED"] },
  RETURN_REQUESTED: { ADMIN: ["RETURNED", "RETURN_REJECTED"] },
  CANCELLED: {}, REJECTED: {}, RETURNED: {}, RETURN_REJECTED: {},
};

export function allowedNextStatuses(current: OrderStatus, role: ActorRole) { return transitions[current][role] ?? []; }
export function isValidTransition(current: OrderStatus, next: OrderStatus, role: ActorRole) { return allowedNextStatuses(current, role).includes(next); }
export function transitionNeedsReason(status: OrderStatus) { return ["CANCELLED", "REJECTED", "RETURNED", "RETURN_REJECTED", "RETURN_REQUESTED"].includes(status); }
