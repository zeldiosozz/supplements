import * as postgres from "./postgres-schema";
import * as sqlite from "./sqlite-schema";
import { databaseProvider } from "./provider";

// Both schemas expose the same columns and application-level types.
// Query builders use the selected driver's dialect at runtime.
const schema = (databaseProvider() === "sqlite" ? sqlite : postgres) as unknown as typeof postgres;

export const { brands, products, productShelves, carts, cartItems, orders, orderAddresses, orderItems } = schema;
