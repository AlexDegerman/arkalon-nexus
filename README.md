# Arkalon Nexus

The public stats dashboard of the Arkalon ecosystem. Nexus shows how many people play, how long they play and what they have built across Arkalon Network, RPS League, Arkalon Daily and Arkalon Labs. It is anonymous, read-only and aggregate-only: no names, no rankings, no player lookups.

Live at https://nexus.rpsleague.fi

## What it shows

- **Ecosystem totals.** Unique players, hours played across all games, games live and days since the first launch.
- **Playtime split.** One stacked bar showing which game the hours went to.
- **One card per app.** Players, players active in the last 24 hours, the app's key totals and a 14 day activity chart.
- **Hourly pulse.** What happened in the ecosystem during the last 24 hours, built from hourly differences between snapshots.
- **Milestones.** Celebrated only when a real total crosses a threshold, such as the first 10,000 predictions. Milestones that were already passed when tracking began are marked as such instead of getting a date.
- **App detail pages.** 30 day trends, grouped totals, distributions and a plain-language definition for every number on the page.

Every number can be switched between suffix notation (1.2M) and scientific notation (1.2e6). Totals of one million and above use the same tier styling the games use.

## Collection is decoupled from traffic

Visitors never cause a request to any game. A scheduled job asks Nexus to collect every five minutes. Nexus then pulls one aggregate payload from each app over the private container network, validates it, and stores a snapshot. Pages read only from Nexus's own database, through a short in-memory memo.

- Inbound pull only. Nexus never connects to a game database and never calls a route that changes state.
- Each payload is validated with a strict schema. A payload that does not match is rejected and the last good data stays on screen with its age.
- Snapshots are kept hourly and daily, which is where trends, the pulse and milestone detection come from.
- Adding an app means adding one registry entry and one contract route in that app. Nexus core does not change.

## The stats contract

Every app exposes one internal route that returns the same versioned envelope, protected by a shared secret and not reachable from the public internet:

- **Version and app.** A version number and the app's registry key. A mismatch is rejected.
- **Generated at.** When the app built the payload.
- **Players.** Total, active in 24 hours, active in 7 days, new in 24 hours, new in 7 days. A count an app cannot measure is null and simply not shown.
- **Playtime.** Active seconds and the date tracking began, or null for apps that are not games.
- **Metrics.** A flat set of named totals. Large values travel as decimal strings, so numbers beyond 64 bit, up to 10^1000 in Labs, arrive exactly.
- **Distributions.** Named sets of bucket counts, such as players per Labs era.

Metrics and distributions that Nexus does not know yet are stored but not rendered, so an app can ship a new number before Nexus displays it.

## Privacy by aggregation

- Nothing on Nexus can identify a player. Satellite routes return sums, counts and averages only.
- No leaderboards, top lists or single-player maxima, in any form. A nameless maximum still points at one person.
- Buckets containing one or two players are shown as "<3".
- Timing and failure details of collection are never shown. A visitor sees only whether an app is online, degraded or offline.
- Numbers in different units are never combined. RPS points, Labs research points and Labs currencies are shown separately.

## Status rules

- **Online.** The app answered with a valid payload in under three seconds.
- **Degraded.** The app answered slowly, or answered with a payload that failed validation. The last good data is kept.
- **Offline.** The request timed out, failed or returned an error.
- **Stale.** Data older than 15 minutes is labeled with the time it is from.

## Metric definitions

### Ecosystem

| Number | Definition |
|---|---|
| Unique players | Identities registered on Arkalon Network, which every game signs in through |
| Hours played | Sum of active playtime reported by the games that measure it |
| Games live | Games currently reporting to Nexus |
| Days since first launch | Days from the first public launch to today |

### Playtime

Playtime means active time only. Offline and idle time are never added.

| App | How it is measured |
|---|---|
| RPS League | Span of each play session, from the first to the last interaction, capped at 6 hours. Idle timeout is not counted. Tracking started on a set date |
| Arkalon Daily | Time reported for each puzzle attempt, capped at 15 minutes per attempt. Trial runs are not counted |
| Arkalon Labs | Seconds with the game open in a visible tab. Offline progress is not counted |

### Arkalon Network

| Number | Definition |
|---|---|
| Players | Registered identities. Active means seen by the hub from any Arkalon app |
| Friendships | Accepted friend connections |
| Messages | Count of messages sent. Content is never read |
| AI queries | Questions answered by the Arkalon AI |
| Nickname rerolls | Times a player changed their nickname |

### RPS League

| Number | Definition |
|---|---|
| Players | Registered players. Active means placed at least one prediction in the window |
| Matches and predictions | Matches played and predictions placed |
| Points in circulation | Sum of all player points, shown with tier styling |
| Laps | Total completed laps |
| Relics | Relics collected, with a distribution by rarity |
| Achievements | Achievements unlocked |
| World bosses | Spawned and defeated, plus chests opened |
| Events | Flash events caught, festivals triggered, bonus stages played and global event participations |

### Arkalon Daily

| Number | Definition |
|---|---|
| Players | Registered players. Active means submitted at least one result in the window |
| Puzzles played | All attempts, solved or failed |
| Solved | Attempts that were solved |
| Played today | Attempts on today's UTC puzzle date |
| Perfect scores | Attempts scoring 100 |
| Active streaks | Category streaks still alive today or yesterday |
| Full clear days | Days on which a player completed all five categories |
| Average score | Mean score per category, with a distribution of score bands |

### Arkalon Labs

| Number | Definition |
|---|---|
| Players | Registered players. Active means seen in the window |
| Research points | All-time and current sums, shown with tier styling |
| Buildings | Generators, synthesizers and probes owned |
| Currencies | Sums of the four prestige currencies and Operation Points |
| Prestiges | Resets across the three tiers |
| Progress | Tech nodes researched, anomalies resolved, megaprojects, Dyson Swarm levels, Facility Challenge tiers, relics and achievements |
| Omega Convergence | Players who have completed a third tier reset |
| Facility hours run while away | Offline production time, shown separately and never added to playtime |
| Distributions | Players per era and per deepest prestige tier |

## Principles

1. Nothing on Nexus can identify a player.
2. Every number has a written definition and an as-of time.
3. A value that is not measured is not shown. Nexus never shows estimates.
4. Playtime means active foreground time.
5. A visitor never causes a request to any game.
6. A new app joins by implementing the contract, never by changing Nexus core.
7. Last good data with its age beats an empty card.
8. No ranking or competition between players.
9. Celebratory text comes only from real threshold crossings.
10. Numbers are only combined across apps when they share a unit.

## Built with

Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS v4, zod, Zustand and PostgreSQL. One standalone Docker container behind Caddy, with a host cron triggering collection.