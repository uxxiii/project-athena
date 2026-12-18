import { test } from "node:test";
import assert from "node:assert/strict";
import {
  canViewTask,
  canCreateTaskFor,
  canEditTask,
  canDeleteTask,
  canViewLog,
  canManageStaff,
  visibleScope,
} from "../src/lib/staff/permissions.ts";

const sec = { id: "s1", role: "secretariat", department: "Secretariat" };
const techHead = { id: "h1", role: "head", department: "Technology" };
const techMember = { id: "m1", role: "member", department: "Technology" };
const otherTechMember = { id: "m3", role: "member", department: "Technology" };
const financeMember = { id: "m2", role: "member", department: "Finance" };

const task = (over = {}) => ({
  id: "t1",
  title: "Fix site",
  department: "Technology",
  assigneeId: "m1",
  createdById: "h1",
  status: "todo",
  ...over,
});

test("member sees only tasks assigned to them", () => {
  assert.equal(canViewTask(techMember, task()), true);
  assert.equal(canViewTask(otherTechMember, task()), false);
});

test("head sees own and department tasks, not other departments", () => {
  assert.equal(canViewTask(techHead, task()), true);
  assert.equal(canViewTask(techHead, task({ department: "Finance", assigneeId: "m2" })), false);
  assert.equal(canViewTask(techHead, task({ department: "Finance", assigneeId: "h1" })), true);
});

test("secretariat sees every task", () => {
  assert.equal(canViewTask(sec, task({ department: "Finance", assigneeId: "m2" })), true);
});

test("member cannot create tasks", () => {
  assert.equal(canCreateTaskFor(techMember, techMember), false);
});

test("head can assign within own department only", () => {
  assert.equal(canCreateTaskFor(techHead, techMember), true);
  assert.equal(canCreateTaskFor(techHead, financeMember), false);
});

test("secretariat can assign to anyone", () => {
  assert.equal(canCreateTaskFor(sec, financeMember), true);
});

test("member may change only status on own task", () => {
  assert.equal(canEditTask(techMember, task(), { status: "done" }), true);
  assert.equal(canEditTask(techMember, task(), { status: "done", title: "x" }), false);
  assert.equal(canEditTask(otherTechMember, task(), { status: "done" }), false);
});

test("head may edit department tasks but not other departments", () => {
  assert.equal(canEditTask(techHead, task(), { title: "New" }), true);
  assert.equal(
    canEditTask(techHead, task({ department: "Finance", assigneeId: "m2" }), { title: "x" }),
    false
  );
});

test("head cannot reassign a task outside their department", () => {
  assert.equal(canEditTask(techHead, task(), { assigneeId: "m2" }, financeMember), false);
  assert.equal(canEditTask(techHead, task(), { assigneeId: "m3" }, otherTechMember), true);
});

test("head cannot move a task's department away from their own", () => {
  assert.equal(canEditTask(techHead, task(), { department: "Finance" }), false);
});

test("secretariat may edit anything", () => {
  assert.equal(canEditTask(sec, task(), { title: "x", assigneeId: "m2" }, financeMember), true);
});

test("delete: head in department and secretariat only", () => {
  assert.equal(canDeleteTask(techMember, task()), false);
  assert.equal(canDeleteTask(techHead, task()), true);
  assert.equal(canDeleteTask(techHead, task({ department: "Finance" })), false);
  assert.equal(canDeleteTask(sec, task({ department: "Finance" })), true);
});

test("logs: own for member, department for head, all for secretariat", () => {
  const log = { id: "l1", staffId: "m1" };
  assert.equal(canViewLog(techMember, log, techMember), true);
  assert.equal(canViewLog(otherTechMember, log, techMember), false);
  assert.equal(canViewLog(techHead, log, techMember), true);
  assert.equal(canViewLog(techHead, { id: "l2", staffId: "m2" }, financeMember), false);
  assert.equal(canViewLog(sec, { id: "l2", staffId: "m2" }, financeMember), true);
});

test("only secretariat manages staff", () => {
  assert.equal(canManageStaff(sec), true);
  assert.equal(canManageStaff(techHead), false);
  assert.equal(canManageStaff(techMember), false);
});

test("visibleScope per role", () => {
  assert.deepEqual(visibleScope(sec), { kind: "all" });
  assert.deepEqual(visibleScope(techHead), { kind: "department", department: "Technology", id: "h1" });
  assert.deepEqual(visibleScope(techMember), { kind: "self", id: "m1" });
});
