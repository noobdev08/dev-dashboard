import db from './db.json' with { type: 'json' };

export default function getDeveloperMetrics(devId, month) {
  const devInfo = db.Dim_Developers.find(d => d.developer_id === devId);
  if (!devInfo) return { error: "Developer not found" };

  const devIssues = db.Fact_Jira_Issues.filter(
    i => i.developer_id === devId && (!month || i.month_done === month)
  );
  const devPRs = db.Fact_Pull_Requests.filter(
    p => p.developer_id === devId && (!month || p.month_merged === month)
  );
  const devDeploys = db.Fact_CI_Deployments.filter(
    d => d.developer_id === devId && (!month || d.month_deployed === month)
  );
  const devBugs = db.Fact_Bug_Reports.filter(
    b => b.developer_id === devId && (!month || b.month_found === month)
  );

  // --- METRIC 1: CYCLE TIME (Days) ---
  // Average time from issue moved to In Progress → marked Done
  let totalCycleTime = 0;
  let completedIssuesCount = 0;

  for (const issue of devIssues) {
    if (issue.status === 'Done' && issue.done_at && issue.in_progress_at) {
      totalCycleTime += issue.done_at - issue.in_progress_at;
      completedIssuesCount++;
    }
  }
  const avgCycleTime = completedIssuesCount > 0 ? totalCycleTime / completedIssuesCount : 0;

  // --- METRIC 2: LEAD TIME (Days) ---
  // Average lead_time_days from successful prod deployments
  let totalLeadTime = 0;
  let successfulDeploysCount = 0;

  for (const deploy of devDeploys) {
    if (deploy.status === 'success' && deploy.lead_time_days) {
      totalLeadTime += deploy.lead_time_days;
      successfulDeploysCount++;
    }
  }
  const avgLeadTime = successfulDeploysCount > 0 ? totalLeadTime / successfulDeploysCount : 0;

  // --- METRIC 3: PR THROUGHPUT ---
  // Count of merged PRs in the month
  let mergedPRs = 0;
  for (const pr of devPRs) {
    if (pr.status === 'merged') {
      mergedPRs++;
    }
  }

  // --- METRIC 4: BUG RATE ---
  // Escaped prod bugs / issues completed in the month
  let escapedBugs = 0;
  for (const bug of devBugs) {
    if (bug.escaped_to_prod === 'Yes') {
      escapedBugs++;
    }
  }

  const bugRate = completedIssuesCount > 0 ? escapedBugs / completedIssuesCount : 0;

  // --- METRIC 5: DEPLOYMENT FREQUENCY ---
  const deployFrequency = successfulDeploysCount;

  let patternHint = "Healthy flow";
  if (bugRate >= 0.5) {
    patternHint = "Quality watch";
  }
  if (avgCycleTime > 6 && bugRate === 0) {
    patternHint = "Needs review";
  }

  // --- GENERATE INSIGHT ---
  let insight = "Metrics look healthy this month. Keep shipping consistently and consider sharing your workflow with teammates.";

  if (bugRate >= 0.5 && avgCycleTime > 5) {
    insight = "Both quality and speed need attention. Start by breaking tickets into smaller scopes so each change is easier to test before shipping.";
  } else if (bugRate >= 0.5) {
    insight = "An escaped bug is a signal worth investigating. Review the root cause — was it a test gap or an edge case? One targeted fix to your testing process prevents future slips.";
  } else if (avgCycleTime > 6) {
    insight = "Cycle time is running high this month. Check if large ticket scope or review wait is the bottleneck — those have different fixes.";
  } else if (avgLeadTime > 4.5) {
    insight = "Work is completing well but the path to production is slower than ideal. The delay likely lives between merge and deploy — worth a closer look at the pipeline.";
  } else if (mergedPRs >= 2 && bugRate === 0 && avgCycleTime <= 4) {
    insight = "Strong month. Fast cycle, clean deployments, no escaped bugs. This is the pattern to protect.";
  }

  return {
    devName: devInfo.developer_name,
    team: devInfo.team_name,
    level: devInfo.level,
    manager: devInfo.manager_name,
    serviceType: devInfo.service_type,
    patternHint,
    metrics: {
      cycleTime: avgCycleTime.toFixed(1) + " days",
      leadTime: avgLeadTime.toFixed(1) + " days",
      throughput: mergedPRs + " PRs",
      bugRate: (bugRate * 100).toFixed(0) + "%",
      bugRateRaw: bugRate,
      cycleTimeRaw: avgCycleTime,
      deploys: deployFrequency,
    },
    summary: insight,
  };
}
