import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config({ path: './backend/.env' }); // agar tumhari .env backend folder me hai

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not defined");
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2022-11-15", // latest recommended version
});
