# Studio rollout: app-to-app gateway

Instructions for Claude Code, run **on the Mac Studio**. Written 2026-12-26.

To start, tell Claude Code: *"Follow `docs/studio-app-to-app-rollout.md` in luckee-hub."*

## Goal

One app calling another app's API goes through the app-to-app gateway (`127.0.0.1:3115`), never straight to the API. After this rollout:

- 14 local scheduler tasks use it (My Gmail Manager, Code Commit Summaries, Twitter X Manager, Feature List Manager).
- Code Commit Summaries uses it to call Feature List Manager.
- Code Control uses it to delete a customer in My Ops Tracker.

## Rules for Claude

1. **Follow the steps in order.** For each project: update the dispatcher, then migrate the database, then pull storage. Storage servers start on demand, and the new storage code fails without the new column.
2. **Never print a secret.** Don't `cat` or `grep` values from `.env`. Use the helpers in step 1, which report only what changed.
3. **Stop and ask the user** if a repo has local changes or isn't on `main`, a path or setting is missing, a migration fails, or a check gives a different result. Don't stash, reset or force anything.
4. **Apply only the migrations named here.** Never run `db:apply-migrations` without a number, and never `db:seed --force`.
5. **Don't start between 12:45am and 6:30am ET.** The nightly jobs run then.
6. Stop dispatchers only through the main gateway (`gw` helper). Don't kill processes by port.
7. If `package.json` changed in a pull, run `npm install` in that repo before going on.

## Step 0: Check the starting point

Confirm these folders exist. The scheduler and gateway paths are assumed, so search `~/luckee` and `~/github` if one is missing, and use the real path from then on.

| Name | Folder under `~/luckee` | Must include commit |
|---|---|---|
| Gmail dispatcher | `my-gmail-manager/my-gmail-manager-dispatcher-express-server` | `e54e946` |
| Gmail storage | `my-gmail-manager/my-gmail-manager-storage-express-server` | `c233119` |
| Code Commit dispatcher | `code-commit-summaries/code-commit-summaries-express-dispatcher-server` | `6059d7b` |
| Code Commit storage | `code-commit-summaries/code-commit-summaries-storage-express-server` | `8ff7a83` |
| Code Commit API | `code-commit-summaries/code-commit-summaries-express-server` | `ba09997` |
| Twitter dispatcher | `twitter-x-manager/twitterx-manager-express-dispatcher-server` | `e774f15` |
| Twitter storage | `twitter-x-manager/twitterx-manager-storage-express-server` | `3e81d72` |
| Feature List dispatcher | `feature-list-manager/feature-list-manager-express-dispatcher-server` | `8d9f455` |
| Feature List storage | `feature-list-manager/feature-list-manager-storage-express-server` | `f110452` |
| My Ops storage | `my-ops-tracker/my-ops-tracker-storage-express-server` | `540544b` |
| Code Control API (if it runs here) | `code-control/code-control-express-server` | `44e3aa1` |
| App-to-app gateway | `on-device-dispatcher/on-device-express-dispatcher-express-server` | `2025815` |
| Local scheduler | `local-scheduler/local-scheduler-express-server` | `53eb3bf` |

In each repo run `git fetch && git status -sb`. Each must be on `main` with no local changes. **Don't pull yet.**

Then confirm both gateways and the scheduler answer:

```bash
curl -s http://127.0.0.1:3010/api/health; curl -s http://127.0.0.1:3115/api/health; curl -s http://127.0.0.1:3022/api/health
```

Tell the user what you found before changing anything.

## Step 1: Save the helpers

Save this as `/tmp/luckee-rollout.sh`. Start **every** later command with `source /tmp/luckee-rollout.sh`, because shell functions don't carry over between commands. Fix the paths at the top if step 0 found different ones.

