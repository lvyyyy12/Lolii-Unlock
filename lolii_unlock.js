//萝莉岛诊断脚本
try {
    var url = "";
    if (typeof $request !== "undefined" && $request.url) url = $request.url;

    var body = "";
    if (typeof $response !== "undefined") {
        if ($response.body) body = $response.body;
        else if ($response.bodyBytes) {
            // bodyBytes 转字符串
            var bytes = $response.bodyBytes;
            if (typeof bytes === "string") body = bytes;
            else {
                var arr = new Uint8Array(bytes);
                body = String.fromCharCode.apply(null, arr);
            }
        }
    }

    // 发通知：脚本执行了
    $notification.post(
        "萝莉岛脚本执行",
        "URL: " + url.substring(0, 60),
        "body长度: " + body.length + " | 前200字: " + body.substring(0, 200)
    );

    // 如果是 userinfo.php，尝试修改
    if (url.indexOf("userinfo.php") > -1 && body.length > 0) {
        try {
            var data = JSON.parse(body);
            if (data.userinfo) {
                data.userinfo.vip = 1;
                data.userinfo.diamonds = "9999";
                data.userinfo.money = "999999";
                data.userinfo.points = "9999";
                data.userinfo.vipend = "2099-12-31";
                data.vip = 1;
                $done({body: JSON.stringify(data)});
                return;
            }
        } catch(e) {
            $notification.post("萝莉岛JSON解析失败", e.message, body.substring(0, 100));
        }
    }

    // 广告拦截
    if (url.indexOf("newstartad.php") > -1) {
        $done({body: '{"code":200,"data":[],"msg":"ok"}'});
        return;
    }

    $done({});
} catch(e) {
    $notification.post("萝莉岛脚本异常", e.message, String(e.stack || "").substring(0, 200));
    $done({});
}
