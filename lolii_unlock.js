//萝莉岛解锁 v2
try {
    var u = (typeof $request !== 'undefined' && $request.url) ? $request.url : '';
    if (u.indexOf('newstartad.php') > -1) {
        $done({body: '{"code":200,"data":[],"msg":"ok"}'});
    } else if (u.indexOf('userinfo.php') > -1) {
        var b = JSON.parse($response.body);
        if (b.userinfo) {
            b.userinfo.vip = 1;
            b.userinfo.vipend = '2099-12-31';
            b.userinfo.vipenddate = '2099-12-31';
            b.userinfo.vipdays = '36500';
            b.userinfo.diamonds = '9999';
            b.userinfo.money = '999999';
            b.userinfo.points = '9999';
            b.vip = 1;
        }
        $done({body: JSON.stringify(b)});
    } else {
        $done({});
    }
} catch(e) {
    $done({});
}
