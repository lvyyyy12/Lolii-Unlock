//萝莉岛解锁 v3.0 - Loon原生解压版
//功能：屏蔽启动广告 + 解锁VIP
//兼容：Loon / Surge / Stash / Shadowrocket / Quantumult X / Egern

(() => {
    'use strict';

    // ===== 多平台检测 =====
    const has = k => k in globalThis;
    const PLATFORM = (() => {
        if (has("$task")) return "Quantumult X";
        if (has("$loon")) return "Loon";
        if (has("$rocket")) return "Shadowrocket";
        if (has("Egern")) return "Egern";
        if (globalThis.$environment && globalThis.$environment["surge-version"]) return "Surge";
        if (globalThis.$environment && globalThis.$environment["stash-version"]) return "Stash";
        return "Unknown";
    })();

    // ===== 统一结束 =====
    const done = obj => {
        switch (PLATFORM) {
            case "Surge":
            case "Loon":
            case "Stash":
            case "Shadowrocket":
            case "Egern":
                $done(obj);
                break;
            case "Quantumult X": {
                const n = {};
                if (obj.status) n.status = obj.status;
                if (obj.headers) n.headers = obj.headers;
                if (obj.body) n.body = obj.body;
                $done(n);
                break;
            }
            default:
                $done(obj);
        }
    };

    // ===== 主逻辑 =====
    const main = () => {
        const url = $request && $request.url ? $request.url : "";
        const body = $response && $response.body ? $response.body : "";

        // 屏蔽广告
        if (url.indexOf("newstartad.php") > -1) {
            done({ body: '{"code":200,"data":[],"msg":"ok"}' });
            return;
        }

        // 解锁VIP
        if (url.indexOf("userinfo.php") > -1) {
            try {
                const d = JSON.parse(body);
                if (d.userinfo) {
                    d.userinfo.vip = 1;
                    d.userinfo.vipend = "2099-12-31";
                    d.userinfo.vipenddate = "2099-12-31";
                    d.userinfo.vipdays = "36500";
                    d.userinfo.diamonds = "9999";
                    d.userinfo.money = "999999";
                    d.userinfo.points = "9999";
                }
                d.vip = 1;
                done({ body: JSON.stringify(d) });
                return;
            } catch (e) {
                // JSON解析失败，放行原响应
                done({ body: body });
                return;
            }
        }

        // 其他放行
        done({ body: body });
    };

    main();
})();
