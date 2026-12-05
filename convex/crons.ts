import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Drop chart samples older than 3 days and expired pairing codes.
crons.interval("prune mining samples", { hours: 1 }, internal.mining.prune, {});

export default crons;
