-- 光明之魂1：抓文本对象 +0x64 映射表 v23
-- 输出：C:/Users/ZhuXu/ss_loot/map64.txt

local OUT = "C:/Users/ZhuXu/ss_loot/map64.txt"
local fh = io.open(OUT, "w")

local function w(s)
    pcall(function() print(s) end)
    if fh then pcall(function() fh:write(s .. "\n"); fh:flush() end) end
end

local function rd32(a)
    local ok, v = pcall(function() return memory.read_u32_le(a) end)
    if ok and v ~= nil then return v end
    return -1
end

local function rd16(a)
    local ok, v = pcall(function() return memory.read_u16_le(a) end)
    if ok and v ~= nil then return v end
    return -1
end

local function arr16(base, n)
    local t = {}
    for i = 0, n - 1 do
        t[#t + 1] = string.format("%04X", rd16(base + i * 2))
    end
    return table.concat(t, " ")
end

local frame, done = 0, false
pcall(function()
    event.onframestart(function()
        frame = frame + 1
        if done or frame ~= 300 then return end
        done = true
        local pool = rd32(0x030066CC)
        w(string.format("pool=%08X", pool))
        for i = 0, 7 do
            local o = pool + i * 0x88
            local tptr = rd32(o + 0x60)
            if tptr >= 0x08000000 and tptr < 0x08800000 then
                w(string.format("obj[%d] text=%08X map=%08X", i, tptr, rd32(o + 0x64)))
                w("   map16: " .. arr16(rd32(o + 0x64), 40))
                w("   text:  " .. arr16(tptr, 40))
            end
        end
        w("RAM 03001C00: " .. arr16(0x03001C00, 128))
        w("RAM 03001D00: " .. arr16(0x03001D00, 128))
        w("=== end ===")
    end)
end)
w("== v23 就绪 ==")