```bash
L="$HOME/luckee"
MAIN="$L/on-device-dispatcher/on-device-dispatcher-express-server"
APPGW="$L/on-device-dispatcher/on-device-express-dispatcher-express-server"
SCHED="$L/local-scheduler/local-scheduler-express-server"
GMAIL="$L/my-gmail-manager/my-gmail-manager"            # + -dispatcher-express-server etc.
CCS="$L/code-commit-summaries/code-commit-summaries"
TW="$L/twitter-x-manager/twitterx-manager"
FLM="$L/feature-list-manager/feature-list-manager"
OPS="$L/my-ops-tracker/my-ops-tracker"
CC="$L/code-control/code-control-express-server"

# envtool: reads and writes .env values without printing them
envtool() { python3 - "$@" <<'PY'
import json, os, re, secrets, shutil, sys
def load(f): return open(f).read() if os.path.exists(f) else ''
def get(f, k):
    m = re.findall(rf'^{re.escape(k)}=(.*)$', load(f), re.M)
    v = m[-1].strip() if m else ''
    return v[1:-1] if len(v) > 1 and v[0] == v[-1] and v[0] in '"\'' else v
def put(f, k, v):
    if not os.path.exists(f): sys.exit(f'STOP: no {f}')
    if get(f, k) == v: print(f'unchanged  {k}'); return
    if not os.path.exists(f + '.before-rollout'): shutil.copy2(f, f + '.before-rollout')
    s = load(f); line = f'{k}={v}'
    if re.search(rf'^{re.escape(k)}=', s, re.M): s = re.sub(rf'^{re.escape(k)}=.*$', lambda m: line, s, flags=re.M)
    else: s = s + ('' if s.endswith('\n') or not s else '\n') + line + '\n'
    open(f, 'w').write(s); print(f'set        {k}')
cmd, a = sys.argv[1], sys.argv[2:]
if cmd == 'get': print(get(*a), end='')            # only inside $(...), never on its own
elif cmd == 'has': print(f"{'set    ' if get(*a) else 'MISSING'} {a[1]}")
elif cmd == 'set': put(*a)
elif cmd == 'copy':                                # copy SRC KEY DST KEY
    v = get(a[0], a[1])
    if not v: sys.exit(f'STOP: {a[1]} is empty in {a[0]}')
    put(a[2], a[3], v)
elif cmd == 'same':                                # same FILE KEY FILE KEY
    x, y = get(a[0], a[1]), get(a[2], a[3])
    print('match     ' if x and x == y else 'MISMATCH  ', a[1])
elif cmd == 'fixedgate':                           # fixedgate DISPATCHER_ENV GATEWAY_ENV GATEWAY_KEY
    raw = get(a[0], 'DISPATCHER_GATE_SECRETS')
    try: d = json.loads(raw) if raw else {}
    except ValueError: sys.exit('STOP: DISPATCHER_GATE_SECRETS is not valid JSON')
    d.setdefault('express-gateway', secrets.token_hex(32))
    put(a[0], 'DISPATCHER_GATE_SECRETS', json.dumps(d, separators=(',', ':')))
    put(a[1], a[2], d['express-gateway'])
else: sys.exit('unknown command')
PY
}

# pull REPO COMMIT: fast-forward main and check that the commit is included
pull() { git -C "$1" pull --ff-only -q && git -C "$1" merge-base --is-ancestor "$2" HEAD && echo "pulled $(basename "$1") $(git -C "$1" log -1 --format=%h)" || echo "STOP: $(basename "$1") did not reach $2"; }

# migrate REPO FILE...: apply migrations straight from GitHub's main, before the code is pulled
migrate() { local r="$1" u f; shift; u="$(envtool get "$r/.env" DATABASE_URL)"; [ -n "$u" ] || { echo "STOP: no DATABASE_URL in $r/.env"; return 1; }
  for f in "$@"; do git -C "$r" show "origin/main:migrations/$f" > /tmp/luckee-migration.sql && [ -s /tmp/luckee-migration.sql ] && psql "$u" -v ON_ERROR_STOP=1 -q -1 -f /tmp/luckee-migration.sql && echo "applied $f" || { echo "STOP: $f failed"; return 1; }; done; }

# sql REPO "QUERY"
sql() { psql "$(envtool get "$1/.env" DATABASE_URL)" -At -c "$2"; }

# gw METHOD PATH: main gateway admin call
gw() { printf 'header = "x-dispatcher-admin-secret: %s"\n' "$(envtool get "$MAIN/.env" DISPATCHER_INFRA_ADMIN_SECRET)" | curl -s -m 150 -K - -X "$1" "http://127.0.0.1:3010$2"; echo; }

# app METHOD PATH: app-to-app call with a wrong job secret, so no job can run
app() { printf 'header = "x-dispatcher-gate-secret: %s"\n' "$(envtool get "$APPGW/.env" DISPATCHER_GATE_SECRET)" | curl -s -m 150 -K - -o /dev/null -w "%{http_code}  $1 $2\n" -H 'x-cron-secret: wrong-on-purpose' -X "$1" "http://127.0.0.1:3115$2"; }
```

## Step 2: Back up

