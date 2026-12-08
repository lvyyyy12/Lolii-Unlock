//萝莉岛解锁 v4.1 - 修复UTF-8解码
(() => {
    'use strict';
    
    var PLAT = "Unknown";
    if (typeof $task !== "undefined") PLAT = "QX";
    else if (typeof $loon !== "undefined") PLAT = "Loon";
    else if (typeof $rocket !== "undefined") PLAT = "SR";
    else if (typeof $environment !== "undefined" && $environment["surge-version"]) PLAT = "Surge";

    function log() {
        var a = Array.prototype.slice.call(arguments);
        console.log("[Lolii] " + a.join(" "));
    }
    
    function done(o) { $done(o || {}); }

    // 字节数组 → UTF-8 字符串
    function bytesToStr(arr) {
        if (typeof TextDecoder !== "undefined") {
            try { return new TextDecoder("utf-8").decode(arr); } catch(e) {}
        }
        // fallback: 手动 UTF-8 解码
        var s = "";
        for (var i = 0; i < arr.length; ) {
            var c = arr[i++];
            if (c < 128) { s += String.fromCharCode(c); }
            else if (c > 191 && c < 224) {
                s += String.fromCharCode(((c & 31) << 6) | (arr[i++] & 63));
            } else if (c > 239 && c < 365) {
                var u = ((c & 7) << 18) | ((arr[i++] & 63) << 12) | ((arr[i++] & 63) << 6) | (arr[i++] & 63);
                u -= 0x10000;
                s += String.fromCharCode(0xD800 + (u >> 10), 0xDC00 + (u & 1023));
            } else {
                s += String.fromCharCode(((c & 15) << 12) | ((arr[i++] & 63) << 6) | (arr[i++] & 63));
            }
        }
        return s;
    }

    try {
        var url = "";
        if (typeof $request !== "undefined" && $request.url) url = $request.url;

        var body = "";
        
        if (typeof $response !== "undefined") {
            // 优先用 body（Loon 可能已解压）
            if ($response.body && typeof $response.body === "string" && $response.body.length > 0) {
                body = $response.body;
            } else if ($response.bodyBytes) {
                var bytes = $response.bodyBytes;
                if (typeof bytes === "string") {
                    body = bytes;
                } else {
                    var arr;
                    if (bytes instanceof ArrayBuffer) arr = new Uint8Array(bytes);
                    else if (ArrayBuffer.isView(bytes)) arr = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
                    else arr = bytes;
                    body = bytesToStr(arr);
                }
            }
        }
        
        log("URL=" + url + " bodyLen=" + body.length + " head=" + body.substring(0, 80));

        // 屏蔽广告
        if (url.indexOf("newstartad.php") > -1) {
            log("屏蔽广告");
            done({body: '{"code":200,"data":[],"msg":"ok"}'});
            return;
        }

        // 解锁VIP
        if (url.indexOf("userinfo.php") > -1) {
            var d = null;
            try { d = JSON.parse(body); } catch(e) { log("JSON解析失败: " + e.message); }
            
            if (d && d.userinfo) {
                var orig = "vip=" + d.userinfo.vip + " 钻=" + d.userinfo.diamonds + " 名=" + d.userinfo.name;
                d.userinfo.vip = 1;
                d.userinfo.vipend = "2099-12-31";
                d.userinfo.vipenddate = "2099-12-31";
                d.userinfo.vipdays = "36500";
                d.userinfo.diamonds = "9999";
                d.userinfo.money = "999999";
                d.userinfo.points = "9999";
                d.vip = 1;
                var nb = JSON.stringify(d);
                log("VIP修改: " + orig + " → vip=1 钻=9999");
                done({body: nb});
            } else {
                log("无userinfo, 放行");
                done({body: body});
            }
            return;
        }

        done({body: body});
    } catch(e) {
        log("异常: " + e.message);
        done({});
    }
})();
