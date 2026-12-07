//萝莉岛解锁 v3.0 极简版
//屏蔽启动广告 + 解锁VIP

//平台检测
var PLAT = "";
if (typeof $task !== "undefined") PLAT = "QX";
else if (typeof $loon !== "undefined") PLAT = "Loon";
else if (typeof $rocket !== "undefined") PLAT = "SR";
else if (typeof $environment !== "undefined" && $environment["surge-version"]) PLAT = "Surge";

//日志
function log() {
    var args = Array.prototype.slice.call(arguments);
    console.log("[Lolii] " + args.join(" "));
}

//结束
function done(obj) {
    $done(obj || {});
}

//主逻辑
try {
    var url = "";
    if (typeof $request !== "undefined" && $request.url) {
        url = $request.url;
    }

    log("URL:", url, "Platform:", PLAT);

    //屏蔽广告
    if (url.indexOf("newstartad.php") > -1) {
        log("屏蔽广告");
        done({body: '{"code":200,"data":[],"msg":"ok"}'});
    }
    //解锁VIP
    else if (url.indexOf("userinfo.php") > -1) {
        log("解锁VIP");
        var body = "";
        if (typeof $response !== "undefined") {
            body = $response.body || "";
        }
        log("原响应:", body.substring(0, 300));

        if (!body) {
            done({});
            return;
        }

        var data = JSON.parse(body);

        if (data.userinfo) {
            var u = data.userinfo;
            u.vip = 1;
            u.vipend = "2099-12-31";
            u.vipenddate = "2099-12-31";
            u.vipdays = "36500";
            u.diamonds = "9999";
            u.money = "999999";
            u.points = "9999";
            if (u.activeUntil) u.activeUntil = 4102444800000;
            log("已修改 VIP=1, diamonds=9999");
        }
        data.vip = 1;

        done({body: JSON.stringify(data)});
    }
    //其他放行
    else {
        done({});
    }
} catch (e) {
    log("ERROR:", e.message || String(e));
    done({});
}