```bash
source /tmp/luckee-rollout.sh
mkdir -p ~/luckee/db-backups
for r in "$GMAIL-storage-express-server" "$CCS-storage-express-server" "$TW-storage-express-server" "$FLM-storage-express-server" "$OPS-storage-express-server" "$SCHED"; do
  pg_dump -Fc "$(envtool get "$r/.env" DATABASE_URL)" > ~/luckee/db-backups/"$(basename "$r")-before-app-to-app.dump" && echo "backed up $(basename "$r")" || echo "STOP: $(basename "$r")"
done
```

The helpers also save each `.env` they change as `.env.before-rollout` next to it. When the user confirms everything works, offer to delete those copies, since they contain secrets.

## Step 3: Settings

Do this before pulling any code.

```bash
source /tmp/luckee-rollout.sh
GWE="$APPGW/.env"

# Dispatchers: let long jobs finish
for d in "$GMAIL-dispatcher-express-server" "$CCS-express-dispatcher-server" "$TW-express-dispatcher-server" "$FLM-express-dispatcher-server"; do envtool set "$d/.env" DISPATCHER_PROXY_TIMEOUT_MS 270000; done

# App-to-app gateway: where the four dispatchers are (the port comes from the main gateway)
for p in MY_GMAIL_MANAGER CODE_COMMIT_SUMMARIES TWITTER_X_MANAGER FEATURE_LIST_MANAGER; do envtool set "$GWE" "EXPRESS_GATEWAY_UPSTREAM_${p}_DISPATCHER" http://127.0.0.1; done

# App-to-app gateway: their secrets
envtool copy "$MAIN/.env" MY_GMAIL_MANAGER_DISPATCHER_GATE_SECRET "$GWE" EXPRESS_GATEWAY_UPSTREAM_GATE_SECRET_MY_GMAIL_MANAGER_DISPATCHER
envtool copy "$MAIN/.env" CODE_COMMIT_DISPATCHER_GATE_SECRET "$GWE" EXPRESS_GATEWAY_UPSTREAM_GATE_SECRET_CODE_COMMIT_SUMMARIES_DISPATCHER
envtool fixedgate "$TW-express-dispatcher-server/.env" "$GWE" EXPRESS_GATEWAY_UPSTREAM_GATE_SECRET_TWITTER_X_MANAGER_DISPATCHER
envtool fixedgate "$FLM-express-dispatcher-server/.env" "$GWE" EXPRESS_GATEWAY_UPSTREAM_GATE_SECRET_FEATURE_LIST_MANAGER_DISPATCHER

# Callers: the gateway's address and secret
for f in "$CCS-express-server/.env" "$CC/.env"; do [ -f "$f" ] && envtool set "$f" EXPRESS_GATEWAY_URL http://127.0.0.1:3115 && envtool copy "$GWE" DISPATCHER_GATE_SECRET "$f" EXPRESS_GATEWAY_GATE_SECRET; done
envtool copy "$GWE" DISPATCHER_GATE_SECRET "$SCHED/.env" EXPRESS_GATEWAY_GATE_SECRET

# Checks
envtool has "$GWE" EXPRESS_GATEWAY_MAIN_GATEWAY_ADMIN_SECRET
envtool has "$GWE" EXPRESS_GATEWAY_CATALOG_PROJECT_IDS
envtool same "$SCHED/.env" GMAIL_MANAGER_CRON_SECRET "$GMAIL-express-server/.env" GMAIL_MANAGER_CRON_SECRET
envtool same "$SCHED/.env" CODE_COMMIT_SUMMARIES_CRON_SECRET "$CCS-express-server/.env" CODE_COMMIT_SUMMARIES_CRON_SECRET
envtool same "$SCHED/.env" TWITTERX_MANAGER_CRON_SECRET "$TW-express-server/.env" TWITTERX_MANAGER_CRON_SECRET
envtool same "$SCHED/.env" FEATURE_LIST_MANAGER_CRON_SECRET "$FLM-express-server/.env" FEATURE_LIST_MANAGER_CRON_SECRET
```

Reading the results:

- **`EXPRESS_GATEWAY_CATALOG_PROJECT_IDS`** should be `MISSING` (empty means every project). If it's set, ask the user before adding the four projects to it.
- **All four job secrets** should say `match`. Feature List Manager's tasks may be switched off, so a mismatch there doesn't block the rollout, but tell the user.
- **If a `copy` from the main gateway stops because the value is empty**, that project's secret is issued at runtime. Use `fixedgate` for it instead, like Twitter X Manager.

## Step 4: Update the four projects

