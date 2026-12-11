import React, { useMemo, useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { AnimatePresence, motion } from 'motion/react';
import {
  Alarm,
  Command,
  GithubLogo,
  MagnifyingGlass,
  MoonStars,
  SunDim,
} from '@phosphor-icons/react';

interface TopbarDockProps {
  theme: 'light' | 'dark';
  scheduleOpen: boolean;
  onToggleSchedule: () => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  repoUrl: string;
}

export const useIsMac = (): boolean =>
  useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  }, []);

export const ShortcutKeys: React.FC<{ isMac: boolean }> = ({ isMac }) => (
  <span className="kbd-group" aria-hidden="true">
    <kbd className="kbd-cap">
      {isMac ? <Command size={12} weight="bold" /> : 'Ctrl'}
    </kbd>
    <span className="kbd-plus">+</span>
    <kbd className="kbd-cap">K</kbd>
  </span>
);

export const TopbarDock: React.FC<TopbarDockProps> = ({
  theme,
  scheduleOpen,
  onToggleSchedule,
  onOpenSearch,
  onToggleTheme,
  repoUrl,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const isMac = useIsMac();

  return (
    <Tooltip.Provider delayDuration={120} skipDelayDuration={200}>
      <div
        className="glass-dock"
        role="toolbar"
        aria-label="全局工具栏"
        onMouseLeave={() => setHoveredKey(null)}
      >
        {/* 1. Daily Schedule Alarm */}
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              className={`dock-item dock-amber ${scheduleOpen ? 'is-active' : ''}`}
              aria-label="查看每日 09:00 更新排期"
              aria-expanded={scheduleOpen}
              onMouseEnter={() => setHoveredKey('alarm')}
              onClick={onToggleSchedule}
            >
              {hoveredKey === 'alarm' && !scheduleOpen && (
                <motion.span
                  layoutId="dock-hover-bg"
                  className="dock-hover-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <Alarm size={20} weight="duotone" />
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="radix-tooltip" sideOffset={10} collisionPadding={12}>
              <span>每天 09:00 自动更新</span>
              <Tooltip.Arrow className="radix-tooltip-arrow" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>

        {/* 2. Search Command Palette */}
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              className="dock-item dock-indigo"
              aria-label="打开全局搜索"
              onMouseEnter={() => setHoveredKey('search')}
              onClick={onOpenSearch}
            >
              {hoveredKey === 'search' && (
                <motion.span
                  layoutId="dock-hover-bg"
                  className="dock-hover-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <MagnifyingGlass size={20} weight="duotone" />
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="radix-tooltip" sideOffset={10} collisionPadding={12}>
              <span>搜索视觉画廊</span>
              <ShortcutKeys isMac={isMac} />
              <Tooltip.Arrow className="radix-tooltip-arrow" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>

        {/* 3. Theme Switcher */}
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              className="dock-item dock-violet"
              aria-label={theme === 'dark' ? '切换为浅色主题' : '切换为深色主题'}
              aria-pressed={theme === 'dark'}
              onMouseEnter={() => setHoveredKey('theme')}
              onClick={onToggleTheme}
            >
              {hoveredKey === 'theme' && (
                <motion.span
                  layoutId="dock-hover-bg"
                  className="dock-hover-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ rotate: -35, opacity: 0, scale: 0.75 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 35, opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.16 }}
                  style={{ display: 'inline-flex' }}
                >
                  {theme === 'dark' ? (
                    <SunDim size={20} weight="duotone" />
                  ) : (
                    <MoonStars size={20} weight="duotone" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="radix-tooltip" sideOffset={10} collisionPadding={12}>
              <span>{theme === 'dark' ? '切换浅色模式' : '切换深色模式'}</span>
              <kbd className="kbd-cap">T</kbd>
              <Tooltip.Arrow className="radix-tooltip-arrow" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>

        <span className="dock-divider" aria-hidden="true" />

        {/* 4. GitHub Repository */}
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <a
              className="dock-item dock-neutral"
              href={repoUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="打开 GitHub 开源仓库"
              onMouseEnter={() => setHoveredKey('github')}
            >
              {hoveredKey === 'github' && (
                <motion.span
                  layoutId="dock-hover-bg"
                  className="dock-hover-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <GithubLogo size={20} weight="duotone" />
            </a>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="radix-tooltip" sideOffset={10} collisionPadding={12}>
              <span>GitHub 仓库 ↗</span>
              <Tooltip.Arrow className="radix-tooltip-arrow" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </div>
    </Tooltip.Provider>
  );
};
