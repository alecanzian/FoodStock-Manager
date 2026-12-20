# Checkpoint B: from lifecycle to specification

*Terms used in this document.* "Hosted by the household" means the household runs the application on a server it controls. That server can be at home, or in a cloud account the household owns and pays for. The team runs no server and receives no data, unless a household chooses to send a report.

## 1. SDLC

### Uncertainty to guardrail

**Uncertainty.** The main uncertainty is whether household members keep the stock view current. That depends on whether a one-tap quantity change or a barcode scan is easy enough to be worth the effort. This is a value claim, so only real use can test it. A smaller design uncertainty is whether concurrent updates stay correct, and a technical check tests that before release. The lifecycle therefore combines **incremental delivery**, which adds one function at a time, with **iteration**, which revises the same function until the household recognises its value.

**First increment (MVP).** The first release bundles the core functions: a list of all products with current quantities, scanning to add a new product or change a quantity by a delta, one-tap buttons on each row, and a view that every member sees. We bundled them on purpose. Without them, the app would take too much effort to use in real life. User management is a goal in Checkpoint A, but it is deferred to a later increment, because the first release only needs to test whether the list is kept up to date. The other non-goals are also excluded. Because the bundle is tested as a whole, the success signal and the guardrail below are the evidence for the next step.

**Success signal.** For each item that runs out or is used up, the time between that moment and the moment the application shows the change. This is the first delay in Checkpoint A. We measure it only for recorded events. The first trial (see Section 4) tests whether the household keeps using the list. It does not show a habit, which takes much longer.

**Guardrail.** After each shopping trip, the household fills in a report using the button in the application. The report asks how many items were noticed missing at the shop but were never on the list, how many were bought from memory, and how many were bought again although already on the list. The application cannot see items that were never tracked, so these answers are the check against missed updates.

### Lifecycle

| Stage | Output | Transition condition | Checked or decided by |
|---|---|---|---|
| 1. **Need** | Claim, with observed and hypothesised parts marked | Need is written down and linked to a claim | Team; a household member reviews |
| 2. **Choose increment** | One function and its success criterion | Criterion is observable through use | Either developer may propose; both must agree, or the current increment continues and the disagreement is recorded |
| 3. **Build and iterate** | Working function | Automated checks pass | Team; a second member reviews the code |
| 4. **Release** | Published image and Compose file | Household can reach the app from the network where it is hosted, and the change can be rolled back | Both developers |
| 5. **Observe** | Reports sent with the report button, and the application's own counts | The trial window for this version ends (see Section 4) | Team collects the reports from the discussion |
| 6. **Decide** | Iterate, start the next increment, narrow the target users, or stop | Decision and its reason recorded in the backlog | Both developers, using the household's evidence |

---

## 2. Fit

Fit shows that the approach was chosen to match where the uncertainty lives, not because it is a familiar framework. For each type of uncertainty, the table names the mechanism that can reduce it before the next commitment becomes expensive to change. Section 1 sets out the main choice, so this section maps that choice against all four types.

| Uncertainty | Where it lives | Mechanism | Risk now | Implication |
|---|---|---|---|---|
| **Problem** | Whether members keep the stock view current | Real use over the trial window, read through the success signal and guardrail | High | Get household evidence before building the full system |
| **Solution** | Whether barcode scanning adds a new product quickly and reliably on household devices, and whether simultaneous updates stay correct | Technical experiment before release: timed scans and name entry for a sample of new products on target devices, plus a concurrency test (no lost updates, no negative quantities) | Medium | If the scan is slow or unreliable, change the add path before household use |
| **Execution** | Whether the app runs on a server the household hosts, at home or in its own cloud account, without code changes | Deployment configuration in tracked files, tested with a fresh install on a clean machine | Medium | A setup guide for cloud accounts is a later increment, not part of this checkpoint |
| **Environment** | Whether household devices and connectivity stay available | Monitor. Access on the household's own network is inside the boundary. Remote access (for example through a VPN such as Tailscale, or a cloud account) is set up by each household, outside the project boundary | Low for now | A household that cannot reach the app from outside its network is recorded separately and not counted as weak adoption |

**Choice.** The approach is iterative and incremental. The biggest unknown is the problem, so the first release is the smallest bundle people can use. Each function is then revised until the household recognises its value, and only after that is the next function added.

---

## 3. Flow

This section traces one work item through the development lifecycle from Section 1. It shows where the item is actively worked on, where it waits, where it changes hands, and where the lead time starts and ends.

**Item traced.** One backlog item: the barcode scan that adds a new product to the list, from the decision to build it to its release as a published image.

| Element | Description | Status |
|---|---|---|
| Entry | The item is chosen as the next increment (Section 1, stage 2) | Recorded in the backlog |
| Completion boundary | The image is published to the public registry, the Compose file points to it, and the post-release check passes | Recorded in the release log |
| Lead time | Elapsed time from entry to completion | Measured for every item the same way |
| Active work | Writing the code, the tests and the concurrency check; the automated checks and image build run in the pipeline | Measured in the team's time records and the pipeline logs |
| Waiting | (a) for a free slot in review, since the second member is busy; (b) for the release window, when households are not expecting a change; (c) for the decision to start the next item, which needs both developers to agree | Measured by the time items spend in each stage |
| Handoffs | Developer A builds, developer B reviews, and households are informed at release | Context must move at each handoff; missing context shows up as review questions or rework |
| Constraints | Review capacity (two developers); the release window; the decision rule that both developers agree | Inside the team's control, so these are the limits to manage |