Run one project at a time. Go on only if it prints no `STOP` and each `stop` call returns `"success":true`.

```bash
source /tmp/luckee-rollout.sh
# My Gmail Manager
pull "$GMAIL-dispatcher-express-server" e54e946 && gw POST /api/dispatcher/services/my-gmail-manager-dispatcher/stop
migrate "$GMAIL-storage-express-server" 009_expose_scheduled_jobs_to_apps.sql && pull "$GMAIL-storage-express-server" c233119
```

```bash
source /tmp/luckee-rollout.sh
# Code Commit Summaries
pull "$CCS-express-dispatcher-server" 6059d7b && gw POST /api/dispatcher/services/code-commit-summaries-dispatcher/stop
migrate "$CCS-storage-express-server" 039_expose_scheduled_jobs_to_apps.sql && pull "$CCS-storage-express-server" 8ff7a83
```

```bash
source /tmp/luckee-rollout.sh
# Twitter X Manager
sql "$TW-storage-express-server" "select count(*) from information_schema.columns where table_name='dispatcher_exposed_endpoints' and column_name='express_gateway_exposed'"   # must be 1; if 0, apply 055 and 056 first
pull "$TW-express-dispatcher-server" e774f15 && gw POST /api/dispatcher/services/twitter-x-manager-dispatcher/stop
migrate "$TW-storage-express-server" 057_expose_scheduled_jobs_to_apps.sql && pull "$TW-storage-express-server" 3e81d72
```

```bash
source /tmp/luckee-rollout.sh
# Feature List Manager
pull "$FLM-express-dispatcher-server" 8d9f455 && gw POST /api/dispatcher/services/feature-list-manager-dispatcher/stop
migrate "$FLM-storage-express-server" 029_expose_scheduled_jobs_to_apps.sql 030_expose_snapshots_and_receive_to_apps.sql && pull "$FLM-storage-express-server" f110452
```

If a pull brings in older migrations that these databases don't have yet, stop and tell the user.

## Step 5: My Ops Tracker

```bash
source /tmp/luckee-rollout.sh
sql "$OPS-storage-express-server" "select to_regclass('external_time_entry_runs')"
```

- **Prints `external_time_entry_runs`:** migration 041 is already there. Apply only `042`.
- **Prints nothing:** apply `041_external_staged_flows.sql`, then `042`.

```bash
source /tmp/luckee-rollout.sh
migrate "$OPS-storage-express-server" 042_expose_delete_customer_to_apps.sql && pull "$OPS-storage-express-server" 540544b
gw POST /api/dispatcher/services/my-ops-tracker-dispatcher/stop
```

## Step 6: App-to-app gateway

```bash
source /tmp/luckee-rollout.sh
pull "$APPGW" 2025815 && touch "$APPGW/index.ts"
sleep 15
for s in my-gmail-manager code-commit-summaries twitter-x-manager feature-list-manager my-ops-tracker; do gw POST "/api/dispatcher/services/$s-dispatcher/start"; done
sleep 45
curl -s http://127.0.0.1:3115/api/catalog/overview | python3 -c "import json,sys; [print(p['projectId'], p['endpointCount']) for p in json.load(sys.stdin)['data']['projects']]"
```

`touch` restarts the gateway because it runs under nodemon. If it was started another way, ask the user to restart it in Luckee Hub.

At least these counts are expected:

| Project | Endpoints |
|---|---|
| my-gmail-manager | 6 |
| code-commit-summaries | 2 |
| twitter-x-manager | 4 |
| feature-list-manager | 5 |
| my-ops-tracker | 7 |

If a project is missing, its secret or address in step 3 is wrong, or its dispatcher didn't start. Check the gateway's log.

## Step 7: Test the routes without running any job

These send a wrong job secret on purpose. A `401` from the project's API proves the whole path works.

```bash
source /tmp/luckee-rollout.sh
for j in morning-inbox process-ai-queue brief-inbox-if-ready marked-delete-backlog process-deletion-queue flag-recent-todos; do app POST /my-gmail-manager/api/gmail/jobs/$j; done
for j in enqueue process-due; do app POST /code-commit-summaries/api/cron/project-progress/$j; done
for j in nightly-activity sunday-topic-search backfill-activity; do app POST /twitter-x-manager/api/x/jobs/$j; done
app POST /feature-list-manager/api/data/feature-list-updates/analyze-due
app POST /feature-list-manager/api/data/feature-demos/cleanup
app GET /feature-list-manager/api/data/feature-list-snapshots/latest
```

