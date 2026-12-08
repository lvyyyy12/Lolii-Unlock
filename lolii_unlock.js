//萝莉岛解锁 v2.0 - 专业版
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
        if (globalThis.$environment?.["surge-version"]) return "Surge";
        if (globalThis.$environment?.["stash-version"]) return "Stash";
        if (has("Cloudflare")) return "Worker";
        if (globalThis.process?.versions?.node) return "Node.js";
        return "Unknown";
    })();

    // ===== 统一日志系统 =====
    const LOG = {
        level: 3, // 0=OFF 1=ERROR 2=WARN 3=INFO 4=DEBUG 5=ALL
        stack: [],
        timers: new Map(),
        _log(level, prefix, ...args) {
            if (level > this.level) return;
            const tag = this.stack.length ? `▼ ${this.stack.join(" ▼ ")}: ` : "";
            args = args.flatMap(x => {
                if (typeof x === "object") return [JSON.stringify(x)];
                if (typeof x === "bigint" || typeof x === "number" || typeof x === "boolean") return [String(x)];
                return String(x).split(/\r?\n/);
            });
            console.log(`${tag}${prefix} ${args.join(" ")}`);
        },
        debug: (...a) => LOG._log(4, "🅱️", ...a),
        info:  (...a) => LOG._log(3, "ℹ️", ...a),
        warn:  (...a) => LOG._log(2, "⚠️", ...a),
        error: (...a) => LOG._log(1, "❌", ...a),
        group: (n) => LOG.stack.unshift(n),
        groupEnd: () => LOG.stack.shift(),
        time: (n="default") => LOG.timers.set(n, Date.now()),
        timeEnd: (n="default") => {
            const t = LOG.timers.get(n);
            t && LOG.info(`${n}: ${Date.now()-t}ms`);
            LOG.timers.delete(n);
        }
    };

    // ===== 参数解析 =====
    const parseArg = str => {
        if (!str) return {};
        try {
            return Object.fromEntries(
                str.replace(/^\?/, "").split("&").filter(Boolean).map(kv => {
                    const [k, v = ""] = kv.split("=", 2);
                    return [decodeURIComponent(k), decodeURIComponent(v)];
                })
            );
        } catch { return {}; }
    };
    const $argument = parseArg(globalThis.$argument);
    if ($argument.LogLevel) {
        const lvl = {off:0, error:1, warn:2, warning:2, info:3, debug:4, all:5}[$argument.LogLevel.toLowerCase()];
        if (lvl !== undefined) LOG.level = lvl;
    }

    // ===== 统一结束函数 =====
    const done = obj => {
        LOG.groupEnd();
        LOG.info("🚩 执行结束!");
        switch (PLATFORM) {
            case "Surge":
                if (obj.policy) obj.headers = obj.headers || {}, obj.headers["X-Surge-Policy"] = obj.policy;
                $done(obj);
                break;
            case "Loon":
                if (obj.policy) obj.node = obj.policy;
                $done(obj);
                break;
            case "Stash":
                if (obj.policy) obj.headers = obj.headers || {}, obj.headers["X-Stash-Selected-Proxy"] = obj.policy;
                $done(obj);
                break;
            case "Shadowrocket":
            case "Egern":
                $done(obj);
                break;
            case "Quantumult X": {
                const n = Object.fromEntries(
                    Object.entries(obj).filter(([k]) => ["status","url","headers","body","bodyBytes"].includes(k))
                );
                if (typeof n.status === "number") n.status = `HTTP/1.1 ${n.status} ${n.status}`;
                if (n.body instanceof ArrayBuffer) n.bodyBytes = n.body, n.body = undefined;
                else if (ArrayBuffer.isView(n.body)) n.bodyBytes = n.body.buffer.slice(n.body.byteOffset, n.body.byteOffset + n.body.byteLength), n.body = undefined;
                $done(n);
                break;
            }
            default:
                $done(obj);
        }
    };

    // ===== 响应体解码（支持 gzip）=====
    const decodeBody = resp => {
        if (!resp.body && !resp.bodyBytes) return "";
        let raw = resp.bodyBytes || resp.body;
        if (typeof raw === "string") return raw;
        if (raw instanceof ArrayBuffer) raw = new Uint8Array(raw);
        else if (ArrayBuffer.isView(raw)) raw = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
        const ce = (resp.headers || {})["content-encoding"]?.toLowerCase() || "";
        if (ce.includes("gzip") && typeof gzip !== "undefined") {
            try { return new TextDecoder().decode(gzip.decompress(raw)); } catch(e) { LOG.warn("gzip解压失败:", e); }
        }
        try { return new TextDecoder().decode(raw); } catch { return ""; }
    };

    // ===== 主逻辑 =====
    const main = () => {
        LOG.time("total");
        LOG.info("☑️ 萝莉岛解锁启动", `平台: ${PLATFORM}`);

        const url = $request?.url || "";
        LOG.debug("请求URL:", url);

        try {
            const body = decodeBody($response);
            LOG.debug("响应体长度:", body.length, "前200:", body.substring(0, 200));

            // 1. 屏蔽启动广告
            if (url.includes("newstartad.php")) {
                LOG.info("拦截启动广告");
                return done({ body: '{"code":200,"data":[],"msg":"ok"}' });
            }

            // 2. 解锁 VIP
            if (url.includes("userinfo.php")) {
                LOG.info("处理 VIP 解锁");
                if (!body) return done({});

                let data = JSON.parse(body);
                let changed = false;

                if (data.userinfo) {
                    const u = data.userinfo;
                    const h = 4102444800000; // 2099-12-31

                    if (u.vip !== 1) { u.vip = 1; changed = true; }
                    if (u.activeUntil && u.activeUntil < h) { u.activeUntil = h; changed = true; }
                    if (u.vipend !== "2099-12-31") { u.vipend = "2099-12-31"; changed = true; }
                    if (u.vipenddate !== "2099-12-31") { u.vipenddate = "2099-12-31"; changed = true; }
                    if (u.vipdays !== "36500") { u.vipdays = "36500"; changed = true; }
                    if (u.diamonds !== "9999") { u.diamonds = "9999"; changed = true; }
                    if (u.money !== "999999") { u.money = "999999"; changed = true; }
                    if (u.points !== "9999") { u.points = "9999"; changed = true; }
                    if (data.vip !== 1) { data.vip = 1; changed = true; }

                    if (changed) LOG.info("✅ VIP 已解锁", `用户: ${u.userId || u.userEmail || "未知"}`);
                }

                return done({ body: JSON.stringify(data) });
            }

            // 其他请求放行
            LOG.debug("非目标请求，放行");
            return done({});

        } catch (e) {
            LOG.error("执行异常:", e?.message || e);
            return done({});
        } finally {
            LOG.timeEnd("total");
        }
    };

    main();
})();
