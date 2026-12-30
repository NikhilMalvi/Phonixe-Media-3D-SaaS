import { memo, useState, useMemo, useRef } from 'react';
import { Check, Edit3, ArrowRight, RotateCw } from 'lucide-react';
import { CHANNELS, DAYS, INITIAL_QUEUE } from '../data/cadenceData.js';

const STATUS_ORDER = ['Draft', 'In review', 'Approved', 'Scheduled'];

export const QueueWorkbench = memo(function QueueWorkbench({ activeChannelId, onChannelFocus }) {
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
    <div className="vitrine overflow-hidden relative">
      <span className="gold-crest" aria-hidden="true" />

      {/* Calm Sapphire Glass Filter Toolbar */}
      <div className="px-5 md:px-7 py-3.5 border-b rule-sapphire flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap" role="tablist" aria-label="Filter by channel">
          <button
            type="button"
            role="tab"
            aria-selected={!effectiveFilter}
            onClick={() => handleFilterClick('all')}
            className={`h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer btn-press ${
              !effectiveFilter ? 'bg-[#F0C65B] text-[#081526]' : 'text-[#CBD5E4] hover:bg-white/8 hover:text-[#F7F3E9]'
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
                  isSelected ? 'bg-[#F0C65B] text-[#081526]' : 'text-[#CBD5E4] hover:bg-white/8 hover:text-[#F7F3E9]'
                }`}
              >
                {ch.name}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center p-0.5 rounded-full bg-[#06101F]/65 border rule-subtle self-start lg:self-auto" role="group" aria-label="Filter by day">
          {['All', ...DAYS].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDayFilter(d)}
              className={`h-7 px-2.5 rounded-full font-mono-num text-[12px] cursor-pointer btn-press ${
                dayFilter === d
                  ? 'bg-[#17365F] text-[#F2CA66] font-medium'
                  : 'text-[#98A9C2] hover:text-[#F7F3E9]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Unified Tonal Split: Translucent Sapphire Queue + Deep Royal Composer Well */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r rule-sapphire">
          <div className="px-6 py-3 flex items-center justify-between text-[12px]">
            <span className="font-medium text-[#F7F3E9]">Publishing queue · Dec 29 – Jan 2</span>
            <span className="font-mono-num text-[#98A9C2]">{filteredPosts.length} slots</span>
          </div>

          <div className="h-[2px] w-full bg-white/6" aria-hidden="true">
            <div
              className="h-full bg-[#F2CA66] origin-left transition-transform duration-100"
              style={{ transform: `scaleX(${Math.max(0.1, scrollPct)})` }}
            />
          </div>

          <div
            ref={listRef}
            onScroll={handleListScroll}
            className={`divide-y divide-[rgba(203,213,228,0.08)] max-h-[296px] overflow-y-auto slim-scroll snap-list ${
              scrollPct < 0.96 && filteredPosts.length > 4 ? 'scroll-fade-sapphire' : ''
            }`}
          >
            {filteredPosts.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-[14px] text-[#CBD5E4]">No slots match this filter.</p>
                <button
                  type="button"
                  onClick={() => { setDayFilter('All'); handleFilterClick('all'); }}
                  className="mt-3 text-[13px] font-medium text-[#F2CA66] hover:underline cursor-pointer"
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
                    className={`relative w-full text-left px-6 py-4 flex items-center gap-5 cursor-pointer transition-colors duration-150 ${
                      isSelected ? 'bg-[#17365F]/55' : 'hover:bg-white/[0.035]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full bg-[#F2CA66]" aria-hidden="true" />
                    )}
                    <div className="w-14 shrink-0">
                      <div className="font-mono-num text-[12px] font-medium text-[#F7F3E9]">{post.day}</div>
                      <div className="font-mono-num text-[12px] text-[#98A9C2]">{post.time}</div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-[#F7F3E9] truncate">{post.title}</p>
                      <p className="text-[12px] text-[#98A9C2] mt-0.5 truncate">
                        {ch?.name} · {post.format} · {post.owner}
                      </p>
                    </div>

                    <span
                      className={`hidden sm:inline-block shrink-0 font-mono-num text-[11px] font-medium px-2.5 py-1 rounded-full ${
                        post.status === 'Scheduled'
                          ? 'bg-[#F2CA66]/14 text-[#F2CA66]'
                          : post.status === 'Approved'
                            ? 'bg-[#57D6A3]/14 text-[#57D6A3]'
                            : 'bg-white/8 text-[#CBD5E4]'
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

        {/* Right Deep Sapphire Live Composer Well */}
        {selectedPost && (
          <div className="lg:col-span-5 bg-[#06101F]/48 p-6 md:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-medium text-[#F7F3E9]">
                  {selectedChannel.name}{' '}
                  <span className="font-mono-num text-[#98A9C2] font-normal ml-1">
                    {selectedChannel.handle}
                  </span>
                </span>
                <span className="font-mono-num text-[#F2CA66]">
                  {selectedPost.day} · {selectedPost.time}
                </span>
              </div>

              <h3 className="font-display text-[30px] font-medium tracking-[-0.02em] leading-[1.06] text-[#F7F3E9] mt-5">
                {selectedPost.title}
              </h3>

              <div className="mt-5 pt-4 border-t rule-sapphire">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-medium text-[#98A9C2]">Caption</span>
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#F2CA66] hover:underline cursor-pointer"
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
                    className="w-full bg-[#0D213D]/90 rounded-[12px] border rule-sapphire p-3 text-[14px] leading-[1.55] text-[#F7F3E9] resize-none"
                  />
                ) : (
                  <p className="text-[14px] leading-[1.6] text-[#CBD5E4]">{selectedPost.caption}</p>
                )}

                <div className="mt-4 pt-3.5 border-t rule-subtle flex items-center justify-between font-mono-num text-[12px]">
                  <span className="text-[#98A9C2]">{selectedPost.caption.length} chars</span>
                  <span className="text-[#F2CA66] font-medium">{selectedPost.projected}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={cycleStatus}
                className="flex-1 min-w-[150px] h-11 px-5 rounded-full bg-[#F0C65B] hover:bg-[#F7D884] text-[#081526] text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer btn-press"
              >
                <span>Status: {selectedPost.status}</span>
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={shiftSlotDay}
                className="h-11 px-4 rounded-full bg-[#12294A]/75 border rule-subtle text-[#F7F3E9] text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer btn-press hover:bg-[#193762]"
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
});
