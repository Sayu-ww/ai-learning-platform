import { describe, expect, it, vi } from 'vitest';
import {
  closeRoomToolsAndSelect,
  getRoomToolGroups,
  getVisibleRoomNavigationState,
} from './room-tools-navigation.lib';

describe('closeRoomToolsAndSelect', () => {
  it('closes the action menu before activating the selected tool', () => {
    const calls: string[] = [];

    closeRoomToolsAndSelect(
      vi.fn(() => calls.push('close')),
      vi.fn(() => calls.push('select')),
    );

    expect(calls).toEqual(['close', 'select']);
  });
});

describe('getRoomToolGroups', () => {
  it('marks the active workspace and panel and wires their actions', () => {
    const onStageChange = vi.fn();
    const onPanelToggle = vi.fn();
    const groups = getRoomToolGroups('code', 'queue', onStageChange, onPanelToggle);
    const tools = groups.flatMap((group) => group.items);

    expect(tools.find((tool) => tool.id === 'code')?.isActive).toBe(true);
    expect(tools.find((tool) => tool.id === 'queue')?.isActive).toBe(true);
    expect(tools.find((tool) => tool.id === 'voice')?.isActive).toBe(false);

    tools.find((tool) => tool.id === 'whiteboard')?.onSelect();
    tools.find((tool) => tool.id === 'participants')?.onSelect();

    expect(onStageChange).toHaveBeenCalledWith('whiteboard');
    expect(onPanelToggle).toHaveBeenCalledWith('participants');
  });

  it('only includes tools enabled for the room branch', () => {
    const groups = getRoomToolGroups('code', null, vi.fn(), vi.fn(), ['code']);

    expect(groups).toHaveLength(1);
    expect(groups[0].items.map((tool) => tool.id)).toEqual(['code']);
  });

  it('moves disabled active tools to an enabled workspace and panel', () => {
    const state = getVisibleRoomNavigationState(
      'code',
      'queue',
      new Set(['code', 'video']),
      new Set(['voice', 'queue']),
      ['video', 'queue'],
    );

    expect(state).toEqual({
      stage: 'video',
      activePanel: 'queue',
      openedStages: new Set(['video']),
      openedPanels: new Set(['queue']),
    });
  });
});
