import { useState, useMemo, useRef } from 'react';
import { Check, Edit3, ArrowRight, RotateCw } from 'lucide-react';
import { CHANNELS, DAYS, INITIAL_QUEUE } from '../data/cadenceData.js';

const STATUS_ORDER = ['Draft', 'In review', 'Approved', 'Scheduled'];

export function QueueWorkbench({ activeChannelId, onChannelFocus }) {
  const [posts, setPosts] = useState(INITIAL_QUEUE);
  const [dayFilter, setDayFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('all');
  const [selectedPostId, setSelectedPostId] = useState('q2');
  const [editing, setEditing] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const listRef = useRef(null);

  const handleListScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScrollPct(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
  };

  const effectiveFilter = activeChannelId || (channelFilter === 'all' ? null : channelFilter);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchDay = dayFilter === 'All' || p.day === dayFilter;
      const matchChannel = !effectiveFilter || p.channelId === effectiveFilter;
      return matchDay && matchChannel;
    });
  }, [posts, dayFilter, effectiveFilter]);

  const selectedPost = useMemo(() => {
    return (
      filteredPosts.find((p) => p.id === selectedPostId) ||
      filteredPosts[0] ||
      posts[0]
    );
  }, [posts, filteredPosts, selectedPostId]);

  const selectedChannel = CHANNELS.find((c) => c.id === selectedPost?.channelId) || CHANNELS[0];

  const handleFilterClick = (cid) => {
    setChannelFilter(cid);
    onChannelFocus?.(cid === 'all' ? null : cid);
  };

  const handleCaptionChange = (val) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === selectedPost.id ? { ...p, caption: val } : p))
    );
  };

  const cycleStatus = () => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== selectedPost.id) return p;
        const nextIdx = (STATUS_ORDER.indexOf(p.status) + 1) % STATUS_ORDER.length;
        return { ...p, status: STATUS_ORDER[nextIdx] };
      })
    );
  };

  const shiftSlotDay = () => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== selectedPost.id) return p;
        const nextDay = DAYS[(DAYS.indexOf(p.day) + 1) % DAYS.length];
        return { ...p, day: nextDay };
      })
    );
  };

  return (
    <div className="bg-[#FAF7F1] rounded-[24px] shadow-gallery overflow-hidden">
      {/* Calm Porcelain Filter Toolbar */}
      <div className="px-5 md:px-7 py-4 border-b rule-light flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Filter by channel">
          <button
            type="button"
            role="tab"
            aria-selected={!effectiveFilter}
            onClick={() => handleFilterClick('all')}
            className={`h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
              !effectiveFilter ? 'bg-[#161210] text-[#F3EFE6]' : 'text-[#4B4239] hover:bg-[#EAE3D5]/70'
            }`}
          >
            All channels
          </button>
          {CHANNELS.map((ch) => {
            const isSelected = effectiveFilter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleFilterClick(ch.id)}
                className={`h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
                  isSelected ? 'bg-[#161210] text-[#F3EFE6]' : 'text-[#4B4239] hover:bg-[#EAE3D5]/70'
                }`}
              >
                {ch.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Filter by day">
          {['All', ...DAYS].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDayFilter(d)}
              className={`h-8 px-2.5 rounded-full font-mono-num text-[12px] cursor-pointer btn-press ${
                dayFilter === d
                  ? 'bg-[#EAE3D5] text-[#161210] font-medium'
                  : 'text-[#685E53] hover:text-[#161210]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Scrollable Queue (left) + Live Espresso Preview Desk (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r rule-light">
          <div className="px-6 py-3.5 flex items-center justify-between text-[12px]">
            <span className="font-medium text-[#161210]">Publishing queue · Dec 29 – Jan 2</span>
            <span className="font-mono-num text-[#685E53]">{filteredPosts.length} slots</span>
          </div>

          {/* Hairline antique-bronze internal scroll bar */}
          <div className="h-[2px] w-full bg-[#EAE3D5]" aria-hidden="true">
            <div
              className="h-full bg-[#785312] origin-left transition-transform duration-100"
              style={{ transform: `scaleX(${Math.max(0.1, scrollPct)})` }}
            />
          </div>

          <div
            ref={listRef}
            onScroll={handleListScroll}
            className={`divide-y divide-[rgba(22,18,16,0.07)] max-h-[300px] overflow-y-auto snap-list ${
              scrollPct < 0.96 && filteredPosts.length > 4 ? 'scroll-fade-porcelain' : ''
            }`}
          >
            {filteredPosts.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-[14px] text-[#4B4239]">No slots match this filter.</p>
                <button
                  type="button"
                  onClick={() => { setDayFilter('All'); handleFilterClick('all'); }}
                  className="mt-3 text-[13px] font-medium text-[#785312] hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filteredPosts.map((post) => {
                const ch = CHANNELS.find((c) => c.id === post.channelId);
                const isSelected = selectedPost?.id === post.id;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => {
                      setSelectedPostId(post.id);
                      setEditing(false);
                      onChannelFocus?.(post.channelId);
                    }}
                    className={`w-full text-left px-6 py-4 flex items-center gap-5 cursor-pointer transition-colors duration-150 ${
                      isSelected ? 'bg-[#F3EFE6]' : 'hover:bg-[#F3EFE6]/55'
                    }`}
                  >
                    <div className="w-14 shrink-0">
                      <div className="font-mono-num text-[12px] font-medium text-[#161210]">{post.day}</div>
                      <div className="font-mono-num text-[12px] text-[#685E53]">{post.time}</div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-[#161210] truncate">{post.title}</p>
                      <p className="text-[12px] text-[#685E53] mt-0.5 truncate">
                        {ch?.name} · {post.format} · {post.owner}
                      </p>
                    </div>

                    <span
                      className={`hidden sm:inline-block shrink-0 font-mono-num text-[11px] font-medium px-2.5 py-1 rounded-full ${
                        post.status === 'Scheduled'
                            ? 'bg-[#EAE3D5] text-[#785312]'
                            : post.status === 'Approved'
                              ? 'bg-[#1A5C45]/10 text-[#1A5C45]'
                              : 'bg-[#F3EFE6] text-[#685E53]'
                      }`}
                    >
                      {post.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Composer Inspector */}
        {selectedPost && (
          <div className="lg:col-span-5 bg-[#F3EFE6]/70 p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#161210]">
                  {selectedChannel.name}{' '}
                  <span className="font-mono-num text-[#685E53] font-normal ml-1">
                    {selectedChannel.handle}
                  </span>
                </span>
                <span className="font-mono-num text-[#785312]">
                  {selectedPost.day} · {selectedPost.time}
                </span>
              </div>

              <h3 className="font-display text-[28px] font-medium tracking-[-0.02em] leading-[1.08] text-[#161210] mt-5">
                {selectedPost.title}
              </h3>

              <div className="mt-5 pt-5 border-t rule-light">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[12px] font-medium text-[#685E53]">Caption</span>
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#785312] hover:underline cursor-pointer"
                  >
                    {editing ? (
                      <>
                        <Check size={14} strokeWidth={1.5} aria-hidden="true" />
                        Save
                      </>
                    ) : (
                      <>
                        <Edit3 size={14} strokeWidth={1.5} aria-hidden="true" />
                        Edit copy
                      </>
                    )}
                  </button>
                </div>

                {editing ? (
                  <textarea
                    value={selectedPost.caption}
                    onChange={(e) => handleCaptionChange(e.target.value)}
                    rows={4}
                    aria-label="Edit post caption"
                    className="w-full bg-[#FAF7F1] rounded-[12px] border rule-light p-3 text-[14px] leading-[1.55] text-[#161210] resize-none"
                  />
                ) : (
                  <p className="text-[15px] leading-[1.6] text-[#4B4239]">{selectedPost.caption}</p>
                )}

                <div className="mt-4 pt-4 border-t rule-light flex items-center justify-between font-mono-num text-[12px]">
                  <span className="text-[#685E53]">{selectedPost.caption.length} chars</span>
                  <span className="text-[#785312] font-medium">{selectedPost.projected}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={cycleStatus}
                className="flex-1 min-w-[150px] h-11 px-5 rounded-full bg-[#161210] hover:bg-[#2C241E] text-[#F3EFE6] text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer btn-press"
              >
                <span>Status: {selectedPost.status}</span>
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={shiftSlotDay}
                className="h-11 px-4 rounded-full bg-[#FAF7F1] shadow-gallery-sm text-[#161210] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer btn-press hover:bg-[#EAE3D5]"
              >
                <RotateCw size={14} strokeWidth={1.5} aria-hidden="true" />
                Move day
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
