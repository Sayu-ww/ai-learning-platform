import { describe, expect, it, vi } from 'vitest';
import { getRoomToolGroups, getVisibleRoomNavigationState } from './room-tools-navigation.lib';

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
    tools.find((tool) => tool.id === 'room-chat')?.onSelect();
    tools.find((tool) => tool.id === 'ai-chat')?.onSelect();

    expect(onStageChange).toHaveBeenCalledWith('whiteboard');
    expect(onPanelToggle).toHaveBeenCalledWith('participants');
    expect(onPanelToggle).toHaveBeenCalledWith('room-chat');
    expect(onPanelToggle).toHaveBeenCalledWith('ai-chat');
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

  it('shows both chats as separate panels when chat tools are enabled', () => {
    const groups = getRoomToolGroups('video', null, vi.fn(), vi.fn(), ['video', 'chats']);
    const tools = groups.flatMap((group) => group.items);

    expect(tools.map((tool) => tool.id)).toContain('room-chat');
    expect(tools.map((tool) => tool.id)).toContain('ai-chat');
    expect(tools.map((tool) => tool.id)).not.toContain('chats');
  });

  it('filters chat panels using the shared chats permission', () => {
    const state = getVisibleRoomNavigationState(
      'video',
      'ai-chat',
      new Set(['video']),
      new Set(['room-chat', 'ai-chat']),
      ['video'],
    );

    expect(state.activePanel).toBeNull();
    expect(state.openedPanels).toEqual(new Set());
  });
});
