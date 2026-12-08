//萝莉岛解锁 v5.0 - 删gzip头+传headers
(() => {
    'use strict';
    
    function log() {
        var a = Array.prototype.slice.call(arguments);
        console.log("[Lolii] " + a.join(" "));
    }
    
    function bytesToStr(arr) {
        if (typeof TextDecoder !== "undefined") {
            try { return new TextDecoder("utf-8").decode(arr); } catch(e) {}
        }
        var s = "";
        for (var i = 0; i < arr.length; ) {
            var c = arr[i++];
            if (c < 128) { s += String.fromCharCode(c); }
            else if (c > 191 && c < 224) { s += String.fromCharCode(((c & 31) << 6) | (arr[i++] & 63)); }
            else if (c > 239) { var u = ((c & 7) << 18) | ((arr[i++] & 63) << 12) | ((arr[i++] & 63) << 6) | (arr[i++] & 63); u -= 0x10000; s += String.fromCharCode(0xD800 + (u >> 10), 0xDC00 + (u & 1023)); }
            else { s += String.fromCharCode(((c & 15) << 12) | ((arr[i++] & 63) << 6) | (arr[i++] & 63)); }
        }
        return s;
    }

    try {
        var url = "";
        if (typeof $request !== "undefined" && $request.url) url = $request.url;

        // 取响应头（复制一份）
        var headers = {};
        if (typeof $response !== "undefined" && $response.headers) {
            for (var k in $response.headers) headers[k] = $response.headers[k];
        }
        // 删压缩头（关键！）
        delete headers["Content-Encoding"];
        delete headers["content-encoding"];
        delete headers["Content-Length"];
        delete headers["content-length"];
        delete headers["Transfer-Encoding"];
        delete headers["transfer-encoding"];
        
        var status = 200;
        if (typeof $response !== "undefined") {
            status = $response.statusCode || $response.status || 200;
        }

        // 取响应体
        var body = "";
        if (typeof $response !== "undefined") {
            if ($response.body && typeof $response.body === "string" && $response.body.length > 0) {
                body = $response.body;
            } else if ($response.bodyBytes) {
                var bytes = $response.bodyBytes;
                if (typeof bytes === "string") body = bytes;
                else {
                    var arr;
                    if (bytes instanceof ArrayBuffer) arr = new Uint8Array(bytes);
                    else if (ArrayBuffer.isView(bytes)) arr = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
                    else arr = bytes;
                    body = bytesToStr(arr);
                }
            }
        }
        
        log("URL=" + url + " bodyLen=" + body.length);

        // 屏蔽广告
        if (url.indexOf("newstartad.php") > -1) {
            log("屏蔽广告");
            $done({status: status, headers: headers, body: '{"code":200,"data":[],"msg":"ok"}'});
            return;
        }

        // 解锁VIP
        if (url.indexOf("userinfo.php") > -1) {
            var d = null;
            try { d = JSON.parse(body); } catch(e) { log("JSON解析失败: " + e.message); }
            
            if (d && d.userinfo) {
                d.userinfo.vip = 1;
                d.userinfo.vipend = "2099-12-31";
                d.userinfo.vipenddate = "2099-12-31";
                d.userinfo.vipdays = "36500";
                d.userinfo.diamonds = "9999";
                d.userinfo.money = "999999";
                d.userinfo.points = "9999";
                d.vip = 1;
                var nb = JSON.stringify(d);
                log("VIP已修改 (改" + body.length + "→" + nb.length + "字节)");
                $done({status: status, headers: headers, body: nb});
            } else {
                log("无userinfo, 放行");
                $done({status: status, headers: headers, body: body});
            }
            return;
        }

        $done({status: status, headers: headers, body: body});
    } catch(e) {
        log("异常: " + e.message);
        $done({});
    }
})();
