//萝莉岛解锁 - 屏蔽广告 + 解锁VIP
const url = $request.url;

if (url.includes("newstartad.php")) {
    $done({body: JSON.stringify({code: 200, data: [], msg: "ad blocked"})});
} else if (url.includes("userinfo.php")) {
    try {
        const body = JSON.parse($response.body);
        if (body && body.userinfo) {
            body.userinfo.vip = 1;
            body.userinfo.vipend = "2099-12-31";
            body.userinfo.vipenddate = "2099-12-31";
            body.userinfo.vipdays = "36500";
            body.userinfo.diamonds = "9999";
            body.userinfo.money = "999999";
            body.userinfo.points = "9999";
            body.vip = 1;
        }
        $done({body: JSON.stringify(body)});
    } catch (e) {
        $done({});
    }
} else {
    $done({});
}
