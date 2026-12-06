-- 光明之魂1 内存差分工具（mGBA 0.10.5 Lua）
-- 用法：
--   dofile("d:/code/zaxuk/Project-Z/ZTools/.trae/skills/shining-soul-save-editor/mem_diff.lua")
--   mark()    -- 开箱前
--   (开箱)
--   diff2()   -- 过滤版：只看 0 -> 小数值 的地址
--   diff()    -- 全量版（噪声多）

local REGIONS = { {0x02000000, 0x40000}, {0x03000000, 0x8000} }
local MAX_PRINT = 300

local snap = {}

local function out(s)
    local ok = pcall(function() console:log(s) end)
    if not ok then print(s) end
end

local function snapshot()
    local s = {}
    for r, region in ipairs(REGIONS) do
        local base, len = region[1], region[2]
        local t = {}
        for k = 0, (len // 2) - 1 do
            t[k] = emu:read16(base + k * 2)
        end
        s[r] = t
    end
    return s
end

local function skipAddr(a)
    if a >= 0x02000000 and a < 0x02002000 then return true end   -- 栈
    if a >= 0x0203E000 and a < 0x02040000 then return true end   -- 图块/标记缓冲
    return false
end

function mark()
    out("MARKING...")
    snap = snapshot()
    out("MARKED EWRAM+IWRAM")
end

function diff()
    if not snap or not snap[1] then out("请先 mark()"); return end
    out("DIFFING...")
    local now = snapshot()
    local total, printed = 0, 0
    for r, region in ipairs(REGIONS) do
        local base = region[1]
        local old, cur = snap[r], now[r]
        for k = 0, #old do
            if old[k] ~= cur[k] then
                total = total + 1
                if printed < MAX_PRINT then
                    printed = printed + 1
                    out(string.format("CHG %08X  %04X -> %04X", base + k * 2, old[k], cur[k]))
                end
            end
        end
    end
    out(string.format("DIFF total=%d printed=%d", total, printed))
end

function diff2()
    if not snap or not snap[1] then out("请先 mark()"); return end
    out("DIFF2...")
    local now = snapshot()
    local hits, printed = 0, 0
    for r, region in ipairs(REGIONS) do
        local base = region[1]
        local old, cur = snap[r], now[r]
        for k = 0, #old do
            local a = base + k * 2
            if not skipAddr(a) and old[k] ~= cur[k] then
                if old[k] == 0 and cur[k] >= 1 and cur[k] <= 0x400 then
                    hits = hits + 1
                    if printed < 40 then
                        printed = printed + 1
                        local ctx = {}
                        for j = -4, 4 do
                            local v = cur[k + j]
                            ctx[#ctx + 1] = string.format("%04X", v or 0)
                        end
                        out(string.format("HIT %08X  %04X -> %04X   [%s]", a, old[k], cur[k], table.concat(ctx, " ")))
                    end
                end
            end
        end
    end
    out(string.format("DIFF2 hits=%d printed=%d", hits, printed))
end

out("MEM_DIFF LOADED: mark() / diff2() / diff()")
