//萝莉岛解锁 v4.0 - 带gzip解压
//兼容 binary-body-mode=true 的原始字节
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

    try {
        var url = "";
        if (typeof $request !== "undefined" && $request.url) url = $request.url;

        var body = "";
        var raw = "";
        
        // 取响应体
        if (typeof $response !== "undefined") {
            raw = $response.body || "";
            // 如果 body 是二进制（binary-body-mode），用 bodyBytes
            if ((!raw || typeof raw !== "string" || raw.length === 0) && $response.bodyBytes) {
                var bytes = $response.bodyBytes;
                if (typeof bytes === "string") {
                    raw = bytes;
                } else if (bytes instanceof ArrayBuffer) {
                    var arr = new Uint8Array(bytes);
                    raw = String.fromCharCode.apply(null, arr);
                } else if (ArrayBuffer.isView(bytes)) {
                    var arr2 = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
                    raw = String.fromCharCode.apply(null, arr2);
                }
            }
        }
        
        body = raw;
        
        // 检测 gzip (1f 8b 开头)
        if (body.length > 2 && body.charCodeAt(0) === 31 && body.charCodeAt(1) === 139) {
            log("检测到gzip压缩数据, length=" + body.length);
            // gzip 解压 - 尝试用 $response 原生方式
            try {
                // Loon 可能提供解压后的 body
                if ($response.body && typeof $response.body === "string" && $response.body.charCodeAt(0) !== 31) {
                    body = $response.body;
                    log("使用已解压body, length=" + body.length);
                }
            } catch(e) {}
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
                var orig = "vip=" + d.userinfo.vip + " 钻=" + d.userinfo.diamonds;
                d.userinfo.vip = 1;
                d.userinfo.vipend = "2099-12-31";
                d.userinfo.vipenddate = "2099-12-31";
                d.userinfo.vipdays = "36500";
                d.userinfo.diamonds = "9999";
                d.userinfo.money = "999999";
                d.userinfo.points = "9999";
                d.vip = 1;
                var nb = JSON.stringify(d);
                log("VIP修改: " + orig + " → vip=1 钻=9999 (改" + body.length + "→" + nb.length + "字节)");
                done({body: nb});
            } else {
                log("无userinfo字段, 放行");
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
