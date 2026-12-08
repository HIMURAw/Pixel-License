-- Pixel License: FiveM client. Add to your resource's server_scripts.
-- The license server checks the IP this request comes from, so no IP lookup is needed here.
local LICENSE_URL = "http://YOUR_SERVER_IP:3000/check"
local PRODUCT = GetCurrentResourceName() -- or a fixed product name

local function verify(attempt)
    PerformHttpRequest(LICENSE_URL .. "?product=" .. PRODUCT, function(code, body)
        if code == 200 and body == "VALID" then
            print("^2[License]^7 valid license for " .. PRODUCT)
        elseif code == 200 and body == "INVALID" then
            print("^1[License]^7 no license for " .. PRODUCT .. ", stopping the resource.")
            StopResource(GetCurrentResourceName())
        elseif attempt < 5 then
            -- server unreachable: try again a little later rather than stopping right away
            SetTimeout(5000 * attempt, function() verify(attempt + 1) end)
        else
            print("^1[License]^7 license server unreachable, stopping the resource.")
            StopResource(GetCurrentResourceName())
        end
    end, "GET")
end

CreateThread(function() verify(1) end)
