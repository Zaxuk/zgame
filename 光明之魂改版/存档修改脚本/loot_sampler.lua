-- 光明之魂1 宝箱掉落 ID 自动记录 v12
-- 加载后正常开箱即可；物品 ID 自动写日志，无需截图。
-- 输出：C:\Users\<你>\ss_loot\loot.log
--
-- 只记录 0x03003D10 + 0x40..0x80 区间内「0 -> 非0」的变化，
-- 即新物品进入槽位，格式：ITEM[n] id=0xXXXX slot=+0xNN

local CHAR_BASE   = 0x03003D10
local MON_BASE    = 0x40
local MON_LEN     = 0x40
local CHECK_EVERY = 6
local WARMUP      = 240
local COOLDOWN    = 60

local BASE = os.getenv("USERPROFILE") or "C:/Users/ZhuXu"
local OUTDIR = BASE .. "/ss_loot"
pcall(function() os.execute('mkdir "' .. OUTDIR .. '"') end)

local logFile = nil
do
    local ok, f = pcall(io.open, OUTDIR .. "/loot.log", "a")
    if ok and f then logFile = f end
end

local function out(s)
    if logFile then logFile:write(s .. "\n"); logFile:flush() end
    local ok = pcall(function() console:log(s) end)
    if not ok then print(s) end
end

local function rd16(a)
    local ok, v = pcall(function() return emu:read16(a) end)
    if ok then return v end
    return nil
end

local function snapshot()
    local t = {}
    for i = 0, MON_LEN - 1, 2 do
        t[i] = rd16(CHAR_BASE + MON_BASE + i)
    end
    return t
end

local last = {}
local frame = 0
local started = false
local seq = 0
local lastEvent = -10000

out("== Shining Soul loot ID logger v12 ==")
out("OUTDIR=" .. OUTDIR)
out("加载完成：正常开箱即可。")

local function onFrame()
    frame = frame + 1
    if frame % CHECK_EVERY ~= 0 then return end
    if frame < WARMUP then return end

    local snap = snapshot()
    if not started then
        last = snap
        started = true
        return
    end

    for off, val in pairs(snap) do
        local old = last[off]
        if old ~= nil and old ~= val
            and old == 0 and val ~= nil and val >= 0x10 and val <= 0xFFF
            and (frame - lastEvent) >= COOLDOWN then
            seq = seq + 1
            lastEvent = frame
            out(string.format("ITEM[%d] id=0x%04X slot=+0x%03X", seq, val, off))
        end
    end
    last = snap
end

callbacks:add("frame", onFrame)