**Guardrail.** Lead time is read together with the number of escaped defects, meaning problems found after release, and with rework. A faster flow does not count as success if it produces more defects or more rework.

**What the flow cannot show.** Whether the item helps the household keep the stock view current. That is the job of the success signal in Section 1, which the flow feeds into through the release stage.

---

## 4. Feedback

**Status.** This section describes a planned feedback loop. The loop has not run yet. [Add here what has happened so far, for example: three family members tested the application for N days.]

### Where the data comes from

Each household runs the application on a server it hosts, so the development team cannot access the household's data. The team receives only the reports that a household chooses to send.

The process for sending a report is as follows:

1. At the end of a shopping trip, the household opens the report in the application. The application calculates the counts on the household's server.
2. The household checks the report, edits or deletes any line it does not want to share, and copies the text.
3. The household opens the project's discussion page on GitHub, signing in if needed, and pastes the text into a new discussion post.

The application also looks for groups of restock updates recorded close together. This can prompt the household to send a report, but it does not send anything by itself.

### What we measure

The feedback loop measures two things.

- **Use of the application.** The application looks for groups of restock updates recorded close together. A group probably indicates a shopping trip. This is an estimate, not a fact: a single restock may be one item bought online, and a real trip may produce no updates. The estimates are checked against the household's own account of its trips. Shopping trips are recorded as context for reading the results, not as a measure of success.
- **The success signal.** The success signal is the first delay from Section 1: the time between an item running out and the application showing the change. We also observe how the counts of missing and low items change between shopping trips.

The report contains the following fields. The application fills in some of them, and the household fills in the rest.

| Field | Source | Notes |
|---|---|---|
| Application version | Application | Shows which increment the report describes |
| Total items on the list | Application | |
| Items at zero (missing) | Application | |
| Items at 1 or 2 (low) | Application | |
| Items at 3 or more (in stock) | Application | |
| Median first delay | Application | The success signal from Section 1 |
| Shopping trips estimated by the application | Application | Shows the period covered |
| Items noticed missing at the shop that were not on the list | Household | Items that were never tracked in the application |
| Items bought from memory that were not on the list | Household | |
| Items bought again although already on the list | Household | Duplicate purchases |
| Other shopping trips in the period | Household | Corrects the application's estimates |

The report contains no product names. The household can edit or delete any line before sending. The team accepts the report as sent and marks it when it is incomplete.

**Levels.** Zero means missing, 1 or 2 means low, and 3 or more means in stock. [Team to confirm these levels.]

### Trial windows

Trial windows belong to versions of the application, not to households. Every household can send reports at any time, and every report states its application version.

**First trial (MVP).** The first trial starts when the first complete MVP is released. It lasts at least one month, and it ends when each participating household has reported at least [N] shopping trips, or after one month, whichever is later. The first trial ends with one decision: keep, change, narrow the target users, or stop. Reports sent after that do not reopen the decision, unless the revisit rules below apply.

**Later increments.** Each new increment has its own shorter trial. The team chooses the length, since the course treats sprint length as something to justify (L07). A tentative length is [two] weeks. The trial ends after at least [N] reported shopping trips, or after the set length, whichever is later. The number of trips, not the calendar, decides whether the window has enough evidence.

**Households that join later.** A household that starts after a trial has ended does not add to that trial. Its reports count toward the window of the version it runs. Its reports do not count toward the first trial, because it has no data from the start of that trial.

### What counts as a positive result

Households shop at different intervals: some weekly, some fortnightly, some monthly. The pattern is therefore measured between two consecutive shopping trips, not over fixed calendar weeks.

A positive result, across the reports received, is this:

- the number of missing and low items falls after a shopping trip, and
- it rises again before the next trip.

[Team to decide: the proportion of reported trips that must show this pattern, for example three out of four.]

The team sets a monthly minimum for this analysis: households that shop less than once a month are kept separate and are not counted toward the pattern. Checkpoint A does not state this minimum, so it is a scope decision made for this analysis.

### What counts as weak adoption

Adoption is weak when fewer than [X] participating households send a report in a trial window, or when fewer than [Y] percent of their shopping trips are reported. [Team to set X and Y.]

Before a weak result leads to a decision, the team checks whether the households that did not report could reach the application. Those households are counted separately, because remote access is outside the project boundary.

### Decision-makers

Both developers hold decision-making authority, as agreed in Section 1. Households provide evidence but do not decide the scope of the application.

### Decisions

At the end of each trial window, the developers choose one of these options:

- keep the current version,
- change it, for example by adding the one-tap buttons or changing how items are added, or
- stop the feature.

If the first trial shows weak adoption for reasons inside the project, the team chooses between narrowing the target users and dropping the project, as Checkpoint A describes.

The choice and its reason are recorded.

### Records

Each decision is recorded in the project backlog, together with the figures used, the levels applied and the reason. Reports sent by households are kept in the project's discussion thread, with names removed.

### When the loop is reviewed

The loop is reviewed at the end of each trial window. It is also reviewed in these cases:

- too few reports are received to support a decision. [Team to decide: the minimum number of reports.] In this case, the causes of the low response are investigated first.
- the report fields change;
- the application's estimates and the households' own accounts differ by more than an acceptable margin. [Team to decide: the margin.]

### Limitations

- Only households willing to send reports do so. They may be more engaged with the application than the average user.
- Items are visible only when the household reports them.
- The trip count is an estimate and may be inaccurate.
- Reports are voluntary and may be incomplete. Incomplete reports are accepted as sent and marked as such.
- Households that cannot reach the application from outside their own network are outside the project boundary.