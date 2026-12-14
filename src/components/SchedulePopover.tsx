import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Alarm } from '@phosphor-icons/react';

export function getCountdownToNext9AM(now: Date = new Date()): string {
  const next = new Date(now);
  next.setHours(9, 0, 0, 0);
  if (now >= next) next.setDate(next.getDate() + 1);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

interface SchedulePopoverProps {
  open: boolean;
}

export const SchedulePopover: React.FC<SchedulePopoverProps> = ({ open }) => {
  const [countdown, setCountdown] = useState(() => getCountdownToNext9AM());

  useEffect(() => {
    if (!open) return;
    setCountdown(getCountdownToNext9AM());
    const id = window.setInterval(() => setCountdown(getCountdownToNext9AM()), 1000);
    return () => window.clearInterval(id);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="schedule-popover"
          role="dialog"
          aria-label="每日更新计划"
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        >
          <div className="sched-head">
            <span className="sched-title">
              <Alarm size={16} weight="duotone" aria-hidden="true" /> 每日 09:00 更新节奏
            </span>
            <span className="sched-countdown">距下期 {countdown}</span>
          </div>
          <div className="sched-rows">
            <div className="sched-row">
              <span className="sched-day">周二 · 周四</span>
              <span>B 端后台实战（表格 / 表单 / 状态机）</span>
            </div>
            <div className="sched-row">
              <span className="sched-day">其余日期</span>
              <span>视觉质感 · 微交互动效 · 现代布局轮换</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const UpcomingIssueCard: React.FC<{ nextIssueNumber: number }> = ({ nextIssueNumber }) => {
  const [countdown, setCountdown] = useState(() => getCountdownToNext9AM());

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCountdownToNext9AM()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <aside className="upcoming-card" aria-label="下一期预告">
      <div>
        <span className="upcoming-pill">
          <span className="amber-dot" />
          下一期倒计时 · {countdown}
        </span>
        <h3 className="upcoming-title">每日视觉持续更新中</h3>
        <p className="upcoming-desc">
          周二 / 周四聚焦 B 端后台实战细节，其余日期轮换视觉质感、微交互动效与现代布局系统。每期均附可交互小样与 AI Prompt Recipe。
        </p>
        <div className="tag-row" style={{ marginTop: 14 }}>
          {['Bento Grid', 'Spring Motion', 'Skeleton UI', 'Tabular Nums'].map((t) => (
            <span key={t} className="tag-chip" style={{ cursor: 'default' }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="mono-id">NEXT ISSUE · #{String(nextIssueNumber).padStart(3, '0')}</div>
    </aside>
  );
};