- **Expected:** `401` for every POST and `200` for the last GET.
- **`400`:** the gateway doesn't know the route, or refused the gateway secret.
- **`500` or `503`:** the project didn't start, or its job secret isn't set.

Fix any problem before step 9.

## Step 8: Callers

```bash
source /tmp/luckee-rollout.sh
pull "$CCS-express-server" ba09997
gw POST /api/dispatcher/services/code-commit-summaries-dispatcher/stop
[ -d "$CC" ] && pull "$CC" 44e3aa1
```

The main gateway starts Code Commit Summaries again when it's next needed, with the new code. If Code Control's API is running here, ask the user to restart it in Luckee Hub.

## Step 9: Local scheduler (last)

Only do this once step 7 passes. It switches the scheduled tasks over. On/off settings and schedules are kept.

```bash
source /tmp/luckee-rollout.sh
sql "$SCHED" "select id, enabled, schedule from scheduled_tasks order by id" > /tmp/tasks-before.txt
migrate "$SCHED" 006_project_tasks_through_express_gateway.sql && pull "$SCHED" 53eb3bf
launchctl kickstart -k "gui/$(id -u)/com.localscheduler.express"
sleep 20
curl -s http://127.0.0.1:3022/api/health; echo
sql "$SCHED" "select id, enabled, schedule from scheduled_tasks order by id" | diff /tmp/tasks-before.txt - && echo "on/off and schedules unchanged"
sql "$SCHED" "select t.id, r.production_base_url, t.request->>'path' from scheduled_tasks t join scheduler_project_repo r on r.id = t.scheduler_project_repo_id order by 1"
```

If the user doesn't run the scheduler through launchd, ask them to restart it in Luckee Hub.

Every Gmail, Code Commit, Twitter and Feature List task should show `http://127.0.0.1:3115` and a path starting with its project id. These stay as they are:

- `philly-ai-consulting-email-queue` and the two `city-nonprofits-*` tasks. Those projects have no dispatcher yet.
- `on-device-dispatcher-shutdown-idle-workers`. It's the main gateway's own cleanup job.

## Step 10: Real test

**Ask the user before each of these**, because they do real work:

- **Gmail:** `gmail-manager-morning-inbox` syncs unread mail and queues it for AI.
- **Code Commit:** `code-commit-summaries-project-progress-enqueue` queues a progress run. It also tests the call to Feature List Manager, unless today's run already exists.
- **Code Control:** the user deletes a throwaway customer in Code Control.

```bash
curl -s -m 300 -X POST http://127.0.0.1:3022/api/tasks/TASK_ID/run-now
```

The result should have `"status":"success"`. The next day, check `curl -s http://127.0.0.1:3022/api/runs` for failed runs.

## Rollback

The storage, dispatcher and gateway changes only add things, so they can stay. If scheduled tasks fail, put the scheduler back to direct calls:

```bash
source /tmp/luckee-rollout.sh
psql "$(envtool get "$SCHED/.env" DATABASE_URL)" -v ON_ERROR_STOP=1 -1 <<'SQL'
UPDATE scheduler_project_repo SET execution_type = 'local', production_base_url = NULL, updated_at = now()
WHERE id IN ('my-gmail-manager', 'code-commit-summaries', 'twitterx-manager');
UPDATE scheduler_project_repo SET production_base_url = 'http://127.0.0.1:3010', default_port = 3010,
  express_repo_name = 'on-device-dispatcher-express-server', updated_at = now()
WHERE id = 'feature-list-manager-gateway';
UPDATE scheduled_tasks SET lifecycle = 'start_if_needed_stop_if_started', updated_at = now(),
  request = jsonb_set(request - 'gateSecretEnvKey', '{path}', to_jsonb(regexp_replace(request->>'path', '^/[^/]+(/api/)', '\1')))
WHERE scheduler_project_repo_id IN ('my-gmail-manager', 'code-commit-summaries', 'twitterx-manager');
UPDATE scheduled_tasks SET request = jsonb_set(request, '{gateSecretEnvKey}', '"MAIN_GATEWAY_GATE_SECRET"'), updated_at = now()
WHERE scheduler_project_repo_id = 'feature-list-manager-gateway';
SQL
launchctl kickstart -k "gui/$(id -u)/com.localscheduler.express"
```

## When done

Tell the user which steps passed, anything skipped, and the results of steps 7 and 10. Then delete `/tmp/luckee-rollout.sh`, `/tmp/luckee-migration.sql` and `/tmp/tasks-before.txt`.
