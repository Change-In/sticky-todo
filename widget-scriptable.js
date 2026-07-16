// Sticky To-Do — iPhone home-screen widget (for the Scriptable app)
// Shows your next task, straight from your private vault.
//
// SETUP (one time):
//  1. Install "Scriptable" from the App Store (free).
//  2. Open Scriptable, tap "+", and paste this WHOLE file in.
//     Easiest way: open this file's page on your phone, select all, copy.
//  3. Name the script:  Sticky ToDo
//  4. Below, replace PASTE_YOUR_KEY_HERE with your GitHub access key —
//     the same key you pasted into the phone app. It stays on your phone.
//  5. Long-press your home screen → "+" → search "Scriptable" → pick the
//     small widget → add it → tap it while wiggling → Script: "Sticky ToDo".
//
// Tapping the widget opens the full phone app.

const TOKEN = 'PASTE_YOUR_KEY_HERE';
const OWNER = 'Change-In';
const REPO = 'sticky-todo-data';
const APP_URL = 'https://change-in.github.io/sticky-todo/';

// ---- colors (match the sticky note; auto dark mode) ----
const BG = Color.dynamic(new Color('#fff6bf'), new Color('#262112'));
const INK = Color.dynamic(new Color('#4a3f1e'), new Color('#ede6cc'));
const MUTED = Color.dynamic(new Color('#9c8a4e'), new Color('#a89a6e'));
const ACCENT = new Color('#e0a900');

function ymd(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

async function loadData() {
  const req = new Request(
    `https://api.github.com/repos/${OWNER}/${REPO}/contents/todo-data.json`);
  req.headers = {
    'Authorization': 'Bearer ' + TOKEN,
    'Accept': 'application/vnd.github.raw+json'
  };
  return await req.loadJSON();
}

const SEC_ORDER = ['main', 'morning', 'afternoon', 'evening'];
function secOf(t) { return SEC_ORDER.includes(t.section) ? t.section : 'main'; }
function openTasks(tasks) {
  const out = [];
  for (const s of SEC_ORDER)
    for (const t of tasks)
      if (secOf(t) === s && !t.done) out.push(t);
  return out;
}

const w = new ListWidget();
w.backgroundColor = BG;
w.url = APP_URL;
w.setPadding(14, 14, 14, 14);

if (TOKEN === 'PASTE_YOUR_KEY_HERE') {
  const t = w.addText('Almost there —');
  t.font = Font.semiboldSystemFont(13); t.textColor = INK;
  const t2 = w.addText('paste your key into this script (step 4).');
  t2.font = Font.systemFont(12); t2.textColor = MUTED;
} else {
  let tasks = [];
  let failed = false;
  try {
    const data = await loadData();
    tasks = (data.days && data.days[ymd(new Date())]) || [];
  } catch (e) { failed = true; }

  const open = openTasks(tasks);
  const head = w.addText(
    failed ? 'TODAY · OFFLINE' :
    open.length ? 'TODAY · ' + open.length + ' LEFT' : 'TODAY');
  head.font = Font.semiboldSystemFont(10);
  head.textColor = failed ? MUTED : ACCENT;
  w.addSpacer(6);

  if (failed) {
    const t = w.addText('Couldn’t reach the vault. Will retry.');
    t.font = Font.systemFont(12); t.textColor = MUTED;
  } else if (open.length === 0) {
    const t = w.addText(tasks.length ? 'All done \u{1F44D}' : 'Nothing planned yet');
    t.font = Font.semiboldSystemFont(15); t.textColor = INK;
  } else {
    const first = w.addText(open[0].text);
    first.font = Font.semiboldSystemFont(15);
    first.textColor = INK;
    first.lineLimit = 3;
    for (const extra of open.slice(1, 3)) {
      w.addSpacer(4);
      const t = w.addText('· ' + extra.text);
      t.font = Font.systemFont(11); t.textColor = MUTED; t.lineLimit = 1;
    }
  }
  w.addSpacer();
}

w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000); // ~every 15 min
Script.setWidget(w);
if (!config.runsInWidget) await w.presentSmall();
Script.complete();
