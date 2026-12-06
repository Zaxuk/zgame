-- 光明之魂1 命中采样 v13（BizHawk Lua）
-- 用法：在地图里加载；控制台可随时输入：
--   mark("idle")    -- 开始待机观察
--   mark("attack")  -- 开始攻击
--   mark("end")     -- 结束
-- 脚本只记录随机数调用者的首次 LR，并用 MARK 标出时间窗口。

local LOG_PATH = "C:/Users/ZhuXu/ss_loot/hit_debug.log"
local MAX_LINES = 4000
local frame = 0
local lines = 0
local rngTotal = 0
local newCount = 0
local seen = {}

local function emit(s)
    pcall(function() print(s) end)
    pcall(function() console.log(s) end)
end

local logFile = nil
if io and io.open then
    local ok, f = pcall(io.open, LOG_PATH, "a")
    if ok and f then logFile = f end
end

local function log(s)
    if lines >= MAX_LINES then return end
    lines = lines + 1
    if logFile then pcall(function() logFile:write(s .. "\n"); logFile:flush() end) end
    emit(s)
end

local function reg(name)
    local ok, v = pcall(function() return emu.getregister(name) end)
    if ok and v ~= nil then return v end
    return nil
end

local function rd16(addr)
    -- 优先用完整地址（默认域 = 系统总线）
    local ok, v = pcall(function() return memory.read_u16_le(addr) end)
    if ok and v ~= nil and v ~= 0 then return v end
    local off = addr - 0x03000000
    ok, v = pcall(function() return memory.read_u16_le(off, "IWRAM") end)
    if ok and v ~= nil then return v end
    return -1
end

function mark(tag)
    log(string.format("[MARK] %s f=%d", tostring(tag), frame))
end

log("== Shining Soul hit sampler v13 ==")
log(string.format("LV=%d DEX=%d", rd16(0x03003D28), rd16(0x03003D16)))
log("提示：控制台输入 mark(\"idle\") / mark(\"attack\") / mark(\"end\")")

local ok = pcall(function()
    event.onmemoryexecute(function(addr, value, flags)
        rngTotal = rngTotal + 1
        local lr = reg("R14") or reg("LR") or -1
        if lr >= 0x08000000 and lr < 0x08080000 and not seen[lr] then
            seen[lr] = true
            newCount = newCount + 1
            if newCount <= 400 then
                log(string.format("[NEWLR] f=%d lr=%08X", frame, lr))
            end
        end
    end, 0x08000830, "rng")
end)
log("reg rng -> " .. tostring(ok))

event.onframestart(function()
    frame = frame + 1
    if frame % 300 == 0 then
        log(string.format("[STATUS] f=%d rng=%d newlr=%d LV=%d DEX=%d",
            frame, rngTotal, newCount, rd16(0x03003D28), rd16(0x03003D16)))
    end
end)
