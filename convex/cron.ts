import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons= cronJobs();

crons.daily(
    "",
    { hourUTC: 2, },
    internal.sessions.deleteExpiredSessions,
);

export default crons;