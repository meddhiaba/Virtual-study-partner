import { serve } from "inngest/next";
import { inngest } from "@/jobs/client";
import { durableAgentWorkflow } from "@/jobs/agent-workflow-jobs";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [durableAgentWorkflow],
});
