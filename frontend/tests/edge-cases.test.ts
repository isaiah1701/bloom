import test from 'node:test';
import assert from 'node:assert/strict';
import {addDays,dateKey,datesBetween,isDateKey,range,localDate} from '../src/domain/dates.ts';
import {initialState} from '../src/domain/seed.ts';
import {activeCategories,activeGoals,activityAmount,dailyStreak,goalProgress,milestones,money,quantity,yearlyTarget} from '../src/domain/progress.ts';
import type {Activity,Goal} from '../src/domain/models.ts';

const goal:Goal={id:'habit',categoryId:'personal',name:'Reading',target:1,unit:'pages',frequency:'Daily',start:'2027-01-01',icon:'book'};
const activity=(date:string,amount=1,goalId='habit'):Activity=>({id:date+goalId,date,amount,goalId});

test('date utilities preserve local calendar days across leap day and year boundary',()=>{
  assert.equal(dateKey(addDays(localDate('2028-02-28'),1)),'2028-02-29');
  assert.equal(dateKey(addDays(localDate('2028-02-29'),1)),'2028-03-01');
  assert.deepEqual(datesBetween('2026-12-31','2027-01-02'),['2026-12-31','2027-01-01','2027-01-02']);
  assert.deepEqual(datesBetween('2027-01-02','2027-01-01'),[]);
});
test('date range rejects excessively long spans and malformed dates',()=>{
  assert.throws(()=>datesBetween('2000-01-01','2027-01-01'),/too long/);
  for(const key of ['2027-2-01','2027-02-29','not-a-date'])assert.equal(isDateKey(key),false);
});
test('period ranges handle bimonthly and year boundaries',()=>{
  assert.deepEqual(range('Every 2 months',localDate('2027-12-15')),['2027-11-01','2027-12-31']);
  assert.deepEqual(range('Year',localDate('2028-02-01')),['2028-01-01','2028-12-31']);
});
test('activity totals filter by goal, period, and start date',()=>{
  const g={...goal,start:'2027-01-02'};
  assert.equal(activityAmount([activity('2027-01-01'),activity('2027-01-02'),activity('2027-01-03',4,'other'),activity('2027-01-04')],g,'2027-01-01','2027-01-03'),1);
});
test('daily status moves from not due to on track, behind, and reset',()=>{
  const g={...goal,target:2};
  assert.equal(goalProgress(g,[],'2027-01-01','2027-01-07','2027-01-01').status,'not_due');
  assert.equal(goalProgress(g,[activity('2027-01-01'),activity('2027-01-01',1,'habit')],'2027-01-01','2027-01-07','2027-01-01').status,'on_track');
  assert.equal(goalProgress(g,[activity('2027-01-01')],'2027-01-01','2027-01-07','2027-01-03').status,'behind');
  assert.equal(goalProgress(g,[],'2027-01-01','2027-01-07','2027-01-03').status,'reset');
});
test('streak starts yesterday if today is unfinished and breaks at a missed day',()=>{
  const entries=[activity('2027-01-01'),activity('2027-01-02'),activity('2027-01-04')];
  assert.equal(dailyStreak(goal,entries,'2027-01-03'),2);
  assert.equal(dailyStreak(goal,entries,'2027-01-04'),1);
});
test('one-off completion is retained before its due window',()=>{
  const g={...goal,frequency:'Once' as const,due:'2027-01-10',target:3};
  assert.equal(goalProgress(g,[activity('2027-01-02',3)],'2027-01-05','2027-01-12','2027-01-05').status,'on_track');
});
test('formatters and milestone totals cover finance and cadence',()=>{
  assert.equal(money(1234.5),'£1,234.5');
  assert.equal(quantity(2,'pages'),'2');
  assert.equal(yearlyTarget({...goal,frequency:'Every 2 months',target:5}),30);
  assert.deepEqual(milestones({...goal,frequency:'Once',target:4}),[{label:'Finish your goal',target:4}]);
});
test('faith preference hides active faith data without deleting stored goals',()=>{
  const state=initialState(localDate('2027-01-01'));
  state.preferences.mode='general';
  assert.ok(!activeCategories(state).some(c=>c.id==='faith'));
  assert.ok(!activeGoals(state).some(g=>g.categoryId==='faith'));
  assert.ok(state.goals.some(g=>g.id==='quran'));
});
