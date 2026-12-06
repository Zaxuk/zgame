-- 光明之魂1：商店库存写入监视
-- 作用：监听 EWRAM 0x020093C8 起的商店数组被写入，记录 PC/LR/写入值
-- 用法：进入商店前加载本脚本，然后退出商店再进入，触发重建

local OUT = "C:\\Users\\ZhuXu\\ss_loot\\shop_watch.log"
local BASE = 0x020093C8
local COUNT = 8   -- 监视 8 个槽位（每个 4 字节）

local logf = io.open(OUT, "a")
local function log(s)
    console.log(s)
    if logf then logf:write(s .. "\n"); logf:flush() end
end

log("== shop watch start ==")

local function readreg(name)
    local ok, v = pcall(function() return memory.getregister(name) end)
    if ok and v then return v end
    return 0
end

local hits = 0
for i = 0, COUNT - 1 do
    local addr = BASE + i * 4
    local cb = function(a, v, flags)
        hits = hits + 1
        if hits <= 200 then
            log(string.format("WRITE addr=%08X val=%08X pc=%08X lr=%08X",
                a or addr, v or 0, readreg("PC"), readreg("LR")))
        end
    end
    local ok = pcall(function() event.onmemorywrite(addr, 2, cb) end)
    if not ok then
        local ok2 = pcall(function() event.onmemorywrite(addr, cb) end)
        if not ok2 then
            log("FAILED to register write bp at " .. string.format("%08X", addr))
        end
    end
    -- 同时监视高 16 位
    pcall(function() event.onmemorywrite(addr + 2, 2, cb) end)
end

log("registered. 退出商店并重新进入以触发重建。")
