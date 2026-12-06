import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
  const file = argv => argv.reduce((a, b) => a+b, 0);
  const queue = argv => argv.slice(1).every((path, i) => path/(argv[i]+1)<2.6);
  for (const arg of readdirSync('/input')) {
  if (arg.slice(-3)==='.in') {
  let lines = [];
  try {
  const rows = JSON.parse(readFileSync('/input/'+arg)).games;
  let d = 0;
  let total = 0;
  for (const row of rows) {
    const argv = row.daily_visits;
  if (argv instanceof Array&&row.days_since_release>60&&queue(argv)) {
  d += Math.log((file(argv.slice(argv.length/2))+1)/(file(argv.slice(0, argv.length/2))+1));
  total += 1;
  }
  }
  d /= total || 1;
  const memo = new Map();
  let t = 0;
  for (const row of rows.reverse()) {
  const path = row.visits;
  const name = row.days_since_release;
  if (typeof row.id==='string'&&row.daily_visits instanceof Array&&path<25000) {
  const n = Math.max(1, Math.min(row.daily_visits.length, name));
  const argv = row.daily_visits.slice(-n);
  const text = argv.map(x => Math.log(x + 1));
  const a = file(text)/n;
  const r = (n-1)/2;
  const v = n>2?file(text.map((h, i) => (i-r)*(h-a)))/file(text.map((h, i) => (i-r)**2)):0;
  const dist = Math.log(row.favorites/Math.max(1, path)+.01);
  const or = Math.log(row.avg_session_min+1);
  const value = name<8?Math.log(file(argv.slice(-3))/Math.min(3, argv.length)+1)+(4.85+1.94*d+.28*dist+.32*or-.11*n+3.56*Math.max(-.3, Math.min(.4, v))-Math.log(1e5-path))/.81:queue(argv)&&v>=.06&&++t?(3.08+a+v*(r+9.04)+.25*d+.34*dist+.41*or-Math.log(1e5-path))/.51:0/0;
  if (isFinite(value)) memo.set(row.id, value);
  }
  }
  const p=100*d+.4*t;
  lines = [...memo.keys()].sort().sort((a, b) => memo.get(b)-memo.get(a)).slice(0, p<-9?0:p<3?2:p<6.5?3:p<20?5:10);
  } catch{}
  writeFileSync('/output/'+arg.slice(0, -2)+'out', JSON.stringify(lines));
  }
  }
